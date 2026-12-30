package com.koala.arcade.retro

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.database.ContentObserver
import android.net.Uri
import android.os.SystemClock
import android.provider.DocumentsContract
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.zip.CRC32

class Jeu(val doc: String, val fichier: String, val taille: Long, val date: Long, val console: Console, val cle: String, val titre: String, val jaquette: String?, val variante: Boolean = false, val image: String? = null) {
    /** Image rangée avec les jeux : pour un jeu de fan ou un jeu sans pochette officielle. */
    val pochette: String? get() = if (image != null && (jaquette == null || variante)) image else jaquette
    /** Bandeau au nom du jeu de fan, seulement par-dessus la pochette du jeu d'origine. */
    val bandeau: Boolean get() = variante && pochette == jaquette
    fun avec(i: String?) = if (i == image) this else Jeu(doc, fichier, taille, date, console, cle, titre, jaquette, variante, i)

    fun json() = JSONObject().put("d", doc).put("f", fichier).put("o", taille).put("m", date).put("s", console.id).put("k", cle).put("t", titre).put("c", jaquette ?: JSONObject.NULL).put("v", variante).put("i", image ?: JSONObject.NULL)

    companion object {
        fun lire(o: JSONObject) = Console.parId(o.optString("s"))?.let {
            Jeu(o.getString("d"), o.getString("f"), o.getLong("o"), o.getLong("m"), it, o.getString("k"), o.getString("t"), if (o.isNull("c")) null else o.getString("c"), o.optBoolean("v"), if (o.isNull("i")) null else o.getString("i"))
        }
    }
}

/** Les jeux du dossier choisi, reconnus par leur empreinte. */
class Ludotheque(private val c: Context) {
    private val prefs = c.getSharedPreferences("retro", Context.MODE_PRIVATE)

    @Volatile var jeux: List<Jeu> = lireIndex()
        private set

    val dossier: Uri? get() = prefs.getString("dossier", null)?.let(Uri::parse)

    /** Vrai tant que l'autorisation donnée par Android au dossier est toujours là. */
    val accessible: Boolean get() = dossier.let { d -> d != null && c.contentResolver.persistedUriPermissions.any { it.uri == d && it.isReadPermission } }

    fun choisir(uri: Uri) {
        val lecture = Intent.FLAG_GRANT_READ_URI_PERMISSION
        val ancien = dossier
        c.contentResolver.takePersistableUriPermission(uri, lecture)
        if (ancien != null && ancien != uri) runCatching { c.contentResolver.releasePersistableUriPermission(ancien, lecture) }
        prefs.edit().putString("dossier", uri.toString()).apply()
    }

    fun nomDossier() = dossier?.let { Uri.decode(DocumentsContract.getTreeDocumentId(it)).substringAfterLast('/').substringAfterLast(':') }
    fun jeu(cle: String) = jeux.firstOrNull { it.cle == cle }
    fun uri(j: Jeu): Uri = DocumentsContract.buildDocumentUriUsingTree(dossier, j.doc)
    fun joueLe(cle: String) = prefs.getLong("joue_$cle", 0)
    fun noter(cle: String, quand: Long = System.currentTimeMillis()) = prefs.edit().putLong("joue_$cle", maxOf(quand, joueLe(cle))).apply()

    private fun lireIndex(): List<Jeu> = runCatching {
        val a = JSONArray(Fichiers.index(c).readText())
        (0 until a.length()).mapNotNull { Jeu.lire(a.getJSONObject(it)) }
    }.getOrDefault(emptyList())

    private class F(val id: String, val nom: String, val type: String?, val taille: Long, val date: Long)

