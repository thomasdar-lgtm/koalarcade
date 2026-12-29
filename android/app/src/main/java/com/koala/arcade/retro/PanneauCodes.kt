package com.koala.arcade.retro

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.drawable.GradientDrawable
import android.text.Editable
import android.text.InputType
import android.text.TextWatcher
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.widget.BaseAdapter
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.ScrollView
import android.widget.TextView
import java.text.Normalizer

/** L'écran « Codes de triche » du menu de jeu : codes allumés en tête, puis ceux de la bonne version, puis ceux des autres. */
class PanneauCodes(private val a: JeuActivity, private val console: Console, private val sections: List<Codes.Section>) : FrameLayout(a) {
    private sealed class Rang {
        class Titre(val texte: String, val note: String = "") : Rang()
        class Bouton(val texte: String, val action: () -> Unit) : Rang()
        class Code(var c: Codes.Actif, val vo: String, val court: String = c.nom) : Rang()
        class Groupe(val nom: String, val n: Int, val ouvert: Boolean, val cle: String) : Rang()
    }
    private var rangs = emptyList<Rang>()
    private var filtre = ""
    private val ouverts = HashSet<String>()
    private val gestes = HashMap<String, String>()
    /** Sur DS, beaucoup de codes attendent une combinaison de boutons : on l'écrit sous leur nom. */
    private fun detail(c: Codes.Actif, vo: String): String {
        if (console != Console.NDS) return vo
        val g = gestes.getOrPut(c.code) { val t = Codes.touches(c.code); if (t.isEmpty()) "" else "Pour l'utiliser : " + t.take(3).joinToString(" ou ") + if (t.size > 3) "…" else "" }
        return if (g.isEmpty()) vo else if (vo.isEmpty()) g else "$g\n$vo"
    }
    private val total = sections.sumOf { it.codes.size }
    private val colonne = LinearLayout(a).apply { orientation = LinearLayout.VERTICAL }
    private val adaptateur = object : BaseAdapter() {
        override fun getCount() = rangs.size
        override fun getItem(i: Int) = rangs[i]
        override fun getItemId(i: Int) = i.toLong()
        override fun getViewTypeCount() = 4
        override fun getItemViewType(i: Int) = when (rangs[i]) { is Rang.Titre -> 0; is Rang.Bouton -> 1; is Rang.Code -> 2; is Rang.Groupe -> 3 }
        override fun areAllItemsEnabled() = false
        override fun isEnabled(i: Int) = rangs[i] !is Rang.Titre
        override fun getView(i: Int, v: View?, p: ViewGroup): View = when (val r = rangs[i]) {
            is Rang.Titre -> LinearLayout(a).apply {
                orientation = LinearLayout.VERTICAL; setPadding(a.px(4), a.px(20), a.px(4), a.px(6))
                addView(a.texte(r.texte, a.noir, 16f))
                if (r.note.isNotEmpty()) addView(a.texte(r.note, a.gras, 13f).apply { setTextColor(JeuActivity.GRIS); setPadding(0, a.px(2), 0, 0) })
            }
            is Rang.Bouton -> FrameLayout(a).apply { setPadding(0, a.px(5), 0, a.px(5)); addView(a.bouton(r.texte) {}.apply { isClickable = false; isFocusable = false }, LayoutParams(-1, -2)) }
            is Rang.Groupe -> (v as? Tete ?: Tete(a)).apply { montrer(r.nom, r.n, r.ouvert) }
            is Rang.Code -> (v as? Ligne ?: Ligne(a)).apply { montrer(r.court, detail(r.c, r.vo), r.c.actif) }
        }
    }
    private val liste = ListView(a).apply {
        divider = null; isVerticalScrollBarEnabled = false; itemsCanFocus = false; clipToPadding = false
        setPadding(0, 0, 0, a.px(24)); cacheColorHint = Color.TRANSPARENT
        selector = GradientDrawable().apply { cornerRadius = 15 * a.dp; setStroke(a.px(3), Manette.JAUNE) }; isDrawSelectorOnTop = true
        setOnItemClickListener { _, _, i, _ -> when (val r = rangs[i]) { is Rang.Code -> a.basculer(r.c); is Rang.Bouton -> r.action(); is Rang.Groupe -> { if (!ouverts.remove(r.cle)) ouverts += r.cle; rafraichir() }; else -> {} } }
        setOnItemLongClickListener { _, _, i, _ -> val r = rangs[i]; if (r is Rang.Code && r.c.main) { saisie(r.c); true } else false }
    }

