package com.koala.arcade.retro

import android.content.Context
import java.text.Normalizer

/** Noms officiels (par empreinte du fichier) et jaquettes disponibles, lus dans les fichiers livrés avec l'appli. */
class Titres(lignes: Sequence<String>, private val voisin: Titres? = null, private val console: String = "") {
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

    private val serre: Map<String, String> = parTitre.entries.mapNotNull { (k, l) -> l.filter { "(France" in it }.minByOrNull { it.length }?.let { k.replace(" ", "") to it } }.toMap()

    /** Titre sans aucune espace : « My Sims » et « MySims », « Mega Man » et « MegaMan ». */
    private val colle: Map<String, String> = HashMap<String, String>().apply { parTitre.keys.forEach { k -> putIfAbsent(k.replace(" ", ""), k) } }

    /** [variante] : la pochette est celle d'un autre jeu (version de fan, suite…) ; il faut alors afficher le vrai nom. */
    data class Resultat(val titre: String, val jaquette: String?, val variante: Boolean = false)

    /** [interne] : nom inscrit dans le jeu lui-même, dernier recours quand ni l'empreinte ni le nom du fichier ne parlent. */
    fun chercher(crc: String, fichier: String, interne: String = "", crcNu: String = crc): Resultat {
        val traduit = when (console) { "3ds" -> traduire3ds(fichier.substringBeforeLast('.')); "nds" -> traduireDS(fichier.substringBeforeLast('.')); else -> null }
        val base = (traduit?.first ?: fichier.substringBeforeLast('.')).replace(COLLES, "$1 $2")
        val officiel = parEmpreinte[crc] ?: parEmpreinte[crcNu] ?: voisin?.parEmpreinte?.get(crc)
        val nom = officiel ?: base.replace('_', ' ')
        val trouvee = francaise(nom) ?: (if (officiel != null) francaise(base) else null)
            // Jeu Game Boy enregistré en .gbc, ou l'inverse : la pochette française est dans la liste de l'autre console.
            ?: voisin?.let { v -> (v.francaise(nom) ?: v.francaise(base) ?: interne.takeIf { it.length > 3 }?.let(v::francaise))?.let { "${v.console}|$it" } }
            // Un titre exact dans l'autre liste vaut mieux qu'un titre approchant dans celle-ci (« Super Mario Land » et « Super Mario Land - DX »).
            ?: voisin?.takeIf { normaliser(nom) !in parTitre && normaliser(nom) in it.parTitre }?.let { v -> v.jaquette(nom)?.let { "${v.console}|$it" } }
            ?: traduit?.first?.takeIf { it in jaquettes } ?: jaquette(nom) ?: (if (officiel != null) jaquette(base) else null)
            ?: interne.takeIf { it.length > 3 }?.let { francaise(it) ?: jaquette(it) }
            ?: voisin?.let { v -> (v.jaquette(nom) ?: interne.takeIf { it.length > 3 }?.let(v::jaquette))?.let { "${v.console}|$it" } }
        // Un jeu officiel dont le titre change selon la langue prend aussi son titre français.
        val titre = if (officiel != null && "[" !in officiel) francaise(officiel) ?: voisin?.francaise(officiel) ?: nom else officiel ?: fichier.substringBeforeLast('.').replace('_', ' ')
        val sur = officiel != null && "[h" !in officiel
        return Resultat(propre(titre), trouvee, !sur && trouvee != null && if (traduit != null) traduit.second else differe(titre, trouvee.substringAfter('|')))
    }