    /** Contenu d'un dossier. Un service en ligne répond d'abord « vide, je charge » : on attend alors la vraie liste. */
    private fun contenu(racine: Uri, parent: String, enLigne: Boolean): List<F> {
        if (enLigne) demander(DocumentsContract.buildDocumentUriUsingTree(racine, parent))
        val fin = SystemClock.elapsedRealtime() + 40_000
        val uri = DocumentsContract.buildChildDocumentsUriUsingTree(racine, parent)
        val colonnes = arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME, DocumentsContract.Document.COLUMN_MIME_TYPE, DocumentsContract.Document.COLUMN_SIZE, DocumentsContract.Document.COLUMN_LAST_MODIFIED)
        while (true) {
            val cur = c.contentResolver.query(uri, colonnes, null, null, null) ?: throw IOException("Dossier illisible")
            var garder = false
            try {
                val it = cur
                val liste = ArrayList<F>()
                while (it.moveToNext()) it.getString(1)?.let { nom -> liste += F(it.getString(0), nom, it.getString(2), it.getLong(3), it.getLong(4)) }
                val plus = it.extras
                plus?.getString(DocumentsContract.EXTRA_ERROR)?.let { e -> if (liste.isEmpty()) throw IOException(e) }
                if (plus?.getBoolean(DocumentsContract.EXTRA_LOADING) != true) { garder = enLigne && surveiller(cur); return liste }
                if (SystemClock.elapsedRealtime() > fin) { if (liste.isEmpty()) throw IOException("Le service en ligne ne répond pas"); return liste }
                val signal = CountDownLatch(1)
                val guet = object : ContentObserver(null) { override fun onChange(self: Boolean) = signal.countDown() }
                runCatching { it.registerContentObserver(guet) }
                signal.await(2, TimeUnit.SECONDS)
                runCatching { it.unregisterContentObserver(guet) }
            } finally { if (!garder) cur.close() }
        }
    }

    // Un service en ligne (Google Drive) répond avec la liste qu'il a en mémoire, puis la remet à jour de son côté. On lui demande donc
    // du neuf pour chaque dossier lu, et on garde chaque liste ouverte pour être prévenu si elle change.
    private val listes = ArrayList<android.database.Cursor>()
    private val demandes = java.util.concurrent.Executors.newFixedThreadPool(4)
    private val enAttente = java.util.concurrent.atomic.AtomicInteger(0)
    @Volatile private var changee = false

    private val demandees = HashSet<Uri>()

    private fun demander(uri: Uri) {
        if (!demandees.add(uri)) return // une seule fois par actualisation
        enAttente.incrementAndGet()
        demandes.execute {
            val fin = android.os.CancellationSignal()
            val garde = android.os.Handler(android.os.Looper.getMainLooper())
            val couper = Runnable { fin.cancel() }
            garde.postDelayed(couper, 15_000)
            try { c.contentResolver.refresh(uri, null, fin) } catch (e: Exception) { Log.w("KoalaRetro", "liste fraîche : $e") }
            finally { garde.removeCallbacks(couper); enAttente.decrementAndGet() }
        }
    }

    private fun surveiller(cur: android.database.Cursor): Boolean = runCatching {
        cur.registerContentObserver(object : ContentObserver(null) { override fun onChange(self: Boolean) { changee = true } })
        synchronized(listes) { listes += cur }
    }.isSuccess

    fun lacher() = synchronized(listes) { listes.forEach { runCatching { it.close() } }; listes.clear() }

    /** Après une lecture en ligne : attend que le service signale du neuf, ou à défaut l'instant [jusque]. Il ne prévient pas toujours :
     *  il faut relire dans les deux cas. Faux si [continuer] a dit d'abandonner. */
    fun attendreDuNeuf(jusque: Long, continuer: () -> Boolean): Boolean {
        while (continuer()) {
            // Les changements arrivent dossier par dossier : on les laisse se grouper avant de relire.
            if (changee) { Thread.sleep(2500); return continuer() }
            if (SystemClock.elapsedRealtime() >= jusque) return true
            Thread.sleep(250)
        }
        return false
    }

    /** Demande à Android de synchroniser Google Drive, comme le fait le bouton des réglages du compte. */
    fun synchroniserService() {
        val service = dossier?.authority?.removeSuffix(".storage")?.removeSuffix(".documents") ?: return
        if (!Fichiers.enLigne(dossier)) return
        runCatching {
            android.content.ContentResolver.requestSync(null, service, android.os.Bundle().apply {
                putBoolean(android.content.ContentResolver.SYNC_EXTRAS_MANUAL, true)
                putBoolean(android.content.ContentResolver.SYNC_EXTRAS_EXPEDITED, true)
            })
        }.onSuccess { Log.i("KoalaRetro", "SYNCHRO DEMANDEE $service") }.onFailure { Log.w("KoalaRetro", "SYNCHRO REFUSEE : $it") }
    }

    /** Ce qui se voit à l'écran : sert à savoir si une relecture a changé quelque chose, un jeu ou une pochette. */
    fun apercu() = jeux.map { "${it.cle}|${it.titre}|${it.pochette}" }

    /** « .md » est aussi un format de texte et « .bin » sert à tout : on écarte ce qui n'a pas la taille d'un jeu Mega Drive. */
    private fun megaDrive(f: F, enLigne: Boolean) = f.taille in (32L shl 10)..(16L shl 20) && (!enLigne || !f.nom.endsWith(".bin", true))

    /** Ce qui a été vu à la dernière recherche, pour l'expliquer quand rien n'est trouvé. */
    @Volatile var vusDossiers = 0; private set
    @Volatile var vusFichiers = 0; private set

    /** Parcourt le dossier et ses sous-dossiers ; les fichiers déjà connus ne sont pas relus. */
    fun analyser(relecture: Boolean = false, avance: (Int, Int) -> Unit) {
        val racine = dossier ?: return
        val enLigne = Fichiers.enLigne(racine)
        lacher(); changee = false; if (!relecture) demandees.clear()
        val trouves = ArrayList<F>()
        val aVoir = ArrayDeque(listOf(DocumentsContract.getTreeDocumentId(racine)))
        val vus = HashSet<String>()
        val images = HashMap<String, String>()
        vusDossiers = 0; vusFichiers = 0
        while (aVoir.isNotEmpty()) {
            val parent = aVoir.removeFirst()
            if (!vus.add(parent)) continue
            val ici = contenu(racine, parent, enLigne).filter { !it.nom.startsWith(".") }
            vusDossiers++
            avance(0, vusDossiers)
            val dossiers = ici.filter { it.type == DocumentsContract.Document.MIME_TYPE_DIR }
            // Dossier préparé par Koalatri : inutile de fouiller ce qu'il y a autour.
            val propre = if (vus.size == 1) dossiers.firstOrNull { Titres.normaliser(it.nom) == "jeux retro" } else null
            if (propre != null) {
                aVoir += propre.id
                // Les jeux DS, 3DS et PSP peuvent être restés à côté : dans le dossier lui-même ou dans un dossier à leur nom.
                dossiers.filter { Titres.normaliser(it.nom).split(' ').any { m -> m == "3ds" || m == "n3ds" || m == "ds" || m == "nds" || m == "psp" } }.forEach { aVoir += it.id }
                ici.filterTo(trouves) { it.type != DocumentsContract.Document.MIME_TYPE_DIR && Console.parFichier(it.nom)?.gros == true }
                continue
            }
            // « Pochettes », un dossier par console : des images au nom des jeux, déposées par Koalatri ou à la main.
            dossiers.filter { Titres.normaliser(it.nom) == "pochettes" }.forEach { p ->
                contenu(racine, p.id, enLigne).filter { it.type == DocumentsContract.Document.MIME_TYPE_DIR }.forEach { d ->
                    contenu(racine, d.id, enLigne).forEach { f ->
                        if (f.nom.substringAfterLast('.', "").lowercase() in IMAGES && f.taille in 1..(15L shl 20)) images.putIfAbsent(cleImage(d.nom, f.nom), "$IMAGE${f.id}|${f.date}|${f.taille}")
                    }
                }
            }
            dossiers.forEach { if (Titres.normaliser(it.nom).let { n -> n != "doublons" && n != "pochettes" }) aVoir += it.id }
            vusFichiers += ici.size - dossiers.size
            ici.filterTo(trouves) { f -> f.type != DocumentsContract.Document.MIME_TYPE_DIR &&
                ((Console.parFichier(f.nom).let { k -> k != null && (k != Console.MD || megaDrive(f, enLigne)) } && f.taille <= (when (Console.parFichier(f.nom)) { Console.N3DS -> 8L shl 30; Console.NDS -> 600L shl 20; Console.PSP -> 2L shl 30; else -> 64L shl 20 })) || (f.nom.endsWith(".zip", true) && f.taille <= 40L shl 20)) }
        }
        val connus = jeux.associateBy { it.doc }
        // Recherche de pochettes améliorée depuis la dernière fois : on reprend tous les jeux, une seule fois.
        val memesRegles = prefs.getInt("regles", 1) == REGLES
        val titres = HashMap<Console, Titres>()
        val liste = ArrayList<Jeu>()
        trouves.forEachIndexed { i, f ->
            val deja = connus[f.id]?.takeIf { it.taille == f.taille && it.date == f.date && memesRegles }
            // En ligne, lire chaque jeu voudrait dire tout télécharger : le nom suffit, le jeu viendra quand on le lancera.
            // Un jeu DS, 3DS ou PSP pèse des centaines de mégaoctets : son nom suffit aussi, où qu'il soit.
            val parNom = if (enLigne || Console.parFichier(f.nom)?.gros == true) Console.parFichier(f.nom)?.let { k ->
                val cle = (when (k) { Console.N3DS -> Fichiers.CLE_3DS; Console.NDS -> Fichiers.CLE_DS; Console.PSP -> Fichiers.CLE_PSP; else -> "N" }) + "%08X".format(CRC32().apply { update("${f.nom.lowercase()}|${f.taille}".toByteArray()) }.value)
                val r = titres.getOrPut(k) { Titres.charger(c, k) }.chercher("", f.nom)
                Jeu(f.id, f.nom, f.taille, f.date, k, cle, r.titre, r.jaquette, r.variante)
            } else null
            val jeu = deja ?: parNom ?: runCatching {
                Fichiers.lireJeu(c, DocumentsContract.buildDocumentUriUsingTree(racine, f.id), f.nom) { console, nom, flux ->
                    // Deux empreintes : fichier entier, et sans l'en-tête ajouté par les copieurs (NES : 16 octets, Super Nintendo : 512).
                    val crc = CRC32(); val nu = CRC32()
                    val tampon = ByteArray(1 shl 16)
                    val debut = java.io.ByteArrayOutputStream()
                    var total = 0L
                    val saut = when (console) { Console.NES -> 16; Console.SNES -> 512; else -> 0 }
                    while (true) {
                        val n = flux.read(tampon); if (n < 0) break
                        crc.update(tampon, 0, n)
                        val passe = (saut - total).coerceIn(0, n.toLong()).toInt(); nu.update(tampon, passe, n - passe)
                        if (debut.size() < 0x10200) debut.write(tampon, 0, minOf(n, 0x10200 - debut.size()))
                        total += n
                    }
                    val cle = "%08X".format(crc.value)
                    val entete = console == Console.NES || (console == Console.SNES && total % 1024 == 512L)
                    val octets = debut.toByteArray().let { if (console == Console.SNES && entete) it.copyOfRange(512, it.size) else it }
                    // Un vrai jeu Mega Drive porte « SEGA » dans son en-tête (sauf copies .smd, entrelacées).
                    if (console == Console.MD && !nom.endsWith(".smd", true) && "SEGA" !in String(octets, 0x100.coerceAtMost(octets.size), 16.coerceAtMost((octets.size - 0x100).coerceAtLeast(0)), Charsets.ISO_8859_1)) return@lireJeu null
                    val r = titres.getOrPut(console) { Titres.charger(c, console) }.chercher(cle, nom, Titres.interne(console, octets), if (entete) "%08X".format(nu.value) else cle)
                    Jeu(f.id, f.nom, f.taille, f.date, console, cle, r.titre, r.jaquette, r.variante)
                }
            }.onFailure { Log.e("KoalaRetro", "lecture de ${f.nom}", it) }.getOrNull()
            if (jeu != null) liste += jeu.avec(images[cleImage(DOSSIERS[jeu.console] ?: "", jeu.fichier)] ?: images[cleImage(DOSSIERS[jeu.console] ?: "", f.nom)])
            if (i % 5 == 4) avance(i + 1, trouves.size)
        }
        Log.i("KoalaRetro", "ANALYSE ${trouves.size} fichiers, ${liste.size} jeux, ${vus.size} dossiers, en ligne=$enLigne")
        val uniques = liste.distinctBy { it.cle }.sortedBy { Titres.normaliser(it.titre) }
        Fichiers.ecrire(Fichiers.index(c), JSONArray(uniques.map { it.json() }).toString().toByteArray())
        jeux = uniques
        // Les images qui ne servent plus à aucun jeu.
        val utiles = uniques.mapNotNull { j -> j.pochette?.let { Fichiers.jaquette(c, j.cle, it).name } }.toSet()
        if (uniques.isNotEmpty()) Fichiers.pochettes(c).listFiles()?.forEach { if (it.name !in utiles) it.delete() }
        prefs.edit().putInt("regles", REGLES).apply()
    }

    /** Jaquette en local, téléchargée une seule fois. Une coupure passagère donne droit à deux autres essais. */
    fun jaquette(cle: String): ByteArray? {
        repeat(3) { i ->
            try { return telecharger(cle) } catch (e: java.io.IOException) { Log.w("KoalaRetro", "pochette $cle : ${e.message}"); if (i < 2) Thread.sleep(1500L * (i + 1)) }
        }
        return null
    }

    companion object { private const val REGLES = 10
        private const val IMAGE = "image:"
        private val IMAGES = setOf("jpg", "jpeg", "png", "webp", "gif", "bmp")
        /** Noms des dossiers préparés par Koalatri. */
        private val DOSSIERS = mapOf(Console.GB to "Game Boy", Console.GBC to "Game Boy Color", Console.GBA to "Game Boy Advance", Console.NES to "NES", Console.SNES to "Super Nintendo",
            Console.SMS to "Master System", Console.MD to "Mega Drive", Console.NDS to "Nintendo DS", Console.N3DS to "Nintendo 3DS", Console.PSP to "PSP")
        fun cleImage(dossier: String, fichier: String): String {
            fun net(t: String) = java.text.Normalizer.normalize(t.trim(), java.text.Normalizer.Form.NFC).lowercase()
            return net(dossier) + "|" + net(fichier.substringBeforeLast('.'))
        }
    }

    /** Pochette en grand pour la TV, prise à la source quand elle est rangée avec les jeux. Null sinon. */
    fun grande(cle: String): ByteArray? {
        val nom = jeu(cle)?.pochette?.takeIf { it.startsWith(IMAGE) } ?: return null
        val uri = DocumentsContract.buildDocumentUriUsingTree(dossier, nom.removePrefix(IMAGE).substringBeforeLast('|').substringBeforeLast('|'))
        return c.contentResolver.openInputStream(uri)?.use { it.readBytes() }?.let { reduire(it, 640) }
    }

    /** Image ramenée à la taille d'une boîte. */
    private fun reduire(data: ByteArray, large: Int = 300): ByteArray? {
        val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(data, 0, data.size, o)
        o.inJustDecodeBounds = false
        o.inSampleSize = maxOf(1, Integer.highestOneBit(maxOf(1, o.outWidth / large)))
        val image = BitmapFactory.decodeByteArray(data, 0, data.size, o) ?: return null
        val l = minOf(large, image.width)
        val petite = Bitmap.createScaledBitmap(image, l, maxOf(1, image.height * l / image.width), true)
        val sortie = java.io.ByteArrayOutputStream()
        @Suppress("DEPRECATION") petite.compress(Bitmap.CompressFormat.WEBP, 82, sortie)
        return sortie.toByteArray()
    }

    /** Jaquette en local, téléchargée une seule fois. Null si le jeu n'en a pas ou sans connexion. */
    private fun telecharger(cle: String): ByteArray? {
        val j = jeu(cle) ?: return null
        var nom = j.pochette ?: return null
        val f = Fichiers.jaquette(c, cle, nom)
        if (f.exists()) return f.readBytes().takeIf { it.isNotEmpty() }
        if (nom.startsWith(IMAGE)) {
            val uri = DocumentsContract.buildDocumentUriUsingTree(dossier, nom.removePrefix(IMAGE).substringBeforeLast('|').substringBeforeLast('|'))
            val data = c.contentResolver.openInputStream(uri)?.use { it.readBytes() } ?: throw IOException("image illisible")
            return reduire(data)?.also { Fichiers.ecrire(f, it) }
        }
        val depot = if ('|' in nom) Console.parId(nom.substringBefore('|')) ?: j.console else j.console
        nom = nom.substringAfter('|')
        val base = "https://raw.githubusercontent.com/libretro-thumbnails/${depot.jaquettes}/master/Named_Boxarts/"
        repeat(3) {
            val h = URL(base + URLEncoder.encode("$nom.png", "UTF-8").replace("+", "%20")).openConnection() as HttpURLConnection
            h.connectTimeout = 10000; h.readTimeout = 20000
            try {
                if (h.responseCode == 404) { Fichiers.ecrire(f, ByteArray(0)); return null }
                if (h.responseCode != 200) throw java.io.IOException("HTTP ${h.responseCode}")
                val data = h.inputStream.use { it.readBytes() }
                // Certaines jaquettes sont un simple renvoi vers une autre : on le suit.
                if (data.size < 400 && data.firstOrNull() != 0x89.toByte()) { nom = String(data).trim().substringAfterLast('/').removeSuffix(".png"); return@repeat }
                val petite = reduire(data) ?: return null
                Fichiers.ecrire(f, petite)
                return petite
            } finally { h.disconnect() }
        }
        return null
    }
}
