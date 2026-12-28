package com.koala.arcade.retro

import android.content.Context
import android.net.Uri
import java.io.File
import java.io.InputStream
import java.util.zip.ZipInputStream

/** Une console : extension des jeux, moteur, format de l'image et dépôt des jaquettes. */
enum class Console(val id: String, val moteur: String, val largeur: Int, val hauteur: Int, val gachettes: Boolean, val jaquettes: String) {
    GB("gb", "libgambatte_libretro_android.so", 160, 144, false, "Nintendo_-_Game_Boy"),
    GBC("gbc", "libgambatte_libretro_android.so", 160, 144, false, "Nintendo_-_Game_Boy_Color"),
    GBA("gba", "libmgba_libretro_android.so", 240, 160, true, "Nintendo_-_Game_Boy_Advance"),
    NES("nes", "libfceumm_libretro_android.so", 4, 3, false, "Nintendo_-_Nintendo_Entertainment_System"),
    SNES("snes", "libsnes9x_libretro_android.so", 4, 3, true, "Nintendo_-_Super_Nintendo_Entertainment_System"),
    MD("md", "libgenesis_plus_gx_libretro_android.so", 64, 49, false, "Sega_-_Mega_Drive_-_Genesis"),
    SMS("sms", "libgenesis_plus_gx_libretro_android.so", 32, 21, false, "Sega_-_Master_System_-_Mark_III");

    /** Quatre boutons en losange (A, B, X, Y) au lieu de deux. */
    val losange get() = this == SNES

    /** Six boutons : A B C en bas (Y, B et A pour le moteur), X Y Z au-dessus (L, X et R). */
    val six get() = this == MD
    val select get() = this != SMS

    val ratio get() = largeur.toFloat() / hauteur

    companion object {
        fun parId(id: String?) = entries.firstOrNull { it.id == id }
        fun parFichier(nom: String) = when (val e = nom.substringAfterLast('.', "").lowercase()) { "sfc", "smc" -> SNES; "nes" -> NES; "gen", "smd", "bin" -> MD; "snes" -> null; else -> parId(e) }
    }
}

/** Emplacements des sauvegardes. Les états instantanés restent hors de la sauvegarde Google (trop lourds). */
object Fichiers {
    fun pile(c: Context, cle: String) = File(dossier(c.filesDir, "retro/saves"), "$cle.srm")
    fun etat(c: Context, cle: String, n: Int) = File(dossier(c.noBackupFilesDir, "retro/states"), if (n == 0) "$cle.auto" else "$cle.$n")

    /** Tout ce qui fait une partie : sauvegarde du jeu, reprise automatique et trois emplacements. */
    fun partie(c: Context, cle: String) = mapOf("pile" to pile(c, cle), "auto" to etat(c, cle, 0), "1" to etat(c, cle, 1), "2" to etat(c, cle, 2), "3" to etat(c, cle, 3))
    fun parties(c: Context): Set<String> = listOf(pile(c, "x"), etat(c, "x", 0)).flatMap { it.parentFile?.list()?.toList() ?: emptyList() }
        .filter { !it.endsWith(".tmp") }.map { it.substringBefore('.') }.toSet()

    fun pochettes(c: Context) = dossier(c.noBackupFilesDir, "retro/covers")
    /** Le nom de la pochette fait partie du fichier : une image ne peut jamais rester à la place d'une autre. */
    fun jaquette(c: Context, cle: String, nom: String) = File(pochettes(c), "$cle-%08x.webp".format(nom.hashCode()))
    fun index(c: Context) = File(dossier(c.noBackupFilesDir, "retro"), "index.json")
    fun jeu(c: Context, nom: String) = File(dossier(c.cacheDir, "retro"), nom)

    /** Jeux téléchargés depuis un dossier en ligne : gardés pour jouer ensuite sans connexion. */
    fun telecharge(c: Context, cle: String, console: Console) = File(dossier(c.noBackupFilesDir, "retro/roms"), "$cle.${console.id}")

    /** Dossier en ligne (Google Drive…) et non dans la mémoire du téléphone. */
    fun enLigne(uri: Uri?) = uri != null && uri.authority !in setOf("com.android.externalstorage.documents", "com.android.providers.downloads.documents", "com.android.providers.media.documents")

    private fun dossier(base: File, nom: String) = File(base, nom).apply { mkdirs() }

    /** Écrit à côté puis remplace d'un coup : une coupure ne peut pas abîmer une sauvegarde. */
    fun ecrire(f: File, data: ByteArray) {
        val tmp = File(f.path + ".tmp")
        tmp.outputStream().use { it.write(data); it.fd.sync() }
        if (!tmp.renameTo(f)) { f.delete(); tmp.renameTo(f) }
    }

    /** Ouvre le jeu, directement ou dans son zip. Rend la console trouvée et le flux à lire. */
    fun <T> lireJeu(c: Context, uri: Uri, nom: String, bloc: (Console, String, InputStream) -> T): T? {
        c.contentResolver.openInputStream(uri)?.buffered(1 shl 16)?.use { flux ->
            if (!nom.endsWith(".zip", true)) return Console.parFichier(nom)?.let { bloc(it, nom, flux) }
            val zip = ZipInputStream(flux)
            while (true) {
                val e = zip.nextEntry ?: return null
                val court = e.name.substringAfterLast('/')
                val console = Console.parFichier(court)
                if (!e.isDirectory && !court.startsWith("._") && console != null) return bloc(console, court, zip)
            }
        }
        return null
    }
}
