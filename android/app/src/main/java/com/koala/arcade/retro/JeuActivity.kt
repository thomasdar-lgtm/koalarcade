package com.koala.arcade.retro

import android.app.Activity
import android.content.Context
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.LayerDrawable
import android.graphics.drawable.StateListDrawable
import android.os.Build
import android.net.Uri
import android.os.Bundle
import android.os.Process
import android.os.SystemClock
import android.util.Log
import android.view.Gravity
import android.view.InputDevice
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.lifecycleScope
import com.koala.arcade.R
import com.swordfish.libretrodroid.GLRetroView
import com.swordfish.libretrodroid.GLRetroViewData
import com.swordfish.libretrodroid.LibretroDroid
import com.swordfish.libretrodroid.ShaderConfig
import com.swordfish.libretrodroid.Variable
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * L'écran de jeu. Il tourne dans son propre processus : si un moteur plante, Koalarcade reste ouvert.
 * [cycle] pilote le moteur : en pause dès que le menu s'ouvre ou que l'appli passe derrière.
 */
class JeuActivity : Activity(), LifecycleOwner {
    private val cycle = LifecycleRegistry(this)
    override val lifecycle: Lifecycle get() = cycle

    private lateinit var console: Console
    private lateinit var cle: String
    private lateinit var racine: FrameLayout
    private lateinit var manette: Manette
    private val prefs by lazy { getSharedPreferences("retro_jeu", Context.MODE_PRIVATE) }
    val noir by lazy { resources.getFont(R.font.raleway_black) }
    val gras by lazy { resources.getFont(R.font.raleway_bold) }
    val dp by lazy { resources.displayMetrics.density }

    private var jeu: GLRetroView? = null
    private var menu: View? = null
    private var auPremierPlan = false
    private var pret = false          // la partie est chargée : on peut sauvegarder sans rien écraser
    private var rapide = false
    private var parManette = false    // une manette a servi en dernier : boutons tactiles cachés
    private var dernierePile: ByteArray? = null
    private val tenues = HashMap<Int, Set<Int>>()
    private var gachetteD = false
    private var panneau: PanneauCodes? = null
    private var sections: List<Codes.Section>? = null // codes connus pour ce jeu, cherchés à la première ouverture
    var codes = emptyList<Codes.Actif>(); private set
    var codesEnAttente = false; private set
    /** La partie telle qu'elle était avant le premier code allumé. */
    val avantCodes by lazy { java.io.File(java.io.File(noBackupFilesDir, "retro/avant").apply { mkdirs() }, "$cle.etat") }
    private var gachetteG = false

    override fun onCreate(saved: Bundle?) {
        super.onCreate(saved)
        console = Console.parId(intent.getStringExtra("console")) ?: return finish()
        cle = intent.getStringExtra("cle") ?: return finish()
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        if (Build.VERSION.SDK_INT >= 28) window.attributes = window.attributes.apply { layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES }
        if (Build.VERSION.SDK_INT >= 30) window.setDecorFitsSystemWindows(false)
        racine = FrameLayout(this).apply { setBackgroundColor(0xFF05060F.toInt()) }
        manette = Manette(this, console, ::envoyer, { if (it == Manette.MENU) ouvrirMenu() else accelerer(!rapide) },
            { x, y -> jeu?.sendMotionEvent(GLRetroView.MOTION_SOURCE_ANALOG_LEFT, x, y) }, { x, y -> jeu?.sendMotionEvent(GLRetroView.MOTION_SOURCE_POINTER, x, y) })
        manette.ratioCouche = ratioCouche()
        manette.vibrer = prefs.getBoolean("vibrer", true)
        racine.addView(manette)
        racine.addOnLayoutChangeListener { _, l, t, r, b, ol, ot, or, ob -> if (r - l != or - ol || b - t != ob - ot) racine.post(::placer) }
        setContentView(racine)
        cycle.currentState = Lifecycle.State.CREATED
        lifecycleScope.launch {
            val chemin = withContext(Dispatchers.IO) { runCatching { copier() }.onFailure { Log.e(TAG, "copie", it) }.getOrNull() }
            val pile = withContext(Dispatchers.IO) { Fichiers.pile(this@JeuActivity, cle).takeIf { it.exists() }?.readBytes() }
            if (chemin != null && console == Console.PSP) withContext(Dispatchers.IO) { runCatching { CartePSP.systeme(this@JeuActivity); CartePSP.preparer(CartePSP.carte(this@JeuActivity, cle), Fichiers.pile(this@JeuActivity, cle)) }.onFailure { Log.e(TAG, "carte PSP", it) } }
            if (chemin == null) echec(raison ?: if (Fichiers.enLigne(intent.data)) "Téléchargement impossible, vérifie la connexion" else "Fichier du jeu introuvable") else lancer(chemin, pile)
        }
    }

    private class Refus(m: String) : java.io.IOException(m)
    private var raison: String? = null // pourquoi le jeu n'a pas pu être préparé, quand on le sait

    private fun copier(): String? {
        if (console.trois && !Build.SUPPORTED_ABIS[0].startsWith("x86") && (getSystemService(Context.ACTIVITY_SERVICE) as android.app.ActivityManager).deviceConfigurationInfo.reqGlEsVersion < 0x30002) {
            raison = "Cet appareil ne peut pas faire tourner la 3DS (il lui manque OpenGL ES 3.2)"; return null
        }
        val uri = intent.data ?: return null
        val nom = intent.getStringExtra("fichier") ?: return null
        if (Fichiers.enLigne(uri) || console.gros) return telecharger(uri, nom)
        val f = Fichiers.jeu(this, "$cle.${console.id}")
        f.parentFile?.listFiles()?.forEach { if (it != f) it.delete() }
        if (f.length() > 0 && prefs.getString("copie", "") == cle) return f.path
        prefs.edit().remove("copie").commit()
        Fichiers.lireJeu(this, uri, nom) { _, _, flux -> f.outputStream().use { flux.copyTo(it, 1 shl 16) } } ?: return null
        prefs.edit().putString("copie", cle).commit()
        return f.path
    }

