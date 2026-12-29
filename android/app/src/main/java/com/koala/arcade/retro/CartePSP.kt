package com.koala.arcade.retro

import android.content.Context
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.RandomAccessFile
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

/**
 * La PSP range ses sauvegardes dans des dossiers de sa carte mémoire. Chaque jeu a ici sa propre carte ; son contenu est emballé
 * dans un seul fichier, la « pile », qui voyage entre les appareils comme celle des autres consoles.
 */
object CartePSP {
    private const val SAUVEGARDES = "PSP/SAVEDATA"
    private const val VERSION = "2.0.2"

    fun carte(c: Context, cle: String) = File(c.noBackupFilesDir, "retro/psp/cartes/$cle").apply { mkdirs() }

    /** Polices et réglages par jeu dont le moteur a besoin : déballés une fois, puis à chaque nouvelle version. */
    fun systeme(c: Context): File {
        val d = File(c.noBackupFilesDir, "retro/psp/systeme"); val fait = File(d, "version")
        if (!fait.exists() || fait.readText() != VERSION) {
            d.deleteRecursively(); val base = File(d, "PPSSPP").apply { mkdirs() }
            c.assets.open("retro/psp-systeme.zip").use { deballer(it.readBytes(), base) }
            fait.writeText(VERSION)
        }
        return d
    }

    private fun fichiers(carte: File) = File(carte, SAUVEGARDES).walkTopDown().filter { it.isFile }.toList()
    fun date(carte: File) = fichiers(carte).maxOfOrNull { it.lastModified() } ?: 0L

    /** Les mêmes fichiers donnent toujours exactement les mêmes octets : on voit ainsi si quelque chose a changé. Vide s'il n'y a rien. */
    fun emballer(carte: File): ByteArray {
        val l = fichiers(carte).map { it.relativeTo(carte).invariantSeparatorsPath to it }.sortedBy { it.first }
        if (l.isEmpty()) return ByteArray(0)
        val s = ByteArrayOutputStream()
        ZipOutputStream(s).use { z -> for ((n, f) in l) { z.putNextEntry(ZipEntry(n).apply { time = 315619200000L }); f.inputStream().use { it.copyTo(z) }; z.closeEntry() } }
        return s.toByteArray()
    }

    private fun deballer(d: ByteArray, vers: File) {
        val racine = vers.canonicalPath + File.separator
        ZipInputStream(ByteArrayInputStream(d)).use { z ->
            while (true) {
                val e = z.nextEntry ?: break
                val f = File(vers, e.name)
                if (!f.canonicalPath.startsWith(racine)) throw java.io.IOException("chemin refusé : ${e.name}")
                if (e.isDirectory) f.mkdirs() else { f.parentFile?.mkdirs(); f.outputStream().use { z.copyTo(it) } }
            }
        }
    }

    /** Avant de jouer : la plus récente gagne, de la carte restée ici ou de la pile (peut-être venue de l'autre appareil). */
    fun preparer(carte: File, pile: File) {
        if (!pile.exists() || date(carte) > pile.lastModified() + 2000) return
        val d = pile.readBytes()
        if (emballer(carte).contentEquals(d)) return
        val neuf = File(carte.path + ".tmp"); neuf.deleteRecursively(); neuf.mkdirs()
        deballer(d, neuf) // une pile abîmée échoue ici, sans toucher à la carte
        File(carte, SAUVEGARDES).deleteRecursively(); File(carte, "PSP").mkdirs()
        val n = File(neuf, SAUVEGARDES)
        if (n.exists() && !n.renameTo(File(carte, SAUVEGARDES))) throw java.io.IOException("carte non remplacée")
        neuf.deleteRecursively()
        fichiers(carte).forEach { it.setLastModified(pile.lastModified()) }
    }

    /** Pourquoi ce fichier ne peut pas être un jeu PSP ; null si rien ne s'y oppose. [d] : le début du fichier. */
    fun refus(nom: String, d: ByteArray): String? {
        if (!nom.endsWith(".iso", true) || d.size < 0x8010) return null
        return if (String(d, 0x8008, 8, Charsets.ISO_8859_1) == "PSP GAME") null else "Ce fichier .iso n'est pas un jeu PSP"
    }

    /** Un .pbp peut aussi contenir un jeu PlayStation, que ce moteur ne lit pas. */
    fun playstation(f: File): Boolean = RandomAccessFile(f, "r").use { r ->
        if (r.length() < 0x28) return false
        val t = ByteArray(0x28); r.readFully(t)
        if (t[0].toInt() != 0 || String(t, 1, 3, Charsets.ISO_8859_1) != "PBP") return false
        val debut = (0..3).sumOf { (t[0x24 + it].toLong() and 0xFF) shl (8 * it) }
        if (debut + 8 > r.length()) return false
        r.seek(debut); val m = ByteArray(8); r.readFully(m)
        String(m, Charsets.ISO_8859_1).let { it == "PSISOIMG" || it == "PSTITLEI" }
    }
}
