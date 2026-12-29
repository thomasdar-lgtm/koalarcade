using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;

public class Koalatri
{
    static readonly Dictionary<string, string> Dossiers = new Dictionary<string, string> {
        { "gb", "Game Boy" }, { "gbc", "Game Boy Color" }, { "gba", "Game Boy Advance" }, { "nes", "NES" }, { "snes", "Super Nintendo" },
        { "sms", "Master System" }, { "md", "Mega Drive" }, { "n64", "Nintendo 64" }, { "ps1", "PlayStation" }, { "nds", "Nintendo DS" }, { "3ds", "Nintendo 3DS" }, { "psp", "PSP" },
        { "cia", "Nintendo 3DS (CIA)" }, { "ps1x", "PlayStation" }, { "ps2", "PlayStation 2" }, { "ps3", "PlayStation 3" }, { "vita", "PlayStation Vita" }, { "gc", "GameCube" }, { "wii", "Wii" }, { "wiiu", "Wii U" }, { "switch", "Nintendo Switch" },
        { "dc", "Dreamcast" }, { "sat", "Saturn" }, { "mcd", "Mega CD" }, { "32x", "32X" }, { "gg", "Game Gear" }, { "sg", "SG-1000" }, { "pce", "PC Engine" }, { "pcecd", "PC Engine CD" }, { "ngp", "Neo Geo Pocket" }, { "ncd", "Neo Geo CD" },
        { "ws", "WonderSwan" }, { "fds", "Famicom Disk System" }, { "vb", "Virtual Boy" }, { "a26", "Atari 2600" }, { "a78", "Atari 7800" }, { "lynx", "Atari Lynx" }, { "jaguar", "Atari Jaguar" }, { "amiga", "Amiga" }, { "c64", "Commodore 64" },
        { "3do", "3DO" }, { "xbox", "Xbox" }, { "arcade", "Arcade" }, { "chd", "Disques CHD" } };
    /// Rangées dans « Jeux Rétro », que Koalarcade lit. Les autres vont à côté, dans « Autres consoles », qu'il ne fouille pas.
    static readonly HashSet<string> Principales = new HashSet<string>(new[] { "gb", "gbc", "gba", "nes", "snes", "sms", "md", "n64", "ps1", "nds", "3ds", "psp" });
    static readonly HashSet<string> Autres = new HashSet<string>(new[] { ".wad", ".nrg", ".ecm", ".dsk", ".st", ".tap", ".t64", ".pkg", ".lha", ".hdf", ".ccd", ".mds" });
    static readonly HashSet<string> Archives = new HashSet<string>(new[] { ".zip", ".7z", ".rar" });
    const string Interdits = "<>:\"/\\|?*";

    readonly Dictionary<string, Dictionary<string, string>> noms = new Dictionary<string, Dictionary<string, string>>();
    readonly HashSet<string> vus = new HashSet<string>();
    readonly SortedDictionary<string, SortedSet<string>> ranges = new SortedDictionary<string, SortedSet<string>>();
    readonly List<string> problemes = new List<string>(), inconnus = new List<string>(), autres = new List<string>(), nouveaux = new List<string>();
    int copies, presents, doublons, fichiers, examines, passe;

    /// Une version d'un jeu ; entre plusieurs versions du même jeu, on ne garde que la meilleure.
    class Version { public string Id, S, Nom, Region, X, Origine, Rapide; public bool Chiffre; public long Taille; public int Langue, Officiel, Sain; public long Numero; public DateTime Date; }
    readonly Dictionary<string, Version> gardes = new Dictionary<string, Version>();                 // jeu -> version gardée
    readonly Dictionary<string, string> jeuDe = new Dictionary<string, string>();                    // version -> jeu
    readonly Dictionary<string, Version> versions = new Dictionary<string, Version>();
    int deplaces;
    string dest, reste, sept, temp;

    public static string Trier(string source, string dest, string donnees, string sept)
    {
        var k = new Koalatri();
        k.dest = Path.GetFullPath(dest).TrimEnd('\\'); k.sept = sept; k.reste = Path.Combine(Path.GetDirectoryName(k.dest) ?? k.dest, "Autres consoles");
        k.temp = Path.Combine(Path.GetTempPath(), "koalatri-" + Guid.NewGuid().ToString("N").Substring(0, 8));
        if (!Directory.Exists(source)) throw new Exception("le dossier « " + source + " » est introuvable.");
        k.Lire(donnees);
        Directory.CreateDirectory(k.dest); Directory.CreateDirectory(k.temp);
        try
        {
            // Premier passage : tout regarder et choisir. Second passage : copier seulement ce qui est gardé.
            k.passe = 1; k.Dossier(Path.GetFullPath(source), new List<string>(), 0);
            k.examines = k.fichiers; k.fichiers = 0; k.vus.Clear();
            k.Menage(); k.Place();
            k.passe = 2; k.Dossier(Path.GetFullPath(source), new List<string>(), 0); k.Pochettes();
        }
        finally { try { Directory.Delete(k.temp, true); } catch { } }
        return k.Bilan();
    }