    /** Jeu d'un dossier en ligne : téléchargé la première fois, puis gardé sur l'appareil. */
    private fun telecharger(uri: Uri, nom: String): String? {
        val f = Fichiers.telecharge(this, cle, console)
        if (f.length() > 0) { Log.i(TAG, "DEJA LA $cle"); return f.path }
        val total = intent.getLongExtra("taille", 0)
        val verbe = if (Fichiers.enLigne(uri)) "Téléchargement du jeu…" else "Préparation du jeu…"
        if (total > 0 && f.parentFile!!.usableSpace < total + (300L shl 20)) { raison = "Pas assez de place : il faut ${poids(total)} libres pour ce jeu"; return null }
        val attente = texte(verbe, gras, 15f).apply { setTextColor(-1); setBackgroundColor(0xE6101638.toInt()); setPadding(px(22), px(14), px(22), px(14)) }
        runOnUiThread { racine.addView(attente, FrameLayout.LayoutParams(-2, -2, Gravity.CENTER)) }
        val tmp = java.io.File(f.path + ".tmp")
        try {
            Fichiers.lireJeu(this, uri, nom) { _, _, flux ->
                tmp.outputStream().use { s ->
                    val b = ByteArray(1 shl 16); var fait = 0L; var dit = -1; var vu = !console.gros
                    while (true) {
                        val n = flux.read(b); if (n < 0) break
                        if (isFinishing) throw java.io.IOException("abandon")
                        s.write(b, 0, n); fait += n
                        // Inutile de télécharger des gigaoctets pour rien : le début du fichier dit déjà si le jeu est chiffré.
                        if (!vu && fait > 0x9000) { vu = true; val d = tmp.inputStream().use { it.readNBytes2(0x9000) }; if (console == Console.PSP) CartePSP.refus(nom, d)?.let { throw Refus(it) } else if (if (console.trois) Fichiers.chiffre(d) else Fichiers.chiffreDS(d)) throw Refus("Ce jeu ${if (console.trois) "3DS" else "DS"} est encore chiffré : il faut une version déchiffrée") }
                        val p = if (total > 0) (fait * 100 / total).toInt().coerceAtMost(100) else 0
                        if (p != dit && total > 0) { dit = p; runOnUiThread { attente.text = "$verbe $p %" } }
                    }
                    s.fd.sync()
                    // Une coupure peut finir le flux sans erreur : un jeu incomplet n'est jamais gardé.
                    if (total > 0 && !nom.endsWith(".zip", true) && fait != total) throw java.io.IOException("incomplet : $fait sur $total")
                }
            } ?: return null
            if (console == Console.PSP && CartePSP.playstation(tmp)) throw Refus("Ce fichier contient un jeu PlayStation, pas un jeu PSP")
            if (!tmp.renameTo(f)) return null
            Log.i(TAG, "TELECHARGE $cle ${f.length()}")
            return f.path
        } catch (e: Refus) { raison = e.message; return null } finally { tmp.delete(); runOnUiThread { racine.removeView(attente) } }
    }

    private fun lancer(chemin: String, pile: ByteArray?) {
        val data = GLRetroViewData(this).apply {
            coreFilePath = applicationInfo.nativeLibraryDir + "/" + console.moteur
            gameFilePath = chemin
            systemDirectory = if (console.trois) Fichiers.console3ds(this@JeuActivity).path else Fichiers.jeu(this@JeuActivity, "").path
            savesDirectory = systemDirectory
            if (console == Console.PSP) { systemDirectory = CartePSP.systeme(this@JeuActivity).path; savesDirectory = CartePSP.carte(this@JeuActivity, cle).path }
            else saveRAMState = pile
            shader = image()
            variables = couleurs()
            rumbleEventsEnabled = false
        }
        dernierePile = pile
        val v = GLRetroView(this, data)
        v.isFocusable = false
        cycle.addObserver(v)
        jeu = v
        racine.addView(v, 0)
        placer()
        cadence()
        disposee = disposition()
        if (console.graphique) { lifecycleScope.launch { v.getGLRetroEvents().collect { if (it is GLRetroView.GLRetroEvents.FrameRendered) dessinees++ } } }
        lifecycleScope.launch { v.getGLRetroErrors().collect { echec(if (console.trois) "Ce jeu ne démarre pas : fichier abîmé, chiffré, ou d'un format non géré" else "Ce jeu ne démarre pas (erreur $it)") } }
        lifecycleScope.launch {
            v.getGLRetroEvents().first { it is GLRetroView.GLRetroEvents.FrameRendered }
            if (console.graphique) {
                reprendre3ds(v)
                while (console == Console.PSP && isActive) { delay(15000); if (auPremierPlan && menu == null) ecrirePile() }
                return@launch
            }
            val auto = withContext(Dispatchers.IO) { Fichiers.etat(this@JeuActivity, cle, 0).takeIf { it.exists() && !depassee(it) }?.readBytes() }
            if (auto != null) {
                var ok = false
                for (i in 0 until 8) { ok = v.unserializeState(auto); if (ok) break; delay(80) }
                dire(if (ok) "Partie reprise" else "Reprise impossible, départ depuis la sauvegarde du jeu")
            }
            pret = true
            codes = Codes.lire(this@JeuActivity, cle)
            if (codes.any { it.actif }) { poserCodes(); dire(if (codesEnAttente) "Codes en attente : entre dans une maison ou sors-en" else "Codes de triche allumés") }
            Log.i(TAG, "PRET $cle reprise=${auto != null}")
            // La pile de la cartouche est aussi écrite en cours de partie, au cas où le téléphone s'éteindrait.
            while (isActive) { delay(15000); if (auPremierPlan && menu == null) ecrirePile() }
        }
        lifecycleScope.launch {
            // Certains codes attendent que le jeu ait rangé ses données au bon endroit.
            while (isActive) { delay(2000); if (codesEnAttente && auPremierPlan && menu == null) { poserCodes(); if (!codesEnAttente) dire("Codes de triche allumés") } }
        }
    }

