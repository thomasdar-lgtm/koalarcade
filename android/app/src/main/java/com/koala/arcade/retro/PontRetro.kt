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

/** Lien entre la page « Rétro » de Koalarcade (window.KoalaRetro) et le téléphone. */
class PontRetro(private val activite: Activity, private val web: WebView) {
    private val ludo = Ludotheque(activite)
    private val analyse = Executors.newSingleThreadExecutor()
    private val images = Executors.newFixedThreadPool(4)
    @Volatile private var enCours = false
    @Volatile private var erreur = false
    @Volatile private var cause = ""

    @JavascriptInterface fun version(): String = BuildConfig.VERSION_NAME

    @JavascriptInterface
    fun etat(): String = JSONObject()
        .put("dossier", if (ludo.accessible) ludo.nomDossier() else JSONObject.NULL)
        .put("perdu", ludo.dossier != null && !ludo.accessible)
        .put("analyse", enCours)
        .put("erreur", erreur)
        .put("cause", cause)
        .put("enLigne", Fichiers.enLigne(ludo.dossier))
        .put("vd", ludo.vusDossiers).put("vf", ludo.vusFichiers)
        .put("jeux", JSONArray(if (!ludo.accessible) emptyList<JSONObject>() else ludo.jeux.map {
            JSONObject().put("k", it.cle).put("t", it.titre).put("s", it.console.id).put("c", it.jaquette != null).put("n", it.jaquette ?: "").put("v", it.variante)
                .put("p", ludo.joueLe(it.cle)).put("r", Fichiers.etat(activite, it.cle, 0).exists())
        })).toString()

    @JavascriptInterface
    fun choisir() = activite.runOnUiThread {
        try {
            @Suppress("DEPRECATION") activite.startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE), DEMANDE)
        } catch (e: ActivityNotFoundException) {
            Toast.makeText(activite, "Aucune appli de fichiers sur cet appareil", Toast.LENGTH_LONG).show()
        }
    }

    @JavascriptInterface
    fun actualiser() {
        if (enCours || !ludo.accessible) return
        enCours = true; erreur = false
        analyse.execute {
            try { ludo.analyser { i, n -> js("window.retroAvance&&retroAvance($i,$n)") } }
            catch (e: Exception) { erreur = true; cause = e.message ?: e.javaClass.simpleName; android.util.Log.e("KoalaRetro", "analyse", e) }
            finally { enCours = false; changer() }
        }
        changer()
    }

    @JavascriptInterface
    fun jaquette(cle: String) = images.execute {
        val nom = ludo.jeu(cle)?.jaquette
        val data = runCatching { ludo.jaquette(cle) }.getOrNull() ?: return@execute
        if (ludo.jeu(cle)?.jaquette != nom) return@execute // la pochette a changé entre-temps : la page redemandera la bonne
        js("window.retroJaquette&&retroJaquette(${JSONObject.quote(cle)},'data:image/webp;base64,${Base64.encodeToString(data, Base64.NO_WRAP)}')")
    }

    @JavascriptInterface
    fun jouer(cle: String) {
        val j = ludo.jeu(cle) ?: return
        ludo.noter(cle)
        activite.runOnUiThread {
            activite.startActivity(Intent(activite, JeuActivity::class.java).setData(ludo.uri(j))
                .putExtra("fichier", j.fichier).putExtra("taille", j.taille).putExtra("titre", j.titre).putExtra("cle", j.cle).putExtra("console", j.console.id))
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

    fun changer() = js("window.retroChange&&retroChange()")
    fun fermer() { analyse.shutdownNow(); images.shutdownNow() }
    private fun js(code: String) { web.post { if (!activite.isDestroyed) web.evaluateJavascript(code, null) } }

    companion object { const val DEMANDE = 4201 }
}