    void Lire(string donnees)
    {
        using (var g = new GZipStream(new MemoryStream(Convert.FromBase64String(Regex.Replace(donnees, "\\s", ""))), CompressionMode.Decompress))
        using (var r = new StreamReader(g, Encoding.UTF8))
        {
            string l; Dictionary<string, string> d = null;
            while ((l = r.ReadLine()) != null)
                if (l.StartsWith("#")) noms[l.Substring(1)] = d = new Dictionary<string, string>();
                else if (l.Length > 8) d[l.Substring(0, 8)] = l.Substring(8);
        }
    }

    /// chemin : noms des dossiers et archives traversés, du plus haut au plus proche ; ils servent à nommer le jeu.
    void Dossier(string dossier, List<string> chemin, int archives)
    {
        foreach (var deja in new[] { dest, reste, Path.Combine(Path.GetDirectoryName(dest) ?? dest, "Doublons") }) if (string.Equals(dossier.TrimEnd('\\'), deja, StringComparison.OrdinalIgnoreCase)) return;
        string[] ici, sous;
        try { ici = Directory.GetFiles(dossier); sous = Directory.GetDirectories(dossier); }
        catch (Exception e) { problemes.Add(dossier + " : dossier illisible (" + e.Message + ")"); return; }
        Array.Sort(ici, StringComparer.OrdinalIgnoreCase); Array.Sort(sous, StringComparer.OrdinalIgnoreCase);
        // Jeux sur CD : le .cue et les fichiers qu'il cite restent ensemble.
        var pris = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var f in ici.Where(x => Ext(x) == ".cue" || Ext(x) == ".gdi")) Proteger(f, () => Cue(f, chemin, pris));
        foreach (var f in ici.Where(x => (Ext(x) == ".ccd" || Ext(x) == ".mds") && !pris.Contains(x))) Proteger(f, () =>
        {
            var suite = new[] { ".img", ".sub", ".mdf" }.Select(e => Path.ChangeExtension(f, e)).Where(File.Exists).ToList(); if (suite.Count == 0) return;
            pris.Add(f); foreach (var x in suite) pris.Add(x); Ensemble(f, suite, chemin);
        });
        foreach (var f in ici.Where(x => !pris.Contains(x)))
        {
            fichiers++; if (fichiers % 5 == 0) Console.Write(passe == 1 ? "\r  1/2  " + fichiers + " fichiers examinés...   " : "\r  2/2  " + fichiers + " sur " + examines + ", " + copies + " jeux rangés...   ");
            var x = Ext(f);
            if (Archives.Contains(x) && Arcade(f, chemin)) Proteger(f, () => Ranger(f, x, chemin, new Infos { S = "arcade" }, Path.GetFileNameWithoutExtension(f)));
            else if (Archives.Contains(x)) Proteger(f, () => Archive(f, chemin, archives));
            else Proteger(f, () => Fichier(f, x, chemin));
        }
        foreach (var s in sous) { var c = new List<string>(chemin); c.Add(Path.GetFileName(s)); Dossier(s, c, archives); }
    }

    void Proteger(string f, Action a) { try { a(); } catch (Exception e) { problemes.Add(Court(f) + " : " + e.Message); } }
    static string Ext(string f) { return Path.GetExtension(f).ToLowerInvariant(); }
    string Court(string f) { return f.StartsWith(temp) ? Path.GetFileName(f) : f; }

    void Archive(string f, List<string> chemin, int niveau)
    {
        if (niveau >= 3) { problemes.Add(Court(f) + " : trop d'archives imbriquées"); return; }
        if (niveau == 0 && passe == 2 && Inutile(f)) return;
        if (niveau == 0) ouverte = new HashSet<string>(); int vu = ouverte.Count + autres.Count + problemes.Count;
        var d = Path.Combine(temp, Guid.NewGuid().ToString("N").Substring(0, 8)); Directory.CreateDirectory(d);
        try
        {
            if (Ext(f) == ".zip")
            {
                using (var flux = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
                using (var z = new ZipArchive(flux, ZipArchiveMode.Read, false, Encoding.GetEncoding(850)))
                    foreach (var e in z.Entries)
                    {
                        if (e.Name.Length == 0) continue;
                        // Nom seul, sans dossier : rien ne peut s'écrire ailleurs que dans le dossier temporaire.
                        var n = Propre(e.Name); var c = Path.Combine(d, n); int i = 2;
                        while (File.Exists(c)) c = Path.Combine(d, Path.GetFileNameWithoutExtension(n) + " " + (i++) + Path.GetExtension(n));
                        using (var a = e.Open()) using (var b = File.Create(c)) a.CopyTo(b);
                        try { File.SetLastWriteTime(c, e.LastWriteTime.DateTime); } catch { }
                    }
            }
            else
            {
                if (sept == null) { problemes.Add(Court(f) + " : installe 7-Zip pour ouvrir ce type d'archive"); return; }
                var p = Process.Start(new ProcessStartInfo(sept, "e \"" + f + "\" -o\"" + d + "\" -y -aou -p-") { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true });
                p.StandardOutput.ReadToEnd(); p.WaitForExit();
                if (p.ExitCode > 1) { problemes.Add(Court(f) + " : archive abîmée ou protégée"); return; }
            }
            var suite = new List<string>(chemin); suite.Add(Path.GetFileNameWithoutExtension(f));
            Dossier(d, suite, niveau + 1);
            if (passe == 1 && ouverte.Count + autres.Count + problemes.Count == vu) autres.Add(Court(f) + " (archive sans jeu reconnu)");
        }
        finally { if (niveau == 0) { if (passe == 1) parArchive[f] = ouverte; ouverte = null; } try { Directory.Delete(d, true); } catch { } }
    }

    void Fichier(string f, string x, List<string> chemin)
    {
        string s;
        switch (x)
        {
            case ".gb": case ".gbc": case ".gba": case ".nes": case ".sms": s = x.Substring(1); break;
            case ".sfc": case ".smc": s = "snes"; break;
            case ".gen": case ".smd": case ".md": case ".bin": s = "md"; break; // .gen et .bin sont rangés en .md
            case ".nds": s = "nds"; break;
            case ".z64": case ".n64": case ".v64": s = "n64"; break;
            default: if (passe == 1 && Imageable(x)) { Image(f, chemin); return; } if (ParExtension.ContainsKey(x) || Images.Contains(x)) { Gros(f, x, chemin); return; } if (Autres.Contains(x)) autres.Add(Court(f)); return;
        }
        // .md est aussi l'extension de fichiers texte et .bin sert à tout : on vérifie que c'est bien un jeu Mega Drive.
        if (s == "md" && x != ".smd") { if (new FileInfo(f).Length > 16 << 20 || !Sega(f)) { if (x == ".bin") autres.Add(Court(f)); return; } }
        if (new FileInfo(f).Length == 0) { problemes.Add(Court(f) + " : fichier vide"); return; }
        if (x == ".gen" || x == ".bin") x = ".md";
        var data = File.ReadAllBytes(f);
        var crc = Crc(data, 0); var nu = crc;
        if (s == "nes" && data.Length > 16) nu = Crc(data, 16);
        if (s == "snes" && data.Length % 1024 == 512) nu = Crc(data, 512);
        if (s == "gb" || s == "gbc")
        {
            // Beaucoup de jeux Game Boy circulent en .gbc : la liste officielle tranche, sinon l'en-tête du jeu.
            if (noms["gb"].ContainsKey(crc)) s = "gb";
            else if (noms["gbc"].ContainsKey(crc)) s = "gbc";
            else if (data.Length > 0x143) s = (data[0x143] & 0x80) != 0 ? "gbc" : "gb";
            x = "." + s;
        }
        if (s == "nds" && data.Length < 0x4200) { problemes.Add(Court(f) + " : fichier DS incomplet"); return; }
        string officiel = null;
        if (noms.ContainsKey(s) && !noms[s].TryGetValue(crc, out officiel)) noms[s].TryGetValue(nu, out officiel);
        var id = s + crc + data.Length;
        Voir(id); if (!vus.Add(id)) { if (passe == 1) doublons++; return; }
        if (passe == 2)
        {
            var g = versions[id]; if (gardes[jeuDe[id]] != g) return; Annoncer(g);
            Poser(g, data.Length, c => g.Rapide != null ? Rapide(c) == g.Rapide : Crc(File.ReadAllBytes(c), 0) == crc, c => File.WriteAllBytes(c, data)); return;
        }
        string titre, region = "";
        // Un jeu modifié par un fan ([h]) garde le nom qu'on lui a donné.
        bool connu = officiel != null && officiel.IndexOf("[h", StringComparison.Ordinal) < 0;
        if (connu) { titre = Titre(officiel); var m = Regex.Match(officiel, @"\(([^)]*)\)"); if (m.Success) region = m.Groups[1].Value; }
        else titre = (s == "nds" ? Numerote(f, chemin) : Deviner(f, chemin)) ?? "Jeu inconnu " + crc;
        var indices = (officiel ?? "") + " " + Path.GetFileName(f) + " " + string.Join(" ", chemin.Skip(Math.Max(0, chemin.Count - 4)));
        Proposer(new Version { Id = id, S = s, Nom = Propre(titre), Region = Propre(region), X = x, Origine = Origine(f, chemin), Officiel = connu ? 1 : 0,
            Langue = Langue(s, data, connu ? officiel : indices), Sain = Regex.IsMatch(indices, @"\[b\d*\]|\((Beta|Proto|Demo|Sample|Pirate)", RegexOptions.IgnoreCase) || (s == "nds" && Chiffre(data)) ? 0 : 1, Chiffre = s == "nds" && Chiffre(data), Rapide = s == "nds" ? Rapide(new MemoryStream(data)) : null,
            Numero = Numero(chemin), Date = File.GetLastWriteTime(f), Taille = data.Length });
    }

    void Proposer(Version v)
    {
        var jeu = v.S + "|" + (v.S == "arcade" ? v.Nom.ToLowerInvariant() : v.S == "ps1x" ? Cle(v.Nom) : Cle(v.Nom, v.S == "nds" ? PokemonDS : Pokemon)); versions[v.Id] = v; jeuDe[v.Id] = jeu;
        Version a; if (!gardes.TryGetValue(jeu, out a) || Mieux(v, a)) gardes[jeu] = v;
    }

    /// Le français d'abord, puis la copie officielle et saine, puis la plus récente.
    static bool Mieux(Version v, Version a)
    {
        if (v.Langue != a.Langue) return v.Langue > a.Langue;
        if (v.Sain != a.Sain) return v.Sain > a.Sain;
        if (v.Officiel != a.Officiel) return v.Officiel > a.Officiel;
        if (v.Numero != a.Numero) return v.Numero > a.Numero;
        if (v.Date != a.Date) return v.Date > a.Date;
        return string.CompareOrdinal(v.Id, a.Id) < 0;
    }

    /// 4 : français ; 3 : européen, souvent avec le français ; 2 : anglais ; 1 : autre langue ou inconnue.
    static int Langue(string s, byte[] d, string n)
    {
        if (Regex.IsMatch(n, @"\(F\)|\(Fr\b|\(France|\bFr[,)]|\bVF\b|\bfran[cç]ais|\bfrench\b|\[T[+-]?Fr|\[tr fr", RegexOptions.IgnoreCase)) return 4;
        if (Regex.IsMatch(n, @"\[tr |\[T[+-]", RegexOptions.IgnoreCase)) return 1;
        if (s == "gba" && d.Length > 0xB0) { var c = (char)d[0xAF]; if (c == 'F') return 4; if (c == 'P' || c == 'X' || c == 'Y') return 3; if (c == 'E') return 2; if ("DSIJ".IndexOf(c) >= 0) return 1; }
        if (s == "nds" && d.Length > 0x10) { var c = (char)d[0xF]; if (c == 'F') return 4; if ("PXYZVWUO".IndexOf(c) >= 0) return 3; if (c == 'E' || c == 'T') return 2; if ("DSIJKCHQRM".IndexOf(c) >= 0) return 1; }
        if (s == "snes") { int e = d.Length % 1024 == 512 ? 512 : 0; foreach (var a in new[] { 0x7FC0 + e, 0xFFC0 + e }) if (d.Length > a + 32 && ((d[a + 28] | d[a + 29] << 8) ^ (d[a + 30] | d[a + 31] << 8)) == 0xFFFF) { int p = d[a + 25]; return p == 6 ? 4 : p == 2 ? 3 : p == 1 ? 2 : 1; } }
        if (Regex.IsMatch(n, @"Europe|\(E\)|World", RegexOptions.IgnoreCase)) return 3;
        if (Regex.IsMatch(n, @"\(USA|\(U\)|United Kingdom|Australia", RegexOptions.IgnoreCase)) return 2;
        return 1;
    }

    /// Numéro RomStation du fichier (« files\77884 ») : plus il est grand, plus la version est récente.
    static long Numero(List<string> chemin)
    {
        for (int i = chemin.Count - 1; i > 0; i--) { long n; if (chemin[i - 1].ToLowerInvariant() == "files" && long.TryParse(chemin[i], out n)) return n; }
        return 0;
    }

    string Origine(string f, List<string> chemin) { return string.Join("\\", chemin) + "\\" + Path.GetFileName(f); }

    static readonly string[][] Pokemon = {
        new[] { "rougefeu", "firered", "feuerrote", "rojofuego", "rossofuoco" }, new[] { "vertfeuille", "leafgreen", "blattgrune", "verdehoja", "verdefoglia" },
        new[] { "rubis", "ruby", "rubin", "rubi", "rubino" }, new[] { "saphir", "sapphire", "zafiro", "zaffiro" }, new[] { "emeraude", "emerald", "smaragd", "esmeralda", "smeraldo" },
        new[] { "or", "gold", "goldene", "oro" }, new[] { "argent", "silver", "silberne", "plata", "argento" }, new[] { "cristal", "crystal", "kristall", "cristallo" },
        new[] { "rouge", "red", "rote", "roja", "rossa" }, new[] { "bleue", "bleu", "blue", "blaue", "azul", "blu" },
        new[] { "jaune", "yellow", "gelbe", "amarilla", "gialla", "jauneeditionspecialepikachu", "yellowspecialpikachuedition", "yellowspecialeditionpikachu" } };

    /// La DS a ses propres versions : mêmes règles, autre liste.
    static readonly string[][] PokemonDS = {
        new[] { "diamant", "diamond", "diamante", "diamantedition" }, new[] { "perle", "pearl", "perla", "perl" }, new[] { "platine", "platinum", "platin", "platino" },
        new[] { "orheartgold", "heartgold", "goldeneheartgold", "oroheartgold" }, new[] { "argentsoulsilver", "soulsilver", "silbernesoulsilver", "platasoulsilver", "argentosoulsilver" },
        new[] { "noire", "noir", "black", "schwarze", "negra", "nera" }, new[] { "blanche", "blanc", "white", "weisse", "blanca", "bianca" },
        new[] { "noire2", "noir2", "black2", "schwarze2", "negra2", "nera2" }, new[] { "blanche2", "blanc2", "white2", "weisse2", "blanca2", "bianca2" } };

    /// Partie de cartouche que la console exige déchiffrée : même règle que dans Koalarcade.
    static bool Chiffre(byte[] d)
    {
        if (d.Length < 0x4020) return false; long debut = BitConverter.ToUInt32(d, 0x20);
        if (debut < 0x4000 || debut + 0x14 > d.Length || Encoding.ASCII.GetString(d, 0xC, 4) == "####") return false;
        return BitConverter.ToUInt32(d, (int)debut) != 0xE7FFDEFF;
    }

    /// Empreinte rapide des gros fichiers : la taille et trois morceaux. Le dossier Drive n'a pas à être relu en entier à chaque fois.
    static string Rapide(Stream s)
    {
        long n = s.Length; var b = new byte[3 * 65536]; int k = 0;
        foreach (var p in new[] { 0L, Math.Max(0, n / 2 - 32768), Math.Max(0, n - 65536) }) { s.Position = p; int fin = k + 65536, r; while (k < fin && (r = s.Read(b, k, fin - k)) > 0) k += r; k = fin; }
        return n + "-" + Crc(b, 0);
    }
    static string Rapide(string f) { using (var s = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite)) return Rapide(s); }

    /// Beaucoup de jeux DS circulent avec un numéro devant : « 1015 - Pokemon Diamant (F).nds ».
    static string Numerote(string f, List<string> chemin)
    {
        var sans = new Regex(@"^\d{4} ?[-_] ?(?=\S)");
        var t = Deviner(Path.Combine(Path.GetDirectoryName(f), sans.Replace(Path.GetFileName(f), "")), chemin.Select(c => sans.Replace(c, "")).ToList()); return t;
    }

    /// Deux écritures du même titre donnent la même clé : accents, tirets, majuscules, « The », numéro de version, nom étranger des Pokémon.
    static string Cle(string titre, string[][] pokemon = null)
    {
        var b = new StringBuilder();
        foreach (var c in titre.Normalize(NormalizationForm.FormD)) if (System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c) != System.Globalization.UnicodeCategory.NonSpacingMark) b.Append(char.ToLowerInvariant(c));
        var t = Regex.Replace(b.ToString().Replace("+", " plus "), @"\bv ?\d+(\.\d+)*[a-z]?\b|\b\d+\.\d+(\.\d+)*[a-z]?\b", " ");
        var mots = Regex.Split(t.Replace("'", "").Replace("’", ""), "[^a-z0-9]+").Where(m => m != "" && m != "the" && m != "and" && m != "et").ToList();
        if (mots.Contains("pokemon"))
        {
            var reste = string.Concat(mots.Where(m => m != "pokemon" && m != "version" && m != "versione" && m != "edicion" && (m != "edition" || mots.Contains("pikachu"))));
            foreach (var p in pokemon ?? Pokemon) if (p.Contains(reste)) return "pokemon" + p[0];
            if (reste != "") return "pokemon" + reste;
        }
        var cle = string.Concat(mots); return cle == "" ? titre.ToLowerInvariant() : cle;
    }

    /// Dossier déjà rangé par une version précédente : les versions en trop partent dans « Doublons », les noms sont remis d'aplomb.
    void Menage()
    {
        var cibles = new List<KeyValuePair<string, string>>();
        foreach (var s in Dossiers.Keys.Where(x => x != "ps1").ToList())
        {
            var d = Rep(s); if (!Directory.Exists(d)) continue;
            foreach (var f in Directory.GetFiles(d))
            {
                if (f.EndsWith(".tmp")) continue;
                Proteger(f, () =>
                {
                    Version v; string id;
                    if (s == "nds" || !Petites.Contains(s)) { var r = Rapide(f); v = versions.Values.FirstOrDefault(w => w.S == s && w.Rapide == r); if (v == null) return; id = v.Id; }
                    else { var data = File.ReadAllBytes(f); id = s + Crc(data, 0) + data.Length; }
                    if (!versions.TryGetValue(id, out v)) return; // rien à voir avec les jeux d'origine : on n'y touche pas
                    var g = gardes[jeuDe[id]];
                    if (g != v)
                    {
                        var ou = Path.Combine(Path.Combine(Path.GetDirectoryName(dest), "Doublons"), Dossiers[s]); Directory.CreateDirectory(ou);
                        var n = Path.GetFileNameWithoutExtension(f); var c = Path.Combine(ou, n + v.X); int i = 2; while (File.Exists(c)) c = Path.Combine(ou, n + " [" + (i++) + "]" + v.X);
                        File.Move(f, c); deplaces++;
                    }
                    else if (string.Equals(Path.GetFileName(f), v.Nom + v.X, StringComparison.Ordinal)) dejaLa.Add(id);
                    else cibles.Add(new KeyValuePair<string, string>(f, Path.Combine(d, v.Nom + v.X)));
                });
            }
        }
        foreach (var c in cibles) Proteger(c.Key, () => { if (!File.Exists(c.Value)) File.Move(c.Key, c.Value); });
    }

    static readonly HashSet<string> Petites = new HashSet<string>(new[] { "gb", "gbc", "gba", "nes", "snes", "sms", "md", "n64" });

    /// Dit combien il y a à copier, et combien il reste de place.
    void Place()
    {
        long n = gardes.Values.Where(v => !dejaLa.Contains(v.Id)).Sum(v => v.Taille), libre = Libre();
        Console.Write("\r" + new string(' ', 78) + "\r  À ranger : " + Taille(n) + (libre < long.MaxValue ? "   (place libre : " + Taille(libre) + ")" : "") + "\r\n");
        if (n > libre) Console.WriteLine("  Attention : tout ne tiendra pas. Ce qui manque sera noté dans le rapport.");
    }
    long Libre() { try { return new DriveInfo(Path.GetPathRoot(dest)).AvailableFreeSpace; } catch { return long.MaxValue; } }

    void Poser(Version v, long taille, Func<string, bool> meme, Action<string> ecrire)
    {
        string s = v.S, titre = v.Nom, region = v.Region, x = v.X;
        var d = Rep(s); Directory.CreateDirectory(d);
        for (int i = 0; ; i++)
        {
            var n = titre + (i == 0 ? "" : i == 1 && region != "" ? " (" + region + ")" : " (" + (i + (region != "" ? 0 : 1)) + ")") + x;
            var c = Path.Combine(d, n);
            if (File.Exists(c))
            {
                if (new FileInfo(c).Length == taille && meme(c)) { presents++; Noter(s, n); return; }
                continue;
            }
            if (Libre() < taille + (100L << 20)) { problemes.Add(Dossiers[s] + " : " + n + " : pas copié, il n'y a plus assez de place dans le dossier d'arrivée"); return; }
            var t = c + ".tmp"; try { ecrire(t); File.Move(t, c); } catch { try { File.Delete(t); } catch { } throw; }
            copies++; nouveaux.Add(Dossiers[s] + " : " + n); Noter(s, n); return;
        }
    }

    void Noter(string s, string n) { if (!ranges.ContainsKey(Dossiers[s])) ranges[Dossiers[s]] = new SortedSet<string>(StringComparer.CurrentCultureIgnoreCase); ranges[Dossiers[s]].Add(n); }

    void Cue(string f, List<string> chemin, HashSet<string> pris)
    {
        var parent = Path.GetDirectoryName(f); var texte = File.ReadAllText(f, Encoding.Default); var suite = new List<string>(); pris.Add(f);
        foreach (Match m in Regex.Matches(texte, Ext(f) == ".gdi" ? "^[ \\t]*\\d+[ \\t]+\\d+[ \\t]+\\d+[ \\t]+\\d+[ \\t]+(?:\"([^\"]+)\"|(\\S+))" : "^\\s*FILE\\s+(?:\"([^\"]+)\"|(\\S+))", RegexOptions.IgnoreCase | RegexOptions.Multiline))
        {
            var n = Path.GetFileName(m.Groups[1].Success ? m.Groups[1].Value : m.Groups[2].Value); var c = Path.Combine(parent, n);
            if (!File.Exists(c)) { problemes.Add(Court(f) + " : il manque le fichier « " + n + " »"); return; }
            suite.Add(c); pris.Add(c);
        }
        if (suite.Count == 0) { problemes.Add(Court(f) + " : ce .cue ne cite aucun fichier"); return; }
        Ensemble(f, suite, chemin);
    }

    /// Un disque en plusieurs fichiers : ils restent ensemble, dans un dossier au nom du jeu.
    void Ensemble(string f, List<string> suite, List<string> chemin)
    {
        Infos i = null; if (Ext(f) != ".gdi") foreach (var x in suite) { i = Disque(x); if (i != null) break; }
        var s = Ext(f) == ".gdi" ? "dc" : i != null ? i.S : Indice(chemin) ?? "ps1x"; if (s == "ps1x" || s == "arcade") s = "ps1";
        var titre = TitreDisque(f, chemin, 0);
        suite.Add(f);
        var id = s + Cle(titre) + suite.Sum(x => new FileInfo(x).Length);
        Voir(id); if (!vus.Add(id)) { if (passe == 1) doublons++; return; }
        if (passe == 1)
        {
            Proposer(new Version { Id = id, S = s, Taille = suite.Sum(x => new FileInfo(x).Length), Nom = titre, X = "", Origine = Origine(f, chemin), Sain = 1, Numero = Numero(chemin), Date = File.GetLastWriteTime(f),
                Langue = Langue(s, new byte[0], Path.GetFileName(f) + " " + string.Join(" ", chemin.Skip(Math.Max(0, chemin.Count - 4)))) });
            return;
        }
        if (gardes[jeuDe[id]] != versions[id]) return;
        if (Libre() < versions[id].Taille + (100L << 20)) { problemes.Add(Dossiers[s] + " : " + titre + " : pas copié, il n'y a plus assez de place dans le dossier d'arrivée"); return; }
        var d = Path.Combine(Rep(s), titre); Directory.CreateDirectory(d); bool neuf = false;
        foreach (var x in suite)
        {
            var c = Path.Combine(d, Path.GetFileName(x)); if (File.Exists(c) && new FileInfo(c).Length == new FileInfo(x).Length) continue;
            var t = c + ".tmp"; File.Copy(x, t, true); if (File.Exists(c)) File.Delete(c); File.Move(t, c); neuf = true;
        }
        if (neuf) { copies++; nouveaux.Add(Dossiers[s] + " : " + titre); } else presents++;
        Noter(s, titre);
    }

    /// Sans nom officiel : dossier RomStation (« Pokémon Bleu Abysse - 88400 »), sinon nom du fichier, sinon dossier le plus proche.
    static string Deviner(string f, List<string> chemin)
    {
        for (int i = chemin.Count - 1; i >= 0; i--)
        {
            var m = Regex.Match(chemin[i], @"^(.+?) - \d{2,}$"); if (m.Success && Parlant(m.Groups[1].Value)) return Titre(m.Groups[1].Value);
        }
        var n = Path.GetFileNameWithoutExtension(f); if (Parlant(n)) return Titre(n);
        for (int i = chemin.Count - 1; i >= 0; i--) if (Parlant(chemin[i])) return Titre(chemin[i]);
        return null;
    }

    static bool Parlant(string n)
    {
        var t = Titre(n).ToLowerInvariant();
        return t.Count(char.IsLetter) >= 3 && !Regex.IsMatch(t, @"^(files?|roms?|jeux|games?|downloads?|nouveau dossier.*|new folder.*|track ?\d*|disc ?\d*|disk ?\d*)$");
    }

    static string Titre(string n)
    {
        var t = Regex.Replace(n.Replace('_', ' '), @"\s*[(\[][^)\]]*[)\]]", "").Trim();
        if (t.Length == 0) t = n.Trim();
        var m = Regex.Match(t, @"^(.*?), (The|A|An|Le|La|Les|Der|Die|Das|El)(?= - |$)(.*)$"); if (m.Success) t = m.Groups[2].Value + " " + m.Groups[1].Value + m.Groups[3].Value;
        return Regex.Replace(Regex.Replace(t, @"\bPokemon\b", "Pokémon"), @"\s+", " ");
    }

    static string Propre(string n)
    {
        var b = new StringBuilder(); foreach (var c in n) b.Append(c < 32 || Interdits.IndexOf(c) >= 0 ? ' ' : c);
        var t = Regex.Replace(b.ToString(), @"\s+", " ").Trim().TrimEnd('.', ' '); if (t.Length > 110 && t.IndexOf('.') < 0) t = t.Substring(0, 110).Trim();
        return Regex.IsMatch(t, @"^(con|prn|aux|nul|com\d|lpt\d)$", RegexOptions.IgnoreCase) ? t + " " + "jeu" : t;
    }

    static bool Sega(string f)
    {
        var b = new byte[0x110]; using (var s = File.OpenRead(f)) if (s.Read(b, 0, b.Length) < b.Length) return false;
        return Encoding.ASCII.GetString(b, 0x100, 16).Contains("SEGA");
    }

    static readonly uint[] Table = Enumerable.Range(0, 256).Select(i => { uint c = (uint)i; for (int k = 0; k < 8; k++) c = (c & 1) != 0 ? 0xEDB88320u ^ (c >> 1) : c >> 1; return c; }).ToArray();
    static string Crc(byte[] d, int de) { uint c = 0xFFFFFFFF; for (int i = de; i < d.Length; i++) c = Table[(c ^ d[i]) & 255] ^ (c >> 8); return (c ^ 0xFFFFFFFF).ToString("X8"); }