    // ---- 3DS et PSP : états lourds, faits seulement pendant que le jeu tourne (en pause, la carte graphique n'est plus à lui) ----

    private suspend fun reprendre3ds(v: GLRetroView) {
        val f = Fichiers.etat(this, cle, 0)
        // Si la reprise précédente a fait tomber le moteur, on ne retombe pas dans le même trou.
        val tombe = prefs.getString("reprise3ds", "") == cle
        if (tombe) { f.renameTo(java.io.File(f.path + ".casse")); prefs.edit().remove("reprise3ds").commit() }
        val auto = withContext(Dispatchers.IO) { f.takeIf { it.exists() && !depassee(it) }?.readBytes() }
        if (auto != null) {
            attendre("Reprise de la partie…") {
                images(if (console == Console.PSP) 60 else 20)
                prefs.edit().putString("reprise3ds", cle).commit()
                val ok = withContext(Dispatchers.IO) { v.unserializeState(auto) }
                images(20)
                prefs.edit().remove("reprise3ds").commit()
                dire(if (ok) "Partie reprise" else "Reprise impossible, départ depuis la sauvegarde du jeu")
            }
        } else if (tombe) dire("La reprise a échoué la dernière fois : départ depuis la sauvegarde du jeu")
        pret = true
        Log.i(TAG, "PRET $cle reprise=${auto != null}")
    }

    private var dessinees = 0L
    private suspend fun images(n: Int) { val but = dessinees + n; for (i in 0 until 400) { if (dessinees >= but) return; delay(25) } }

    private suspend fun attendre(message: String, travail: suspend () -> Unit) {
        val vue = texte(message, gras, 15f).apply { setTextColor(-1); setBackgroundColor(0xE6101638.toInt()); setPadding(px(22), px(14), px(22), px(14)); isClickable = true }
        racine.addView(vue, FrameLayout.LayoutParams(-2, -2, Gravity.CENTER))
        occupe = true
        try { travail() } finally { occupe = false; racine.removeView(vue) }
    }
    private var occupe = false

    /** Ferme le menu, laisse le jeu reprendre la main, puis travaille avec lui. */
    private fun enJeu(message: String, travail: suspend (GLRetroView) -> Unit) {
        val v = jeu ?: return
        if (occupe) return
        fermerMenu()
        lifecycleScope.launch { attendre(message) { images(4); travail(v) } }
    }

    private fun quitter() {
        if (!console.graphique || !pret) return finish()
        enJeu("Sauvegarde…") { v ->
            if (console == Console.PSP) ecrirePile() // avant l'état, pour qu'elle ne paraisse pas plus récente que lui
            val ok = withContext(Dispatchers.IO) { runCatching { v.serializeState().takeIf { it.isNotEmpty() }?.let { Fichiers.ecrire(Fichiers.etat(this@JeuActivity, cle, 0), it); it.size } }.getOrNull() }
            Log.i(TAG, "SAUVE $cle taille=$ok")
            finish()
        }
    }

    private fun reglages3ds(): Array<Variable> = arrayOf(
        // Le téléphone virtuel des essais n'a pas OpenGL ES 3.2, que demande ce moteur : il dessine sans carte graphique.
        Variable("citra_graphics_api", if (Build.SUPPORTED_ABIS[0].startsWith("x86")) "Software" else "OpenGL"),
        Variable("citra_use_libretro_save_path", "LibRetro Default"), Variable("citra_use_virtual_sd", "enabled"), Variable("citra_use_disk_shader_cache", "enabled"),
        Variable("citra_language_value", "French"), Variable("citra_region_value", "Auto"), Variable("citra_is_new_3ds", "New 3DS"),
        Variable("citra_analog_function", "c_stick"), Variable("citra_enable_touch_touchscreen", "enabled"), Variable("citra_enable_mouse_touchscreen", "disabled"),
        Variable("citra_resolution_factor", (prefs.getInt("finesse3ds", 1) + 1).toString()),
        Variable("citra_large_screen_proportion", "2.50"), Variable("citra_layout_option", disposition()),
    )
    private fun reglagesPSP(): Array<Variable> = arrayOf(
        Variable("ppsspp_language", "French"), Variable("ppsspp_button_preference", "Cross"), Variable("ppsspp_cpu_core", "JIT"), Variable("ppsspp_backend", "opengl"),
        Variable("ppsspp_internal_resolution", FINESSE_PSP[prefs.getInt("finessePSP", 1)]), Variable("ppsspp_frame_duplication", "enabled"),
        Variable("ppsspp_enable_wlan", "disabled"),
    )
    private fun disposition(): String {
        val debout = racine.width <= racine.height; val cote = prefs.getInt("ecrans", 0) == 1
        return if (console.trois) (if (debout) "default" else if (cote) "side_by_side" else "large_screen") else if (debout) "top-bottom" else if (cote) "left-right" else "hybrid-top"
    }
    private fun ratioCouche() = if (console == Console.PSP) console.ratio else if (prefs.getInt("ecrans", 0) != 1) 2f else if (console.trois) 3f else 8f / 3

    private fun reglagesDS(): Array<Variable> = arrayOf(
        Variable("melonds_boot_mode", "direct"), Variable("melonds_console_mode", "ds"), Variable("melonds_sysfile_mode", "builtin"), Variable("melonds_firmware_language", "fr"),
        Variable("melonds_render_mode", "software"), Variable("melonds_threaded_renderer", "enabled"), Variable("melonds_jit_enable", if (prefs.getBoolean("jitDS", false)) "enabled" else "disabled"),
        Variable("melonds_touch_mode", "touch"), Variable("melonds_show_cursor", "disabled"), Variable("melonds_homebrew_sdcard", "disabled"), Variable("melonds_dsi_sdcard", "disabled"),
        Variable("melonds_show_current_layout", "disabled"), Variable("melonds_show_mic_state", "disabled"), Variable("melonds_show_camera_state", "disabled"), Variable("melonds_show_bios_warnings", "disabled"),
        Variable("melonds_show_sensor_reading", "disabled"), Variable("melonds_show_unsupported_features", "disabled"),
        Variable("melonds_hybrid_ratio", "2"), Variable("melonds_hybrid_small_screen", "one"), Variable("melonds_number_of_screen_layouts", "1"), Variable("melonds_screen_layout1", disposition()),
    )

