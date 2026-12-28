package com.koala.arcade.retro

import org.junit.Assert.*
import org.junit.Test
import java.io.File

class CodesTest {
    private fun c(k: Console) = Codes(k) { File("src/main/assets/retro/codes/$it").inputStream() }
    private fun montre(l: List<Codes.Section>) = l.also { println(it.map { s -> "${s.version}${if (s.sure) "*" else ""}=${s.codes.size}" }) }

    @Test fun emeraudeFrancaise() {
        val l = montre(c(Console.GBA).pour("Pokemon - Version Emeraude (France)", emptyList(), "BPEF"))
        assertTrue(l[0].sure); assertEquals("France", l[0].version)
        val m = l[0].codes.first { "Master" in it.nom }
        assertEquals("D935946C D758DF54", m.code); assertTrue(m.avant.startsWith("A57E2EDE")); assertEquals("02025A00 02024A54", m.attente)
        assertTrue(l.drop(1).all { !it.sure }); assertTrue(l.any { it.version == "USA" })
    }

    @Test fun rougeFeuEtVertFeuille() {
        val rf = c(Console.GBA).pour("Pokemon - Version Rouge Feu (France)", emptyList(), "BPRF")[0].codes
        val vf = c(Console.GBA).pour("Pokemon - Version Vert Feuille (France)", emptyList(), "BPGF")[0].codes
        assertEquals(rf.map { it.code }, vf.map { it.code })          // mêmes données en mémoire…
        assertNotEquals(rf[0].avant, vf[0].avant); assertEquals(1, vf.map { it.avant }.distinct().size) // … mais pas le même code technique
    }

    @Test fun jeuDeFan() {
        val l = montre(c(Console.GBA).pour(null, listOf("Pokémon Émeraude FULL 2"), "BPEE"))
        assertTrue(l.isNotEmpty() && l.none { it.sure })
        assertTrue(montre(c(Console.GBA).pour(null, listOf("Pokémon Émeraude +"), "BPEF")).none { it.sure })
    }

    @Test fun gameBoy() {
        val b = montre(c(Console.GB).pour("Pokemon - Version Bleue (France) (SGB Enhanced)", emptyList()))
        assertTrue(b[0].sure); assertTrue(b[0].codes.any { it.code.startsWith("01994CD3") }); assertTrue(b.any { it.version == "USA" })
        assertTrue(montre(c(Console.GB).pour("Pokemon - Version Rouge (France)", emptyList()))[0].codes.size > 5)
        assertTrue(montre(c(Console.GBC).pour("Pokemon - Version Or (France) (SGB Enhanced) (GB Compatible)", emptyList()))[0].sure)
        assertTrue(montre(c(Console.GBC).pour("Legend of Zelda, The - Link's Awakening DX (France) (SGB Enhanced) (GB Compatible)", emptyList())).isNotEmpty())
    }

    @Test fun superNintendo() {
        val l = montre(c(Console.SNES).pour("Donkey Kong Country (Europe) (En,Fr,De)", emptyList()))
        assertEquals("Europe", l.single { it.sure }.version); assertTrue(l.any { it.version == "Europe, révision 1" })
        assertEquals("Europe, révision 1", montre(c(Console.SNES).pour("Donkey Kong Country (Europe) (En,Fr,De) (Rev 1)", emptyList())).single { it.sure }.version)
        assertTrue(montre(c(Console.NES).pour(null, listOf("Super Mario Bros. 3 (France)"))).none { it.sure })
        assertTrue(c(Console.SNES).pour(null, listOf("Mon jeu maison")).isEmpty())
    }

    @Test fun formes() {
        assertEquals("01994CD3+01994DD3", Codes.propre(Console.GB, " 01994cd3\n01994DD3 "))
        assertEquals("01FF04D2", Codes.propre(Console.GBC, "91FF04D2")); assertEquals("3E2-A4F-E6E", Codes.propre(Console.GB, "3e2-a4f-e6e"))
        assertEquals("D935946C D758DF54", Codes.propre(Console.GBA, "D935946CD758DF54")); assertEquals("82025BC4 423F+82025BC6 000F", Codes.propre(Console.GBA, "82025BC4 423F\n82025BC6 000F"))
        assertEquals("SXIOPO", Codes.propre(Console.NES, "sxiopo")); assertEquals("7E0DBE63", Codes.propre(Console.SNES, "7E0DBE63"))
        for (x in listOf("", "bonjour", "01994CD", "82025BC4")) for (k in listOf(Console.GBA, Console.GB)) assertNull("$x $k", Codes.propre(k, x))
    }

    /** Tous les codes livrés passent par la même porte que les codes saisis à la main. */
    @Test fun baseEntiere() {
        for (k in Console.entries.filter(Codes::prise)) {
            var n = 0
            File("src/main/assets/retro/codes").listFiles()!!.filter { it.name.matches(Regex("${k.id}-\\d+\\.bin")) }.forEach { f ->
                java.util.zip.GZIPInputStream(f.inputStream()).bufferedReader().forEachLine { l -> if ('\t' in l) { n++; val x = l.split('\t')[1]; assertEquals(l, x, Codes.propre(k, x)) } }
            }
            println("${k.id} $n"); assertTrue(n > 5000)
        }
        val fr = File("src/main/assets/retro/codes/francais.txt").readLines()
        assertTrue(fr.filter { '\t' in it }.all { l -> val x = l.split('\t')[1]; Console.entries.filter(Codes::prise).any { Codes.propre(it, x) == x } })
    }

    @Test fun ordreEtAttente() {
        val a = Codes.Actif("a", "D935946C D758DF54", true, false, "TECH", "02025A00 02024A54"); val b = Codes.Actif("b", "82025BC4 423F", true, true); val off = Codes.Actif("c", "X", false, true)
        val m = ByteArray(64); fun mot(i: Int, v: Int) { for (k in 0..3) m[i + k] = (v shr (8 * k)).toByte() }
        assertEquals(listOf("TECH", "82025BC4 423F") to true, Codes.aPoser(Console.GBA, listOf(a, b, off)) { m })
        mot(16, 0x02025A40); mot(20, 0x02024A94); assertTrue(Codes.aPoser(Console.GBA, listOf(a)) { m }.second)
        mot(16, 0x02025A00); mot(20, 0x02024A54)
        assertEquals(listOf("TECH", "D935946C D758DF54", "82025BC4 423F") to false, Codes.aPoser(Console.GBA, listOf(a, b, off)) { m })
        assertEquals(listOf("01994CD3", "01994DD3") to false, Codes.aPoser(Console.GB, listOf(Codes.Actif("x", "01994CD3+01994DD3", true))) { fail(); null })
    }
}
