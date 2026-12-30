package com.koala.arcade.retro

import android.content.Context
import android.util.Log
import com.koala.arcade.BuildConfig
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.io.OutputStream
import java.net.HttpURLConnection
import java.net.Inet4Address
import java.net.NetworkInterface
import java.net.URL
import java.security.SecureRandom
import java.util.Base64
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

/**
 * Koalarcade Rétro sur la TV. Le téléphone ouvre un guichet sur le Wi-Fi et dit à la TV où il est, par la base en ligne,
 * chiffré avec le code affiché à l'écran la première fois, puis avec la clé des sauvegardes partagées.
 */
object Tele {
    val CONSOLES = setOf(Console.GB, Console.GBC, Console.GBA, Console.NES, Console.SNES, Console.MD, Console.SMS)
    private const val LETTRES = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
    private const val REPOS = 20 * 60_000L

    @Volatile private var guichet: Guichet? = null
    @Volatile private var vu = 0L
    @Volatile private var debut = 0L
    @Volatile private var faits = 0
    @Volatile private var total = 0
    @Volatile private var titre = ""
    @Volatile private var bilan: JSONObject? = null
    @Volatile var erreur = ""; private set
    @Volatile var change: (() -> Unit)? = null

    private fun memoire(c: Context) = File(File(c.noBackupFilesDir, "retro").apply { mkdirs() }, "tele")
    fun reliee(c: Context) = memoire(c).exists() && Nuage.actif(c)
    val actif get() = guichet != null
    fun oublier(c: Context) { arreter(); memoire(c).delete() }

    fun etat(c: Context, jeux: List<Jeu>): JSONObject = JSONObject().put("reliee", reliee(c)).put("actif", actif).put("vue", vu > 0).put("faits", faits).put("total", total).put("titre", titre)
        .put("nb", jeux.count { it.console in CONSOLES }).put("attente", if (actif) System.currentTimeMillis() - debut else 0).put("erreur", erreur).put("bilan", bilan ?: JSONObject.NULL)

    /** Le code tel que tapé, ou null s'il n'a pas la bonne forme. */
    fun lireCode(t: String): String? = t.uppercase().filter { it.isLetterOrDigit() }.takeIf { it.length == 8 && it.all { x -> x in LETTRES } }
    fun acces(code: String): Synchro.Acces {
        val d = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(PBEKeySpec(code.toCharArray(), "koalarcade-tv-1".toByteArray(), 20_000, 384)).encoded
        return Synchro.Acces(Synchro.hex(d.copyOf(16)), d.copyOfRange(16, 48))
    }

    /** Première fois : la TV reçoit la clé des sauvegardes partagées et l'adresse du téléphone. */
    fun relier(c: Context, code: String, ludo: Ludotheque) = tenter {
        val a = acces(code)
        if (!Nuage.actif(c)) Nuage.lier(c, Synchro.nouveauCode())
        val moi = Nuage.acces(c) ?: throw IOException("Réglage illisible")
        val o = JSONObject().put("id", moi.id).put("cle", Synchro.hex(moi.cle)).put("appareil", Nuage.nom(c)).put("offre", ouvrir(c, ludo))
        poster("tv/${a.id}", JSONObject().put("m", chiffrer(a.cle, o.toString(), a.id)).toString())
        memoire(c).writeText("1")
    }

    /** Les fois suivantes : la TV est prévenue si l'appli y est ouverte, sinon dès qu'elle le sera. */
    fun envoyer(c: Context, ludo: Ludotheque) = tenter {
        val moi = Nuage.acces(c) ?: throw IOException("La TV n'est plus reliée")
        poster("sauvegardes/${moi.id}/tv", JSONObject.quote(chiffrer(moi.cle, ouvrir(c, ludo).toString(), "tv")))
    }

    private fun tenter(bloc: () -> Unit) {
        erreur = ""
        try { bloc() } catch (e: Exception) { Log.e("KoalaRetro", "envoi à la TV", e); arreter(); erreur = (e as? Dit)?.message ?: "Pas de connexion à internet" }
        change?.invoke()
    }
    private class Dit(m: String) : IOException(m)

    fun arreter() { guichet?.fermer(); guichet = null; change?.invoke() }