    /** Sur DS, seule la sauvegarde du jeu voyage entre les appareils : si elle est plus récente que la reprise gardée ici, c'est elle qui compte. */
    private fun depassee(auto: java.io.File) = (console == Console.NDS || console == Console.PSP) && Fichiers.pile(this, cle).lastModified() > auto.lastModified() + 2000
    private var disposee = ""
    private fun disposer() { val d = disposition(); if (disposee != d) { disposee = d; jeu?.updateVariables(Variable(if (console.trois) "citra_layout_option" else "melonds_screen_layout1", d)) } }

    private fun poids(o: Long) = if (o >= 1L shl 30) "%.1f Go".format(Locale.FRANCE, o / 1073741824.0) else "${o shr 20} Mo"

    // ---- cycle de vie ----

    private fun cadence() {
        if (cycle.currentState == Lifecycle.State.DESTROYED) return
        cycle.currentState = when {
            !auPremierPlan -> Lifecycle.State.CREATED
            menu != null -> Lifecycle.State.STARTED
            else -> Lifecycle.State.RESUMED
        }
    }

    override fun onResume() { super.onResume(); auPremierPlan = true; cacherBarres(); cadence() }

    override fun onPause() {
        manette.relacher(); lacherTout()
        relaches.values.toList().forEach { racine.removeCallbacks(it); it.run() }
        sauverTout()
        auPremierPlan = false
        cadence()
        super.onPause()
    }

    override fun onDestroy() {
        if (cycle.currentState != Lifecycle.State.INITIALIZED) cycle.currentState = Lifecycle.State.DESTROYED
        super.onDestroy()
        if (isFinishing) Process.killProcess(Process.myPid()) // moteur neuf à chaque partie
    }

    override fun onWindowFocusChanged(focus: Boolean) { super.onWindowFocusChanged(focus); if (focus) cacherBarres() }
    override fun onConfigurationChanged(n: Configuration) { super.onConfigurationChanged(n); racine.post(::placer); if (menu != null) { val c = panneau != null; fermerMenu(); ouvrirMenu(); if (c) racine.post(::ouvrirCodes) } }

    @Suppress("DEPRECATION")
    private fun cacherBarres() {
        if (Build.VERSION.SDK_INT >= 30) window.insetsController?.let {
            it.hide(WindowInsets.Type.systemBars())
            it.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        } else window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or
            View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
    }

    private fun placer() {
        val l = racine.width; val h = racine.height
        if (l == 0 || h == 0) return
        val d = if (Build.VERSION.SDK_INT >= 28) racine.rootWindowInsets?.displayCutout else null
        val zone = manette.placer(l, h, d?.safeInsetTop ?: 0, d?.safeInsetBottom ?: 0, d?.safeInsetLeft ?: 0, d?.safeInsetRight ?: 0)
        manette.visibility = if (parManette) View.GONE else View.VISIBLE
        if (console.deux) disposer()
        jeu?.layoutParams = if (parManette) FrameLayout.LayoutParams(l, h)
        else FrameLayout.LayoutParams(zone.width().toInt(), zone.height().toInt()).apply { leftMargin = zone.left.toInt(); topMargin = zone.top.toInt() }
    }

    // ---- sauvegardes ----

    private fun ecrirePile() {
        val v = jeu ?: return
        if (!pret) return
        val p = if (console == Console.PSP) {
            // Un jeu écrit ses sauvegardes en plusieurs fichiers : on attend qu'il ait fini.
            val carte = CartePSP.carte(this, cle)
            if (System.currentTimeMillis() - CartePSP.date(carte) < 2500 && auPremierPlan && !isFinishing && !occupe && menu == null) return
            CartePSP.emballer(carte)
        } else v.serializeSRAM()
        if (p.isEmpty() || dernierePile?.contentEquals(p) == true) return
        Fichiers.ecrire(Fichiers.pile(this, cle), p)
        dernierePile = p
    }

    private fun sauverTout() {
        val v = jeu ?: return
        if (!pret) return
        runCatching {
            ecrirePile()
            if (!console.trois && (console != Console.PSP || (menu == null && !occupe && !isFinishing))) v.serializeState().takeIf { it.isNotEmpty() }?.let { Fichiers.ecrire(Fichiers.etat(this, cle, 0), it) }
            Log.i(TAG, "SAUVE $cle")
            Nuage.programmer(this)
        }.onFailure { Log.e(TAG, "sauvegarde", it) }
    }

    private fun sauver(n: Int) {
        if (console.graphique) { if (pret) enJeu("Sauvegarde…") { v ->
            val ok = withContext(Dispatchers.IO) { runCatching { v.serializeState().takeIf { it.isNotEmpty() }?.also { Fichiers.ecrire(Fichiers.etat(this@JeuActivity, cle, n), it) } != null }.getOrDefault(false) }
            dire(if (ok) "Partie sauvegardée ($n)" else "Sauvegarde impossible")
        }; return }
        val data = if (pret) jeu?.serializeState() else null
        if (data == null || data.isEmpty()) return dire("Sauvegarde impossible")
        Fichiers.ecrire(Fichiers.etat(this, cle, n), data)
        fermerMenu(); dire("Partie sauvegardée ($n)")
    }

    private fun charger(n: Int) {
        val f = Fichiers.etat(this, cle, n)
        if (console.graphique) { if (pret) enJeu("Chargement…") { v ->
            val ok = withContext(Dispatchers.IO) { runCatching { f.exists() && v.unserializeState(f.readBytes()) }.getOrDefault(false) }
            dire(if (ok) "Partie chargée ($n)" else "Chargement impossible")
        }; return }
        val ok = f.exists() && jeu?.unserializeState(f.readBytes()) == true
        fermerMenu(); dire(if (ok) "Partie chargée ($n)" else "Chargement impossible")
    }

