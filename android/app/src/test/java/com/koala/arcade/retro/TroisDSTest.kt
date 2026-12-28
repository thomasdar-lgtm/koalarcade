package com.koala.arcade.retro

import org.junit.Assert.*
import org.junit.Test
import java.io.File

class TroisDSTest {
    private val t = Titres.pour("3ds") { File("src/main/assets/retro/$it.txt").bufferedReader() }
    private fun p(f: String) = t.chercher("", f).also { println("3DS $f -> $it") }

    @Test fun pochettes() {
        for ((f, voulu) in listOf(
            "Pokémon Rubis Oméga.3ds" to "Pokemon Omega Ruby (Europe)", "Pokemon Saphir Alpha (FR).cci" to "Pokemon Alpha Sapphire (Europe)", "Pokémon Ultra-Soleil.3ds" to "Pokemon Ultra Sun (Europe)",
            "Pokémon Lune.3ds" to "Pokemon Moon (Europe)", "Pokemon X.3ds" to "Pokemon X (Europe)", "Pokémon Version Y.3ds" to "Pokemon Y (Europe)", "Mario Kart 7.3ds" to "Mario Kart 7 (Europe)",
            "Animal Crossing New Leaf.cci" to "Animal Crossing - New Leaf (Europe)", "The Legend of Zelda - Ocarina of Time 3D (Europe) (En,Fr,De,Es,It).3ds" to "Legend of Zelda, The - Ocarina of Time 3D (Europe)",
        )) assertTrue("$f : ${p(f).jaquette}", p(f).jaquette?.startsWith(voulu) == true)
        assertEquals("Pokémon Ultra-Soleil", p("Pokémon Ultra-Soleil.3ds").titre)
        assertFalse(p("Pokémon Lune.3ds").variante)
        println(p("Pokémon Donjon Mystère - Les Portes de l'Infini.3ds")); println(p("Super Mario 3D Land.3ds")); println(p("Luigi's Mansion 2.3ds")); assertTrue(p("Pokémon Ultra Soleil Rising.3ds").let { it.variante && it.jaquette != null })
        assertNull(p("KoalaTroisDS.3dsx").jaquette)
    }

    @Test fun formats() {
        for (e in listOf("3ds", "cci", "cxi", "3dsx", "zcci", "3DS")) assertEquals(Console.N3DS, Console.parFichier("jeu.$e"))
        assertNull(Console.parFichier("00000000.app")); assertNull(Console.parFichier("jeu.cia"))
    }

    @Test fun chiffrement() {
        val d = ByteArray(0x8000); "NCSD".toByteArray().copyInto(d, 0x100); d[0x121] = 0; d[0x120] = 0x20 // première partie à 0x4000
        "NCCH".toByteArray().copyInto(d, 0x4100)
        assertTrue(Fichiers.chiffre(d)); d[0x418F] = 4; assertFalse(Fichiers.chiffre(d))
        assertFalse(Fichiers.chiffre(ByteArray(0x8000))); assertFalse(Fichiers.chiffre(ByteArray(10)))
        val c = ByteArray(0x8000); "NCCH".toByteArray().copyInto(c, 0x100); assertTrue(Fichiers.chiffre(c))
    }
}
