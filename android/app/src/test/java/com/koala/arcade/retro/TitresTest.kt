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
}