    private fun ouvrir(c: Context, ludo: Ludotheque): JSONObject {
        guichet?.fermer()
        val adresses = adresses(); if (adresses.isEmpty()) throw Dit("Connecte ton téléphone au même Wi-Fi que la TV")
        val jeton = Synchro.hex(ByteArray(16).also(SecureRandom()::nextBytes))
        vu = 0; faits = 0; total = 0; titre = ""; bilan = null; debut = System.currentTimeMillis()
        val g = Guichet(jeton, object : Guichet.Source {
            override fun liste(): String { touche(); return JSONObject().put("jeux", JSONArray(ludo.jeux.filter { it.console in CONSOLES }.map {
                JSONObject().put("k", it.cle).put("t", it.titre).put("s", it.console.id).put("o", it.taille).put("n", it.pochette ?: "").put("v", it.bandeau).put("p", ludo.joueLe(it.cle)) })).toString() }
            override fun jeu(cle: String, sortie: OutputStream): Boolean {
                touche(); val j = ludo.jeu(cle)?.takeIf { it.console in CONSOLES } ?: return false
                val la = Fichiers.telecharge(c, cle, j.console)
                if (la.length() > 0) { la.inputStream().use { it.copyTo(sortie, 1 shl 16) }; return true }
                return Fichiers.lireJeu(c, ludo.uri(j), j.fichier) { _, nom, flux ->
                    val n = flux.copyTo(sortie, 1 shl 16)
                    if (j.taille > 0 && !j.fichier.endsWith(".zip", true) && n != j.taille) throw IOException("$nom incomplet : $n sur ${j.taille}")
                    true
                } ?: false
            }
            override fun pochette(cle: String): ByteArray? { touche(); return runCatching { ludo.grande(cle) }.getOrNull() ?: ludo.jaquette(cle) }
            override fun point(p: Map<String, String>) {
                touche(); faits = p["f"]?.toIntOrNull() ?: faits; total = p["n"]?.toIntOrNull() ?: total; titre = p["t"] ?: ""
                if (p["fin"] == "1") { bilan = JSONObject().put("neufs", p["neufs"]?.toIntOrNull() ?: 0).put("echecs", p["e"]?.toIntOrNull() ?: 0).put("plein", p["plein"] == "1"); Log.i("KoalaRetro", "TV FINI $bilan") }
                change?.invoke()
            }
            private fun touche() { val premier = vu == 0L; vu = System.currentTimeMillis(); if (premier) change?.invoke() }
        })
        guichet = g
        // Personne ne vient, ou plus rien à prendre : le guichet se ferme tout seul.
        Thread { while (g.ouvert) { Thread.sleep(5000); val repos = System.currentTimeMillis() - maxOf(vu, debut); if (repos > REPOS || bilan != null && repos > 30_000) { if (guichet === g) arreter() else g.fermer() } } }.apply { isDaemon = true }.start()
        Log.i("KoalaRetro", "GUICHET ${adresses.size} adresse(s), port ${g.port}")
        return JSONObject().put("u", JSONArray(adresses.map { "http://$it:${g.port}" })).put("j", jeton).put("t", System.currentTimeMillis())
    }

    /** Adresses du réseau de la maison, le Wi-Fi d'abord ; ni données mobiles, ni VPN. */
    private fun adresses() = NetworkInterface.getNetworkInterfaces().toList().filter { it.isUp && !it.isLoopback && !it.isPointToPoint && !it.name.startsWith("rmnet") && !it.name.startsWith("tun") }
        .sortedByDescending { it.name.startsWith("wlan") }.flatMap { r -> r.inetAddresses.toList().filterIsInstance<Inet4Address>().filter { it.isSiteLocalAddress } }.mapNotNull { it.hostAddress }

    fun chiffrer(cle: ByteArray, texte: String, lien: String): String {
        val iv = ByteArray(12).also(SecureRandom()::nextBytes)
        val c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, SecretKeySpec(cle, "AES"), GCMParameterSpec(128, iv)); c.updateAAD(lien.toByteArray())
        return Base64.getEncoder().encodeToString(iv + c.doFinal(texte.toByteArray()))
    }

    private fun poster(chemin: String, corps: String) {
        val h = URL("${BuildConfig.SYNCHRO}/koalarcade/$chemin.json?print=silent").openConnection() as HttpURLConnection
        try {
            h.requestMethod = "PUT"; h.connectTimeout = 8_000; h.readTimeout = 15_000; h.doOutput = true; h.setRequestProperty("Content-Type", "application/json")
            h.outputStream.use { it.write(corps.toByteArray()) }
            if (h.responseCode !in 200..299) throw Dit("La base en ligne refuse la liaison (${h.responseCode})")
        } finally { h.disconnect() }
    }
}
