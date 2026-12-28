package com.koala.arcade.retro

import org.junit.Assert.*
import org.junit.Test
import java.io.File
import java.io.InputStream
import java.net.ServerSocket
import java.util.TreeMap
import kotlin.concurrent.thread

/** Deux appareils et une fausse base Firebase (mêmes règles : ETag, if-match, 412). */
class SynchroTest {
    private class Base {
        val noeuds = TreeMap<String, String>(); @Volatile var panne = false; @Volatile var avantFiche: (() -> Unit)? = null
        private val s = ServerSocket(0); val url = "http://127.0.0.1:${s.localPort}"
        fun etag(p: String) = noeuds[p]?.let { "e" + it.hashCode() } ?: "null_etag"
        init { thread(isDaemon = true) { while (true) { val c = s.accept(); thread(isDaemon = true) { c.use { runCatching { servir(it.getInputStream().buffered(), it.getOutputStream()) } } } } } }
        private fun ligne(i: InputStream) = buildString { while (true) { val b = i.read(); if (b < 0 || b == 10) break; if (b != 13) append(b.toChar()) } }
        private fun servir(i: InputStream, o: java.io.OutputStream) {
            val (m, u) = ligne(i).split(' '); val h = HashMap<String, String>()
            while (true) { val l = ligne(i); if (l.isEmpty()) break; h[l.substringBefore(':').lowercase()] = l.substringAfter(':').trim() }
            val corps = String(i.readNBytes(h["content-length"]?.toInt() ?: 0)); val p = u.substringBefore(".json").removePrefix("/koalarcade/sauvegardes/")
            if (panne) return
            if (m == "PUT" && "/i/" in p) avantFiche?.let { avantFiche = null; it() }
            var code = 200; var t = "null"
            synchronized(noeuds) {
                if (h["if-match"] != null && "print=silent" in u) { code = 400; t = "{}" }
                else if (h["if-match"]?.let { it != etag(p) } == true) { code = 412; t = "{}" }
                else when (m) {
                    "PUT" -> { noeuds[p] = corps; code = 204; t = "" }
                    "DELETE" -> noeuds.remove(p)
                    else -> t = noeuds[p] ?: noeuds.filterKeys { it.startsWith("$p/") }.let { f -> if (f.isEmpty()) "null" else f.entries.joinToString(",", "{", "}") { "\"${it.key.substringAfterLast('/')}\":${it.value}" } }
                }
            }
            o.write("HTTP/1.1 $code X\r\nETag: ${etag(p)}\r\nContent-Length: ${t.toByteArray().size}\r\nConnection: close\r\n\r\n$t".toByteArray()); o.flush()
        }
    }
    private class Appareil(base: Base, nom: String, code: String = CODE) {
        val d: File = File.createTempFile("koala", nom).also { it.delete(); it.mkdirs() }
        fun f(k: String, n: String) = File(d, "$k.$n")
        val s = Synchro(base.url, ACCES.getOrPut(code) { Synchro.acces(code) }, nom, { k -> listOf("pile", "auto", "1").associateWith { f(k, it) } }, File(d, "m").apply { mkdirs() }, File(d, "s").apply { mkdirs() })
        fun jouer(k: String, t: String) { f(k, "pile").writeText("pile $t"); f(k, "auto").writeText("auto $t") }
        fun lu(k: String) = f(k, "auto").takeIf { it.exists() }?.readText()
    }
    private companion object { val CODE = Synchro.nouveauCode(); val ACCES = HashMap<String, Synchro.Acces>() }
    private val R = Synchro.Resultat.values().associateBy { it.name }

    @Test fun allerRetour() {
        val b = Base(); val s25 = Appareil(b, "S25"); val tab = Appareil(b, "Tablette")
        assertEquals(R["RIEN"], s25.s.envoyer("A1")); assertEquals(R["RIEN"], tab.s.recevoir("A1"))
        s25.jouer("A1", "un"); s25.f("A1", "1").writeText("emplacement")
        assertEquals(R["ENVOYE"], s25.s.envoyer("A1")); assertEquals(R["A_JOUR"], s25.s.envoyer("A1"))
        assertEquals(R["RECU"], tab.s.recevoir("A1")); assertEquals("auto un", tab.lu("A1")); assertEquals("emplacement", tab.f("A1", "1").readText())
        assertEquals(R["A_JOUR"], tab.s.recevoir("A1")); assertEquals(R["A_JOUR"], tab.s.envoyer("A1"))
        tab.jouer("A1", "deux"); assertEquals(R["ENVOYE"], tab.s.envoyer("A1"))
        assertEquals(R["RECU"], s25.s.recevoir("A1")); assertEquals("auto deux", s25.lu("A1"))
        assertEquals("un seul contenu gardé en ligne", 2, b.noeuds.size)
        assertEquals(listOf("A1" to "Tablette"), s25.s.distantes().map { it.cle to it.appareil })
    }