    init {
        // Mêmes couleurs que le menu ; un appui dans le vide ne ferme pas, pour ne pas perdre sa recherche.
        setBackgroundColor(Coque.de(console).nuit and 0xFFFFFF or (0xF4 shl 24)); isClickable = true
        addView(colonne, LayoutParams(minOf(a.largeur(), a.px(520)), -1, Gravity.CENTER_HORIZONTAL))
        accueil()
    }

    private fun entete(titre: String, retour: () -> Unit) = LinearLayout(a).apply {
        gravity = Gravity.CENTER_VERTICAL
        addView(a.texte(titre, a.noir, 22f).apply { setPadding(a.px(4), 0, a.px(8), 0) }, LinearLayout.LayoutParams(0, -2, 1f))
        addView(a.bouton("Retour", clic = retour), LinearLayout.LayoutParams(a.px(104), -2))
    }

    private fun accueil() {
        clavier(false)
        colonne.removeAllViews()
        val m = a.marges()
        colonne.setPadding(a.px(20) , m.first + a.px(14), a.px(20), m.second)
        colonne.addView(entete("Codes de triche") { a.fermerCodes() })
        if (total > 12) colonne.addView(champ("Chercher parmi $total codes", filtre).apply {
            addTextChangedListener(object : TextWatcher {
                override fun beforeTextChanged(s: CharSequence?, d: Int, n: Int, f: Int) {}
                override fun onTextChanged(s: CharSequence?, d: Int, n: Int, f: Int) {}
                override fun afterTextChanged(s: Editable) { filtre = s.toString(); rafraichir() }
            })
        }, a.ligne(12))
        colonne.addView(liste, LinearLayout.LayoutParams(-1, 0, 1f).apply { topMargin = a.px(4) })
        liste.adapter = adaptateur
        rafraichir()
    }

    /** Un interrupteur vient de changer : les lignes restent à leur place, sinon le doigt tomberait sur une autre au deuxième appui. */
    fun suivre() {
        val etat = a.codes.associate { it.code to it.actif }
        for (r in rangs) if (r is Rang.Code) r.c = r.c.copy(actif = etat[r.c.code] == true)
        adaptateur.notifyDataSetChanged()
    }

    /** Refait la liste depuis les codes retenus pour ce jeu. */
    fun rafraichir() {
        val retenus = a.codes
        val allumes = retenus.filter { it.actif }
        val r = ArrayList<Rang>()
        val mots = simple(filtre).split(' ').filter { it.isNotEmpty() }
        fun garde(vararg t: String) = mots.isEmpty() || simple(t.joinToString(" ")).let { x -> mots.all { it in x } }
        val vo = HashMap<String, String>().apply { for (s in sections) for (c in s.codes) put(c.code, c.vo) }
        if (mots.isEmpty()) {
            if (allumes.isNotEmpty()) {
                r += Rang.Titre("Allumés", if (a.codesEnAttente) "Entre dans une maison ou sors-en : certains codes démarrent à ce moment-là." else "")
                allumes.forEach { r += Rang.Code(it, vo[it.code] ?: "") }
                r += Rang.Bouton("Tout éteindre") { a.eteindreCodes() }
            }
            if (a.avantCodes.exists()) r += Rang.Bouton("Reprendre la partie d'avant les codes") { a.revenirAvantCodes() }
            retenus.filter { it.main && !it.actif }.let { l -> if (l.isNotEmpty()) { r += Rang.Titre("Ajoutés par toi"); l.forEach { r += Rang.Code(it, "") } } }
            r += Rang.Bouton("Ajouter un code") { saisie(null) }
        }
        for (s in sections) {
            val l = s.codes.filter { c -> garde(c.nom, c.vo, c.groupe) && (mots.isNotEmpty() || allumes.none { it.code == c.code }) }
            if (l.isEmpty()) continue
            r += if (s.proche) Rang.Titre("Sans doute ta version (${s.version})", "D'après le code inscrit dans ton jeu. Si c'est une version de fan, ils peuvent la bloquer.")
            else if (s.sure) Rang.Titre("Pour ta version (${s.version})", "Publiés par des joueurs. Allume-les un par un.")
            else Rang.Titre(if (s.version.isEmpty()) "Version non précisée" else "Version ${s.version}", if (sections.any { it.sure || it.proche }) "Prévus pour une autre version que la tienne : ils peuvent ne rien faire ou bloquer le jeu." else "Ton fichier n'est pas une version reconnue : ces codes peuvent ne rien faire ou bloquer le jeu.")
            fun rang(c: Codes.Code) = Rang.Code(Codes.Actif(c.entier, c.code, allumes.any { it.code == c.code }, false, c.avant, c.attente), c.vo, c.nom)
            if (l.all { it.groupe.isEmpty() }) l.forEach { r += rang(it) }
            else for ((g, x) in l.groupBy { it.groupe }) {
                val k = s.version + "|" + g; val ouvert = k in ouverts || (mots.isNotEmpty() && l.size <= 60)
                r += Rang.Groupe(g, x.size, ouvert, k)
                if (ouvert) x.forEach { r += rang(it) }
            }
        }
        if (total == 0) r += Rang.Titre("Aucun code connu pour ce jeu", "Tu peux en ajouter un trouvé ailleurs.")
        else if (mots.isNotEmpty() && r.isEmpty()) r += Rang.Titre("Aucun code trouvé", "Beaucoup de codes sont en anglais : essaie « lives », « energy » ou « money ».")
        rangs = r
        adaptateur.notifyDataSetChanged()
    }

