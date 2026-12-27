package com.koala.arcade.retro

import android.content.Context
import java.text.Normalizer

/** Noms officiels (par empreinte du fichier) et jaquettes disponibles, lus dans les fichiers livrés avec l'appli. */
class Titres(lignes: Sequence<String>) {
    private val parEmpreinte = HashMap<String, String>()
    private val jaquettes = HashSet<String>()
    private val parTitre = HashMap<String, MutableList<String>>()

    init {
        for (l in lignes) {
            if (l.startsWith("N")) {
                val n = l.substring(1)
                jaquettes += n
                parTitre.getOrPut(normaliser(n)) { ArrayList(2) } += n
            } else if (l.startsWith("C") && l.length > 9) parEmpreinte[l.substring(1, 9)] = l.substring(9)
        }
    }

    data class Resultat(val titre: String, val jaquette: String?)

    /** [interne] : nom inscrit dans le jeu lui-même, dernier recours quand ni l'empreinte ni le nom du fichier ne parlent. */
    fun chercher(crc: String, fichier: String, interne: String = ""): Resultat {
        val base = fichier.substringBeforeLast('.').replace(COLLES, "$1 $2")
        val officiel = parEmpreinte[crc]
        val nom = officiel ?: base.replace('_', ' ')
        return Resultat(propre(nom), jaquette(nom) ?: (if (officiel != null) jaquette(base) else null) ?: interne.takeIf { it.length > 3 }?.let(::jaquette))
    }

    private fun jaquette(nom: String): String? {
        val exact = nom.map { if (it in "&*/:`<>?\\|\"") '_' else it }.joinToString("")
        if (exact in jaquettes) return exact
        val cle = normaliser(nom)
        return approchant(cle, nom) ?: cle.split(' ').filter { it !in BRUIT }.joinToString(" ").takeIf { it != cle }?.let { approchant(it, nom) }
    }

    private fun approchant(cle: String, nom: String): String? {
        if (cle.isEmpty()) return null
        parTitre[cle]?.let { return meilleur(it, nom) }
        // Nom incomplet ou un peu différent (« Zelda Links Awakening », « Pokemon Bleu ») : tous les mots doivent se retrouver dans le titre.
        val mots = cle.split(' ')
        if (mots.size < 2) return null
        // Écart de chaque mot : 0 s'il est identique, 1 si c'est le début d'un mot, 2 s'il ne diffère que par sa terminaison.
        val possibles = parTitre.keys.mapNotNull { k ->
            val t = k.split(' ')
            var ecart = 0
            for (m in mots) ecart += when {
                m in t || ROMAINS[m]?.let { it in t } == true -> 0
                m.length >= 4 && t.any { it.startsWith(m) } -> 1
                m.length >= 4 && t.any { racine(it) == racine(m) } -> 2
                else -> return@mapNotNull null
            }
            k to ecart
        }
        val choix = possibles.minByOrNull { (k, ecart) ->
            val noms = parTitre[k]!!
            val region = noms.minOf { n -> REGIONS.indexOfFirst { n.contains(it) }.let { if (it < 0) REGIONS.size + 3 else it } }
            val debut = noms.any { normaliser(it.replace(BALISES, "").substringBefore(" - ")) == cle }
            ecart * 40 + region * 3 + k.length - (if (debut) 60 else 0)
        }?.first ?: return null
        // Un titre bien plus long que le nom n'est retenu que s'il est presque seul à convenir.
        val debut = parTitre[choix]!!.any { normaliser(it.replace(BALISES, "").substringBefore(" - ")) == cle }
        return if (debut || choix.length <= cle.length * 2 + 6 || possibles.size <= 3) meilleur(parTitre[choix]!!, nom) else null
    }

    /** « bleue », « bleus » et « bleu » se valent. */
    private fun racine(m: String): String { var r = m; while (r.length > 3 && (r.endsWith('e') || r.endsWith('s'))) r = r.dropLast(1); return r }

    private fun meilleur(noms: List<String>, voulu: String) = noms.minByOrNull { n ->
        var p = REGIONS.indexOfFirst { n.contains(it) }.let { if (it < 0) REGIONS.size else it }
        REGIONS.forEach { r -> if (voulu.contains(r) && n.contains(r)) p -= 20 }
        if (EXTRAS.any { n.contains(it) }) p += 10
        p * 1000 + n.length
    }

    companion object {
        private val REGIONS = listOf("France", "Europe", "World", "USA")
        private val EXTRAS = listOf("(Beta", "(Proto", "(Demo", "(Sample", "(Pirate", "(Unl", "Virtual Console", "Hack")
        private val BALISES = Regex("""\s*[(\[][^)\]]*[)\]]""")
        private val ACCENTS = Regex("""\p{M}+""")
        private val AUTRES = Regex("""[^a-z0-9]+""")
        private val ROMAINS = mapOf("2" to "ii", "3" to "iii", "4" to "iv", "5" to "v", "6" to "vi", "ii" to "2", "iii" to "3")
        private val COLLES = Regex("""(\p{Ll})(\p{Lu})""")
        private val BRUIT = setOf("fr", "vf", "france", "french", "francais", "rom", "roms", "gb", "gbc", "gba", "gameboy", "color", "advance", "nintendo", "eur", "europe", "usa", "us", "eu")
        private val VIDES = setOf("the", "and", "et")

        fun normaliser(nom: String): String =
            Normalizer.normalize(nom.replace(BALISES, " "), Normalizer.Form.NFD).replace(ACCENTS, "").lowercase()
                .replace("'", "").replace("’", "").replace(AUTRES, " ").trim().split(' ').filter { it !in VIDES }.joinToString(" ")

        /** « Legend of Zelda, The - Link's Awakening (France) » devient « The Legend of Zelda - Link's Awakening ». */
        fun propre(nom: String): String {
            var n = nom.replace(BALISES, "").trim().ifEmpty { nom }
            Regex("""^(.*?), (The|A|An|Le|La|Les|Der|Die|Das|El)(?= - |$)(.*)$""").find(n)?.let { n = it.groupValues[2] + " " + it.groupValues[1] + it.groupValues[3] }
            return n.replace("Pokemon", "Pokémon")
        }

        /** Nom et langue inscrits au début du jeu : Game Boy à 0x134, Advance à 0xA0. */
        fun interne(console: Console, d: ByteArray): String {
            fun lire(a: Int, n: Int) = if (d.size < a + n) "" else d.copyOfRange(a, a + n).takeWhile { it in 32..126 }.map { it.toInt().toChar() }.joinToString("").replace('_', ' ').trim()
            val langue: Char?; val nom: String
            if (console == Console.GBA) { nom = lire(0xA0, 12); langue = lire(0xAC, 4).getOrNull(3) }
            else { val color = d.size > 0x143 && d[0x143].toInt() and 0x80 != 0; nom = lire(0x134, if (color) 11 else 16); langue = if (color) lire(0x13F, 4).getOrNull(3) else null }
            return if (nom.isEmpty()) "" else nom + when (langue) { 'F' -> " (France)"; 'P', 'X' -> " (Europe)"; 'E' -> " (USA)"; else -> "" }
        }

        fun charger(c: Context, console: Console) =
            c.assets.open("retro/${console.id}.txt").bufferedReader().useLines { Titres(it) }
    }
}