//DISQUES
    string Bilan()
    {
        var probs = problemes.Distinct().ToList(); problemes.Clear(); problemes.AddRange(probs); probs = autres.Distinct().ToList(); autres.Clear(); autres.AddRange(probs);
        var b = new StringBuilder(); var n = "\r\n";
        b.Append("  Nouveaux jeux rangés : " + copies + n + "  Déjà présents        : " + presents + n + "  Copies identiques    : " + doublons + " ignorées" + n);
        var ecartes = versions.Values.Where(v => gardes[jeuDe[v.Id]] != v).OrderBy(v => v.S + v.Nom).ToList();
        b.Append("  Autres versions      : " + ecartes.Count + " laissées de côté" + n);
        if (deplaces > 0) b.Append("  Déplacés             : " + deplaces + " vers le dossier « Doublons »" + n);
        var cote = new HashSet<string>(Dossiers.Where(x => !Principales.Contains(x.Key) && x.Key != "ps1x").Select(x => x.Value));
        foreach (var r in ranges.Where(x => !cote.Contains(x.Key))) b.Append("     " + r.Key.PadRight(22) + r.Value.Count + n);
        if (ranges.Any(x => cote.Contains(x.Key))) b.Append("  Dans « Autres consoles »" + n);
        foreach (var r in ranges.Where(x => cote.Contains(x.Key))) b.Append("     " + r.Key.PadRight(22) + r.Value.Count + n);
        b.Append("  Pochettes            : " + (vignettes.Count == 0 ? "aucune image dans ton dossier d'origine" : pochettes + " ajoutées, " + pochettesLa + " déjà là") + n);
        if (problemes.Count > 0) b.Append("  À vérifier           : " + problemes.Count + " (voir le rapport)" + n);
        if (autres.Count > 0) b.Append("  Non reconnus         : " + autres.Count + " fichiers laissés de côté" + n);
        var t = new StringBuilder("RAPPORT KOALATRI - " + DateTime.Now.ToString("dd/MM/yyyy HH:mm") + n + n + b);
        Action<string, IEnumerable<string>> liste = (titre, l) => { if (l.Any()) { t.Append(n + titre + n); foreach (var x in l) t.Append("  - " + x + n); } };
        liste("AJOUTÉS CETTE FOIS", nouveaux); liste("À VÉRIFIER", problemes);
        liste("AUTRES VERSIONS D'UN MÊME JEU, NON RANGÉES (toujours dans ton dossier d'origine)", ecartes.Select(v => Dossiers[v.S] + " : " + v.Origine + "   ->   gardé : " + gardes[jeuDe[v.Id]].Nom + " (" + gardes[jeuDe[v.Id]].Origine + ")"));
        var seules = vignettes.Where(v => !v.Prise).ToList();
        liste("IMAGES NON UTILISÉES (" + seules.Count + ", les 60 premières)", seules.Take(60).Select(v => v.Origine + "   " + v.L + " x " + v.H));
        liste("JEUX ABSENTS DE LA LISTE OFFICIELLE (nommés d'après leur dossier ou leur fichier)", inconnus);
        liste("FICHIERS NON RECONNUS, LAISSÉS DANS TON DOSSIER D'ORIGINE", autres);
        File.WriteAllText(Path.Combine(dest, "Rapport Koalatri.txt"), t.ToString(), new UTF8Encoding(true));
        return "\r" + new string(' ', 70) + "\r" + b + n + "  Terminé ! Le détail est dans « Rapport Koalatri.txt ».";
    }
}
