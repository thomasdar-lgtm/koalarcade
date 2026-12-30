package com.koala.arcade.retro

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.widget.Toast
import com.koala.arcade.BuildConfig
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicInteger

/** Lien entre la page « Rétro » de Koalarcade (window.KoalaRetro) et le téléphone. */
class PontRetro(private val activite: Activity, private val web: WebView) {
    private val ludo = Ludotheque(activite)
    private val analyse = Executors.newSingleThreadExecutor()
    private val images = Executors.newFixedThreadPool(4)
    private val envois get() = Nuage.file
    @Volatile private var enCours = false
    @Volatile private var erreur = false
    @Volatile private var cause = ""
    /** Le service en ligne est encore en train de mettre sa liste à jour. */
    @Volatile private var veille = false
    @Volatile private var tour = 0

    @JavascriptInterface fun version(): String = BuildConfig.VERSION_NAME

    @JavascriptInterface
    fun etat(): String = JSONObject()
        .put("dossier", if (ludo.accessible) ludo.nomDossier() else JSONObject.NULL)
        .put("perdu", ludo.dossier != null && !ludo.accessible)
        .put("analyse", enCours)
        .put("veille", veille)
        .put("erreur", erreur)
        .put("cause", cause)
        .put("enLigne", Fichiers.enLigne(ludo.dossier))
        .put("vd", ludo.vusDossiers).put("vf", ludo.vusFichiers)
        .put("jeux", JSONArray(if (!ludo.accessible) emptyList<JSONObject>() else ludo.jeux.map {
            JSONObject().put("k", it.cle).put("t", it.titre).put("s", it.console.id).put("c", it.pochette != null).put("n", it.pochette ?: "").put("v", it.bandeau)
                .put("p", ludo.joueLe(it.cle)).put("r", Fichiers.etat(activite, it.cle, 0).exists())
        })).toString()

