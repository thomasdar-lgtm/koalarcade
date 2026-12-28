package com.koala.arcade.retro

import org.junit.Assert.assertEquals
import org.junit.Test
import java.io.File

class TitresTest {
    private fun t(id: String) = Titres.pour(id) { File("src/main/assets/retro/$it.txt").bufferedReader() }

    @Test fun parEmpreinte() {
        val r = t("gb").chercher("337FCE11", "nimporte.gb")
        assertEquals("Pokémon - Version Rouge", r.titre)
        assertEquals("Pokemon - Version Rouge (France) (SGB Enhanced)", r.jaquette)
        assertEquals("Pokemon - Version Emeraude (France)", t("gba").chercher("A3FDCCB1", "x.gba").jaquette)
    }

    @Test fun parNomDeFichier() {
        val gba = t("gba")
        assertEquals("Pokemon - Version Rouge Feu (France)", gba.chercher("00000000", "Pokémon Version Rouge Feu.gba").jaquette)
        assertEquals("Pokemon - Version Rubis (France) (Rev 1)", gba.chercher("00000000", "Pokemon - Version Rubis (France).gba").jaquette)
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
        assertEquals("Pokemon - Version Rubis (France) (Rev 1)", t("gba").chercher("0", "Pokemon Rubis.gba").jaquette)
        assertEquals("Pokemon - Version Saphir (France) (Rev 1)", t("gba").chercher("0", "Pokemon Saphir.gba").jaquette)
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

    /** La source range la boîte américaine sous « Version Saphir (France) » : la vraie française est « Rev 1 ». */
    @Test fun faussesPochettesFrancaises() {
        for (n in listOf("Pokemon - Version Saphir (France)", "Pokemon Saphir", "Pokemon Version Saphir", "Pokemon - Sapphire Version (USA, Europe)", "Pokemon - Saphir-Edition (Germany)", "Pokemon Sapphire (F)"))
            assertEquals(n, "Pokemon - Version Saphir (France) (Rev 1)", t("gba").chercher("0", "$n.gba").jaquette)
        for (n in listOf("Pokemon - Version Rubis (France)", "Pokemon Rubis", "Pokemon Ruby"))
            assertEquals(n, "Pokemon - Version Rubis (France) (Rev 1)", t("gba").chercher("0", "$n.gba").jaquette)
        for (n in listOf("Pokemon Bleu", "Pokemon Bleue", "Pokemon Version Bleue", "Pokemon Blue", "Pokemon - Blue Version (USA, Europe) (SGB Enhanced)", "Pokémon - Version Bleue"))
            assertEquals(n, "Pokemon - Version Bleue (France) (SGB Enhanced)", t("gb").chercher("0", "$n.gb").jaquette)
        assertEquals(true, t("gbc").chercher("0", "Legend of Zelda, The - Link's Awakening DX (France).gbc").jaquette?.contains("(France) (Rev 1)"))
        for (n in listOf("DuckTales 2", "Duck Tales 2 (France)")) assertEquals("Duck Tales 2 (France)", t("nes").chercher("0", "$n.nes").jaquette)
    }

    /** Un jeu Game Boy enregistré en .gbc (ou l'inverse) : la pochette se trouve dans la liste de l'autre console. */
    @Test fun gameBoyRangeEnColor() {
        val bleue = "gb|Pokemon - Version Bleue (France) (SGB Enhanced)"
        for (n in listOf("Pokemon Bleu", "Pokémon Bleu", "Pokemon Version Bleue", "Pokemon Blue", "Pokemon - Version Bleue (France)", "Pokemon Bleu (Color)", "88400_77884"))
            assertEquals(n, bleue, t("gbc").chercher("0", "$n.gbc", "POKEMON BLUE").jaquette)
        assertEquals(bleue, t("gbc").chercher("50E2FC1D", "x.gbc").jaquette)
        assertEquals("gb|Pokemon - Version Rouge (France) (SGB Enhanced)", t("gbc").chercher("0", "Pokemon Rouge.gbc", "POKEMON RED").jaquette)
        assertEquals("gb|Pokemon - Version Jaune - Edition Speciale Pikachu (France) (CGB+SGB Enhanced)", t("gbc").chercher("0", "Pokemon Jaune.gbc", "POKEMON YELAPSF").jaquette)
        assertEquals(true, t("gb").chercher("0", "Pokemon Argent.gb").jaquette?.startsWith("gbc|Pokemon - Version Argent (France)"))
        assertEquals(true, t("gbc").chercher("0", "Pokemon Argent.gbc").jaquette?.startsWith("Pokemon - Version Argent (France)"))
        assertEquals(true, t("gbc").chercher("0", "Super Mario Land.gbc").jaquette?.startsWith("gb|Super Mario Land"))
    }

    /** Les jeux de fans partagent la pochette de l'original : ils doivent être signalés, et eux seuls. */
    @Test fun versionsDeFans() {
        fun v(c: String, n: String) = t(c).chercher("", n).let { println("$n -> ${it.variante} ${it.jaquette}"); it.variante }
        for (n in listOf("Pokémon Émeraude +.gba", "Pokémon Émeraude FULL.gba", "Pokémon Emeraude FULL 2.gba", "Pokémon Rouge Feu Omega.gba")) assertEquals(n, true, v("gba", n))
        for (n in listOf("Pokémon - Version Emeraude.gba", "Pokémon - Version Rouge Feu.gba", "Pokemon Fire Red.gba", "Pokemon FireRed.gba", "Pokemon Leaf Green.gba", "Pokemon Ruby.gba", "Pokémon - Version Vert Feuille.gba", "Mario & Luigi - Superstar Saga.gba"))
            assertEquals(n, false, v("gba", n))
        assertEquals(false, v("gb", "Pokémon - Version Bleue.gb")); assertEquals(false, v("gbc", "Pokemon Bleu.gbc")); assertEquals(false, v("gb", "The Legend of Zelda - Link's Awakening.gb"))
        assertEquals(false, v("snes", "Donkey Kong Country.sfc")); assertEquals(false, v("snes", "Street Fighter 2 Turbo.sfc")); assertEquals(false, v("gbc", "Pokemon Argent.gbc")); assertEquals(false, v("gbc", "Looney Tunes Collector - Alert!.gbc"))
    }

    @Test fun mega() {
        for (n in listOf("Sonic", "Sonic 2", "Sonic the Hedgehog", "Sonic The Hedgehog 2", "Streets of Rage 2", "Aladdin", "Street Fighter 2", "Golden Axe", "Soleil", "Mickey Mania", "Ecco the Dolphin", "Landstalker", "Dragon Ball Z")) println("MD $n -> " + t("md").chercher("", "$n.md").let { "${it.jaquette} ${it.variante}" })
        for (n in listOf("Alex Kidd in Miracle World", "Sonic The Hedgehog", "Wonder Boy III", "Phantasy Star", "Asterix", "Castle of Illusion")) println("SMS $n -> " + t("sms").chercher("", "$n.sms").let { "${it.jaquette} ${it.variante}" })
        assertEquals("Landstalker - Le Tresor du Roi Nole (France)", t("md").chercher("", "Landstalker.md").jaquette)
        println("THOR " + t("md").chercher("", "The Story of Thor.md").jaquette)
        assertEquals("Soleil (France)", t("md").chercher("", "Soleil.md").jaquette)
        assertEquals("Sonic The Hedgehog 2 (World)", t("md").chercher("", "Sonic The Hedgehog 2.md").jaquette)
        assertEquals("Alex Kidd in Miracle World", t("sms").chercher("", "Alex Kidd in Miracle World.sms").jaquette?.substringBefore(" ("))
        assertEquals(Console.MD, Console.parFichier("a.gen")); assertEquals(Console.MD, Console.parFichier("a.md")); assertEquals(Console.SMS, Console.parFichier("a.sms"))
        val d = ByteArray(0x200) { 32 }; "SOLEIL".toByteArray().copyInto(d, 0x150); assertEquals("SOLEIL", Titres.interne(Console.MD, d))
    }

    @Test fun titreAffiche() {
        assertEquals("ActRaiser", t("snes").chercher("", "ActRaiser.sfc").titre)
        assertEquals("Pokémon - Version Bleue", t("gb").chercher("", "Pokémon - Version Bleue.gb").titre)
    }

    @Test fun nesEtSuperNintendo() {
        val nes = t("nes"); val snes = t("snes")
        for (n in listOf("Super Mario Bros", "Super Mario Bros 3", "Zelda", "Metroid", "Mega Man 2", "Kirby Adventure", "Castlevania", "Duck Hunt")) println("NES $n -> " + nes.chercher("0", "$n.nes").jaquette)
        for (n in listOf("Super Mario World", "Super Metroid", "Donkey Kong Country 2", "Zelda Link to the Past", "Street Fighter 2 Turbo", "Super Mario Kart", "Chrono Trigger", "Final Fantasy 6")) println("SNES $n -> " + snes.chercher("0", "$n.sfc").jaquette)
        assertEquals("Super Mario World (Europe)", snes.chercher("0", "Super Mario World.smc").jaquette?.substringBefore(" (Rev"))
        val d = ByteArray(0x10000); "SUPER METROID        ".toByteArray().copyInto(d, 0x7FC0); d[0x7FD9] = 6
        d[0x7FDC] = 0x34; d[0x7FDD] = 0x12; d[0x7FDE] = 0xCB.toByte(); d[0x7FDF] = 0xED.toByte()
        assertEquals("SUPER METROID (France)", Titres.interne(Console.SNES, d))
        assertEquals(Console.SNES, Console.parFichier("a.SMC")); assertEquals(Console.NES, Console.parFichier("a.nes")); assertEquals(null, Console.parFichier("a.txt"))
    }
}