    private fun saisie(modele: Codes.Actif?) {
        colonne.removeAllViews()
        val exemple = when (console) { Console.GB, Console.GBC -> "01FF16D0 ou 3E2-A4F-E6E"; Console.GBA -> "82025BC4 423F ou 8+8 chiffres"; Console.NES -> "0075:09 ou SXIOPO"; Console.NDS -> "94000130 FFFB0000 (8+8 chiffres)"; else -> "7E0DBE63 ou C2C1-4E9C" }
        val nom = champ("Ce que fait le code", modele?.nom ?: "").apply { inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES }
        val code = champ("Le code", modele?.code?.replace('+', '\n') ?: "").apply {
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE or InputType.TYPE_TEXT_FLAG_CAP_CHARACTERS or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            maxLines = 6; setSingleLine(false)
        }
        val avis = a.texte("Une ligne par code. Exemple : $exemple", a.gras, 13f).apply { setTextColor(JeuActivity.GRIS); setPadding(a.px(4), a.px(8), a.px(4), 0) }
        val corps = LinearLayout(a).apply {
            orientation = LinearLayout.VERTICAL
            addView(nom, a.ligne(16)); addView(code, a.ligne()); addView(avis)
            addView(a.bouton(if (modele == null) "Ajouter et allumer" else "Enregistrer", true) {
                val c = Codes.propre(console, code.text.toString())
                if (c == null) { avis.text = "Ce code n'a pas une forme connue pour cette console. Exemple : $exemple"; avis.setTextColor(0xFFFFB4A8.toInt()) }
                else { a.ajouterCode(nom.text.toString().trim().ifEmpty { c.take(24) }, c, modele); accueil() }
            }, a.ligne(18))
            if (modele != null) addView(a.bouton("Supprimer ce code") { a.supprimerCode(modele); accueil() }, a.ligne())
        }
        colonne.addView(entete(if (modele == null) "Ajouter un code" else "Modifier le code") { accueil() })
        colonne.addView(ScrollView(a).apply { isVerticalScrollBarEnabled = false; addView(corps) }, LinearLayout.LayoutParams(-1, 0, 1f))
        nom.requestFocus()
    }

    private fun champ(indice: String, valeur: String) = EditText(a).apply {
        typeface = a.gras; textSize = 16f; setTextColor(Color.WHITE); setHintTextColor(JeuActivity.GRIS); hint = indice; setText(valeur)
        setSingleLine(true); imeOptions = EditorInfo.IME_ACTION_DONE or EditorInfo.IME_FLAG_NO_EXTRACT_UI
        background = GradientDrawable().apply { cornerRadius = 13 * a.dp; setColor(0x33000000); setStroke(a.px(1), 0x66FFFFFF) }
        setPadding(a.px(14), a.px(12), a.px(14), a.px(12))
    }

