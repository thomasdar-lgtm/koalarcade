package com.koala.arcade.retro

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.LinearGradient
import android.graphics.PointF
import android.graphics.RadialGradient
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Shader
import android.view.HapticFeedbackConstants
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.View
import android.widget.FrameLayout
import kotlin.math.atan2
import kotlin.math.hypot
import kotlin.math.min
import kotlin.math.roundToInt

/** Boutons tactiles dessinés par-dessus le jeu. Plusieurs doigts à la fois, et le pouce peut glisser d'un bouton à l'autre. */
@SuppressLint("ViewConstructor")
class Manette(
    c: Context,
    private val console: Console,
    private val touche: (Int, Boolean) -> Unit,
    private val action: (Int) -> Unit,
    private val stick: (Float, Float) -> Unit = { _, _ -> },
    private val stylet: (Float, Float) -> Unit = { _, _ -> },
) : FrameLayout(c) {
    class Bouton(val code: Int, val texte: String, val rond: Boolean) { val zone = RectF(); var echelle = 1f }

    private val dp = resources.displayMetrics.density
    private val croix = RectF()
    private val puits = RectF()   // le stick de la 3DS
    private val pousse = PointF() // sa position, de -1 à 1
    private var doigtStick = -1
    private var doigtEcran = -1
    /** Format de l'image de la 3DS quand le téléphone est couché (deux écrans disposés autrement). */
    var ratioCouche = 2f
    private val boutons = buildList {
        add(Bouton(KeyEvent.KEYCODE_BUTTON_A, "A", true))
        add(Bouton(KeyEvent.KEYCODE_BUTTON_B, "B", true))
        if (console.losange) { add(Bouton(KeyEvent.KEYCODE_BUTTON_X, "X", true)); add(Bouton(KeyEvent.KEYCODE_BUTTON_Y, "Y", true)) }
        if (console.six) { // A et B du moteur sont les boutons C et B de la Mega Drive
            add(Bouton(KeyEvent.KEYCODE_BUTTON_Y, "A", true)); add(Bouton(KeyEvent.KEYCODE_BUTTON_L1, "X", true))
            add(Bouton(KeyEvent.KEYCODE_BUTTON_X, "Y", true)); add(Bouton(KeyEvent.KEYCODE_BUTTON_R1, "Z", true))
        }
        if (console.gachettes) { add(Bouton(KeyEvent.KEYCODE_BUTTON_L1, "L", false)); add(Bouton(KeyEvent.KEYCODE_BUTTON_R1, "R", false)) }
        if (console.select) add(Bouton(KeyEvent.KEYCODE_BUTTON_SELECT, "Select", false))
        add(Bouton(KeyEvent.KEYCODE_BUTTON_START, "Start", false))
        add(Bouton(MENU, "", true))
        add(Bouton(RAPIDE, "", true))
    }
    private var appuyes = emptySet<Int>()
    private val p = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
    private val zone = RectF()
    private val src = Rect()
    private val dst = Rect()

    var vibrer = true
    var rapide = false
        set(v) { field = v; touches.invalidate() }
    var paysage = false
        private set

    private val ecran = RectF()   // le jeu
    private val cadre = RectF()   // la vitre noire autour
    private val coque = RectF()
    private val trou = Path()
    private val rond = Path()
    private val couleurs = Coque.de(console)
    private val pieces = Pieces(c, console.id)
    private var s = 1f            // taille d'une unité de dessin, en pixels
    private var k = 1f            // réduction des commandes à l'horizontale
    private val centreAB = PointF()

    // Trois calques : le décor et la lumière sont gardés en mémoire vidéo, seules les touches sont redessinées à chaque appui.
    private fun calque(garde: Boolean, dessin: (Canvas) -> Unit) = object : View(context) {
        override fun onDraw(cv: Canvas) = dessin(cv)
    }.also { if (garde) it.setLayerType(LAYER_TYPE_HARDWARE, null); addView(it, LayoutParams(-1, -1)) }

    private val decor = calque(true, ::dessinerDecor)
    private val touches = calque(false, ::dessinerTouches)
    private val eclairage = calque(true, ::dessinerLumiere)

    init { pieces.charger { post { tout() } } }

    private fun tout() { decor.invalidate(); touches.invalidate(); eclairage.invalidate() }

    /** Place la console à la taille de l'écran et rend la zone du jeu. */
    fun placer(l: Int, h: Int, haut: Int, bas: Int, gauche: Int, droite: Int): RectF {
        paysage = l > h
        s = dp * (min(l, h) / dp / 360f).coerceIn(0.85f, 1.35f)
        k = if (paysage) 0.78f else 1f
        val x0 = gauche.toFloat(); val x1 = (l - droite).toFloat()
        fun poser(code: Int, x: Float, y: Float, w: Float, t: Float, e: Float = 1f) {
            boutons.firstOrNull { it.code == code }?.let { it.echelle = e; it.zone.set(x - w * e * s / 2, y - t * e * s / 2, x + w * e * s / 2, y + t * e * s / 2) }
        }
        fun commandes(xc: Float, xa: Float, yc: Float) {
            val r = 74 * s * k
            croix.set(xc - r, yc - r, xc + r, yc + r)
            centreAB.set(xa, yc)
            if (console.losange) {
                val e = 46 * s * k
                poser(KeyEvent.KEYCODE_BUTTON_A, xa + e, yc, 58f, 58f, k); poser(KeyEvent.KEYCODE_BUTTON_Y, xa - e, yc, 58f, 58f, k)
                poser(KeyEvent.KEYCODE_BUTTON_X, xa, yc - e, 58f, 58f, k); poser(KeyEvent.KEYCODE_BUTTON_B, xa, yc + e, 58f, 58f, k)
            } else if (console.six) {
                for (q in SIX) poser(q.code, xa + q.x * s * k, yc - q.y * s * k, 2 * q.r, 2 * q.r, k)
            } else {
                poser(KeyEvent.KEYCODE_BUTTON_A, xa + 38 * s * k, yc - 25 * s * k, 72f, 72f, k)
                poser(KeyEvent.KEYCODE_BUTTON_B, xa - 38 * s * k, yc + 25 * s * k, 72f, 72f, k)
            }
        }
        coque.set(-dp, -dp, l + dp, h + dp)
        if (console.gros) return placer3ds(l, h, haut, bas, x0, x1, ::poser)
        if (!paysage) {
            val y = maxOf(haut.toFloat(), 14 * s) + 16 * s
            val lj = min(l - 44 * s, h * 0.5f * console.ratio)
            ecran.set((l - lj) / 2, y, (l + lj) / 2, y + lj / console.ratio)
            cadre.set(ecran.left - 7 * s, ecran.top - 9 * s, ecran.right + 7 * s, ecran.bottom + 39 * s)
            val zh = cadre.bottom; val zb = (h - bas).toFloat(); val z = zb - zh
            val yh = zh + 34 * s
            poser(KeyEvent.KEYCODE_BUTTON_L1, x0 + 62 * s, yh, 88f, 42f)
            poser(KeyEvent.KEYCODE_BUTTON_R1, x1 - 62 * s, yh, 88f, 42f)
            poser(MENU, l / 2f - 28 * s, yh, 46f, 42f)
            poser(RAPIDE, l / 2f + 28 * s, yh, 46f, 42f)
            val yc = zh + (z * 0.5f).coerceIn(146 * s, 250 * s)
            commandes(x0 + 98 * s, x1 - (if (console.losange) 96 else if (console.six) 92 else 89) * s, yc)
            val yb = min(yc + 128 * s, zb - 30 * s)
            poser(KeyEvent.KEYCODE_BUTTON_SELECT, l / 2f - 50 * s, yb, 88f, 34f)
            poser(KeyEvent.KEYCODE_BUTTON_START, l / 2f + (if (console.select) 50 * s else 0f), yb, 88f, 34f)
        } else {
            val cote = 152 * s
            val lm = x1 - x0 - 2 * cote - 14 * s; val hm = h - 40 * s
            val lj = min(lm, hm * console.ratio)
            ecran.set((x0 + x1 - lj) / 2, (h - lj / console.ratio) / 2, (x0 + x1 + lj) / 2, (h + lj / console.ratio) / 2)
            cadre.set(ecran.left - 7 * s, ecran.top - 7 * s, ecran.right + 7 * s, ecran.bottom + 7 * s)
            // Sur un grand écran, les commandes restent sous les pouces, vers le bas.
            commandes(x0 + 80 * s, x1 - 80 * s, maxOf(h * 0.55f, min(h * 0.62f, h - 190 * s)))
            val yc = croix.centerY()
            if (console.gachettes) {
                poser(KeyEvent.KEYCODE_BUTTON_L1, x0 + 72 * s, 36 * s, 88f, 42f, 0.92f)
                poser(KeyEvent.KEYCODE_BUTTON_R1, x1 - 72 * s, 36 * s, 88f, 42f, 0.92f)
            }
            val dec = if (console.gachettes) 86 * s else 42 * s
            poser(MENU, x0 + 50 * s, dec, 46f, 42f, 0.88f)
            poser(RAPIDE, x1 - 50 * s, dec, 46f, 42f, 0.88f)
            val yb = min(yc + 100 * s, h - 32 * s)
            poser(KeyEvent.KEYCODE_BUTTON_SELECT, x0 + 80 * s, yb, 88f, 34f, 0.9f)
            poser(KeyEvent.KEYCODE_BUTTON_START, x1 - 80 * s, yb, 88f, 34f, 0.9f)
        }
        return finir()
    }

    /** Deux écrans, un stick au-dessus de la croix, les quatre boutons en face. */
    private fun placer3ds(l: Int, h: Int, haut: Int, bas: Int, x0: Float, x1: Float, poser: (Int, Float, Float, Float, Float, Float) -> Unit): RectF {
        fun rond(z: RectF, x: Float, y: Float, r: Float) = z.set(x - r, y - r, x + r, y + r)
        fun losange(x: Float, y: Float) {
            val e = 46 * s * k; centreAB.set(x, y)
            poser(KeyEvent.KEYCODE_BUTTON_A, x + e, y, 58f, 58f, k); poser(KeyEvent.KEYCODE_BUTTON_Y, x - e, y, 58f, 58f, k)
            poser(KeyEvent.KEYCODE_BUTTON_X, x, y - e, 58f, 58f, k); poser(KeyEvent.KEYCODE_BUTTON_B, x, y + e, 58f, 58f, k)
        }
        if (!paysage) {
            val y = maxOf(haut.toFloat(), 10 * s) + 12 * s
            val reste = h - bas - y - 39 * s
            val ratio = console.largeur.toFloat() / console.hauteur
            val lj = min(l - 44 * s, maxOf(reste - 306 * s, reste * 0.42f) * ratio)
            ecran.set((l - lj) / 2, y, (l + lj) / 2, y + lj / ratio)
            cadre.set(ecran.left - 7 * s, ecran.top - 9 * s, ecran.right + 7 * s, ecran.bottom + 39 * s)
            // Sur PSP, l'image est bien moins haute : les commandes restent groupées au milieu de la place libre.
            val libre = h - bas - cadre.bottom; val z = min(libre, 400 * s); val zh = cadre.bottom + (libre - z) * 0.45f
            k = (z / (306 * s)).coerceIn(0.7f, 1.12f) * 0.94f
            fun v(u: Float) = zh + z * u / 306f
            poser(KeyEvent.KEYCODE_BUTTON_L1, x0 + 58 * s, v(27f), 88f, 42f, 0.92f); poser(KeyEvent.KEYCODE_BUTTON_R1, x1 - 58 * s, v(27f), 88f, 42f, 0.92f)
            poser(MENU, l / 2f - 27 * s, v(27f), 46f, 42f, 0.92f); poser(RAPIDE, l / 2f + 27 * s, v(27f), 46f, 42f, 0.92f)
            if (console.stick) { rond(puits, x0 + 84 * s, v(108f), 50 * s * k); rond(croix, x0 + 84 * s, v(219f), 56 * s * k) }
            else rond(croix, x0 + 90 * s, v(156f), 74 * s * k)
            losange(x1 - 98 * s, v(150f))
            poser(KeyEvent.KEYCODE_BUTTON_SELECT, x1 - 142 * s, v(268f), 88f, 34f, 0.88f); poser(KeyEvent.KEYCODE_BUTTON_START, x1 - 56 * s, v(268f), 88f, 34f, 0.88f)
        } else {
            val cote = 150 * s
            val lj = min(x1 - x0 - 2 * cote - 14 * s, (h - 28 * s) * ratioCouche)
            ecran.set((x0 + x1 - lj) / 2, (h - lj / ratioCouche) / 2, (x0 + x1 + lj) / 2, (h + lj / ratioCouche) / 2)
            cadre.set(ecran.left - 7 * s, ecran.top - 7 * s, ecran.right + 7 * s, ecran.bottom + 7 * s)
            val b = maxOf(0f, h - 360 * s) * 0.6f // grand écran : les commandes restent sous les pouces
            val e = min(1f, h / (360 * s)); k = 0.86f * e
            fun v(u: Float) = b + u * e * s
            poser(KeyEvent.KEYCODE_BUTTON_L1, x0 + 48 * s, v(30f), 88f, 42f, 0.84f * e); poser(KeyEvent.KEYCODE_BUTTON_R1, x1 - 48 * s, v(30f), 88f, 42f, 0.84f * e)
            poser(MENU, x0 + 115 * s, v(30f), 46f, 42f, 0.84f * e); poser(RAPIDE, x1 - 115 * s, v(30f), 46f, 42f, 0.84f * e)
            if (console.stick) { rond(puits, x0 + 76 * s, v(110f), 52 * s * k); rond(croix, x0 + 76 * s, v(236f), 74 * s * k) }
            else rond(croix, x0 + 77 * s, v(170f), 80 * s * k)
            losange(x1 - 77 * s, v(160f))
            poser(KeyEvent.KEYCODE_BUTTON_SELECT, x1 - 114 * s, v(296f), 88f, 34f, 0.8f * e); poser(KeyEvent.KEYCODE_BUTTON_START, x1 - 40 * s, v(296f), 88f, 34f, 0.8f * e)
        }
        return finir()
    }

    private fun finir(): RectF {
        trou.rewind(); trou.addRoundRect(ecran, 6 * s, 6 * s, Path.Direction.CW)
        lumiere = null
        android.util.Log.d("KoalaRetro", "BOUTONS " + boutons.joinToString(" ") { "${it.code}=${it.zone.centerX().toInt()},${it.zone.centerY().toInt()}" } + " droite=${(croix.right - croix.width() / 6).toInt()},${croix.centerY().toInt()} gauche=${(croix.left + croix.width() / 6).toInt()},${croix.centerY().toInt()}" + if (console.gros) " stick=${puits.centerX().toInt()},${puits.centerY().toInt()} rayon=${(puits.width() / 2).toInt()} ecran=${ecran.left.toInt()},${ecran.top.toInt()},${ecran.right.toInt()},${ecran.bottom.toInt()}" else "")
        tout()
        return ecran
    }

    private fun sous(x: Float, y: Float): Set<Int> {
        val marge = 10 * dp
        val cx = croix.centerX(); val cy = croix.centerY(); val r = croix.width() / 2
        val d = hypot(x - cx, y - cy)
        if (d < r * 1.25f) {
            if (d < r * 0.2f) return emptySet()
            return when (((Math.toDegrees(atan2(y - cy, x - cx).toDouble()) + 360) / 45).roundToInt() % 8) {
                0 -> setOf(KeyEvent.KEYCODE_DPAD_RIGHT)
                1 -> setOf(KeyEvent.KEYCODE_DPAD_RIGHT, KeyEvent.KEYCODE_DPAD_DOWN)
                2 -> setOf(KeyEvent.KEYCODE_DPAD_DOWN)
                3 -> setOf(KeyEvent.KEYCODE_DPAD_DOWN, KeyEvent.KEYCODE_DPAD_LEFT)
                4 -> setOf(KeyEvent.KEYCODE_DPAD_LEFT)
                5 -> setOf(KeyEvent.KEYCODE_DPAD_LEFT, KeyEvent.KEYCODE_DPAD_UP)
                6 -> setOf(KeyEvent.KEYCODE_DPAD_UP)
                else -> setOf(KeyEvent.KEYCODE_DPAD_UP, KeyEvent.KEYCODE_DPAD_RIGHT)
            }
        }
        // Pouce posé entre deux boutons voisins : les deux à la fois (courir et sauter, par exemple).
        for ((i, j) in if (console.six) VOISINS.take(2) else VOISINS) {
            val a = boutons.firstOrNull { it.code == i }?.zone ?: continue; val b = boutons.firstOrNull { it.code == j }?.zone ?: continue
            if (hypot(x - (a.centerX() + b.centerX()) / 2, y - (a.centerY() + b.centerY()) / 2) < 9 * dp) return setOf(i, j)
        }
        return boutons.filter {
            if (it.rond) hypot(x - it.zone.centerX(), y - it.zone.centerY()) < it.zone.width() / 2 + marge * 0.6f
            else x > it.zone.left - marge && x < it.zone.right + marge && y > it.zone.top - marge && y < it.zone.bottom + marge
        }.minByOrNull { hypot(x - it.zone.centerX(), y - it.zone.centerY()) }?.let { setOf(it.code) } ?: emptySet()
    }

    @SuppressLint("ClickableViewAccessibility")
    override fun onTouchEvent(e: MotionEvent): Boolean {
        val fini = e.actionMasked == MotionEvent.ACTION_UP || e.actionMasked == MotionEvent.ACTION_CANCEL
        val leve = if (e.actionMasked == MotionEvent.ACTION_POINTER_UP) e.actionIndex else -1
        val neufs = HashSet<Int>()
        if (console.gros) analogique(e, fini, leve)
        if (!fini) for (i in 0 until e.pointerCount) if (i != leve && e.getPointerId(i).let { it != doigtStick && it != doigtEcran }) neufs += sous(e.getX(i), e.getY(i))
        // Menu et vitesse : seulement sur un vrai appui, pas en glissant dessus.
        if (e.actionMasked == MotionEvent.ACTION_DOWN || e.actionMasked == MotionEvent.ACTION_POINTER_DOWN) {
            if (e.getPointerId(e.actionIndex).let { it != doigtStick && it != doigtEcran }) sous(e.getX(e.actionIndex), e.getY(e.actionIndex)).firstOrNull { it < 0 }?.let { if (vibrer) coup(); action(it) }
        }
        changer(neufs.filterTo(HashSet()) { it > 0 })
        return true
    }

    /** Le doigt posé sur le stick ou sur l'écran y reste attaché jusqu'à ce qu'il se lève, même s'il en sort. */
    private fun analogique(e: MotionEvent, fini: Boolean, leve: Int) {
        if (e.actionMasked == MotionEvent.ACTION_DOWN || e.actionMasked == MotionEvent.ACTION_POINTER_DOWN) {
            val i = e.actionIndex; val x = e.getX(i); val y = e.getY(i)
            if (console.stick && doigtStick < 0 && hypot(x - puits.centerX(), y - puits.centerY()) < puits.width() / 2 + 8 * dp) { doigtStick = e.getPointerId(i); if (vibrer) coup() }
            else if (doigtEcran < 0 && tactile(x, y)) doigtEcran = e.getPointerId(i)
        }
        val parti = if (leve >= 0) e.getPointerId(leve) else -1
        if (doigtStick >= 0) {
            val i = e.findPointerIndex(doigtStick)
            if (fini || i < 0 || doigtStick == parti) { doigtStick = -1; pousser(0f, 0f) }
            else {
                var x = (e.getX(i) - puits.centerX()) / (puits.width() * 0.42f); var y = (e.getY(i) - puits.centerY()) / (puits.width() * 0.42f)
                val d = hypot(x, y); if (d > 1) { x /= d; y /= d }
                pousser(x, y)
            }
        }
        if (doigtEcran >= 0) {
            val i = e.findPointerIndex(doigtEcran)
            if (fini || i < 0 || doigtEcran == parti) { doigtEcran = -1; stylet(-1f, -1f) }
            else stylet(((e.getX(i) - ecran.left) / ecran.width()).coerceIn(0f, 1f), ((e.getY(i) - ecran.top) / ecran.height()).coerceIn(0f, 1f))
        }
    }

    /** Seul l'écran du bas est tactile ; ailleurs, le moteur croirait à un appui au dernier endroit touché. */
    private fun tactile(x: Float, y: Float): Boolean {
        if (!console.deux) return false
        val u = (x - ecran.left) / ecran.width(); val v = (y - ecran.top) / ecran.height()
        if (console == Console.NDS) return if (!paysage) u in 0f..1f && v in 0.5f..1f else if (ratioCouche > 2.5f) u in 0.5f..1f && v in 0f..1f else u in 2f / 3..1f && v in 0.5f..1f
        return if (!paysage) u in 0.1f..0.9f && v in 0.5f..1f
        else if (ratioCouche > 2.5f) u in 400f / 720..1f && v in 0f..1f
        else u in 25f / 33..1f && v in 13f / 22..21f / 22
    }

    private fun pousser(x: Float, y: Float) { if (pousse.x != x || pousse.y != y) { pousse.set(x, y); stick(x, y); touches.invalidate() } }

    fun relacher() {
        if (console.gros) { if (doigtStick >= 0) pousser(0f, 0f); if (doigtEcran >= 0) stylet(-1f, -1f); doigtStick = -1; doigtEcran = -1 }
        changer(emptySet())
    }

    private fun changer(neufs: Set<Int>) {
        if (neufs == appuyes) return
        (appuyes - neufs).forEach { touche(it, false) }
        val plus = neufs - appuyes
        plus.forEach { touche(it, true) }
        if (plus.isNotEmpty() && vibrer) coup()
        appuyes = neufs
        touches.invalidate()
    }

    private fun coup() { performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP) }

    // ---- dessin : des pièces rendues en 3D, assemblées comme une vraie console ----

    private var lumiere: Shader? = null
    private var ombre: Shader? = null
    private val grain by lazy {
        val r = java.util.Random(7); val n = 160
        val px = IntArray(n * n) { val v = (r.nextGaussian() * 9).toInt(); if (v > 0) (v.coerceAtMost(40) shl 24) or 0xFFFFFF else ((-v).coerceAtMost(40) shl 24) }
        BitmapShader(Bitmap.createBitmap(px, n, n, Bitmap.Config.ARGB_8888), Shader.TileMode.REPEAT, Shader.TileMode.REPEAT)
    }

    private fun dessinerDecor(cv: Canvas) {
        if (width == 0) return
        cv.save()
        cv.clipOutPath(trou) // le jeu se voit par cette ouverture
        cv.drawColor(couleurs.nuit)
        if (paysage) neuf(cv, "coque_h", coque, 80f, 80f, 80f, 90f) else neuf(cv, "coque_v", coque, 90f, 90f, 110f, 120f)
        zone.set(cadre); zone.inset(-12 * s, -12 * s)
        neuf(cv, "vitre", zone, 60f, 60f, 80f, 80f)
        if (!paysage) {
            val y = cadre.bottom - 20 * s
            piece(cv, "plaque", cadre.left + 118 * s, y)
            piece(cv, "diode", cadre.right - 44 * s, y)
            val gy = coque.bottom - 48 * s
            if (gy - 30 * s > boutons.first { it.code == KeyEvent.KEYCODE_BUTTON_START }.zone.bottom) piece(cv, "grille", width - 66 * s, gy, 0.72f)
        }
        cv.restore()
    }

    private fun dessinerTouches(cv: Canvas) {
        val v = (if (KeyEvent.KEYCODE_DPAD_UP in appuyes) 1 else 0) - (if (KeyEvent.KEYCODE_DPAD_DOWN in appuyes) 1 else 0)
        val g = (if (KeyEvent.KEYCODE_DPAD_RIGHT in appuyes) 1 else 0) - (if (KeyEvent.KEYCODE_DPAD_LEFT in appuyes) 1 else 0)
        val sens = arrayOf(arrayOf("bg", "b", "bd"), arrayOf("g", "n", "d"), arrayOf("hg", "h", "hd"))[v + 1][g + 1]
        piece(cv, "croix_$sens", croix.centerX(), croix.centerY(), if (console.gros) croix.width() / (148 * s) else k)
        if (console.stick) {
            val e = puits.width() / (120 * s)
            piece(cv, "puits", puits.centerX(), puits.centerY(), e)
            piece(cv, "molette", puits.centerX() + pousse.x * 17 * s * e, puits.centerY() + (pousse.y * 17 - 2) * s * e, e)
        }
        if (console.losange) {
            piece(cv, "abxy_0", centreAB.x, centreAB.y, k)
            // Un bouton enfoncé : on découpe sa place dans l'image où tous le sont.
            for (q in boutons) if (q.code in LOSANGE && q.code in appuyes) {
                rond.rewind(); rond.addCircle(q.zone.centerX(), q.zone.centerY() - 2 * s * k, q.zone.width() / 2 + 6 * s * k, Path.Direction.CW)
                cv.save(); cv.clipPath(rond); piece(cv, "abxy_1", centreAB.x, centreAB.y, k); cv.restore()
            }
        } else if (console.six) {
            piece(cv, "six_0", centreAB.x, centreAB.y, k)
            for (q in boutons) if (q.rond && q.code in appuyes) {
                rond.rewind(); rond.addCircle(q.zone.centerX(), q.zone.centerY() - 2 * s * k, q.zone.width() / 2 + 4 * s * k, Path.Direction.CW)
                cv.save(); cv.clipPath(rond); piece(cv, "six_1", centreAB.x, centreAB.y, k); cv.restore()
            }
        } else {
            val a = boutons[0].code in appuyes; val b = boutons[1].code in appuyes
            piece(cv, "ab_" + if (a && b) "ab" else if (a) "a" else if (b) "b" else "0", centreAB.x, centreAB.y, k)
        }
        for (q in boutons) {
            val nom = NOMS[q.code] ?: continue
            val etat = if (q.code in appuyes) 1 else if (q.code == RAPIDE && rapide) 2 else 0
            piece(cv, "${nom}_$etat", q.zone.centerX(), q.zone.centerY(), q.echelle)
        }
    }

    /** Lumière d'ambiance sur toute la coque, grain du plastique et bord de l'écran. */
    private fun dessinerLumiere(cv: Canvas) {
        if (width == 0) return
        cv.save()
        cv.clipOutPath(trou)
        if (lumiere == null) {
            lumiere = RadialGradient(width * 0.16f, height * 0.02f, maxOf(width, height) * 0.6f, 0x2EFFFFFF, 0x00FFFFFF, Shader.TileMode.CLAMP)
            ombre = LinearGradient(width * 0.2f, height * 0.25f, width * 0.75f, height.toFloat(), 0x00000018, 0x48000018, Shader.TileMode.CLAMP)
        }
        p.shader = lumiere; cv.drawPaint(p)
        p.shader = ombre; cv.drawPaint(p)
        p.shader = grain; cv.drawPaint(p)
        p.shader = null
        zone.set(ecran); zone.inset(-20 * s, -20 * s)
        neuf(cv, "trou", zone, 40f, 40f, 40f, 40f)
        cv.restore()
        // Ombre du cadre sur le haut de l'écran de jeu
        cv.save(); cv.clipPath(trou)
        p.shader = LinearGradient(0f, ecran.top, 0f, ecran.top + 9 * s, 0x66000000, 0, Shader.TileMode.CLAMP)
        cv.drawRect(ecran.left, ecran.top, ecran.right, ecran.top + 9 * s, p); p.shader = null
        cv.restore()
    }

    private fun piece(cv: Canvas, nom: String, x: Float, y: Float, e: Float = 1f) {
        val b = pieces[nom] ?: return
        val l = b.width / Pieces.PX * s * e / 2; val h = b.height / Pieces.PX * s * e / 2
        zone.set(x - l, y - h, x + l, y + h)
        cv.drawBitmap(b, null, zone, p)
    }

    /** Étire une pièce en gardant ses quatre coins (tailles des bords en unités de dessin). */
    private fun neuf(cv: Canvas, nom: String, z: RectF, g: Float, h: Float, d: Float, b: Float) {
        val im = pieces[nom] ?: return
        val q = Pieces.PX
        val sx = floatArrayOf(0f, g * q, im.width - d * q, im.width.toFloat()); val sy = floatArrayOf(0f, h * q, im.height - b * q, im.height.toFloat())
        val zx = floatArrayOf(z.left, z.left + g * s, z.right - d * s, z.right).map { Math.round(it) }; val zy = floatArrayOf(z.top, z.top + h * s, z.bottom - b * s, z.bottom).map { Math.round(it) }
        for (i in 0..2) for (j in 0..2) {
            src.set(sx[i].toInt(), sy[j].toInt(), sx[i + 1].toInt(), sy[j + 1].toInt()); dst.set(zx[i], zy[j], zx[i + 1], zy[j + 1])
            if (dst.width() > 0 && dst.height() > 0) cv.drawBitmap(im, src, dst, p)
        }
    }

    companion object {
        const val MENU = -1
        /** Les deux écrans de la 3DS l'un sur l'autre : 400 × 480. */
        const val RATIO_3DS = 400f / 480
        const val RAPIDE = -2
        const val NUIT = 0xFF00071A.toInt()
        const val JAUNE = 0xFFFFC93C.toInt()
        const val CLAIR = 0xFFEEF2FF.toInt()
        private val LOSANGE = setOf(KeyEvent.KEYCODE_BUTTON_A, KeyEvent.KEYCODE_BUTTON_B, KeyEvent.KEYCODE_BUTTON_X, KeyEvent.KEYCODE_BUTTON_Y)
        private val VOISINS = listOf(
            KeyEvent.KEYCODE_BUTTON_B to KeyEvent.KEYCODE_BUTTON_Y, KeyEvent.KEYCODE_BUTTON_A to KeyEvent.KEYCODE_BUTTON_B,
            KeyEvent.KEYCODE_BUTTON_X to KeyEvent.KEYCODE_BUTTON_Y, KeyEvent.KEYCODE_BUTTON_A to KeyEvent.KEYCODE_BUTTON_X,
        )
        private class Six(val code: Int, val x: Float, val y: Float, val r: Float)
        private val SIX = listOf(
            Six(KeyEvent.KEYCODE_BUTTON_Y, -46f, -29f, 24f), Six(KeyEvent.KEYCODE_BUTTON_B, 0f, -17f, 24f), Six(KeyEvent.KEYCODE_BUTTON_A, 46f, -5f, 24f),
            Six(KeyEvent.KEYCODE_BUTTON_L1, -52f, 17f, 16f), Six(KeyEvent.KEYCODE_BUTTON_X, -10f, 29f, 16f), Six(KeyEvent.KEYCODE_BUTTON_R1, 32f, 41f, 16f),
        )
        private val NOMS = mapOf(
            MENU to "menu", RAPIDE to "rapide", KeyEvent.KEYCODE_BUTTON_L1 to "l", KeyEvent.KEYCODE_BUTTON_R1 to "r",
            KeyEvent.KEYCODE_BUTTON_SELECT to "select", KeyEvent.KEYCODE_BUTTON_START to "start",
        )
    }
}