    // ---- codes de triche ----

    fun largeur() = racine.width
    /** Place prise par l'encoche et les bords arrondis, en haut et en bas. */
    fun marges(): Pair<Int, Int> { val d = if (Build.VERSION.SDK_INT >= 28) racine.rootWindowInsets?.displayCutout else null; return (d?.safeInsetTop ?: 0) to (d?.safeInsetBottom ?: 0) }

    /** Repart toujours de zéro : le moteur n'a pas d'autre façon d'éteindre un code. */
    private fun poserCodes() {
        val v = jeu ?: return
        val (liste, attente) = Codes.aPoser(console, codes) { v.serializeState() }
        codesEnAttente = attente
        v.queueEvent {
            runCatching { LibretroDroid.resetCheat(); liste.forEachIndexed { i, c -> LibretroDroid.setCheat(i, true, c) } }.onFailure { Log.e(TAG, "codes", it) }
            Log.i(TAG, "CODES ${liste.size} attente=$attente")
        }
    }

    private fun changerCodes(l: List<Codes.Actif>) {
        if (codes.none { it.actif } && l.any { it.actif }) jeu?.serializeState()?.takeIf { it.isNotEmpty() }?.let { runCatching { Fichiers.ecrire(avantCodes, it) } }
        codes = l
        Codes.noter(this, cle, l)
        poserCodes()
        panneau?.suivre()
    }

    fun basculer(c: Codes.Actif) {
        if (!pret) return
        // Deux codes qui remplissent la même case se disputeraient : le dernier choisi l'emporte.
        val case = c.nom.substringBefore(" : ").takeIf { x -> console != Console.NDS && !c.actif && !c.main && x != c.nom && CASES.any { x.startsWith(it) } }
        val reste = codes.filter { it.code != c.code && !(console == Console.NDS && !c.actif && !it.main && Codes.rivaux(it.code, c.code)) && (case == null || it.main || it.nom.substringBefore(" : ") != case) }
        val attendait = codesEnAttente
        changerCodes(if (!c.actif) reste + c.copy(actif = true) else if (c.main) reste + c.copy(actif = false) else reste)
        if (codesEnAttente && !attendait) dire("Entre dans une maison ou sors-en : le code démarrera tout seul")
    }

    fun eteindreCodes() { changerCodes(codes.mapNotNull { if (it.main) it.copy(actif = false) else null }); panneau?.rafraichir() }
    fun ajouterCode(nom: String, code: String, ancien: Codes.Actif?) = changerCodes(codes.filter { it.code != code && it.code != ancien?.code } + Codes.Actif(nom, code, ancien?.actif ?: true, true))
    fun supprimerCode(c: Codes.Actif) = changerCodes(codes.filter { it.code != c.code })

    private var sur = false
    fun revenirAvantCodes() {
        if (!sur) { sur = true; racine.postDelayed({ sur = false }, 4000); return dire("Touche encore : ce que tu as joué depuis sera perdu") }
        eteindreCodes()
        val ok = avantCodes.exists() && jeu?.unserializeState(avantCodes.readBytes()) == true
        if (ok) avantCodes.delete()
        fermerMenu(); dire(if (ok) "Partie d'avant les codes reprise, codes éteints" else "Reprise impossible")
    }

    private fun ouvrirCodes() {
        val vue = menu ?: return
        val connus = sections
        if (connus == null) {
            lifecycleScope.launch {
                sections = withContext(Dispatchers.IO) {
                    runCatching {
                        val f = if (Fichiers.enLigne(intent.data) || console.deux) Fichiers.telecharge(this@JeuActivity, cle, console) else Fichiers.jeu(this@JeuActivity, "$cle.${console.id}")
                        val (exact, marque) = Codes.identifier(this@JeuActivity, console, f)
                        val noms = listOfNotNull(intent.getStringExtra("fichier")?.substringBeforeLast('.'), intent.getStringExtra("titre"), intent.getStringExtra("jaquette"))
                        Codes.depuis(this@JeuActivity, console).pour(exact, noms, marque).also { l -> Log.i(TAG, "TROUVES ${l.sumOf { it.codes.size }} exact=$exact marque=$marque versions=${l.map { it.version + if (it.sure) "*" else "" }}") }
                    }.onFailure { Log.e(TAG, "codes", it) }.getOrDefault(emptyList())
                }
                if (menu === vue) ouvrirCodes()
            }
            return
        }
        racine.removeView(vue)
        val p = PanneauCodes(this, console, connus)
        panneau = p; menu = p
        racine.addView(p, FrameLayout.LayoutParams(-1, -1))
    }

    fun fermerCodes() { fermerMenu(); ouvrirMenu() }

    // ---- commandes ----

    private val debuts = HashMap<Int, Long>()
    private val relaches = HashMap<Int, Runnable>()

    /** Un appui dure au moins 50 ms dans le jeu : même très bref, il ne peut pas tomber entre deux images. */
    private fun envoyer(code: Int, appui: Boolean) {
        val attente = relaches.remove(code)?.also { racine.removeCallbacks(it); it.run() }
        if (appui) { debuts[code] = SystemClock.uptimeMillis(); jeu?.sendKeyEvent(KeyEvent.ACTION_DOWN, code); return }
        if (attente != null) return
        val reste = 50 - (SystemClock.uptimeMillis() - (debuts[code] ?: 0))
        val fin = Runnable { relaches.remove(code); jeu?.sendKeyEvent(KeyEvent.ACTION_UP, code) }
        if (reste <= 0) fin.run() else { relaches[code] = fin; racine.postDelayed(fin, reste) }
    }

    /** Plusieurs commandes de la manette (croix, stick) peuvent tenir la même direction : on ne relâche qu'à la dernière. */
    private fun tenir(source: Int, codes: Set<Int>) {
        val avant = tenues.values.flatten().toSet()
        if (codes.isEmpty()) tenues.remove(source) else tenues[source] = codes
        val apres = tenues.values.flatten().toSet()
        (avant - apres).forEach { envoyer(it, false) }
        (apres - avant).forEach { envoyer(it, true) }
    }