    /** Pochette française du même jeu : même titre, ou titre français des Pokémon, qui change d'une langue à l'autre. */
    private fun francaise(nom: String): String? {
        val cle = normaliser(nom)
        parTitre[cle]?.filter { "(France" in it }?.minByOrNull { it.length }?.let { return it }
        // Même titre écrit sans les mêmes espaces : « DuckTales 2 » et « Duck Tales 2 ».
        serre[cle.replace(" ", "")]?.let { return it }
        TRADUITS[cle]?.let { fr -> parTitre[fr]?.filter { "(France" in it }?.minByOrNull { it.length }?.let { return it } }
        val mots = cle.split(' ')
        if ("pokemon" !in mots || mots.any { it in DERIVES }) return null
        for ((fr, autres) in POKEMON) if (mots.any { m -> m in autres }) parTitre["pokemon version $fr"]?.filter { "(France" in it }?.minByOrNull { it.length }?.let { return it }
        return null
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
        colle[cle.replace(" ", "")]?.let { return meilleur(parTitre[it]!!, nom) }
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
            val region = noms.minOf { n -> REGIONS.indexOfFirst { dans(n, it) }.let { if (it < 0) REGIONS.size + 3 else it } }
            val debut = noms.any { normaliser(it.replace(BALISES, "").substringBefore(" - ")) == cle }
            ecart * 40 + region * 3 + k.length - (if (debut) 60 else 0)
        }?.first ?: return null
        // Un titre bien plus long que le nom n'est retenu que s'il est presque seul à convenir.
        val debut = parTitre[choix]!!.any { normaliser(it.replace(BALISES, "").substringBefore(" - ")) == cle }
        return if (debut || choix.length <= cle.length * 2 + 6 || possibles.size <= 3) meilleur(parTitre[choix]!!, nom) else null
    }

    /** Le nom contient un mot que la pochette n'explique pas : « Pokémon Émeraude FULL 2 » n'est pas « Version Emeraude ». */
    private fun differe(nom: String, pochette: String): Boolean {
        if (normaliser(nom).replace(" ", "") == normaliser(pochette).replace(" ", "")) return false
        val dedans = normaliser(pochette).split(' ').toSet()
        val admis = dedans + POKEMON.filter { (fr, _) -> fr.split(' ').any { it in dedans } }.flatMap { it.second } + setOf("pokemon", "pocket", "monsters", "version", "edition", "green")
        val lettres = dedans.joinToString("")
        return normaliser(nom.replace("+", " plus ").replace(COLLES, "$1 $2")).split(' ').any { m ->
            m.isNotEmpty() && m !in BRUIT && m !in admis && ROMAINS[m]?.let { it in dedans } != true && !(m.length >= 4 && (m in lettres || dedans.any { it.startsWith(m) || racine(it) == racine(m) }))
        }
    }

    /** « bleue », « bleus » et « bleu » se valent. */
    private fun racine(m: String): String { var r = m; while (r.length > 3 && (r.endsWith('e') || r.endsWith('s'))) r = r.dropLast(1); return r }

    /** La région n'est lue qu'entre parenthèses : « Super Mario World (USA) » n'est pas une version mondiale. */
    private fun dans(nom: String, region: String) = BALISES.findAll(nom).any { region in it.value }

    private fun meilleur(noms: List<String>, voulu: String) = noms.minByOrNull { n ->
        var p = REGIONS.indexOfFirst { dans(n, it) }.let { if (it < 0) REGIONS.size else it }
        REGIONS.drop(1).forEach { r -> if (dans(voulu, r) && dans(n, r) && p > 0) p = 1 }
        if (EXTRAS.any { n.contains(it) }) p += 10
        // « (En,Pl,Ru) » : édition d'Europe sans le français, gardée en second choix.
        val langues = LANGUES.find(n)?.value
        p * 1000 + n.length + if (langues != null && "Fr" !in langues) 300 else 0
    }

    companion object {
        private val REGIONS = listOf("France", "Europe", "World", "USA")
        private val LANGUES = Regex("""\((?:[A-Z][a-z],)+[A-Z][a-z]\)""")
        private val EXTRAS = listOf("(Promo", "(Beta", "(Proto", "(Demo", "Demo)", "(Kiosk", "Broadcast)", "(Sample", "(Pirate", "(Unl", "Virtual Console", "Hack", "Collection)", "Mini)")
        private val BALISES = Regex("""\s*[(\[][^)\]]*[)\]]""")
        private val ACCENTS = Regex("""\p{M}+""")
        private val AUTRES = Regex("""[^a-z0-9]+""")
        // Les plus précis d'abord : « Rouge Feu » avant « Rouge ».
        private val POKEMON = listOf(
            "rouge feu" to setOf("feu", "fire", "firered", "feuerrote", "fuego", "fuoco"),
            "vert feuille" to setOf("feuille", "leaf", "leafgreen", "blattgrune", "hoja", "foglia"),
            "rubis" to setOf("rubis", "ruby", "rubin", "rubi", "rubino"),
            "saphir" to setOf("saphir", "sapphire", "sapp", "zafiro", "zaffiro"),
            "emeraude" to setOf("emeraude", "emerald", "emer", "smaragd", "esmeralda", "smeraldo"),
            "or" to setOf("or", "gold", "gld", "goldene", "oro"),
            "argent" to setOf("argent", "silver", "slv", "silberne", "plata", "argento"),
            "cristal" to setOf("cristal", "crystal", "kristall", "cristallo"),
            "rouge" to setOf("rouge", "red", "rote", "roja", "rossa"),
            "bleue" to setOf("bleue", "bleu", "blue", "blaue", "azul", "blu"),
            "jaune edition speciale pikachu" to setOf("jaune", "yellow", "gelbe", "amarilla", "gialla"),
        )
        /** Jeux qui ont changé de titre en France. */
        private val TRADUITS = mapOf("landstalker" to "landstalker le tresor du roi nole", "landstalker treasures of king nole" to "landstalker le tresor du roi nole", "story of thor" to "legende de thor la", "beyond oasis" to "legende de thor la")
        private val DERIVES = setOf("pinball", "mystery", "dungeon", "donjon", "rescue", "secours", "puzzle", "trading", "card", "cartes", "tcg")
        private val ROMAINS = mapOf("2" to "ii", "3" to "iii", "4" to "iv", "5" to "v", "6" to "vi", "ii" to "2", "iii" to "3")
        private val COLLES = Regex("""(\p{Ll})(\p{Lu})""")
        /** Pokémon de la DS : mots attendus dans le nom, et pochette. Les plus précis d'abord. */
        private val POKEMON_DS = listOf(
            setOf("mystere|mystery", "temps|time") to "Pokemon Mystery Dungeon - Explorers of Time (Europe) (En,Fr,De,Es,It)", setOf("mystere|mystery", "ombre|ombres|darkness") to "Pokemon Mystery Dungeon - Explorers of Darkness (Europe) (En,Fr,De,Es,It)",
            setOf("mystere|mystery", "ciel|sky") to "Pokemon Mystery Dungeon - Explorers of Sky (Europe) (En,Fr,De,Es,It)", setOf("mystere|mystery", "bleu|bleue|blue") to "Pokemon Mystery Dungeon - Blue Rescue Team (Europe) (En,Fr,De,Es,It)",
            setOf("ranger", "almia") to "Pokemon Ranger - Shadows of Almia (Europe) (En,Fr,De,Es,It)", setOf("ranger", "sillages|guardian") to "Pokemon Ranger - Guardian Signs (Europe) (En,Fr,De,Es,It)",
            setOf("heartgold") to "Pokemon - Version Or HeartGold (France)", setOf("soulsilver") to "Pokemon - Version Argent SoulSilver (France)",
            setOf("platine|platinum") to "Pokemon - Version Platine (France)", setOf("diamant|diamond") to "Pokemon - Version Diamant (France) (Rev 5)", setOf("perle|pearl") to "Pokemon - Version Perle (France) (Rev 5)",
            setOf("noir|noire|black", "2") to "Pokemon - Version Noire 2 (France) (NDSi Enhanced)", setOf("blanc|blanche|white", "2") to "Pokemon - Version Blanche 2 (France) (NDSi Enhanced)",
            setOf("noir|noire|black") to "Pokemon - Version Noire (France) (NDSi Enhanced)", setOf("blanc|blanche|white") to "Pokemon - Version Blanche (France) (NDSi Enhanced)",
        )
        private val VIDES_DS = setOf("pokemon", "version", "ds", "nds", "nintendo", "or", "gold", "argent", "silver", "donjon", "mystere", "mystery", "dungeon", "explorateurs", "explorers", "equipe", "secours", "rescue", "team", "ranger", "nuit", "sur", "shadows", "of", "du", "de", "des", "l", "lumiere", "signs", "enhanced", "ndsi")
        /** Pochette du Pokémon DS, et vrai s'il reste des mots qu'elle n'explique pas (version de fan). */
        fun traduireDS(nom: String): Pair<String, Boolean>? {
            val n = normaliser(nom.replace('_', ' ').replace(COLLES, "$1 $2").replace(Regex("^\\d{3,4}\\s*-\\s*"), "")).replace("heart gold", "heartgold").replace("soul silver", "soulsilver").split(' ')
            if ("pokemon" !in n) return null
            val (mots, pochette) = POKEMON_DS.firstOrNull { (m, _) -> m.all { x -> x.split('|').any { it in n } } } ?: return null
            val dits = mots.flatMap { it.split('|') }
            return pochette to n.any { it.isNotEmpty() && it !in dits && it !in VIDES_DS && it !in BRUIT }
        }

        /** Les Pokémon de la 3DS n'ont leur pochette qu'au nom anglais, qui couvre toutes les langues d'Europe. */
        private val POKEMON_3DS = listOf("rubis omega" to "Omega Ruby", "omega rubis" to "Omega Ruby", "saphir alpha" to "Alpha Sapphire", "alpha saphir" to "Alpha Sapphire", "ultra soleil" to "Ultra Sun", "ultra lune" to "Ultra Moon", "soleil" to "Sun", "lune" to "Moon")
        /** Nom anglais, et vrai s'il reste des mots qui n'y sont pas (version de fan). Null si le nom n'a rien à traduire. */
        fun traduire3ds(nom: String): Pair<String, Boolean>? {
            val n = normaliser(nom.replace('_', ' ').replace(COLLES, "$1 $2")).split(' ')
            if ("pokemon" !in n) return null
            val reste = " " + n.filter { it !in BRUIT && it != "pokemon" && it != "version" && it != "3ds" }.joinToString(" ") + " "
            POKEMON_3DS.firstOrNull { " ${it.first} " in reste }?.let { return "Pokemon ${it.second} (Europe)" to reste.replace(" ${it.first} ", "").isNotBlank() }
            return if (reste == " x " || reste == " y ") "Pokemon" + reste.trimEnd().uppercase() + " (Europe)" to false else null
        }

        private val BRUIT = setOf("fr", "vf", "france", "french", "francais", "rom", "roms", "gb", "gbc", "gba", "gameboy", "color", "advance", "nintendo", "nes", "snes", "sega", "genesis", "megadrive", "md", "sms", "eur", "europe", "usa", "us", "eu")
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
            if (console == Console.NES || console == Console.SMS) return "" // aucun nom n'y est inscrit
            if (console == Console.MD) return lire(0x150, 48).ifEmpty { lire(0x120, 48) }.replace(Regex("\\s+"), " ")
            if (console == Console.SNES) {
                // Titre à la fin de la première banque ; l'emplacement dépend du type de cartouche, la somme de contrôle dit lequel est le bon.
                for (a in intArrayOf(0x7FC0, 0xFFC0)) {
                    val b = a; if (d.size < b + 0x20) continue
                    fun o(i: Int) = d[b + i].toInt() and 0xFF
                    if ((o(0x1C) or (o(0x1D) shl 8)) xor (o(0x1E) or (o(0x1F) shl 8)) != 0xFFFF) continue
                    val t = lire(b, 21); return if (t.isEmpty()) "" else t + when (o(0x19)) { 6 -> " (France)"; 1 -> " (USA)"; 2 -> " (Europe)"; else -> "" }
                }
                return ""
            }
            val langue: Char?; val nom: String
            if (console == Console.GBA) { nom = lire(0xA0, 12); langue = lire(0xAC, 4).getOrNull(3) }
            else { val color = d.size > 0x143 && d[0x143].toInt() and 0x80 != 0; nom = lire(0x134, if (color) 11 else 16); langue = if (color) lire(0x13F, 4).getOrNull(3) else null }
            return if (nom.isEmpty()) "" else nom + when (langue) { 'F' -> " (France)"; 'P', 'X' -> " (Europe)"; 'E' -> " (USA)"; else -> "" }
        }

        fun charger(c: Context, console: Console) = pour(console.id) { c.assets.open("retro/$it.txt").bufferedReader() }

        /** Game Boy et Game Boy Color se partagent leurs listes : les fichiers sont souvent rangés sous l'une ou l'autre extension. */
        fun pour(id: String, ouvrir: (String) -> java.io.BufferedReader): Titres {
            val voisin = when (id) { "gb" -> "gbc"; "gbc" -> "gb"; else -> null }?.let { v -> ouvrir(v).useLines { Titres(it, null, v) } }
            return ouvrir(id).useLines { Titres(it, voisin, id) }
        }
    }
}
