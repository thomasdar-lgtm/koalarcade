package com.koala.arcade.retro

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.InputStream
import java.io.RandomAccessFile
import java.text.Normalizer
import java.util.zip.CRC32
import java.util.zip.GZIPInputStream

/**
 * Codes de triche. Ils viennent d'une base publique (fichiers fabriqués par outils/codes ; ds.py pour la DS) et d'une liste relue pour les Pokémon français.
 * [fichier] ouvre un des fichiers livrés dans assets/retro/codes.
 */
class Codes(private val console: Console, private val fichier: (String) -> InputStream) {
    /** [avant] : code technique à appliquer avec celui-ci. [attente] : valeurs que la mémoire doit contenir avant de l'appliquer. */
    data class Code(val nom: String, val code: String, val vo: String = "", val avant: String = "", val attente: String = "", val groupe: String = "") {
        /** Nom qui se comprend hors de sa rubrique : « Pokémon de départ n° 1 (génération 1) : Bulbizarre ». */
        val entier get() = if (groupe.isEmpty() || groupe.startsWith("Divers")) nom else "$groupe : $nom"
    }
    /** [proche] : même code inscrit et même révision que le jeu ouvert, mais fichier différent de l'officiel. [sure] : ces codes sont donnés pour la version exacte du jeu ouvert. */
    data class Section(val version: String, val sure: Boolean, val codes: List<Code>, val proche: Boolean = false)
    data class Actif(val nom: String, val code: String, val actif: Boolean, val main: Boolean = false, val avant: String = "", val attente: String = "") {
        fun json(): JSONObject = JSONObject().put("n", nom).put("c", code).put("a", actif).put("m", main).put("p", avant).put("w", attente)
    }

    /**
     * [exact] : nom officiel retrouvé par l'empreinte du fichier ; [noms] : titres supposés sinon (nom du fichier, pochette) ;
     * [marque] : code inscrit dans les jeux Game Boy Advance (BPEF = Émeraude française), présent aussi dans les versions de fans.
     */
    fun pour(exact: String?, noms: List<String>, marque: String = ""): List<Section> {
        if (console == Console.NDS) return pourDS(exact, noms, marque)
        val cles = (if (exact != null) listOf(exact) else noms).map(::cle).filter { it.isNotEmpty() }.distinct()
        val version = exact?.let(::version)
        val francais = fichier("francais.txt").bufferedReader().readLines()
        val sections = ArrayList<Section>()
        val autres = ArrayList<String>()
        val speciale = (listOf("*$marque").filter { marque.length == 4 } + cles).firstOrNull { "=$it" in francais }
        if (speciale != null) {
            val l = bloc(francais.asSequence(), speciale)
            autres += l.filter { it.startsWith("&") }.map { it.substring(1) }
            sections += decouper(l, version)
        }
        // La pochette peut être celle d'un autre épisode : seul le premier titre connu de la base compte.
        val sommaire = fichier("${console.id}.txt").bufferedReader().useLines { l -> l.associate { it.substringBefore('\t') to it.substringAfter('\t') } }
        for (k in (if (marque.isNotEmpty() && speciale == "*$marque") autres else (listOfNotNull(cles.firstOrNull { it in sommaire }) + autres)).distinct()) {
            val n = sommaire[k] ?: continue
            sections += GZIPInputStream(fichier("${console.id}-$n.bin")).bufferedReader().useLines { decouper(bloc(it, k), version) }
        }
        val vus = HashSet<String>()
        return sections.map { s -> s.copy(codes = s.codes.filter { vus.add(it.code) }) }.filter { it.codes.isNotEmpty() }.sortedBy { if (it.sure) 0 else 1 }
    }