    private fun lacherTout() { tenues.values.flatten().toSet().forEach { envoyer(it, false) }; tenues.clear() }

    private fun accelerer(on: Boolean) {
        rapide = on
        manette.rapide = on
        jeu?.audioEnabled = !on
        jeu?.frameSpeed = if (on) prefs.getInt("vitesse", 3) else 1
    }

    private fun utiliserManette(on: Boolean) { if (parManette != on) { parManette = on; manette.relacher(); placer() } }

    override fun dispatchTouchEvent(e: MotionEvent): Boolean {
        if (e.actionMasked == MotionEvent.ACTION_DOWN && parManette && menu == null) { utiliserManette(false); return true }
        return super.dispatchTouchEvent(e)
    }

    override fun dispatchKeyEvent(e: KeyEvent): Boolean {
        val code = e.keyCode
        val bas = e.action == KeyEvent.ACTION_DOWN
        val deManette = e.isFromSource(InputDevice.SOURCE_GAMEPAD) || e.isFromSource(InputDevice.SOURCE_JOYSTICK) || KeyEvent.isGamepadButton(code)
        if (menu != null) {
            if (code == KeyEvent.KEYCODE_BUTTON_L2 || code == KeyEvent.KEYCODE_BUTTON_MODE) { if (bas && e.repeatCount == 0) fermerMenu(); return true }
            return super.dispatchKeyEvent(e)
        }
        val inverse = e.device?.vendorId == NINTENDO != prefs.getBoolean("inverser", false)
        val cible = when (code) {
            // Position physique : le bouton du bas est B, celui de droite A, celui de gauche Y, celui du haut X. Avec deux boutons, X et Y doublent les autres.
            KeyEvent.KEYCODE_BUTTON_A -> if (inverse) KeyEvent.KEYCODE_BUTTON_A else KeyEvent.KEYCODE_BUTTON_B
            KeyEvent.KEYCODE_BUTTON_B -> if (inverse) KeyEvent.KEYCODE_BUTTON_B else KeyEvent.KEYCODE_BUTTON_A
            KeyEvent.KEYCODE_BUTTON_X -> if (console.losange || console.six) (if (inverse) KeyEvent.KEYCODE_BUTTON_X else KeyEvent.KEYCODE_BUTTON_Y) else if (inverse) KeyEvent.KEYCODE_BUTTON_A else KeyEvent.KEYCODE_BUTTON_B
            KeyEvent.KEYCODE_BUTTON_Y -> if (console.losange || console.six) (if (inverse) KeyEvent.KEYCODE_BUTTON_Y else KeyEvent.KEYCODE_BUTTON_X) else if (inverse) KeyEvent.KEYCODE_BUTTON_B else KeyEvent.KEYCODE_BUTTON_A
            KeyEvent.KEYCODE_BUTTON_START, KeyEvent.KEYCODE_BUTTON_SELECT, KeyEvent.KEYCODE_BUTTON_L1, KeyEvent.KEYCODE_BUTTON_R1,
            KeyEvent.KEYCODE_DPAD_UP, KeyEvent.KEYCODE_DPAD_DOWN, KeyEvent.KEYCODE_DPAD_LEFT, KeyEvent.KEYCODE_DPAD_RIGHT -> code
            KeyEvent.KEYCODE_BUTTON_L2, KeyEvent.KEYCODE_BUTTON_MODE -> { if (bas && e.repeatCount == 0) ouvrirMenu(); return true }
            KeyEvent.KEYCODE_BUTTON_R2 -> { if (e.repeatCount == 0) accelerer(bas); return true }
            KeyEvent.KEYCODE_BACK -> if (deManette) return true else return super.dispatchKeyEvent(e)
            else -> return super.dispatchKeyEvent(e)
        }
        if (bas) utiliserManette(true)
        if (e.repeatCount == 0) tenir(code, if (bas) setOf(cible) else emptySet())
        return true
    }

    override fun dispatchGenericMotionEvent(e: MotionEvent): Boolean {
        if (menu != null || !e.isFromSource(InputDevice.SOURCE_JOYSTICK) || e.action != MotionEvent.ACTION_MOVE) return super.dispatchGenericMotionEvent(e)
        fun directions(ax: Int, ay: Int, seuil: Float): Set<Int> {
            val x = e.getAxisValue(ax); val y = e.getAxisValue(ay)
            return buildSet {
                if (x < -seuil) add(KeyEvent.KEYCODE_DPAD_LEFT); if (x > seuil) add(KeyEvent.KEYCODE_DPAD_RIGHT)
                if (y < -seuil) add(KeyEvent.KEYCODE_DPAD_UP); if (y > seuil) add(KeyEvent.KEYCODE_DPAD_DOWN)
            }
        }
        if (console.stick) {
            // Le stick de la manette est celui de la console, l'autre le petit stick de la 3DS ; la croix reste la croix.
            fun axe(a: Int) = e.getAxisValue(a).let { if (kotlin.math.abs(it) < 0.12f) 0f else it }
            jeu?.sendMotionEvent(GLRetroView.MOTION_SOURCE_ANALOG_LEFT, axe(MotionEvent.AXIS_X), axe(MotionEvent.AXIS_Y))
            jeu?.sendMotionEvent(GLRetroView.MOTION_SOURCE_ANALOG_RIGHT, axe(MotionEvent.AXIS_Z), axe(MotionEvent.AXIS_RZ))
        }
        val croix = directions(MotionEvent.AXIS_HAT_X, MotionEvent.AXIS_HAT_Y, 0.5f)
        val stick = directions(MotionEvent.AXIS_X, MotionEvent.AXIS_Y, 0.45f)
        if (croix.isNotEmpty() || stick.isNotEmpty()) utiliserManette(true)
        tenir(-10, croix); if (!console.stick) tenir(-11, stick)
        val d = maxOf(e.getAxisValue(MotionEvent.AXIS_RTRIGGER), e.getAxisValue(MotionEvent.AXIS_GAS)) > 0.5f
        val g = maxOf(e.getAxisValue(MotionEvent.AXIS_LTRIGGER), e.getAxisValue(MotionEvent.AXIS_BRAKE)) > 0.5f
        if (d != gachetteD) { gachetteD = d; if (rapide != d) accelerer(d) }
        if (g != gachetteG) { gachetteG = g; if (g) ouvrirMenu() }
        return true
    }

