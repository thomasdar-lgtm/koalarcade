package com.koala.arcade.retro

import org.junit.Assert.*
import org.junit.Test
import java.io.File

class DSTest {
    private val t = Titres.pour("nds") { File("src/main/assets/retro/$it.txt").bufferedReader() }
    private fun p(f: String) = t.chercher("", f).also { println("DS $f -> $it") }

    @Test fun pochettes() {
        for ((f, voulu) in listOf(
            "Pokémon Diamant.nds" to "Version Diamant", "Pokemon Perle.nds" to "Version Perle", "Pokémon Platine.nds" to "Version Platine", "Pokemon Or HeartGold.nds" to "Version Or HeartGold",
            "Pokémon Argent SoulSilver.nds" to "Version Argent SoulSilver", "Pokemon Version Noire.nds" to "Version Noire", "Pokemon Version Blanche 2 (France).nds" to "Version Blanche 2",
            "Pokémon Noire 2.nds" to "Version Noire 2", "Pokemon HeartGold.nds" to "Or HeartGold", "4787 - Pokemon - Version Or HeartGold (France).nds" to "Or HeartGold", "Pokemon Donjon Mystere - Explorateurs du Ciel.nds" to "Explorers of Sky",
            "My Sims.nds" to "MySims (Europe)", "My Sims Kingdom.nds" to "MySims - Kingdom (Europe)", "MySims Party.nds" to "MySims - Party (Europe)", "My Sims Racing (Europe).nds" to "MySims - Racing (Europe)", "My Sims Sky Heroes.nds" to "MySims - SkyHeroes (Europe)",
            "New Super Mario Bros.nds" to "New Super Mario Bros. (Europe)", "Mario Kart DS.nds" to "Mario Kart DS (Europe)",
        )) assertTrue("$f : ${p(f).jaquette}", voulu in (p(f).jaquette ?: ""))
        for (f in listOf("Pokémon Noire 2.nds", "Pokemon HeartGold.nds", "Professeur Layton et l'Étrange Village.nds", "Animal Crossing Wild World.nds", "Pokemon Donjon Mystere Explorateurs du Ciel.nds", "4787 - Pokemon - Version Or HeartGold (France).nds", "Pokemon Sacred Gold.nds")) p(f)
        assertTrue(p("Pokemon Sacred Gold HeartGold.nds").variante); assertFalse(p("Pokemon Or HeartGold.nds").variante); assertEquals("Pokémon Noire 2", p("Pokémon Noire 2.nds").titre)
        assertFalse(p("My Sims.nds").variante); assertFalse(p("My Sims Kingdom.nds").variante)
        assertNull(p("KoalaCartouche.nds").jaquette)
    }

    @Test fun chiffrement() {
        val d = File("../essai/KoalaCartouche.nds").readBytes()
        assertFalse(Fichiers.chiffreDS(d)); d[0x4000] = 0x12; assertTrue(Fichiers.chiffreDS(d))
        d[0x21] = 2; assertFalse("programme amateur", Fichiers.chiffreDS(d)); assertFalse(Fichiers.chiffreDS(ByteArray(10)))
        assertEquals(Console.NDS, Console.parFichier("a.NDS")); assertNull(Console.parFichier("a.dsi"))
    }
}