    /** DS : [marque] = code inscrit dans la cartouche suivi de sa révision (« CPUF0 »). Un même jeu porte un titre différent selon le pays. */
    private fun pourDS(exact: String?, noms: List<String>, marque: String): List<Section> {
        val sommaire = fichier("nds.txt").bufferedReader().useLines { l -> l.associate { it.substringBefore('\t') to it.substringAfter('\t') } }
        val famille = if (marque.length < 5) emptyList() else fichier("nds-jeux.txt").bufferedReader().useLines { l -> l.filter { it.startsWith(marque.take(3)) }.map { it.split('\t') }.toList() }
        val propres = famille.filter { it[0] == marque.take(4) }
        val mien = exact ?: (propres.filter { it[1] == marque.drop(4) }.ifEmpty { propres }).firstOrNull()?.get(2)
        val version = mien?.let(::version)
        val freres = famille.sortedBy { "PFE".indexOf(it[0][3]).let { i -> if (i < 0) 9 else i } }.map { cle(it[2]) }
        val k = (listOfNotNull(mien).map(::cle) + (if (mien == null) noms.map(::cle) else emptyList()) + freres).firstOrNull { it in sommaire } ?: return emptyList()
        val vus = HashSet<String>()
        return GZIPInputStream(fichier("nds-${sommaire[k]}.bin")).bufferedReader().useLines { decouper(bloc(it, k), if (exact != null) version else null) }
            .map { s -> s.copy(codes = s.codes.filter { vus.add(it.code) }, proche = !s.sure && mien != null && cle(mien) == k && s.version == version) }
            .filter { it.codes.isNotEmpty() }.sortedBy { if (it.sure || it.proche) 0 else 1 }
    }

    private fun bloc(lignes: Sequence<String>, k: String): List<String> = lignes.dropWhile { it != "=$k" }.drop(1).takeWhile { !it.startsWith("=") }.toList()

    private fun decouper(lignes: List<String>, version: String?): List<Section> {
        val r = ArrayList<Section>()
        var v = ""; var groupe = ""; var avant = ""; var attente = ""; var l = ArrayList<Code>()
        fun clore() { if (l.isNotEmpty()) r += Section(v, v.isNotEmpty() && v == version, l); l = ArrayList() }
        for (x in lignes) when {
            x.startsWith("#") -> { clore(); v = x.substring(1); avant = ""; attente = ""; groupe = "" }
            x.startsWith("*") -> groupe = x.substring(1).ifEmpty { "Général" }
            x.startsWith("!") -> avant = x.substring(1)
            x.startsWith("@") -> attente = x.substring(1)
            x.startsWith("&") -> {}
            else -> { val t = x.split('\t'); if (t.size > 1) l += Code(t[0], t[1], t.getOrElse(2) { "" }, avant, attente, groupe) }
        }
        clore()
        return r
    }