    private fun clavier(@Suppress("SameParameterValue") oui: Boolean) { if (!oui) (a.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager).hideSoftInputFromWindow(windowToken, 0) }
    private fun simple(t: String) = Normalizer.normalize(t, Normalizer.Form.NFD).replace(Regex("""\p{M}+"""), "").lowercase()

    /** Une rubrique qui s'ouvre et se ferme. */
    private class Tete(val a: JeuActivity) : LinearLayout(a) {
        private val nom = a.texte("", a.noir, 15.5f)
        private val compte = a.texte("", a.gras, 13f).apply { setTextColor(JeuActivity.GRIS) }
        private val fleche = Fleche(a)
        init {
            gravity = Gravity.CENTER_VERTICAL; minimumHeight = a.px(52); setPadding(a.px(12), a.px(6), a.px(14), a.px(6))
            addView(nom, LayoutParams(0, -2, 1f)); addView(compte); addView(fleche, LayoutParams(a.px(14), a.px(14)).apply { leftMargin = a.px(12) })
        }
        fun montrer(n: String, c: Int, ouvert: Boolean) { nom.text = n; compte.text = "$c"; fleche.ouvert = ouvert; fleche.invalidate(); contentDescription = "$n, $c codes, ${if (ouvert) "ouvert" else "fermé"}" }
    }

    private class Fleche(val a: JeuActivity) : View(a) {
        var ouvert = false
        private val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Manette.JAUNE; style = Paint.Style.STROKE; strokeWidth = a.px(2) * 1.2f; strokeCap = Paint.Cap.ROUND; strokeJoin = Paint.Join.ROUND }
        override fun onDraw(c: Canvas) {
            val l = width.toFloat(); val h = height.toFloat(); val t = android.graphics.Path()
            if (ouvert) { t.moveTo(l * .15f, h * .33f); t.lineTo(l * .5f, h * .68f); t.lineTo(l * .85f, h * .33f) } else { t.moveTo(l * .33f, h * .15f); t.lineTo(l * .68f, h * .5f); t.lineTo(l * .33f, h * .85f) }
            c.drawPath(t, p)
        }
    }

    /** Un code : son nom, le texte d'origine s'il a été traduit, et son interrupteur. */
    private class Ligne(val a: JeuActivity) : LinearLayout(a) {
        private val nom = a.texte("", a.gras, 15.5f).apply { setTextColor(Color.WHITE) }
        private val vo = a.texte("", a.gras, 12f).apply { setTextColor(JeuActivity.GRIS) }
        private val bascule = Interrupteur(a)
        init {
            gravity = Gravity.CENTER_VERTICAL; minimumHeight = a.px(56); setPadding(a.px(12), a.px(8), a.px(12), a.px(8))
            addView(LinearLayout(a).apply { orientation = VERTICAL; addView(nom); addView(vo) }, LayoutParams(0, -2, 1f))
            addView(bascule, LayoutParams(a.px(52), a.px(30)).apply { leftMargin = a.px(12) })
        }
        fun montrer(n: String, v: String, oui: Boolean) {
            nom.text = n; vo.text = v; vo.visibility = if (v.isEmpty()) View.GONE else View.VISIBLE; bascule.oui = oui; bascule.invalidate()
            contentDescription = "$n, ${if (oui) "allumé" else "éteint"}"
        }
    }

    private class Interrupteur(val a: JeuActivity) : View(a) {
        var oui = false
        private val p = Paint(Paint.ANTI_ALIAS_FLAG)
        override fun onDraw(c: Canvas) {
            val h = height.toFloat(); val l = width.toFloat(); val r = h / 2
            p.color = if (oui) Manette.JAUNE else 0x40FFFFFF; c.drawRoundRect(0f, 0f, l, h, r, r, p)
            p.color = if (oui) Manette.NUIT else Color.WHITE; c.drawCircle(if (oui) l - r else r, r, r - a.px(4), p)
        }
    }
}
