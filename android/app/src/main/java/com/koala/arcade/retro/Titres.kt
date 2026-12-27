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

    fun chercher(crc: String, fichier: String): Resultat {
        val base = fichier.substringBeforeLast('.')
        val officiel = parEmpreinte[crc]
        val nom = officiel ?: base.replace('_', ' ')
        return Resultat(propre(nom), jaquette(nom) ?: if (officiel != null) jaquette(base) else null)
    }

    private fun jaquette(nom: String): String? {
        val exact = nom.map { if (it in "&*/:`<>?\\|\"") '_' else it }.joinToString("")
        if (exact in jaquettes) return exact
        val cle = normaliser(nom)
        if (cle.isEmpty()) return null
        parTitre[cle]?.let { return meilleur(it, nom) }
        // Nom incomplet (« Zelda Links Awakening ») : tous les mots doivent y être, on garde le titre le plus court.
        val mots = cle.split(' ')
        if (mots.size < 2) return null
        val court = parTitre.keys.filter { k -> k.split(' ').containsAll(mots) }.minByOrNull { it.length } ?: return null
        return if (court.length <= cle.length * 2 + 6) meilleur(parTitre[court]!!, nom) else null
    }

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

        fun charger(c: Context, console: Console) =
            c.assets.open("retro/${console.id}.txt").bufferedReader().useLines { Titres(it) }
    }
}