    @Deprecated("Bouton retour")
    @Suppress("OVERRIDE_DEPRECATION")
    override fun onBackPressed() { if (panneau != null) fermerCodes() else if (menu != null) fermerMenu() else ouvrirMenu() }

    // ---- réglages ----

    private fun image(): ShaderConfig = when (prefs.getInt("image", 0)) { 1 -> ShaderConfig.LCD; 2 -> ShaderConfig.CRT; 3 -> ShaderConfig.Default; else -> ShaderConfig.Sharp }

    private fun couleurs(): Array<Variable> = when (console) {
        Console.GB -> when (prefs.getInt("palette", 0)) {
            1 -> arrayOf(Variable("gambatte_gb_colorization", "internal"), Variable("gambatte_gb_internal_palette", "GB - Pocket"))
            2 -> arrayOf(Variable("gambatte_gb_colorization", "internal"), Variable("gambatte_gb_internal_palette", "GB - DMG"))
            else -> arrayOf(Variable("gambatte_gb_colorization", "auto"))
        }
        Console.NES -> arrayOf(Variable("fceumm_aspect", "4:3"))
        Console.SNES -> arrayOf(Variable("snes9x_aspect", "4:3"))
        Console.N3DS -> reglages3ds()
        Console.NDS -> reglagesDS()
        Console.PSP -> reglagesPSP()
        else -> emptyArray()
    }

    // ---- menu ----

    private fun ouvrirMenu() {
        if (menu != null || jeu == null) return
        manette.relacher(); lacherTout()
        if (rapide) accelerer(false)
        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(px(20), px(28), px(20), px(28)) }
        col.addView(texte(intent.getStringExtra("titre") ?: "Jeu", noir, 22f).apply { setPadding(px(4), 0, 0, px(14)) })
        val premier = bouton("Reprendre", true) { fermerMenu() }
        col.addView(premier, ligne())
        col.addView(titre("Sauvegardes"))
        for (n in 1..3) {
            val f = Fichiers.etat(this, cle, n)
            col.addView(LinearLayout(this).apply {
                gravity = Gravity.CENTER_VERTICAL
                addView(texte(if (f.exists()) SimpleDateFormat("d MMM, HH:mm", Locale.FRANCE).format(Date(f.lastModified())) else "Vide", gras, 14f)
                    .apply { if (!f.exists()) setTextColor(GRIS) }, LinearLayout.LayoutParams(0, -2, 1f))
                addView(bouton("Sauver") { sauver(n) }, LinearLayout.LayoutParams(px(96), px(50)))
                addView(bouton("Charger") { charger(n) }.apply { isEnabled = f.exists(); alpha = if (f.exists()) 1f else .35f }, LinearLayout.LayoutParams(px(104), px(50)).apply { leftMargin = px(8) })
            }, ligne(8))
        }
        if (Codes.prise(console)) {
            val n = codes.count { it.actif }
            col.addView(bouton(if (n == 0) "Codes de triche" else if (n == 1) "Codes de triche : 1 allumé" else "Codes de triche : $n allumés") { ouvrirCodes() }, ligne(22))
        }
        col.addView(titre("Réglages"))
        col.addView(choix("Avance rapide", listOf("x2", "x3", "x4", "x6"), listOf(2, 3, 4, 6).indexOf(prefs.getInt("vitesse", 3))) { prefs.edit().putInt("vitesse", listOf(2, 3, 4, 6)[it]).apply() }, ligne())
        col.addView(choix("Image", listOf("Nette", "Écran LCD", "Télé cathodique", "Lissée"), prefs.getInt("image", 0)) { prefs.edit().putInt("image", it).apply(); jeu?.shader = image() }, ligne())
        if (console == Console.GB) col.addView(choix("Couleurs", listOf("Game Boy Color", "Gris", "Vert d'origine"), prefs.getInt("palette", 0)) { prefs.edit().putInt("palette", it).apply(); jeu?.updateVariables(*couleurs()) }, ligne())
        if (console.trois) {
            col.addView(choix("Finesse de l'image", listOf("x1", "x2", "x3", "x4"), prefs.getInt("finesse3ds", 1)) { prefs.edit().putInt("finesse3ds", it).apply(); jeu?.updateVariables(Variable("citra_resolution_factor", (it + 1).toString())) }, ligne())
        }
        if (console == Console.PSP) col.addView(choix("Finesse de l'image", listOf("x1", "x2", "x3", "x4"), prefs.getInt("finessePSP", 1)) { prefs.edit().putInt("finessePSP", it).apply(); jeu?.updateVariables(Variable("ppsspp_internal_resolution", FINESSE_PSP[it])) }, ligne())
        if (console == Console.NDS) col.addView(choix("Accélérateur (au prochain lancement)", listOf("Non", "Oui"), if (prefs.getBoolean("jitDS", false)) 1 else 0) { prefs.edit().putBoolean("jitDS", it == 1).apply() }, ligne())
        if (console.deux) col.addView(choix("Téléphone couché", listOf("Un grand écran", "Côte à côte"), prefs.getInt("ecrans", 0)) { prefs.edit().putInt("ecrans", it).apply(); manette.ratioCouche = ratioCouche(); placer() }, ligne())
        col.addView(choix("Vibration des boutons", listOf("Non", "Oui"), if (manette.vibrer) 1 else 0) { manette.vibrer = it == 1; prefs.edit().putBoolean("vibrer", it == 1).apply() }, ligne())
        col.addView(choix(if (console.six) "Manette : inverser les boutons" else if (console == Console.SMS) "Manette : inverser 1 et 2" else if (console == Console.PSP) "Manette : inverser les boutons" else if (console.losange) "Manette : inverser A/B et X/Y" else "Manette : inverser A et B", listOf("Non", "Oui"), if (prefs.getBoolean("inverser", false)) 1 else 0) { prefs.edit().putBoolean("inverser", it == 1).apply() }, ligne())
        col.addView(texte("Sur une manette : R2 accélère, L2 ouvre ce menu", gras, 12.5f).apply { setTextColor(GRIS); setPadding(px(4), px(10), 0, px(8)) })
        var sur = false
        lateinit var recommencer: TextView
        recommencer = bouton("Recommencer le jeu") { if (!sur) { sur = true; recommencer.text = "Touche encore pour confirmer" } else { if (console.graphique) enJeu("Redémarrage…") { v -> withContext(Dispatchers.IO) { v.reset() } } else { jeu?.reset(); fermerMenu() } } }
        col.addView(recommencer, ligne())
        val garde = Fichiers.telecharge(this, cle, console).length()
        if (garde > 50L shl 20) {
            var sur2 = false
            lateinit var retirer: TextView
            retirer = bouton("Libérer ${poids(garde)}") { if (!sur2) { sur2 = true; retirer.text = "Retire le jeu de l'appareil, pas ta partie. Encore ?" } else { Fichiers.telecharge(this, cle, console).delete(); quitter() } }
            col.addView(retirer, ligne())
        }
        col.addView(bouton("Quitter") { quitter() }, ligne())