    companion object {
        fun prise(c: Console) = c == Console.GB || c == Console.GBC || c == Console.GBA || c == Console.NES || c == Console.SNES || c == Console.NDS
        fun depuis(c: Context, console: Console) = Codes(console) { c.assets.open("retro/codes/$it") }

        private val ACCENTS = Regex("""\p{M}+""")
        private val ARTICLE = Regex("""^(.*?), (The|A|An|Les?|La|Der|Die|Das)\b(.*)$""")
        /** Même règle que cle() dans outils/codes/construire.py. */
        fun cle(nom: String): String {
            var n = nom.substringAfter('|').replace(Regex("""\s*[(\[].*"""), "")
            ARTICLE.find(n)?.let { n = it.groupValues[1] + it.groupValues[3] }
            n = ACCENTS.replace(Normalizer.normalize(n, Normalizer.Form.NFD), "").lowercase()
            return n.replace(Regex("^(the|les?|la) "), "").replace(Regex("[^a-z0-9]+"), "")
        }

        private val REGIONS = listOf("France" to "France", "Europe" to "Europe", "UK" to "Europe", "Australia" to "Europe", "World" to "Monde", "USA" to "USA", "(G)" to "Allemagne", "Germany" to "Allemagne", "Italy" to "Italie", "Spain" to "Espagne", "Japan" to "Japon", "Korea" to "Corée")
        /** Même règle que region() dans outils/codes/construire.py. */
        fun version(nom: String): String {
            val b = Regex("""\([^)]*\)""").findAll(nom).joinToString(" ") { it.value }
            val e = if ("USA" in b) "USA" else REGIONS.firstOrNull { it.first in b }?.second ?: return ""
            val m = Regex("""\(Rev (\w+)\)|[ (]v1?\.?([1-9])\b""", RegexOption.IGNORE_CASE).find(b) ?: return e
            return e + ", révision " + m.groupValues[1].ifEmpty { m.groupValues[2] }
        }

        private const val H = "[0-9A-F]"
        private val GB = Regex("(0[01]|8[01]|9[01])$H{6}|$H{3}-$H{3}(-$H{3})?")
        private val NES = Regex("$H{4}(\\?$H{2})?:$H{2}|[APZLGITYEOXUKSVN]{6}|[APZLGITYEOXUKSVN]{8}")
        private val SNES = Regex("$H{8}|$H{4}-$H{4}|$H{6}:$H{2}")
        /** Met un code saisi à la main dans la forme que le moteur comprend ; null s'il n'est pas reconnaissable. */
        fun propre(console: Console, saisie: String): String? {
            val morceaux = saisie.uppercase().replace('–', '-').split(Regex("[+;,\\s]+")).filter { it.isNotEmpty() }
            if (morceaux.isEmpty()) return null
            if (console != Console.GBA && console != Console.NDS) {
                val f = when (console) { Console.GB, Console.GBC -> GB; Console.NES -> NES; Console.SNES -> SNES; else -> return null }
                return morceaux.takeIf { l -> l.all(f::matches) }?.joinToString("+") {
                    // Le moteur Game Boy n'applique que le type 01 ; 80, 90 et 91 visent la même mémoire tant que la banque est la première.
                    if (f === GB && it.length == 8 && it.take(2) in setOf("00", "80", "81", "90", "91")) "01" + it.drop(2) else it
                }
            }
            val l = morceaux.flatMap { if (it.length == 12 || it.length == 16) listOf(it.take(8), it.drop(8)) else listOf(it) }
            if (l.size % 2 != 0 || l.any { x -> x.any { it !in "0123456789ABCDEF" } }) return null
            return l.chunked(2).map { (a, b) -> if (a.length != 8 || (b.length != 8 && (b.length != 4 || console == Console.NDS))) return null else "$a $b" }.joinToString("+")
        }

        private val TOUCHES = listOf(0x200 to "L", 0x100 to "R", 0x40 to "Haut", 0x80 to "Bas", 0x20 to "Gauche", 0x10 to "Droite", 0x1 to "A", 0x2 to "B", 0x8 to "Start", 0x4 to "Select")
        /** Combinaisons à presser pour que le code DS agisse, lues dans ses conditions (« L + R »). Vide s'il agit tout seul. */
        fun touches(code: String): List<String> {
            val r = LinkedHashSet<String>(); var suite = LinkedHashSet<String>()
            fun clore() { if (suite.isNotEmpty()) r += suite.joinToString(" + "); suite = LinkedHashSet() }
            for (p in code.split('+')) {
                val a = p.substringBefore(' ').toLongOrNull(16) ?: continue; val b = p.substringAfter(' ').toLongOrNull(16) ?: continue
                val adresse = (a and 0x0FFFFFFF).toInt()
                val bas = if (a shr 28 == 9L) ((b shr 16).toInt().inv() and 0xFFFF) and (b.toInt() and 0xFFFF).inv() else 0 // un bouton pressé se lit 0
                when {
                    a shr 28 != 9L -> clore()
                    adresse == 0x4000130 -> TOUCHES.filter { bas and it.first != 0 }.forEach { suite += it.second }
                    adresse == 0x4000136 -> { if (bas and 1 != 0) suite += "X"; if (bas and 2 != 0) suite += "Y" }
                    adresse and 0xFFFFF == 0xFFFA8 -> { if (bas and 0x400 != 0) suite += "X"; if (bas and 0x800 != 0) suite += "Y" }
                    else -> clore()
                }
            }
            clore()
            return r.toList()
        }

        /** Deux codes DS qui écrivent aux mêmes endroits, avec d'autres valeurs : un seul peut agir. */
        fun rivaux(a: String, b: String) = a != b && a.length == b.length && a.split('+').map { it.substringBefore(' ') } == b.split('+').map { it.substringBefore(' ') }

        /** Codes à donner au moteur, dans l'ordre. Tant que [memoire] ne contient pas les valeurs attendues, seul le code technique est posé. */
        fun aPoser(console: Console, codes: List<Actif>, memoire: () -> ByteArray?): Pair<List<String>, Boolean> {
            val actifs = codes.filter { it.actif }
            val m by lazy(memoire)
            val prets = HashMap<String, Boolean>()
            val (oui, non) = actifs.partition { it.attente.isEmpty() || prets.getOrPut(it.attente) { m?.let { x -> contient(x, it.attente) } == true } }
            val l = (actifs.map { it.avant }.filter { it.isNotEmpty() }.distinct() + oui.map { it.code }).distinct()
            // Le moteur Game Boy ne lit qu'un code à la fois.
            return (if (console == Console.GB || console == Console.GBC) l.flatMap { it.split('+') }.distinct() else l) to non.isNotEmpty()
        }

        /** Les mots (32 bits, petit-boutistes) se suivent-ils quelque part dans la mémoire ? */
        fun contient(m: ByteArray, mots: String): Boolean {
            val o = mots.split(' ').flatMap { w -> val v = w.toLong(16); (0..3).map { (v shr (8 * it)).toByte() } }.toByteArray()
            var i = 0
            while (i <= m.size - o.size) { var k = 0; while (k < o.size && m[i + k] == o[k]) k++; if (k == o.size) return true; i++ }
            return false
        }

        /** Nom officiel du jeu d'après son empreinte (avec et sans l'en-tête ajouté à certaines copies), et code inscrit dans un jeu GBA. */
        fun identifier(c: Context, console: Console, jeu: File): Pair<String?, String> {
            val saut = when { console == Console.NES -> 16; console == Console.SNES && jeu.length() % 1024 == 512L -> 512; else -> 0 }
            val tout = CRC32(); val nu = CRC32()
            var marque = ""
            RandomAccessFile(jeu, "r").use { f ->
                if (console == Console.GBA && jeu.length() > 0xB0) { f.seek(0xAC); val b = ByteArray(4); f.readFully(b); marque = String(b, Charsets.ISO_8859_1).takeIf { s -> s.all { it in 'A'..'Z' || it in '0'..'9' } } ?: "" }
                if (console == Console.NDS && jeu.length() > 0x200) { f.seek(0); val b = ByteArray(0x20); f.readFully(b); marque = String(b, 0xC, 4, Charsets.ISO_8859_1).takeIf { s -> s.all { it in 'A'..'Z' || it in '0'..'9' } }?.plus(b[0x1E].toInt() and 0xFF) ?: "" }
                f.seek(0)
                val b = ByteArray(1 shl 16); var pos = 0L
                while (true) {
                    val n = f.read(b); if (n < 0) break
                    tout.update(b, 0, n)
                    val d = (saut - pos).coerceIn(0, n.toLong()).toInt(); nu.update(b, d, n - d); pos += n
                }
            }
            val voulus = setOf("C%08X".format(tout.value), "C%08X".format(nu.value))
            if (console == Console.NDS) return c.assets.open("retro/codes/nds-jeux.txt").bufferedReader().useLines { x -> x.map { it.split('\t') }.firstOrNull { "C" + it[3] in voulus } }?.get(2) to marque
            for (l in if (console == Console.GB || console == Console.GBC) listOf(console.id, if (console == Console.GB) "gbc" else "gb") else listOf(console.id))
                c.assets.open("retro/$l.txt").bufferedReader().useLines { x -> x.firstOrNull { it.length > 9 && it.startsWith("C") && it.substring(0, 9) in voulus } }?.let { return it.substring(9) to marque }
            return null to marque
        }

        private fun memoire(c: Context) = c.getSharedPreferences("retro_codes", Context.MODE_PRIVATE)
        fun lire(c: Context, cle: String): List<Actif> = runCatching {
            val a = JSONArray(memoire(c).getString(cle, "[]"))
            (0 until a.length()).map { val o = a.getJSONObject(it); Actif(o.getString("n"), o.getString("c"), o.getBoolean("a"), o.optBoolean("m"), o.optString("p"), o.optString("w")) }
        }.getOrDefault(emptyList())
        fun noter(c: Context, cle: String, l: List<Actif>) {
            // Un code de la base éteint n'a pas besoin d'être retenu ; ceux ajoutés à la main restent.
            val g = l.filter { it.actif || it.main }
            memoire(c).edit().apply { if (g.isEmpty()) remove(cle) else putString(cle, JSONArray(g.map { it.json() }).toString()) }.commit()
        }
    }
}
