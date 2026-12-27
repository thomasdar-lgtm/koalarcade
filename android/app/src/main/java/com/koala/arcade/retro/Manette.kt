package com.koala.arcade.retro

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.LinearGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.view.HapticFeedbackConstants
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.View
import kotlin.math.atan2
import kotlin.math.hypot
import kotlin.math.min
import kotlin.math.roundToInt

/** Boutons tactiles dessinés par-dessus le jeu. Plusieurs doigts à la fois, et le pouce peut glisser d'un bouton à l'autre. */
@SuppressLint("ViewConstructor")
class Manette(
    c: Context,
    private val console: Console,
    private val police: Typeface,
    private val touche: (Int, Boolean) -> Unit,
    private val action: (Int) -> Unit,
) : View(c) {
    class Bouton(val code: Int, val texte: String, val rond: Boolean) { val zone = RectF() }

    private val dp = resources.displayMetrics.density
    private val croix = RectF()
    private val boutons = buildList {
        add(Bouton(KeyEvent.KEYCODE_BUTTON_A, "A", true))
        add(Bouton(KeyEvent.KEYCODE_BUTTON_B, "B", true))
        if (console.gachettes) { add(Bouton(KeyEvent.KEYCODE_BUTTON_L1, "L", false)); add(Bouton(KeyEvent.KEYCODE_BUTTON_R1, "R", false)) }
        add(Bouton(KeyEvent.KEYCODE_BUTTON_SELECT, "Select", false))
        add(Bouton(KeyEvent.KEYCODE_BUTTON_START, "Start", false))
        add(Bouton(MENU, "", true))
        add(Bouton(RAPIDE, "", true))
    }
    private var appuyes = emptySet<Int>()
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    private val chemin = Path()
    private val autre = Path()
    private val zone = RectF()
    private val zone2 = RectF()

    var vibrer = true
    var rapide = false
        set(v) { field = v; invalidate() }
    var paysage = false
        private set

    private val ecran = RectF()   // le jeu
    private val cadre = RectF()   // la vitre noire autour
    private val coque = RectF()
    private val puits = RectF()   // creux sous la croix
    private val trou = Path()
    private val couleurs = Coque.de(console)
    private var s = 1f

    /** Dessine la console à la taille de l'écran et rend la zone du jeu. */
    fun placer(l: Int, h: Int, haut: Int, bas: Int, gauche: Int, droite: Int): RectF {
        paysage = l > h
        s = dp * (min(l, h) / dp / 360f).coerceIn(0.85f, 1.35f)
        val x0 = gauche.toFloat(); val x1 = (l - droite).toFloat()
        fun poser(code: Int, x: Float, y: Float, w: Float, k: Float) {
            boutons.firstOrNull { it.code == code }?.zone?.set(x - w * s / 2, y - k * s / 2, x + w * s / 2, y + k * s / 2)
        }
        coque.set(3 * dp, 3 * dp, l - 3 * dp, h - 3 * dp)
        if (!paysage) {
            val y = maxOf(haut.toFloat(), 8 * dp) + 14 * dp
            val lj = min(l - 32 * dp, h * 0.5f * console.ratio)
            ecran.set((l - lj) / 2, y, (l + lj) / 2, y + lj / console.ratio)
            cadre.set(ecran.left - 9 * dp, ecran.top - 10 * dp, ecran.right + 9 * dp, ecran.bottom + 40 * s)
            val zh = cadre.bottom; val zb = (h - bas).toFloat(); val z = zb - zh
            val yh = zh + 34 * s
            poser(KeyEvent.KEYCODE_BUTTON_L1, x0 + 60 * s, yh, 88f, 42f)
            poser(KeyEvent.KEYCODE_BUTTON_R1, x1 - 60 * s, yh, 88f, 42f)
            poser(MENU, l / 2f - 28 * s, yh, 46f, 42f)
            poser(RAPIDE, l / 2f + 28 * s, yh, 46f, 42f)
            val yc = zh + (z * 0.51f).coerceIn(140 * s, 250 * s)
            croix.set(x0 + 22 * s, yc - 74 * s, x0 + 170 * s, yc + 74 * s)
            poser(KeyEvent.KEYCODE_BUTTON_A, x1 - 52 * s, yc - 25 * s, 72f, 72f)
            poser(KeyEvent.KEYCODE_BUTTON_B, x1 - 128 * s, yc + 25 * s, 72f, 72f)
            val yb = min(yc + 126 * s, zb - 34 * s)
            poser(KeyEvent.KEYCODE_BUTTON_SELECT, l / 2f - 50 * s, yb, 88f, 34f)
            poser(KeyEvent.KEYCODE_BUTTON_START, l / 2f + 50 * s, yb, 88f, 34f)
        } else {
            val cote = 154 * s
            val lm = x1 - x0 - 2 * cote - 16 * dp; val hm = h - 34 * dp
            val lj = min(lm, hm * console.ratio)
            ecran.set((x0 + x1 - lj) / 2, (h - lj / console.ratio) / 2, (x0 + x1 + lj) / 2, (h + lj / console.ratio) / 2)
            cadre.set(ecran.left - 8 * dp, ecran.top - 8 * dp, ecran.right + 8 * dp, ecran.bottom + 8 * dp)
            // Sur un grand écran, les commandes restent sous les pouces, vers le bas.
            val yc = maxOf(h * 0.55f, min(h * 0.62f, h - 190 * s))
            croix.set(x0 + 18 * s, yc - 62 * s, x0 + 142 * s, yc + 62 * s)
            poser(KeyEvent.KEYCODE_BUTTON_L1, x0 + 66 * s, 34 * s, 92f, 40f)
            poser(KeyEvent.KEYCODE_BUTTON_R1, x1 - 66 * s, 34 * s, 92f, 40f)
            val dec = if (console.gachettes) 84 * s else 40 * s
            poser(MENU, x0 + 42 * s, dec, 44f, 38f)
            poser(RAPIDE, x1 - 42 * s, dec, 44f, 38f)
            poser(KeyEvent.KEYCODE_BUTTON_A, x1 - 46 * s, yc - 20 * s, 62f, 62f)
            poser(KeyEvent.KEYCODE_BUTTON_B, x1 - 111 * s, yc + 22 * s, 62f, 62f)
            val yb = min(yc + 112 * s, h - 28 * s)
            poser(KeyEvent.KEYCODE_BUTTON_SELECT, x0 + 80 * s, yb, 84f, 32f)
            poser(KeyEvent.KEYCODE_BUTTON_START, x1 - 80 * s, yb, 84f, 32f)
        }
        val m = 11 * s
        puits.set(croix.left - m, croix.top - m, croix.right + m, croix.bottom + m)
        trou.rewind(); trou.addRoundRect(ecran, 5 * dp, 5 * dp, Path.Direction.CW)
        android.util.Log.d("KoalaRetro", "BOUTONS " + boutons.joinToString(" ") { "${it.code}=${it.zone.centerX().toInt()},${it.zone.centerY().toInt()}" } + " droite=${(croix.right - croix.width() / 6).toInt()},${croix.centerY().toInt()}")
        invalidate()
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
        val a = boutons[0].zone; val b = boutons[1].zone
        // Pouce posé entre A et B : les deux à la fois.
        if (hypot(x - (a.centerX() + b.centerX()) / 2, y - (a.centerY() + b.centerY()) / 2) < 9 * dp) return setOf(boutons[0].code, boutons[1].code)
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
        if (!fini) for (i in 0 until e.pointerCount) if (i != leve) neufs += sous(e.getX(i), e.getY(i))
        // Menu et vitesse : seulement sur un vrai appui, pas en glissant dessus.
        if (e.actionMasked == MotionEvent.ACTION_DOWN || e.actionMasked == MotionEvent.ACTION_POINTER_DOWN) {
            sous(e.getX(e.actionIndex), e.getY(e.actionIndex)).firstOrNull { it < 0 }?.let { if (vibrer) coup(); action(it) }
        }
        changer(neufs.filterTo(HashSet()) { it > 0 })
        return true
    }

    fun relacher() = changer(emptySet())

    private fun changer(neufs: Set<Int>) {
        if (neufs == appuyes) return
        (appuyes - neufs).forEach { touche(it, false) }
        val plus = neufs - appuyes
        plus.forEach { touche(it, true) }
        if (plus.isNotEmpty() && vibrer) coup()
        appuyes = neufs
        invalidate()
    }

    private fun coup() { performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP) }

    override fun onDraw(cv: Canvas) {
        val c = couleurs
        cv.save()
        cv.clipOutPath(trou) // le jeu se voit par cette ouverture
        cv.drawColor(c.nuit)
        // Coque : tranche sombre, face éclairée d'en haut, liseré de lumière
        val r = if (paysage) 40 * s else 38 * s
        val rb = if (paysage) r else 78 * s
        p.style = Paint.Style.FILL; p.color = c.sombre
        forme(coque, r, rb); cv.drawPath(chemin, p)
        zone.set(coque.left, coque.top, coque.right, coque.bottom - 7 * s)
        p.shader = LinearGradient(0f, 0f, width * 0.5f, height.toFloat(), intArrayOf(c.clair, c.corps, c.bas), floatArrayOf(0f, 0.28f, 1f), Shader.TileMode.CLAMP)
        forme(zone, r, rb); cv.drawPath(chemin, p); p.shader = null
        p.style = Paint.Style.STROKE; p.strokeWidth = 2 * dp; p.color = c.reflet
        zone.inset(dp, dp); forme(zone, r, rb); cv.drawPath(chemin, p)
        p.style = Paint.Style.FILL
        // Vitre
        p.color = c.reflet; zone.set(cadre); zone.offset(0f, 2 * dp); forme(zone, 20 * s, if (paysage) 20 * s else 46 * s); cv.drawPath(chemin, p)
        p.color = VITRE; forme(cadre, 20 * s, if (paysage) 20 * s else 46 * s); cv.drawPath(chemin, p)
        if (!paysage) {
            val y = ecran.bottom + 20 * s
            koala(cv, cadre.left + 25 * s, y, 11 * s)
            p.color = c.clair; p.typeface = police; p.textAlign = Paint.Align.LEFT; p.textSize = 15 * s
            cv.drawText(c.nom, cadre.left + 44 * s, y - (p.ascent() + p.descent()) / 2, p)
            p.color = 0x55FF4A5C; cv.drawCircle(cadre.right - 48 * s, y, 7 * s, p)
            p.color = 0xFFFF4A5C.toInt(); cv.drawCircle(cadre.right - 48 * s, y, 4 * s, p)
            // Grille du haut-parleur
            p.style = Paint.Style.STROKE; p.strokeCap = Paint.Cap.ROUND; p.strokeWidth = 5.5f * s; p.color = c.sombre
            val gx = coque.right - 84 * s; val gy = coque.bottom - 26 * s
            if (gy - 56 * s > boutons.first { it.code == KeyEvent.KEYCODE_BUTTON_START }.zone.top - 16 * s) for (i in 0..2) cv.drawLine(gx + i * 15 * s, gy - i * 3 * s, gx + (32 + i * 13) * s, gy - (42 - i * 2) * s, p)
            p.style = Paint.Style.FILL; p.strokeCap = Paint.Cap.BUTT
        }
        cv.restore()
        // Creux
        creux(cv, puits, puits.width() / 2)
        val a = boutons[0].zone; val b = boutons[1].zone
        cv.save()
        val angle = Math.toDegrees(atan2(a.centerY() - b.centerY(), a.centerX() - b.centerX()).toDouble()).toFloat()
        val mx = (a.centerX() + b.centerX()) / 2; val my = (a.centerY() + b.centerY()) / 2
        val dl = hypot(a.centerX() - b.centerX(), a.centerY() - b.centerY()) / 2 + a.width() / 2 + 6 * s; val dh = a.width() / 2 + 6 * s
        cv.rotate(angle, mx, my)
        zone2.set(mx - dl, my - dh, mx + dl, my + dh); creux(cv, zone2, dh)
        cv.restore()

        // Croix : elle s'enfonce du côté appuyé
        val bas = appuyes.any { it in KeyEvent.KEYCODE_DPAD_UP..KeyEvent.KEYCODE_DPAD_RIGHT }
        val t = croix.width() / 3
        fun bras(dy: Float) {
            val q = t * 0.16f
            chemin.rewind()
            chemin.addRoundRect(croix.left + t, croix.top + dy, croix.right - t, croix.bottom + dy, q, q, Path.Direction.CW)
            autre.rewind(); autre.addRoundRect(croix.left, croix.top + t + dy, croix.right, croix.bottom - t + dy, q, q, Path.Direction.CW)
            chemin.op(autre, Path.Op.UNION)
        }
        bras(6 * s); p.color = NOIR; cv.drawPath(chemin, p)
        val e = if (bas) 2 * s else 0f
        bras(e); p.color = PLASTIQUE; cv.drawPath(chemin, p)
        p.color = NOIR; cv.drawCircle(croix.centerX(), croix.centerY() + e, t * 0.3f, p)
        for ((code, dx, dy) in FLECHES) {
            val x = croix.centerX() + dx * t; val y = croix.centerY() + dy * t + e; val k = t * 0.2f
            p.color = if (code in appuyes) JAUNE else c.clair
            chemin.rewind()
            chemin.moveTo(x + dx * k, y + dy * k)
            chemin.lineTo(x - dx * k + dy * k, y - dy * k + dx * k)
            chemin.lineTo(x - dx * k - dy * k, y - dy * k - dx * k)
            chemin.close()
            cv.drawPath(chemin, p)
        }
        for (q in boutons) {
            val on = q.code in appuyes || (q.code == RAPIDE && rapide)
            val action = q.code == KeyEvent.KEYCODE_BUTTON_A || q.code == KeyEvent.KEYCODE_BUTTON_B
            val petit = q.code == KeyEvent.KEYCODE_BUTTON_SELECT || q.code == KeyEvent.KEYCODE_BUTTON_START
            val face = when { on && !action -> JAUNE; action -> c.action; petit -> PLASTIQUE; else -> c.sombre }
            val cote = when { on && !action -> 0xFFB57A10.toInt(); action -> c.actionSombre; petit -> NOIR; else -> c.nuit }
            val texte = when { on && !action -> NUIT; action -> c.actionTexte; else -> CLAIR }
            val rayon = if (action || petit) q.zone.height() / 2 else 13 * s
            val h = 5 * s; val dy = if (on) 4 * s else 0f
            p.color = cote; zone.set(q.zone); zone.offset(0f, h); cv.drawRoundRect(zone, rayon, rayon, p)
            p.color = face; zone.set(q.zone); zone.offset(0f, dy); cv.drawRoundRect(zone, rayon, rayon, p)
            // Reflet du haut
            p.style = Paint.Style.STROKE; p.strokeWidth = 2 * s; p.color = 0x38FFFFFF
            zone.inset(1.5f * s, 1.5f * s); cv.drawRoundRect(zone, rayon, rayon, p); p.style = Paint.Style.FILL
            p.color = texte
            val x = q.zone.centerX(); val y = q.zone.centerY() + dy; val u = 7.5f * s
            when (q.code) {
                MENU -> for (i in -1..1) cv.drawRoundRect(x - u * 1.25f, y + i * u - u * 0.2f, x + u * 1.25f, y + i * u + u * 0.2f, u * 0.2f, u * 0.2f, p)
                RAPIDE -> for (i in 0..1) { chemin.rewind(); val g = x - u * 1.3f + i * u * 1.3f; chemin.moveTo(g, y - u); chemin.lineTo(g + u * 1.35f, y); chemin.lineTo(g, y + u); chemin.close(); cv.drawPath(chemin, p) }
                else -> {
                    p.typeface = police; p.textAlign = Paint.Align.CENTER
                    p.textSize = (if (petit) 14f else if (action) 27f else 18f) * s
                    cv.drawText(q.texte, x, y - (p.ascent() + p.descent()) / 2, p)
                }
            }
        }
    }

    /** Rectangle arrondi dont le coin bas droit est plus rond : la silhouette de la console. */
    private fun forme(z: RectF, r: Float, coin: Float) { chemin.rewind(); chemin.addRoundRect(z, floatArrayOf(r, r, r, r, coin, coin, r, r), Path.Direction.CW) }

    private fun creux(cv: Canvas, z: RectF, r: Float) {
        p.color = couleurs.reflet; zone.set(z); zone.offset(0f, 2 * dp); cv.drawRoundRect(zone, r, r, p)
        p.shader = LinearGradient(0f, z.top, 0f, z.bottom, couleurs.sombre, couleurs.bas, Shader.TileMode.CLAMP)
        cv.drawRoundRect(z, r, r, p); p.shader = null
    }

    private fun koala(cv: Canvas, x: Float, y: Float, r: Float) {
        for (d in listOf(-1, 1)) { p.color = 0xFF7F8CC0.toInt(); cv.drawCircle(x + d * r * 0.9f, y - r * 0.6f, r * 0.55f, p); p.color = 0xFFF4D9E6.toInt(); cv.drawCircle(x + d * r * 0.9f, y - r * 0.6f, r * 0.28f, p) }
        p.color = 0xFFAAB5E2.toInt(); cv.drawCircle(x, y, r, p)
        p.color = NUIT
        for (d in listOf(-1, 1)) cv.drawCircle(x + d * r * 0.42f, y - r * 0.15f, r * 0.14f, p)
        cv.drawRoundRect(x - r * 0.22f, y - r * 0.08f, x + r * 0.22f, y + r * 0.5f, r * 0.22f, r * 0.22f, p)
    }

    companion object {
        const val MENU = -1
        const val RAPIDE = -2
        const val NUIT = 0xFF00071A.toInt()
        const val JAUNE = 0xFFFFC93C.toInt()
        const val CLAIR = 0xFFEEF2FF.toInt()
        private const val VITRE = 0xFF191428.toInt()
        private const val PLASTIQUE = 0xFF2A2440.toInt()
        private const val NOIR = 0xFF110C22.toInt()
        private val FLECHES = listOf(Triple(KeyEvent.KEYCODE_DPAD_UP, 0f, -1f), Triple(KeyEvent.KEYCODE_DPAD_DOWN, 0f, 1f), Triple(KeyEvent.KEYCODE_DPAD_LEFT, -1f, 0f), Triple(KeyEvent.KEYCODE_DPAD_RIGHT, 1f, 0f))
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
        }
    }
}
