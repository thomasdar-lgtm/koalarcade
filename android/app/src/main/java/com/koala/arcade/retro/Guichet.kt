package com.koala.arcade.retro

import java.io.BufferedOutputStream
import java.io.InputStream
import java.io.OutputStream
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.net.URLDecoder
import java.security.MessageDigest
import java.util.concurrent.Executors
import java.util.zip.GZIPOutputStream

/**
 * Petit serveur de lecture seule, ouvert le temps de l'envoi : la TV vient y prendre les jeux et leurs pochettes par le Wi-Fi.
 * Sans le jeton, tiré au hasard et transmis chiffré, il ne répond rien d'utile.
 */
class Guichet(private val jeton: String, private val source: Source, adresse: InetAddress? = null) {
    interface Source {
        fun liste(): String
        /** Écrit le jeu tel quel ; faux s'il est introuvable. Une exception coupe la réponse : la TV refuse alors la copie. */
        fun jeu(cle: String, sortie: OutputStream): Boolean
        fun pochette(cle: String): ByteArray?
        fun point(p: Map<String, String>)
    }

    private val prise = ServerSocket(0, 20, adresse)
    private val fils = Executors.newFixedThreadPool(4)
    val port get() = prise.localPort
    @Volatile var ouvert = true; private set

    init { Thread { while (ouvert) { val c = try { prise.accept() } catch (e: Exception) { break }; runCatching { fils.execute { runCatching { c.use(::servir) } } } } }.apply { isDaemon = true; name = "guichet" }.start() }
    fun fermer() { ouvert = false; runCatching { prise.close() }; fils.shutdownNow() }

    private fun ligne(i: InputStream) = buildString { while (length < 4096) { val b = i.read(); if (b < 0 || b == 10) break; if (b != 13) append(b.toChar()) } }

    private fun servir(c: Socket) {
        c.soTimeout = 15_000; c.sendBufferSize = 1 shl 18
        val i = c.getInputStream().buffered(); val o = BufferedOutputStream(c.getOutputStream(), 1 shl 16)
        val demande = ligne(i).split(' '); var n = 0
        while (n++ < 60 && ligne(i).isNotEmpty()) { /* en-têtes sans intérêt ici */ }
        fun tete(code: String, type: String, taille: Int?) {
            o.write(("HTTP/1.1 $code\r\nContent-Type: $type\r\nCache-Control: no-store\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Allow-Private-Network: true\r\nConnection: close\r\n" + (taille?.let { "Content-Length: $it\r\n" } ?: "") + "\r\n").toByteArray())
        }
        fun rend(code: String, type: String, d: ByteArray) { tete(code, type, d.size); o.write(d); o.flush() }
        if (demande.size < 2) return
        if (demande[0] == "OPTIONS") return rend("204 OK", "text/plain", ByteArray(0))
        val chemin = demande[1].substringBefore('?').split('/')
        if (demande[0] != "GET" || !MessageDigest.isEqual(chemin.getOrElse(1) { "" }.toByteArray(), jeton.toByteArray())) return rend("404 Non", "text/plain", ByteArray(0))
        val cle = chemin.getOrElse(3) { "" }.filter { it.isLetterOrDigit() }
        when (chemin.getOrNull(2)) {
            "bonjour" -> rend("200 OK", "text/plain", "koalarcade".toByteArray())
            "liste" -> rend("200 OK", "application/json; charset=utf-8", source.liste().toByteArray())
            "point" -> { source.point(params(demande[1])); rend("200 OK", "text/plain", "ok".toByteArray()) }
            "pochette" -> source.pochette(cle)?.let { rend("200 OK", "image/webp", it) } ?: rend("404 Non", "text/plain", ByteArray(0))
            "jeu" -> {
                // Compressé à la volée, sans taille annoncée : la fin du fichier gzip prouve que tout est passé.
                var commence = false
                val z by lazy { commence = true; tete("200 OK", "application/octet-stream", null); GZIPOutputStream(o, 1 shl 16) }
                // Rien n'est encore parti : la TV peut savoir pourquoi, et le noter.
                val ok = try { source.jeu(cle, object : OutputStream() { override fun write(b: Int) = z.write(b); override fun write(b: ByteArray, d: Int, l: Int) = z.write(b, d, l) }) } catch (e: Exception) { if (commence) throw e; return rend("500 Non", "text/plain; charset=utf-8", "${e.javaClass.simpleName} ${e.message.orEmpty()}".take(200).toByteArray()) }
                if (commence) { if (ok) z.finish(); o.flush() } else rend("404 Non", "text/plain", ByteArray(0))
            }
            else -> rend("404 Non", "text/plain", ByteArray(0))
        }
    }

    private fun params(u: String) = u.substringAfter('?', "").split('&').filter { '=' in it }.associate { it.substringBefore('=') to runCatching { URLDecoder.decode(it.substringAfter('='), "UTF-8") }.getOrDefault("") }
}