        val fond = FrameLayout(this).apply {
            setBackgroundColor(Coque.de(console).nuit and 0xFFFFFF or (0xEE shl 24)); isClickable = true
            setOnClickListener { fermerMenu() }
            addView(ScrollView(context).apply { isVerticalScrollBarEnabled = false; addView(col) },
                FrameLayout.LayoutParams(minOf(racine.width, px(440)), -2, Gravity.CENTER))
        }
        menu = fond
        racine.addView(fond, FrameLayout.LayoutParams(-1, -1))
        cadence()
        premier.requestFocus()
    }

    private fun fermerMenu() {
        if (panneau != null) (getSystemService(Context.INPUT_METHOD_SERVICE) as android.view.inputmethod.InputMethodManager).hideSoftInputFromWindow(racine.windowToken, 0)
        menu?.let(racine::removeView); menu = null; panneau = null; cadence(); cacherBarres()
    }

    fun px(n: Int) = (n * dp).toInt()
    fun ligne(haut: Int = 10) = LinearLayout.LayoutParams(-1, -2).apply { topMargin = px(haut) }
    fun texte(t: String, f: android.graphics.Typeface, taille: Float) = TextView(this).apply { text = t; typeface = f; textSize = taille; setTextColor(Manette.CLAIR); fontFeatureSettings = "lnum" }
    private fun titre(t: String) = texte(t, gras, 14f).apply { setTextColor(GRIS); setPadding(px(4), px(22), 0, 0) }

    /** Touche en volume : tranche sombre dessous, face éclairée d'en haut, arête claire. */
    private fun relief(fort: Boolean, enfonce: Boolean, vise: Boolean): LayerDrawable {
        val c = if (fort) Manette.JAUNE else Coque.de(console).sombre
        fun ton(f: Float) = Color.rgb((Color.red(c) * f).toInt().coerceAtMost(255), (Color.green(c) * f).toInt().coerceAtMost(255), (Color.blue(c) * f).toInt().coerceAtMost(255))
        fun forme(vararg cs: Int) = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, cs).apply { cornerRadius = 15 * dp }
        val tranche = forme(ton(.5f), ton(.38f)); val arete = forme(ton(1.5f), ton(.95f))
        val face = forme(ton(if (enfonce) .85f else 1.16f), ton(if (enfonce) .95f else .9f)); if (vise) face.setStroke(px(3), if (fort) Color.WHITE else Manette.JAUNE)
        return LayerDrawable(arrayOf(tranche, arete, face)).apply {
            val h = if (enfonce) px(4) else 0; val b = if (enfonce) px(1) else px(5)
            setLayerInset(1, 0, h, 0, b); setLayerInset(2, px(1), h + px(2), px(1), b + px(1))
        }
    }

    fun bouton(t: String, fort: Boolean = false, clic: () -> Unit) = texte(t, noir, 15f).apply {
        background = StateListDrawable().apply { addState(intArrayOf(android.R.attr.state_pressed), relief(fort, true, false)); addState(intArrayOf(android.R.attr.state_focused), relief(fort, false, true)); addState(intArrayOf(), relief(fort, false, false)) }
        if (fort) setTextColor(ColorStateList.valueOf(Manette.NUIT))
        gravity = Gravity.CENTER; minHeight = px(52); setPadding(px(14), px(8), px(14), px(13))
        isFocusable = true; isClickable = true; setOnClickListener { clic() }
    }

    private fun choix(nom: String, valeurs: List<String>, depart: Int, change: (Int) -> Unit): View {
        var i = depart.coerceAtLeast(0)
        lateinit var v: TextView
        fun ecrit() = "$nom : ${valeurs[i]}"
        v = bouton("") { i = (i + 1) % valeurs.size; v.text = ecrit(); change(i) }
        v.text = ecrit()
        v.gravity = Gravity.CENTER_VERTICAL or Gravity.START
        return v
    }

    private fun dire(t: String) = Toast.makeText(this, t, Toast.LENGTH_SHORT).show()
    private fun echec(t: String) { Log.e(TAG, "ECHEC $t"); Toast.makeText(this, t, Toast.LENGTH_LONG).show(); finish() }

    companion object {
        private const val TAG = "KoalaRetro"
        private fun java.io.InputStream.readNBytes2(n: Int): ByteArray { val b = ByteArray(n); var p = 0; while (p < n) { val r = read(b, p, n - p); if (r < 0) break; p += r }; return b.copyOf(p) }
        private val FINESSE_PSP = listOf("480x272", "960x544", "1440x816", "1920x1088")
        private val CASES = listOf("1er objet", "1re Ball", "Magasin", "Prochain Pokémon")
        private const val NINTENDO = 0x057e
        const val GRIS = 0xFFD5DCFF.toInt()
    }
}
