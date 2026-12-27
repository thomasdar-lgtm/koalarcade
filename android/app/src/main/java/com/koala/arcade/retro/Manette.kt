package com.koala.arcade.retro

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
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
        add(Bouton(KeyEvent.KEYCODE_BUTTON_SELECT, "SELECT", false))
        add(Bouton(KeyEvent.KEYCODE_BUTTON_START, "START", false))
        add(Bouton(MENU, "", true))
        add(Bouton(RAPIDE, "", true))
    }
    private var appuyes = emptySet<Int>()
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    private val chemin = Path()

    var vibrer = true
    var rapide = false
        set(v) { field = v; invalidate() }
    var paysage = false
        private set

    /** Place les boutons et rend la zone laissée au jeu. */
    fun placer(l: Int, h: Int, haut: Int, bas: Int, gauche: Int, droite: Int): RectF {
        paysage = l > h
        val s = dp * (min(l, h) / dp / 360f).coerceIn(0.85f, 1.35f)
        val x0 = gauche.toFloat(); val x1 = (l - droite).toFloat()
        fun poser(code: Int, x: Float, y: Float, w: Float, k: Float) {
            boutons.firstOrNull { it.code == code }?.zone?.set(x - w * s / 2, y - k * s / 2, x + w * s / 2, y + k * s / 2)
        }
        val jeu: RectF
        if (!paysage) {
            val hj = min(l / console.ratio, (h - haut - bas) * 0.52f)
            jeu = RectF(0f, haut.toFloat(), l.toFloat(), haut + hj)
            val zh = haut + hj; val zb = (h - bas).toFloat(); val z = zb - zh
            val yh = zh + 34 * s
            poser(KeyEvent.KEYCODE_BUTTON_L1, x0 + 54 * s, yh, 84f, 44f)
            poser(KeyEvent.KEYCODE_BUTTON_R1, x1 - 54 * s, yh, 84f, 44f)
            poser(MENU, l / 2f - 27 * s, yh, 44f, 44f)
            poser(RAPIDE, l / 2f + 27 * s, yh, 44f, 44f)
            val yc = zh + (z * 0.54f).coerceIn(136 * s, 260 * s)
            croix.set(x0 + 12 * s, yc - 78 * s, x0 + 168 * s, yc + 78 * s)
            poser(KeyEvent.KEYCODE_BUTTON_A, x1 - 48 * s, yc - 26 * s, 74f, 74f)
            poser(KeyEvent.KEYCODE_BUTTON_B, x1 - 128 * s, yc + 26 * s, 74f, 74f)
            val yb = min(yc + 132 * s, zb - 30 * s)
            poser(KeyEvent.KEYCODE_BUTTON_SELECT, l / 2f - 48 * s, yb, 84f, 36f)
            poser(KeyEvent.KEYCODE_BUTTON_START, l / 2f + 48 * s, yb, 84f, 36f)
        } else {
            // Tablette : le jeu tient entre les commandes. Téléphone : il garde toute la hauteur.
            val bord = if (h / dp >= 600) 172 * s else 0f
            jeu = if (bord > 0) RectF(x0 + bord, 0f, x1 - bord, h.toFloat()) else RectF(0f, 0f, l.toFloat(), h.toFloat())
            val yc = h * 0.56f
            croix.set(x0 + 10 * s, yc - 74 * s, x0 + 158 * s, yc + 74 * s)
            poser(KeyEvent.KEYCODE_BUTTON_L1, x0 + 54 * s, 32 * s, 84f, 44f)
            poser(KeyEvent.KEYCODE_BUTTON_R1, x1 - 54 * s, 32 * s, 84f, 44f)
            val dec = if (console.gachettes) 84 * s else 32 * s
            poser(MENU, x0 + 34 * s, dec, 44f, 44f)
            poser(RAPIDE, x1 - 34 * s, dec, 44f, 44f)
            poser(KeyEvent.KEYCODE_BUTTON_A, x1 - 48 * s, yc - 22 * s, 72f, 72f)
            poser(KeyEvent.KEYCODE_BUTTON_B, x1 - 124 * s, yc + 26 * s, 72f, 72f)
            poser(KeyEvent.KEYCODE_BUTTON_SELECT, x0 + 84 * s, h - 28 * s, 84f, 34f)
            poser(KeyEvent.KEYCODE_BUTTON_START, x1 - 84 * s, h - 28 * s, 84f, 34f)
        }
        android.util.Log.d("KoalaRetro", "BOUTONS " + boutons.joinToString(" ") { "${it.code}=${it.zone.centerX().toInt()},${it.zone.centerY().toInt()}" } + " droite=${(croix.right - croix.width() / 6).toInt()},${croix.centerY().toInt()}")
        invalidate()
        return jeu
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
        val fond = if (paysage) 0x55 else 0xFF
        fun plaque(on: Boolean) = if (on) JAUNE else Color.argb(fond, 0x0E, 0x1B, 0x40)
        val trait = Color.argb(if (paysage) 0x88 else 0xFF, 0x33, 0x48, 0x8C)
        // Croix
        val b = croix.width() / 3
        p.style = Paint.Style.FILL; p.color = plaque(false)
        chemin.rewind()
        val r = b * 0.28f
        chemin.addRoundRect(croix.left + b, croix.top, croix.right - b, croix.bottom, r, r, Path.Direction.CW)
        val h = Path().apply { addRoundRect(croix.left, croix.top + b, croix.right, croix.bottom - b, r, r, Path.Direction.CW) }
        chemin.op(h, Path.Op.UNION)
        cv.drawPath(chemin, p)
        p.style = Paint.Style.STROKE; p.strokeWidth = 1.5f * dp; p.color = trait
        cv.drawPath(chemin, p)
        p.style = Paint.Style.FILL
        for ((code, dx, dy) in FLECHES) {
            val x = croix.centerX() + dx * b; val y = croix.centerY() + dy * b; val t = b * 0.24f
            p.color = if (code in appuyes) JAUNE else CLAIR
            chemin.rewind()
            chemin.moveTo(x + dx * t, y + dy * t)
            chemin.lineTo(x - dx * t + dy * t, y - dy * t + dx * t)
            chemin.lineTo(x - dx * t - dy * t, y - dy * t - dx * t)
            chemin.close()
            cv.drawPath(chemin, p)
        }
        for (q in boutons) {
            val on = q.code in appuyes || (q.code == RAPIDE && rapide)
            val rayon = q.zone.height() / 2
            p.style = Paint.Style.FILL
            p.color = if (!on && q.code == KeyEvent.KEYCODE_BUTTON_A) Color.argb(if (paysage) 0x99 else 0xFF, 0xD9, 0x28, 0x3A) else plaque(on)
            cv.drawRoundRect(q.zone, rayon, rayon, p)
            if (q.code != KeyEvent.KEYCODE_BUTTON_A) { p.style = Paint.Style.STROKE; p.color = trait; cv.drawRoundRect(q.zone, rayon, rayon, p); p.style = Paint.Style.FILL }
            p.color = if (on) NUIT else CLAIR
            val x = q.zone.centerX(); val y = q.zone.centerY(); val u = q.zone.height() * 0.17f
            when (q.code) {
                MENU -> for (i in -1..1) cv.drawRoundRect(x - u * 1.5f, y + i * u * 1.2f - u * 0.25f, x + u * 1.5f, y + i * u * 1.2f + u * 0.25f, u * 0.25f, u * 0.25f, p)
                RAPIDE -> for (i in 0..1) { chemin.rewind(); val g = x - u * 1.5f + i * u * 1.5f; chemin.moveTo(g, y - u * 1.2f); chemin.lineTo(g + u * 1.6f, y); chemin.lineTo(g, y + u * 1.2f); chemin.close(); cv.drawPath(chemin, p) }
                else -> {
                    p.typeface = police; p.textAlign = Paint.Align.CENTER
                    p.textSize = q.zone.height() * (if (q.texte.length > 1) 0.34f else 0.42f)
                    cv.drawText(q.texte, x, y - (p.ascent() + p.descent()) / 2, p)
                }
            }
        }
    }

    companion object {
        const val MENU = -1
        const val RAPIDE = -2
        const val NUIT = 0xFF00071A.toInt()
        const val JAUNE = 0xFFFFC93C.toInt()
        const val CLAIR = 0xFFEEF2FF.toInt()
        private val FLECHES = listOf(Triple(KeyEvent.KEYCODE_DPAD_UP, 0f, -1f), Triple(KeyEvent.KEYCODE_DPAD_DOWN, 0f, 1f), Triple(KeyEvent.KEYCODE_DPAD_LEFT, -1f, 0f), Triple(KeyEvent.KEYCODE_DPAD_RIGHT, 1f, 0f))
    }
}