    @JavascriptInterface
    fun choisir() = activite.runOnUiThread {
        try {
            @Suppress("DEPRECATION") activite.startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).apply {
                // Le sélecteur s'ouvre directement sur le dossier déjà choisi.
                if (ludo.accessible) ludo.dossier?.let { d -> putExtra(android.provider.DocumentsContract.EXTRA_INITIAL_URI, android.provider.DocumentsContract.buildDocumentUriUsingTree(d, android.provider.DocumentsContract.getTreeDocumentId(d))) }
            }, DEMANDE)
        } catch (e: ActivityNotFoundException) {
            Toast.makeText(activite, "Aucune appli de fichiers sur cet appareil", Toast.LENGTH_LONG).show()
        }
    }

    @JavascriptInterface
    fun actualiser() {
        if (enCours || !ludo.accessible) return
        enCours = true; erreur = false
        val moi = ++tour
        analyse.execute {
            ludo.synchroniserService()
            try { ludo.analyser { i, n -> js("window.retroAvance&&retroAvance($i,$n)") } }
            catch (e: Exception) { erreur = true; cause = e.message ?: e.javaClass.simpleName; android.util.Log.e("KoalaRetro", "analyse", e) }
            finally { enCours = false; veille = !erreur && Fichiers.enLigne(ludo.dossier) && tour == moi; changer() }
            // Les jeux connus sont déjà à l'écran : on relit sans bruit quand la liste fraîche arrive.
            if (veille) try {
                val debut = android.os.SystemClock.elapsedRealtime()
                var i = 0; var pas = 0
                while (pas < PAS.size && i < 12 && ludo.attendreDuNeuf(debut + PAS[pas] * 1000L) { tour == moi && ludo.accessible }) {
                    val avant = ludo.apercu(); val nb = ludo.jeux.size
                    ludo.analyser(relecture = true) { _, _ -> }
                    val apres = ludo.apercu(); val t = (android.os.SystemClock.elapsedRealtime() - debut) / 1000
                    android.util.Log.i("KoalaRetro", "RELECTURE ${++i} à $t s : $nb -> ${ludo.jeux.size} jeux, ${(apres - avant.toSet()).size} changés")
                    while (pas < PAS.size && PAS[pas] <= t) pas++
                    // Au-delà d'une demi-minute, on continue sans garder le message à l'écran.
                    val bavard = veille; if (t >= 30) veille = false
                    if (apres != avant || bavard != veille) changer()
                }
            } catch (e: Exception) { android.util.Log.w("KoalaRetro", "relecture", e) }
            finally { ludo.lacher(); if (tour == moi) { veille = false; changer() } }
        }
        changer()
    }

    @JavascriptInterface
    fun jaquette(cle: String) = images.execute {
        val nom = ludo.jeu(cle)?.pochette
        val data = runCatching { ludo.jaquette(cle) }.getOrNull() ?: return@execute
        if (ludo.jeu(cle)?.pochette != nom) return@execute // la pochette a changé entre-temps : la page redemandera la bonne
        js("window.retroJaquette&&retroJaquette(${JSONObject.quote(cle)},'data:image/webp;base64,${Base64.encodeToString(data, Base64.NO_WRAP)}')")
    }

    @JavascriptInterface
    fun jouer(cle: String) {
        ludo.jeu(cle) ?: return
        val s = Nuage.synchro(activite) ?: return ouvrir(cle)
        // La partie la plus récente d'abord ; sans réponse au bout de quelques secondes, on joue avec celle d'ici.
        val main = AtomicInteger(0) // 0 : on attend ; 1 : la partie reçue est prise ; 2 : le jeu est parti sans attendre
        envois.execute {
            val r = runCatching { s.recevoir(cle) { main.compareAndSet(0, 1) } }.onFailure { android.util.Log.w("KoalaRetro", "synchro au lancement : $it") }.getOrNull()
            if (r == Synchro.Resultat.CONFLIT && main.compareAndSet(0, 1)) {
                val la = runCatching { s.distantes().first { it.cle == cle } }.getOrNull()
                if (la == null) ouvrir(cle)
                else js("window.retroConflit&&retroConflit(${JSONObject().put("k", cle).put("d", la.appareil).put("t", la.date).put("ici", s.dateIci(cle))})")
            } else if (main.getAndSet(3) != 2) { android.util.Log.i("KoalaRetro", "LANCEMENT $cle $r"); ouvrir(cle) }
        }
        web.postDelayed({ if (main.compareAndSet(0, 2)) ouvrir(cle) }, 5000)
    }

    /** Réponse à « quelle partie garder ? ». */
    @JavascriptInterface
    fun trancher(cle: String, garderIci: Boolean) = envois.execute {
        val s = Nuage.synchro(activite) ?: return@execute ouvrir(cle)
        val r = runCatching { s.trancher(cle, garderIci) }
        android.util.Log.i("KoalaRetro", "TRANCHE $cle ici=$garderIci $r")
        if (r.isSuccess) Nuage.regle(cle)
        if (r.isSuccess || garderIci) ouvrir(cle)
        else activite.runOnUiThread { Toast.makeText(activite, "Partie impossible à récupérer, vérifie la connexion", Toast.LENGTH_LONG).show(); changer() }
    }

    @JavascriptInterface
    fun synchro(): String = JSONObject().put("actif", Nuage.actif(activite)).put("code", Synchro.joli(Nuage.code(activite))).put("cours", Nuage.enCours)
        .put("fin", Nuage.fin(activite)).put("erreur", Nuage.erreur)
        .put("conflits", JSONArray(Nuage.conflits.map { ludo.jeu(it)?.titre ?: "" }.filter { it != "" })).toString()

    @JavascriptInterface fun synchroCreer() = envois.execute { Nuage.lier(activite, Synchro.nouveauCode()); synchroniser() }

    /** Vrai si le code est bien formé. */
    @JavascriptInterface
    fun synchroRejoindre(code: String): Boolean {
        val c = Synchro.lireCode(code) ?: return false
        envois.execute { Nuage.lier(activite, c); synchroniser() }
        return true
    }
    @JavascriptInterface fun synchroArreter() = envois.execute { Nuage.oublier(activite); changer() }
    @JavascriptInterface fun synchroMaintenant() { if (Nuage.actif(activite) && !Nuage.enCours) envois.execute { synchroniser() } }
    private fun synchroniser() { var n = 0; Nuage.tout(activite, true) { k, t -> ludo.noter(k, t); n++ }; if (n > 0) changer() }

    // ---- Koalarcade Rétro sur la TV ----

    @JavascriptInterface fun tele(): String = Tele.etat(activite, ludo.jeux).toString()
    /** Vrai si le code a la bonne forme ; la suite arrive par retroTele. */
    @JavascriptInterface
    fun teleRelier(code: String): Boolean {
        val c = Tele.lireCode(code) ?: return false
        images.execute { val neuf = !Nuage.actif(activite); Tele.relier(activite, c, ludo); eveil(); if (neuf && Nuage.actif(activite)) envois.execute { synchroniser() } }
        return true
    }
    @JavascriptInterface fun teleEnvoyer() = images.execute { Tele.envoyer(activite, ludo); eveil() }
    @JavascriptInterface fun teleArreter() = images.execute { Tele.arreter(); eveil() }
    @JavascriptInterface fun teleOublier() = images.execute { Tele.oublier(activite); eveil() }
    /** L'écran reste allumé pendant l'envoi : en veille, Android couperait le Wi-Fi de l'appli. */
    private fun eveil() = activite.runOnUiThread { val f = android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON; if (Tele.actif) activite.window.addFlags(f) else activite.window.clearFlags(f) }

    private fun ouvrir(cle: String) {
        val j = ludo.jeu(cle) ?: return
        Nuage.enJeu = cle
        ludo.noter(cle)
        activite.runOnUiThread {
            activite.startActivity(Intent(activite, JeuActivity::class.java).setData(ludo.uri(j))
                .putExtra("fichier", j.fichier).putExtra("taille", j.taille).putExtra("titre", j.titre).putExtra("jaquette", j.jaquette).putExtra("cle", j.cle).putExtra("console", j.console.id))
        }
    }

    fun resultat(demande: Int, code: Int, data: Intent?): Boolean {
        if (demande != DEMANDE) return false
        val uri = data?.data
        if (code == Activity.RESULT_OK && uri != null) {
            runCatching { ludo.choisir(uri) }
            actualiser()
        }
        return true
    }

    init { Nuage.change = { js("window.retroSynchro&&retroSynchro()") }; Tele.change = { js("window.retroTele&&retroTele()"); eveil() } }
    /** Retour à l'appli : plus aucun jeu n'est ouvert. */
    fun retour() { Nuage.enJeu = null; changer() }
    fun changer() = js("window.retroChange&&retroChange()")
    fun fermer() { analyse.shutdownNow(); images.shutdownNow(); Nuage.change = null; Tele.change = null; Tele.arreter() }
    private fun js(code: String) { web.post { if (!activite.isDestroyed) web.evaluateJavascript(code, null) } }

    companion object {
        const val DEMANDE = 4201
        /** Relectures d'un dossier en ligne, en secondes après la première. */
        private val PAS = intArrayOf(8, 20, 40, 65, 90)
    }
}
