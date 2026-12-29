package com.koala.arcade.retro

import org.junit.Assert.*
import org.junit.Test
import java.io.File
import java.nio.file.Files

class PSPTest {
    private val t = Titres.pour("psp") { File("src/main/assets/retro/$it.txt").bufferedReader() }
    private fun neuf() = Files.createTempDirectory("carte").toFile()
    private fun File.jeu(n: String, x: String, date: Long = 1000000000000) = File(this, "PSP/SAVEDATA/$n").apply { parentFile!!.mkdirs(); writeText(x); setLastModified(date) }

    @Test fun pochettes() {
        for ((f, v) in listOf("God of War - Ghost of Sparta.iso" to "Ghost of Sparta (Europe) (En,Fr", "GTA - Vice City Stories.cso" to "Vice City Stories", "Daxter.iso" to "Daxter", "Tekken 6.iso" to "Tekken 6 (Europe",
            "Harry Potter et la Coupe de Feu.iso" to "Coupe de Feu (France)", "Monster Hunter Freedom Unite (Europe).iso" to "Freedom Unite (Europe", "Crisis Core - Final Fantasy VII.iso" to "Crisis Core - Final Fantasy VII (Europe)")) {
            val r = t.chercher("", f); println("    PSP $f -> $r")
            if (!f.startsWith("GTA")) assertTrue("$f : ${r.jaquette}", r.jaquette?.contains(v) == true)
        }
        assertNull(t.chercher("", "KoalaPSP.iso").jaquette)
    }

    @Test fun fichiers() {
        for (e in listOf("iso", "ISO", "cso", "pbp", "psp")) assertEquals(Console.PSP, Console.parFichier("jeu.$e"))
        val d = ByteArray(0x9000); assertNotNull(CartePSP.refus("a.iso", d)); assertNull(CartePSP.refus("a.cso", d)); assertNull(CartePSP.refus("a.iso", ByteArray(10)))
        "PSP GAME".toByteArray().copyInto(d, 0x8008); assertNull(CartePSP.refus("a.iso", d))
        assertNull(CartePSP.refus("KoalaPSP.iso", File("../essai/KoalaPSP.iso").readBytes().copyOf(0x9000)))
        val p = File(neuf(), "x.pbp"); val b = ByteArray(0x100); "\u0000PBP".toByteArray().copyInto(b); b[0x24] = 0x40
        p.writeBytes(b); assertFalse(CartePSP.playstation(p)); "PSISOIMG".toByteArray().copyInto(b, 0x40); p.writeBytes(b); assertTrue(CartePSP.playstation(p))
        assertFalse(CartePSP.playstation(File("../essai/KoalaPSP.iso")))
    }

    @Test fun carteMemoire() {
        val a = neuf(); assertEquals(0, CartePSP.emballer(a).size)
        a.jeu("ULES1/DATA.BIN", "un"); a.jeu("ULES1/PARAM.SFO", "deux"); File(a, "PSP/GAME/gros").apply { parentFile!!.mkdirs(); writeText("installé") }
        val z = CartePSP.emballer(a); assertArrayEquals(z, CartePSP.emballer(a))
        // Arrivée sur l'autre appareil
        val b = neuf(); val pile = File(neuf(), "p.srm").apply { writeBytes(z); setLastModified(1500000000000) }
        CartePSP.preparer(b, pile); assertEquals("deux", File(b, "PSP/SAVEDATA/ULES1/PARAM.SFO").readText()); assertFalse(File(b, "PSP/GAME").exists()); assertArrayEquals(z, CartePSP.emballer(b))
        // Une carte plus récente que la pile n'est jamais écrasée ; une pile plus récente remplace tout, même ce qui a été effacé
        b.jeu("ULES1/DATA.BIN", "avancé", 1600000000000); CartePSP.preparer(b, pile); assertEquals("avancé", File(b, "PSP/SAVEDATA/ULES1/DATA.BIN").readText())
        b.jeu("ULES1/VIEUX.BIN", "x", 1600000000000); pile.setLastModified(1700000000000); CartePSP.preparer(b, pile)
        assertEquals("un", File(b, "PSP/SAVEDATA/ULES1/DATA.BIN").readText()); assertFalse(File(b, "PSP/SAVEDATA/ULES1/VIEUX.BIN").exists())
        // Une pile abîmée ou piégée ne touche à rien
        val piege = java.io.ByteArrayOutputStream().also { s -> java.util.zip.ZipOutputStream(s).use { it.putNextEntry(java.util.zip.ZipEntry("../../dehors")); it.write(1); it.closeEntry() } }.toByteArray()
        pile.writeBytes(piege); pile.setLastModified(1800000000000); assertThrows(java.io.IOException::class.java) { CartePSP.preparer(b, pile) }
        assertEquals("un", File(b, "PSP/SAVEDATA/ULES1/DATA.BIN").readText())
    }
}
