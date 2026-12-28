package com.koala.arcade.retro

import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Base64
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

/**
 * Sauvegardes partagées entre appareils. La base en ligne est ouverte : tout y est donc chiffré avec une clé tirée du code
 * que l'utilisateur recopie d'un appareil à l'autre. Sans ce code, on ne peut ni lire ni fabriquer une sauvegarde.
 *
 * Chaque partie a un numéro de version. Un appareil n'écrit que s'il connaît la dernière version ; sinon c'est un conflit,
 * et c'est l'utilisateur qui choisit. Rien n'est jamais remplacé sans copie dans [secours].
 */
class Synchro(
    private val base: String, private val acces: Acces, private val appareil: String,
    /** Fichiers d'une partie : nom court -> emplacement (qu'il existe ou non). */
    private val fichiers: (String) -> Map<String, File>,
    private val memoire: File, private val secours: File,
) {
    class Acces(val id: String, val cle: ByteArray)
    /** Une partie en ligne. */
    class Distante(val cle: String, val version: Int, val bloc: String, val empreinte: String, val appareil: String, val date: Long, val etag: String?)
    enum class Resultat { RIEN, A_JOUR, ENVOYE, RECU, CONFLIT, ABANDON }

    // ---- ce que l'appareil sait ----

    private class Etat(val version: Int, val empreinte: String)

    private fun etat(cle: String): Etat? = runCatching { JSONObject(File(memoire, "$cle.json").readText()).let { Etat(it.getInt("v"), it.getString("h")) } }.getOrNull()
    private fun noter(cle: String, version: Int, empreinte: String) = Fichiers.ecrire(File(memoire, "$cle.json"), JSONObject().put("v", version).put("h", empreinte).toString().toByteArray())

    private fun lire(cle: String): Map<String, ByteArray> = fichiers(cle).filterValues { it.length() > 0 }.toSortedMap().mapValues { it.value.readBytes() }
    private fun empreinte(contenu: Map<String, ByteArray>): String? {
        if (contenu.isEmpty()) return null
        val d = MessageDigest.getInstance("SHA-256")
        contenu.toSortedMap().forEach { (n, b) -> d.update("$n:${b.size}\n".toByteArray()); d.update(b) }
        return hex(d.digest())
    }
    /** Date de la partie sur cet appareil. */
    fun dateIci(cle: String): Long = fichiers(cle).values.maxOfOrNull { it.lastModified() } ?: 0

    // ---- échanges ----

    /** Envoie la partie si elle a changé. */
    @Synchronized fun envoyer(cle: String): Resultat {
        val contenu = lire(cle); val ici = empreinte(contenu) ?: return Resultat.RIEN
        val su = etat(cle)
        if (su?.empreinte == ici) return Resultat.A_JOUR
        val la = distante(cle)
        if (la.first != null && la.first!!.version != (su?.version ?: 0)) {
            if (la.first!!.empreinte == ici) { noter(cle, la.first!!.version, ici); return Resultat.A_JOUR }
            return Resultat.CONFLIT
        }
        return ecrire(cle, contenu, ici, la.first, la.second)
    }

    private fun ecrire(cle: String, contenu: Map<String, ByteArray>, ici: String, avant: Distante?, etag: String): Resultat {
        val n = noeud(cle); val version = (avant?.version ?: 0) + 1
        val bloc = "$n-" + hex(ByteArray(6).also(SecureRandom()::nextBytes))
        // Le contenu d'abord, sous un nom neuf ; la fiche ensuite, seulement si personne n'est passé entre-temps.
        http("PUT", "b/$bloc", JSONObject.quote(chiffrer(compresser(contenu), "$bloc")))
        val fiche = JSONObject().put("c", cle).put("h", ici).put("d", appareil).put("t", dateIci(cle)).toString().toByteArray()
        val corps = JSONObject().put("v", version).put("b", bloc).put("m", chiffrer(fiche, "$n|$version|$bloc")).toString()
        val (code, _, _) = http("PUT", "i/$n", corps, mapOf("if-match" to etag), accepte = 412)
        if (code == 412) { runCatching { http("DELETE", "b/$bloc") }; return Resultat.CONFLIT }
        noter(cle, version, ici)
        if (avant != null) runCatching { http("DELETE", "b/${avant.bloc}") }
        return Resultat.ENVOYE
    }

    /** Récupère la partie si une plus récente existe. [prendre] est demandé juste avant d'écrire : faux si on n'attend plus. */
    @Synchronized fun recevoir(cle: String, la: Distante? = distante(cle).first, prendre: () -> Boolean = { true }): Resultat {
        if (la == null) return Resultat.RIEN
        val su = etat(cle)
        if (la.version == su?.version) return Resultat.A_JOUR
        val ici = empreinte(lire(cle))
        if (ici == la.empreinte) { noter(cle, la.version, ici); return Resultat.A_JOUR }
        if (ici != null && ici != su?.empreinte) return Resultat.CONFLIT
        return remplacer(cle, la, prendre)
    }

    private fun remplacer(cle: String, la: Distante, prendre: () -> Boolean): Resultat {
        val contenu = decompresser(telecharger(la))
        if (empreinte(contenu) != la.empreinte) throw IOException("Sauvegarde abîmée")
        if (!prendre()) return Resultat.ABANDON
        lire(cle).takeIf { it.isNotEmpty() }?.let { Fichiers.ecrire(File(secours, "$cle-ici.zip"), compresser(it)) }
        val places = fichiers(cle)
        contenu.forEach { (n, b) -> places[n]?.let { Fichiers.ecrire(it, b); it.setLastModified(la.date) } }
        (places.keys - contenu.keys).forEach { places[it]?.delete() }
        noter(cle, la.version, la.empreinte)
        return Resultat.RECU
    }

    /** L'utilisateur a choisi : garder la partie d'ici, ou prendre l'autre. L'écartée reste dans [secours]. */
    @Synchronized fun trancher(cle: String, garderIci: Boolean): Resultat {
        val (la, etag) = distante(cle)
        if (!garderIci) return if (la == null) Resultat.RIEN else remplacer(cle, la) { true }
        val contenu = lire(cle); val ici = empreinte(contenu) ?: return Resultat.RIEN
        if (la != null) runCatching { Fichiers.ecrire(File(secours, "$cle-autre.zip"), telecharger(la)) }
        return ecrire(cle, contenu, ici, la, etag)
    }

    private fun telecharger(la: Distante): ByteArray {
        val corps = http("GET", "b/${la.bloc}").second
        if (corps == "null") throw IOException("Sauvegarde remplacée pendant la lecture")
        return dechiffrer(corps.trim().trim('"').replace("\\/", "/"), la.bloc)
    }

    /** Toutes les parties en ligne lisibles avec ce code. */
    fun distantes(): List<Distante> {
        val t = http("GET", "i").second
        if (t.trim() == "null") return emptyList()
        val o = JSONObject(t)
        return o.keys().asSequence().toList().mapNotNull { n -> runCatching { fiche(n, o.getJSONObject(n), null) }.getOrNull() }
    }

    private fun distante(cle: String): Pair<Distante?, String> {
        val n = noeud(cle)
        val (_, corps, etag) = http("GET", "i/$n", null, mapOf("X-Firebase-ETag" to "true"))
        val e = etag ?: throw IOException("Réponse inattendue")
        if (corps.trim() == "null") return null to e
        return fiche(n, JSONObject(corps), e) to e
    }

    private fun fiche(n: String, o: JSONObject, etag: String?): Distante {
        val v = o.getInt("v"); val b = o.getString("b")
        val m = JSONObject(String(dechiffrer(o.getString("m"), "$n|$v|$b")))
        val c = m.getString("c")
        if (noeud(c) != n || !Regex("[0-9A-Za-z]{1,40}").matches(c)) throw IOException("Fiche invalide")
        return Distante(c, v, b, m.getString("h"), m.optString("d"), m.optLong("t"), etag)
    }

    /** Nom de la partie en ligne : ne dit pas de quel jeu il s'agit. */
    private fun noeud(cle: String) = hex(MessageDigest.getInstance("SHA-256").apply { update(acces.cle); update(cle.toByteArray()) }.digest()).take(24)

    private fun http(methode: String, chemin: String, corps: String? = null, entetes: Map<String, String> = emptyMap(), accepte: Int = 200): Triple<Int, String, String?> {
        val h = URL("$base/koalarcade/sauvegardes/${acces.id}/$chemin.json" + if (methode == "PUT" && "if-match" !in entetes) "?print=silent" /* refusé par Firebase avec if-match */ else "").openConnection() as HttpURLConnection
        try {
            h.requestMethod = methode; h.connectTimeout = 6_000; h.readTimeout = 20_000; h.useCaches = false
            entetes.forEach { (k, v) -> h.setRequestProperty(k, v) }
            if (corps != null) { h.doOutput = true; h.setRequestProperty("Content-Type", "application/json"); h.outputStream.use { it.write(corps.toByteArray()) } }
            val code = h.responseCode
            if (code !in 200..299 && code != accepte) throw IOException(if (code == 401 || code == 403) "Accès refusé par la base en ligne" else "Réponse $code de la base en ligne")
            val t = if (code in 200..299 && code != 204) h.inputStream.use { it.readBytes() }.toString(Charsets.UTF_8) else ""
            return Triple(code, t, h.getHeaderField("ETag"))
        } finally { h.disconnect() }
    }

    // ---- chiffrement ----

    private fun chiffrer(d: ByteArray, lien: String): String {
        val iv = ByteArray(12).also(SecureRandom()::nextBytes)
        val c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, SecretKeySpec(acces.cle, "AES"), GCMParameterSpec(128, iv)); c.updateAAD(lien.toByteArray())
        return Base64.getEncoder().encodeToString(iv + c.doFinal(d))
    }
    private fun dechiffrer(t: String, lien: String): ByteArray {
        val d = Base64.getDecoder().decode(t)
        val c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.DECRYPT_MODE, SecretKeySpec(acces.cle, "AES"), GCMParameterSpec(128, d, 0, 12)); c.updateAAD(lien.toByteArray())
        return c.doFinal(d, 12, d.size - 12)
    }

    private fun compresser(m: Map<String, ByteArray>): ByteArray = ByteArrayOutputStream().also { s -> ZipOutputStream(s).use { z -> m.forEach { (n, b) -> z.putNextEntry(ZipEntry(n)); z.write(b); z.closeEntry() } } }.toByteArray()
    private fun decompresser(d: ByteArray): Map<String, ByteArray> = ZipInputStream(ByteArrayInputStream(d)).use { z -> generateSequence { z.nextEntry }.associate { it.name to z.readBytes() } }

    companion object {
        private const val LETTRES = "23456789ABCDEFGHJKMNPQRSTUVWXYZ" // sans 0, 1, I, L ni O, faciles à confondre
        fun hex(b: ByteArray) = b.joinToString("") { "%02x".format(it) }

        /** 11 caractères au hasard et un de contrôle, qui repère une faute de frappe. */
        fun nouveauCode(): String { val r = SecureRandom(); val c = String(CharArray(11) { LETTRES[r.nextInt(LETTRES.length)] }); return c + controle(c) }
/** 31 lettres, nombre premier : toute lettre fausse et toute inversion de deux lettres changent le contrôle. */
        private fun controle(c: String) = LETTRES[c.foldIndexed(0) { i, a, x -> a + LETTRES.indexOf(x) * (i + 1) } % 31]
        /** Le code tel que tapé (minuscules, espaces, tirets), ou null s'il contient une faute. */
        fun lireCode(t: String): String? { val c = t.uppercase().filter { it.isLetterOrDigit() }.removePrefix("KOALA"); return c.takeIf { it.length == 12 && it.all { x -> x in LETTRES } && controle(it.take(11)) == it[11] } }
        fun joli(c: String) = c.chunked(4).joinToString("-")

        /** Lent exprès : essayer des codes au hasard ne mène à rien. */
        fun acces(code: String): Acces {
            val d = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(PBEKeySpec(code.toCharArray(), "koalarcade-sauvegardes-1".toByteArray(), 150_000, 384)).encoded
            return Acces(hex(d.copyOf(16)), d.copyOfRange(16, 48))
        }
    }
}