    @Test fun conflit() {
        val b = Base(); val s25 = Appareil(b, "S25"); val tab = Appareil(b, "Tablette")
        s25.jouer("A1", "un"); s25.s.envoyer("A1"); tab.s.recevoir("A1")
        s25.jouer("A1", "S25 hors ligne"); tab.jouer("A1", "tablette"); tab.s.envoyer("A1")
        // rien n'est écrasé, dans aucun sens
        assertEquals(R["CONFLIT"], s25.s.envoyer("A1")); assertEquals(R["CONFLIT"], s25.s.recevoir("A1"))
        assertEquals("auto S25 hors ligne", s25.lu("A1"))
        assertEquals(R["RECU"], s25.s.trancher("A1", false)); assertEquals("auto tablette", s25.lu("A1")); assertTrue(File(s25.d, "s/A1-ici.zip").length() > 0)
        s25.jouer("A1", "S25 bis"); tab.jouer("A1", "tablette bis"); tab.s.envoyer("A1"); assertEquals(R["CONFLIT"], s25.s.envoyer("A1"))
        assertEquals(R["ENVOYE"], s25.s.trancher("A1", true)); assertTrue(File(s25.d, "s/A1-autre.zip").length() > 0)
        assertEquals(R["RECU"], tab.s.recevoir("A1")); assertEquals("auto S25 bis", tab.lu("A1"))
    }

    @Test fun premiereLiaison() {
        val b = Base(); val s25 = Appareil(b, "S25"); val tab = Appareil(b, "Tablette")
        s25.jouer("A1", "S25"); s25.jouer("B2", "pareil"); tab.jouer("A1", "tablette"); tab.jouer("B2", "pareil"); tab.jouer("C3", "seulement tablette")
        s25.s.envoyer("A1"); s25.s.envoyer("B2")
        assertEquals("parties différentes : on demande", R["CONFLIT"], tab.s.recevoir("A1")); assertEquals("parties identiques : rien à demander", R["A_JOUR"], tab.s.recevoir("B2"))
        assertEquals(R["ENVOYE"], tab.s.envoyer("C3")); assertEquals(R["RECU"], s25.s.recevoir("C3"))
    }

    @Test fun enMemeTemps() {
        val b = Base(); val s25 = Appareil(b, "S25"); val tab = Appareil(b, "Tablette"); s25.jouer("A1", "un"); s25.s.envoyer("A1"); tab.s.recevoir("A1")
        s25.jouer("A1", "S25"); tab.jouer("A1", "tablette")
        b.avantFiche = { assertEquals(R["ENVOYE"], tab.s.envoyer("A1")) } // la tablette passe pendant l'envoi du S25
        assertEquals(R["CONFLIT"], s25.s.envoyer("A1")); assertEquals("auto S25", s25.lu("A1")); assertEquals("pas de reste en ligne", 2, b.noeuds.size)
    }

    @Test fun coupures() {
        val b = Base(); val s25 = Appareil(b, "S25"); val tab = Appareil(b, "Tablette"); s25.jouer("A1", "un"); s25.s.envoyer("A1"); tab.s.recevoir("A1"); s25.jouer("A1", "deux")
        b.panne = true; assertTrue(runCatching { s25.s.envoyer("A1") }.isFailure); assertTrue(runCatching { tab.s.recevoir("A1") }.isFailure); assertEquals("auto un", tab.lu("A1"))
        b.panne = false; assertEquals(R["ENVOYE"], s25.s.envoyer("A1"))
        assertEquals("jeu déjà lancé : on ne touche plus aux fichiers", R["ABANDON"], tab.s.recevoir("A1") { false }); assertEquals("auto un", tab.lu("A1"))
        assertEquals(R["RECU"], tab.s.recevoir("A1")); assertEquals("auto deux", tab.lu("A1"))
    }

    @Test fun secret() {
        val b = Base(); val s25 = Appareil(b, "S25"); s25.jouer("A1", "motsecret"); s25.s.envoyer("A1")
        val tout = b.noeuds.toString(); for (m in listOf("A1", "S25", "secret")) assertFalse(m, Regex("[^A-Za-z0-9+/]$m[^A-Za-z0-9+/]").containsMatchIn(tout))
        assertTrue("un autre code ne voit rien", Appareil(b, "Intrus", Synchro.nouveauCode()).s.distantes().isEmpty())
        // contenu modifié en ligne : refusé, la partie locale reste
        val tab = Appareil(b, "Tablette"); val k = b.noeuds.keys.first { "/b/" in it }; val v = b.noeuds[k]!!; b.noeuds[k] = v.replaceRange(40, 41, if (v[40] == 'A') "B" else "A")
        assertTrue(runCatching { tab.s.recevoir("A1") }.isFailure); assertNull(tab.lu("A1"))
    }

    @Test fun codes() {
        repeat(300) {
            val c = Synchro.nouveauCode(); assertEquals(c, Synchro.lireCode(c)); assertEquals(c, Synchro.lireCode(" " + Synchro.joli(c).lowercase() + " "))
            val i = it % 12; val x = if (c[i] == '7') '8' else '7'; assertNull("faute repérée $c $i", Synchro.lireCode(c.replaceRange(i, i + 1, "$x")))
            val j = it % 11; if (c[j] != c[j + 1]) assertNull("inversion repérée $c $j", Synchro.lireCode(c.replaceRange(j, j + 2, "${c[j + 1]}${c[j]}")))
        }
        assertNull(Synchro.lireCode("")); assertNull(Synchro.lireCode("ABCD"))
    }
}
