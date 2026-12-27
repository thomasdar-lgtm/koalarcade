package com.koala.arcade.retro

import org.junit.Assert.assertEquals
import org.junit.Test
import java.io.File

class TitresTest {
    private fun t(id: String) = File("src/main/assets/retro/$id.txt").useLines { Titres(it) }

    @Test fun parEmpreinte() {
        val r = t("gb").chercher("337FCE11", "nimporte.gb")
        assertEquals("Pokémon - Version Rouge", r.titre)
        assertEquals("Pokemon - Version Rouge (France) (SGB Enhanced)", r.jaquette)
        assertEquals("Pokemon - Version Emeraude (France)", t("gba").chercher("A3FDCCB1", "x.gba").jaquette)
    }

    @Test fun parNomDeFichier() {
        val gba = t("gba")
        assertEquals("Pokemon - Version Rouge Feu (France)", gba.chercher("00000000", "Pokémon Version Rouge Feu.gba").jaquette)
        assertEquals("Pokemon - Version Rubis (France)", gba.chercher("00000000", "Pokemon - Version Rubis (France).gba").jaquette)
        assertEquals(null, gba.chercher("00000000", "zzqx.gba").jaquette)
        assertEquals("Mon jeu", gba.chercher("00000000", "Mon_jeu.gba").titre)
    }

    @Test fun titres() {
        assertEquals("The Legend of Zelda - Link's Awakening", Titres.propre("Legend of Zelda, The - Link's Awakening (France)"))
        assertEquals("Tetris", Titres.propre("Tetris (World) (Rev 1)"))
        println(t("gb").chercher("0", "Zelda Links Awakening.gb"))
        println(t("gb").chercher("0", "Super Mario Land 2.gb"))
    }

    @Test fun nomsApproximatifs() {
        val gb = t("gb"); val bleue = "Pokemon - Version Bleue (France) (SGB Enhanced)"
        for (n in listOf("Pokemon Bleu.gb", "Pokémon Bleue.gb", "PokemonBleu.gb", "pokemon_bleu_fr.gb", "Pokemon Version Bleu (F).gb", "Pokemon Bleu VF.gb")) assertEquals(n, bleue, gb.chercher("0", n).jaquette)
        assertEquals("Pokemon - Version Jaune - Edition Speciale Pikachu (France) (CGB+SGB Enhanced)", gb.chercher("0", "Pokemon Jaune.gb").jaquette)
        assertEquals("Pokemon - Version Rouge (France) (SGB Enhanced)", gb.chercher("0", "Pokemon Rouge.gb").jaquette)
        assertEquals(null, gb.chercher("0", "Mon jeu maison.gb").jaquette)
        assertEquals("Pokemon - Version Emeraude (France)", t("gba").chercher("0", "pokemon emeraude.gba").jaquette)
        assertEquals("Pokemon - Version Rubis (France)", t("gba").chercher("0", "Pokemon Rubis.gba").jaquette)
        assertEquals("Pokemon - Version Saphir (France)", t("gba").chercher("0", "Pokemon Saphir.gba").jaquette)
        for (n in listOf("Pokemon Or", "Pokemon Argent", "Pokemon Cristal", "Zelda Oracle of Seasons")) println("$n -> " + t("gbc").chercher("0", "$n.gbc").jaquette)
        for (n in listOf("Zelda", "Super Mario Land", "Kirby Dream Land 2", "Donkey Kong Land", "Metroid 2", "Wario Land")) println("$n -> " + gb.chercher("0", "$n.gb").jaquette)
        for (n in listOf("Pokemon Rubis", "Zelda Minish Cap", "Mario Kart", "Metroid Fusion", "Golden Sun", "Pokemon Rouge Feu", "Pokemon Vert Feuille", "Super Mario Advance 4", "Final Fantasy Tactics", "Advance Wars 2")) println("$n -> " + t("gba").chercher("0", "$n.gba").jaquette)
    }

    @Test fun nomInterne() {
        val d = ByteArray(0x150); "POKEMON BLUE".toByteArray().copyInto(d, 0x134)
        assertEquals("POKEMON BLUE", Titres.interne(Console.GB, d))
        assertEquals("Pokemon - Version Bleue (France) (SGB Enhanced)", t("gb").chercher("0", "0042.gb", "POKEMON BLUE").jaquette)
        val a = ByteArray(0x150); "METROID4USA\u0000AMTF".toByteArray().copyInto(a, 0xA0)
        assertEquals("METROID4USA (France)", Titres.interne(Console.GBA, a))
    }

    @Test fun francaiseDAbord() {
        val gb = t("gb"); val gbc = t("gbc"); val gba = t("gba")
        val bleue = "Pokemon - Version Bleue (France) (SGB Enhanced)"; val saphir = Regex("Pokemon - Version Saphir \\(France\\).*")
        assertEquals(bleue, gb.chercher("D6DA8A1A", "x.gb").jaquette)          // cartouche anglaise
        assertEquals("Pokémon - Version Bleue", gb.chercher("D6DA8A1A", "x.gb").titre)
        assertEquals(bleue, gb.chercher("9C336307", "x.gb").jaquette)          // allemande
        assertEquals(bleue, gb.chercher("0", "Pokemon Blue.gb").jaquette)
        assertEquals(bleue, gb.chercher("0", "0042.gb", "POKEMON BLUE").jaquette)
        for (n in listOf("Pokemon Saphir", "Pokemon Sapphire", "Pokemon - Saphir-Edition (Germany)", "Pokemon Zafiro", "Pokemon - Versione Zaffiro (Italy)"))
            assert(saphir.matches(gba.chercher("0", "$n.gba").jaquette ?: "")) { n + " -> " + gba.chercher("0", "$n.gba").jaquette }
        assert(saphir.matches(gba.chercher("0", "0001.gba", "POKEMON SAPP (USA)").jaquette ?: ""))
        assertEquals("Pokemon - Version Rouge Feu (France)", gba.chercher("0", "Pokemon FireRed.gba").jaquette)
        assert("(France" in gbc.chercher("0", "Pokemon Gold.gbc").jaquette!!)
        for (n in listOf("Pokemon Pinball - Ruby & Sapphire", "Pokemon Mystery Dungeon - Red Rescue Team")) { val j = gba.chercher("0", "$n.gba").jaquette; println("$n -> $j"); assert("Version" !in (j ?: "")) }
    }
}
