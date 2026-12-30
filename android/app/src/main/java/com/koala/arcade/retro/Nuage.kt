package com.koala.arcade.retro

import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.ComponentName
import android.content.Context
import android.os.Build
import android.provider.Settings
import android.util.Log
import com.koala.arcade.BuildConfig
import org.json.JSONObject
import java.io.File
import java.util.concurrent.Executors

/** Synchronisation des sauvegardes côté téléphone : réglage, envoi en arrière-plan, état affiché. */
object Nuage {
    private const val TACHE = 4301
    val file = Executors.newSingleThreadExecutor()
    @Volatile var enCours = false; private set
    @Volatile var erreur = ""; private set
    @Volatile var conflits: Set<String> = emptySet(); private set
    /** Jeu ouvert : ses fichiers ne doivent plus être remplacés. */
    @Volatile var enJeu: String? = null
    /** Prévient la page ouverte. */
    @Volatile var change: (() -> Unit)? = null

    private fun reglage(c: Context) = File(File(c.noBackupFilesDir, "retro").apply { mkdirs() }, "synchro.json")
    private fun lire(c: Context) = runCatching { JSONObject(reglage(c).readText()) }.getOrNull()
    fun actif(c: Context) = reglage(c).exists()
    fun code(c: Context) = lire(c)?.optString("code") ?: ""
    fun fin(c: Context) = lire(c)?.optLong("fin") ?: 0L

    fun lier(c: Context, code: String) {
        val a = Synchro.acces(code)
        oublier(c)
        Fichiers.ecrire(reglage(c), JSONObject().put("code", code).put("id", a.id).put("cle", Synchro.hex(a.cle)).toString().toByteArray())
    }

    /** Arrête la synchro sur cet appareil ; ses parties restent en place. */
    fun oublier(c: Context) { reglage(c).delete(); memoire(c).listFiles()?.forEach { it.delete() }; conflits = emptySet(); erreur = "" }

    private fun memoire(c: Context) = File(c.noBackupFilesDir, "retro/synchro").apply { mkdirs() }

    /** Nom de ce téléphone, montré sur les autres appareils. */
    fun nom(c: Context) = (runCatching { Settings.Global.getString(c.contentResolver, Settings.Global.DEVICE_NAME) }.getOrNull()?.takeIf { it.isNotBlank() } ?: Build.MODEL).take(40)
    fun acces(c: Context): Synchro.Acces? = lire(c)?.let { r -> Synchro.Acces(r.getString("id"), r.getString("cle").chunked(2).map { it.toInt(16).toByte() }.toByteArray()) }

    fun synchro(c: Context): Synchro? {
        val r = lire(c) ?: return null
        val cle = r.getString("cle").chunked(2).map { it.toInt(16).toByte() }.toByteArray()
        val nom = runCatching { Settings.Global.getString(c.contentResolver, Settings.Global.DEVICE_NAME) }.getOrNull()?.takeIf { it.isNotBlank() } ?: Build.MODEL
        return Synchro(BuildConfig.SYNCHRO, Synchro.Acces(r.getString("id"), cle), nom.take(40), { k -> Fichiers.partie(c, k) }, memoire(c), File(c.noBackupFilesDir, "retro/secours").apply { mkdirs() })
    }

    /** [recevoir] : aussi récupérer les parties des autres appareils (seulement quand aucun jeu n'est ouvert). */
    fun tout(c: Context, recevoir: Boolean, recu: (String, Long) -> Unit = { _, _ -> }): Boolean {
        val s = synchro(c) ?: return true
        enCours = true; change?.invoke()
        val litiges = HashSet<String>()
        try {
            var n = 0; var m = 0
            if (recevoir) s.distantes().forEach { d -> when (s.recevoir(d.cle, d) { enJeu != d.cle }) { Synchro.Resultat.CONFLIT -> litiges += d.cle; Synchro.Resultat.RECU -> { n++; recu(d.cle, d.date) }; else -> {} } }
            Fichiers.parties(c).filter { it !in litiges }.forEach { k -> when (s.envoyer(k)) { Synchro.Resultat.CONFLIT -> litiges += k; Synchro.Resultat.ENVOYE -> m++; else -> {} } }
            conflits = litiges; erreur = ""
            lire(c)?.let { Fichiers.ecrire(reglage(c), it.put("fin", System.currentTimeMillis()).toString().toByteArray()) }
            Log.i("KoalaRetro", "SYNCHRO recues=$n envoyees=$m conflits=${litiges.size}")
            return true
        } catch (e: Exception) {
            erreur = e.message?.takeIf { it.startsWith("Accès") || it.startsWith("Réponse") } ?: "Pas de connexion"
            Log.e("KoalaRetro", "synchro", e)
            return false
        } finally { enCours = false; change?.invoke() }
    }

    fun regle(cle: String) { conflits = conflits - cle }

    /** Demandé en quittant un jeu : l'envoi part tout de suite, ou dès que le réseau revient, même appli fermée. */
    fun programmer(c: Context) {
        if (!actif(c)) return
        val js = c.getSystemService(JobScheduler::class.java) ?: return
        fun b() = JobInfo.Builder(TACHE, ComponentName(c, SynchroService::class.java)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setBackoffCriteria(10_000, JobInfo.BACKOFF_POLICY_LINEAR)
        val ok = Build.VERSION.SDK_INT >= 31 && runCatching { js.schedule(b().setExpedited(true).build()) }.getOrNull() == JobScheduler.RESULT_SUCCESS
        if (!ok) runCatching { js.schedule(b().build()) }
    }
}

class SynchroService : JobService() {
    override fun onStartJob(p: JobParameters): Boolean {
        Nuage.file.execute { val ok = Nuage.tout(applicationContext, false); jobFinished(p, !ok) }
        return true
    }
    override fun onStopJob(p: JobParameters) = true
}
