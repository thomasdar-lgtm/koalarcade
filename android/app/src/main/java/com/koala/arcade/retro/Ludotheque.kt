package com.koala.arcade.retro

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.provider.DocumentsContract
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.zip.CRC32

class Jeu(val doc: String, val fichier: String, val taille: Long, val date: Long, val console: Console, val cle: String, val titre: String, val jaquette: String?) {
    fun json() = JSONObject().put("d", doc).put("f", fichier).put("o", taille).put("m", date).put("s", console.id).put("k", cle).put("t", titre).put("c", jaquette ?: JSONObject.NULL)

    companion object {
        fun lire(o: JSONObject) = Console.parId(o.optString("s"))?.let {
            Jeu(o.getString("d"), o.getString("f"), o.getLong("o"), o.getLong("m"), it, o.getString("k"), o.getString("t"), if (o.isNull("c")) null else o.getString("c"))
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
    fun noter(cle: String) = prefs.edit().putLong("joue_$cle", System.currentTimeMillis()).apply()

    private fun lireIndex(): List<Jeu> = runCatching {
        val a = JSONArray(Fichiers.index(c).readText())
        (0 until a.length()).mapNotNull { Jeu.lire(a.getJSONObject(it)) }
    }.getOrDefault(emptyList())

    /** Parcourt le dossier et ses sous-dossiers ; les fichiers déjà connus ne sont pas relus. */
    fun analyser(avance: (Int, Int) -> Unit) {
        val racine = dossier ?: return
        class F(val id: String, val nom: String, val taille: Long, val date: Long)
        val trouves = ArrayList<F>()
        val aVoir = ArrayDeque(listOf(DocumentsContract.getTreeDocumentId(racine)))
        val vus = HashSet<String>()
        while (aVoir.isNotEmpty()) {
            val parent = aVoir.removeFirst()
            if (!vus.add(parent)) continue
            val cur = c.contentResolver.query(
                DocumentsContract.buildChildDocumentsUriUsingTree(racine, parent),
                arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME, DocumentsContract.Document.COLUMN_MIME_TYPE, DocumentsContract.Document.COLUMN_SIZE, DocumentsContract.Document.COLUMN_LAST_MODIFIED),
                null, null, null
            ) ?: throw java.io.IOException("Dossier illisible")
            cur.use {
                while (it.moveToNext()) {
                    val nom = it.getString(1) ?: continue
                    if (nom.startsWith(".")) continue
                    if (it.getString(2) == DocumentsContract.Document.MIME_TYPE_DIR) aVoir += it.getString(0)
                    else if ((Console.parFichier(nom) != null && it.getLong(3) <= 64L shl 20) || (nom.endsWith(".zip", true) && it.getLong(3) <= 40L shl 20))
                        trouves += F(it.getString(0), nom, it.getLong(3), it.getLong(4))
                }
            }
        }
        val connus = jeux.associateBy { it.doc }
        // Recherche de pochettes améliorée depuis la dernière fois : on reprend tous les jeux, une seule fois.
        val memesRegles = prefs.getInt("regles", 1) == REGLES
        val titres = HashMap<Console, Titres>()
        val liste = ArrayList<Jeu>()
        trouves.forEachIndexed { i, f ->
            val deja = connus[f.id]?.takeIf { it.taille == f.taille && it.date == f.date && memesRegles }
            val jeu = deja ?: runCatching {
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
                    val r = titres.getOrPut(console) { Titres.charger(c, console) }.chercher(cle, nom, Titres.interne(console, octets), if (entete) "%08X".format(nu.value) else cle)
                    Jeu(f.id, f.nom, f.taille, f.date, console, cle, r.titre, r.jaquette)
                }
            }.onFailure { Log.e("KoalaRetro", "lecture de ${f.nom}", it) }.getOrNull()
            if (jeu != null) liste += jeu
            if (i % 5 == 4) avance(i + 1, trouves.size)
        }
        Log.i("KoalaRetro", "ANALYSE ${trouves.size} fichiers, ${liste.size} jeux, ${vus.size} dossiers")
        val uniques = liste.distinctBy { it.cle }.sortedBy { Titres.normaliser(it.titre) }
        Fichiers.ecrire(Fichiers.index(c), JSONArray(uniques.map { it.json() }).toString().toByteArray())
        jeux = uniques
        // Les images qui ne servent plus à aucun jeu.
        val utiles = uniques.mapNotNull { j -> j.jaquette?.let { Fichiers.jaquette(c, j.cle, it).name } }.toSet()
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

    companion object { private const val REGLES = 6 }

    /** Jaquette en local, téléchargée une seule fois. Null si le jeu n'en a pas ou sans connexion. */
    private fun telecharger(cle: String): ByteArray? {
        val j = jeu(cle) ?: return null
        var nom = j.jaquette ?: return null
        val f = Fichiers.jaquette(c, cle, nom)
        if (f.exists()) return f.readBytes().takeIf { it.isNotEmpty() }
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
                val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                BitmapFactory.decodeByteArray(data, 0, data.size, o)
                o.inJustDecodeBounds = false
                o.inSampleSize = maxOf(1, Integer.highestOneBit(maxOf(1, o.outWidth / 300)))
                val image = BitmapFactory.decodeByteArray(data, 0, data.size, o) ?: return null
                val l = minOf(300, image.width)
                val petite = Bitmap.createScaledBitmap(image, l, maxOf(1, image.height * l / image.width), true)
                val sortie = java.io.ByteArrayOutputStream()
                @Suppress("DEPRECATION") petite.compress(Bitmap.CompressFormat.WEBP, 82, sortie)
                Fichiers.ecrire(f, sortie.toByteArray())
                return sortie.toByteArray()
            } finally { h.disconnect() }
        }
        return null
    }
}