/** Les couleurs de la console, une par machine. */
class Coque(val nom: String, clair: Long, corps: Long, bas: Long, sombre: Long, nuit: Long, reflet: Long, action: Long, actionSombre: Long, actionTexte: Long) {
    val clair = clair.toInt(); val corps = corps.toInt(); val bas = bas.toInt(); val sombre = sombre.toInt(); val nuit = nuit.toInt(); val reflet = reflet.toInt()
    val action = action.toInt(); val actionSombre = actionSombre.toInt(); val actionTexte = actionTexte.toInt()

    companion object {
        fun de(c: Console) = when (c) {
            Console.GB -> Coque("Koala Classic", 0xFFFFE08A, 0xFFFFC93C, 0xFFF0AC24, 0xFFA86508, 0xFF4A2A00, 0xFFFFF0BF, 0xFFE8313F, 0xFF8E1220, 0xFFFFFFFF)
            Console.GBC -> Coque("Koala Color", 0xFF7FEFE4, 0xFF22C7BC, 0xFF12A79E, 0xFF08736D, 0xFF033B39, 0xFFB5FFF7, 0xFFFFC93C, 0xFFB57A10, 0xFF3A2600)
            Console.GBA -> Coque("Koala Advance", 0xFFB9A4FF, 0xFF9A7BFF, 0xFF6F4BE0, 0xFF4D2CB8, 0xFF1F1058, 0xFFD9CCFF, 0xFFF23F4E, 0xFF8E1220, 0xFFFFFFFF)
            Console.NES -> Coque("Koala 8", 0xFFFF9A8F, 0xFFD42A3A, 0xFF9E1422, 0xFF8A1422, 0xFF35060C, 0xFFFFC9C2, 0xFFF3E4C6, 0xFFB09A72, 0xFF5E0A14)
            Console.SNES -> Coque("Koala 16", 0xFFE9E7F5, 0xFFB9B6CC, 0xFF8F8CA6, 0xFF55526E, 0xFF23213A, 0xFFFFFFFF, 0xFFE0243A, 0xFF7E0F1C, 0xFFFFFFFF)
            Console.MD -> Coque("Koala Méga", 0xFF6A6C7A, 0xFF33343F, 0xFF1C1D25, 0xFF3A3B48, 0xFF08080D, 0xFFB9BCCB, 0xFFE0243A, 0xFF7E0F1C, 0xFFFFFFFF)
            Console.NDS -> Coque("Koala Duo", 0xFFA8F0C6, 0xFF2A9D5C, 0xFF1C7443, 0xFF176038, 0xFF062215, 0xFFD6FFE6, 0xFFE0243A, 0xFF7E0F1C, 0xFFFFFFFF)
            Console.PSP -> Coque("Koala Pocket", 0xFFFFC49C, 0xFFDC4E06, 0xFFA63A02, 0xFF8A3003, 0xFF331202, 0xFFFFE2CF, 0xFFE0243A, 0xFF7E0F1C, 0xFFFFFFFF)
            Console.N3DS -> Coque("Koala 3D", 0xFFFF9CC0, 0xFFD4145A, 0xFFA00C42, 0xFF8C0E3C, 0xFF33041A, 0xFFFFD3E2, 0xFFE0243A, 0xFF7E0F1C, 0xFFFFFFFF)
            Console.SMS -> Coque("Koala Master", 0xFF8FC0FF, 0xFF2C72D8, 0xFF1A4FA6, 0xFF123C86, 0xFF041536, 0xFFC5DDFF, 0xFFE3182B, 0xFF7E0F1C, 0xFFFFFFFF)
        }
    }
}

/** Les images 3D d'une console, lues une fois en arrière-plan. */
class Pieces(private val c: Context, private val id: String) {
    private val images = java.util.concurrent.ConcurrentHashMap<String, Bitmap>()
    operator fun get(nom: String) = images[nom]

    fun charger(fini: () -> Unit) = Thread {
        val noms = c.assets.list("retro/$id")!!.sortedBy { if (it.startsWith("coque") || it.startsWith("vitre") || it.startsWith("croix_n") || it.startsWith("ab_0") || it.startsWith("abxy") || it.startsWith("six") || it.endsWith("_0.webp")) 0 else 1 }
        noms.forEachIndexed { i, n ->
            c.assets.open("retro/$id/$n").use { f -> BitmapFactory.decodeStream(f)?.let { it.prepareToDraw(); images[n.removeSuffix(".webp")] = it } }
            if (i % 8 == 7) fini()
        }
        fini()
    }.start()

    companion object { const val PX = 3f }
}
