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
        { "sms", "Master System" }, { "md", "Mega Drive" }, { "n64", "Nintendo 64" }, { "ps1", "PlayStation" } };
    static readonly HashSet<string> Autres = new HashSet<string>(new[] { ".iso", ".chd", ".pbp", ".cso", ".nds", ".3ds", ".cia", ".gg", ".pce", ".ngp", ".ngc", ".ws", ".wsc", ".rvz", ".gcm", ".wbfs", ".img", ".mdf", ".ccd", ".gdi", ".cdi", ".xci", ".nsp", ".fds" });
    static readonly HashSet<string> Archives = new HashSet<string>(new[] { ".zip", ".7z", ".rar" });
    const string Interdits = "<>:\"/\\|?*";

    readonly Dictionary<string, Dictionary<string, string>> noms = new Dictionary<string, Dictionary<string, string>>();
    readonly HashSet<string> vus = new HashSet<string>();
    readonly SortedDictionary<string, SortedSet<string>> ranges = new SortedDictionary<string, SortedSet<string>>();
    readonly List<string> problemes = new List<string>(), inconnus = new List<string>(), autres = new List<string>(), nouveaux = new List<string>();
    int copies, presents, doublons, fichiers;
    string dest, sept, temp;

    public static string Trier(string source, string dest, string donnees, string sept)
    {
        var k = new Koalatri();
        k.dest = Path.GetFullPath(dest).TrimEnd('\\'); k.sept = sept;
        k.temp = Path.Combine(Path.GetTempPath(), "koalatri-" + Guid.NewGuid().ToString("N").Substring(0, 8));
        if (!Directory.Exists(source)) throw new Exception("le dossier « " + source + " » est introuvable.");
        k.Lire(donnees);
        Directory.CreateDirectory(k.dest); Directory.CreateDirectory(k.temp);
        try { k.Dossier(Path.GetFullPath(source), new List<string>(), 0); }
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
        if (string.Equals(dossier.TrimEnd('\\'), dest, StringComparison.OrdinalIgnoreCase)) return;
        string[] ici, sous;
        try { ici = Directory.GetFiles(dossier); sous = Directory.GetDirectories(dossier); }
        catch (Exception e) { problemes.Add(dossier + " : dossier illisible (" + e.Message + ")"); return; }
        Array.Sort(ici, StringComparer.OrdinalIgnoreCase); Array.Sort(sous, StringComparer.OrdinalIgnoreCase);
        // Jeux PlayStation : le .cue et les fichiers qu'il cite restent ensemble.
        var pris = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var f in ici.Where(x => Ext(x) == ".cue")) Proteger(f, () => Cue(f, chemin, pris));
        foreach (var f in ici.Where(x => !pris.Contains(x)))
        {
            fichiers++; if (fichiers % 5 == 0) Console.Write("\r  " + fichiers + " fichiers examinés, " + copies + " jeux rangés...   ");
            var x = Ext(f);
            if (Archives.Contains(x)) Proteger(f, () => Archive(f, chemin, archives));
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
        }
        finally { try { Directory.Delete(d, true); } catch { } }
    }

    void Fichier(string f, string x, List<string> chemin)
    {
        string s;
        switch (x)
        {
            case ".gb": case ".gbc": case ".gba": case ".nes": case ".sms": s = x.Substring(1); break;
            case ".sfc": case ".smc": s = "snes"; break;
            case ".gen": case ".smd": case ".md": case ".bin": s = "md"; break;
            case ".z64": case ".n64": case ".v64": s = "n64"; break;
            default: if (Autres.Contains(x)) autres.Add(Court(f)); return;
        }
        // .md est aussi l'extension de fichiers texte et .bin sert à tout : on vérifie que c'est bien un jeu Mega Drive.
        if (s == "md" && x != ".smd") { if (new FileInfo(f).Length > 16 << 20 || !Sega(f)) { if (x == ".bin") autres.Add(Court(f)); return; } }
        if (new FileInfo(f).Length == 0) { problemes.Add(Court(f) + " : fichier vide"); return; }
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
        string officiel = null;
        if (noms.ContainsKey(s) && !noms[s].TryGetValue(crc, out officiel)) noms[s].TryGetValue(nu, out officiel);
        if (!vus.Add(s + crc + data.Length)) { doublons++; return; }
        string titre, region = "";
        // Un jeu modifié par un fan ([h]) garde le nom qu'on lui a donné.
        if (officiel != null && officiel.IndexOf("[h", StringComparison.Ordinal) < 0)
        {
            titre = Titre(officiel); var m = Regex.Match(officiel, @"\(([^)]*)\)"); if (m.Success) region = m.Groups[1].Value;
        }
        else { titre = Deviner(f, chemin); if (titre == null) titre = "Jeu inconnu " + crc; if (noms.ContainsKey(s)) inconnus.Add(Dossiers[s] + " : " + titre); }
        Poser(s, titre, region, x, data, crc);
    }

    void Poser(string s, string titre, string region, string x, byte[] data, string crc)
    {
        var d = Path.Combine(dest, Dossiers[s]); Directory.CreateDirectory(d);
        titre = Propre(titre); region = Propre(region);
        for (int i = 0; ; i++)
        {
            var n = titre + (i == 0 ? "" : i == 1 && region != "" ? " (" + region + ")" : " (" + (i + (region != "" ? 0 : 1)) + ")") + x;
            var c = Path.Combine(d, n);
            if (File.Exists(c))
            {
                if (new FileInfo(c).Length == data.Length && Crc(File.ReadAllBytes(c), 0) == crc) { presents++; Noter(s, n); return; }
                continue;
            }
            var t = c + ".tmp"; File.WriteAllBytes(t, data); File.Move(t, c);
            copies++; nouveaux.Add(Dossiers[s] + " : " + n); Noter(s, n); return;
        }
    }

    void Noter(string s, string n) { if (!ranges.ContainsKey(Dossiers[s])) ranges[Dossiers[s]] = new SortedSet<string>(StringComparer.CurrentCultureIgnoreCase); ranges[Dossiers[s]].Add(n); }

    void Cue(string f, List<string> chemin, HashSet<string> pris)
    {
        var parent = Path.GetDirectoryName(f); var texte = File.ReadAllText(f, Encoding.Default); var suite = new List<string>(); pris.Add(f);
        foreach (Match m in Regex.Matches(texte, "^\\s*FILE\\s+(?:\"([^\"]+)\"|(\\S+))", RegexOptions.IgnoreCase | RegexOptions.Multiline))
        {
            var n = Path.GetFileName(m.Groups[1].Success ? m.Groups[1].Value : m.Groups[2].Value); var c = Path.Combine(parent, n);
            if (!File.Exists(c)) { problemes.Add(Court(f) + " : il manque le fichier « " + n + " »"); return; }
            suite.Add(c); pris.Add(c);
        }
        if (suite.Count == 0) { problemes.Add(Court(f) + " : ce .cue ne cite aucun fichier"); return; }
        var titre = Propre(Deviner(f, chemin) ?? Path.GetFileNameWithoutExtension(f));
        suite.Add(f);
        if (!vus.Add("ps1" + titre + suite.Sum(x => new FileInfo(x).Length))) { doublons++; return; }
        var d = Path.Combine(Path.Combine(dest, Dossiers["ps1"]), titre); Directory.CreateDirectory(d); bool neuf = false;
        foreach (var x in suite)
        {
            var c = Path.Combine(d, Path.GetFileName(x)); if (File.Exists(c) && new FileInfo(c).Length == new FileInfo(x).Length) continue;
            var t = c + ".tmp"; File.Copy(x, t, true); if (File.Exists(c)) File.Delete(c); File.Move(t, c); neuf = true;
        }
        if (neuf) { copies++; nouveaux.Add(Dossiers["ps1"] + " : " + titre); } else presents++;
        Noter("ps1", titre);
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

    string Bilan()
    {
        var b = new StringBuilder(); var n = "\r\n";
        b.Append("  Nouveaux jeux rangés : " + copies + n + "  Déjà présents        : " + presents + n + "  Doublons ignorés     : " + doublons + n);
        foreach (var r in ranges) b.Append("     " + r.Key.PadRight(18) + r.Value.Count + n);
        if (problemes.Count > 0) b.Append("  À vérifier           : " + problemes.Count + " (voir le rapport)" + n);
        if (autres.Count > 0) b.Append("  Autres consoles      : " + autres.Count + " fichiers laissés de côté" + n);
        var t = new StringBuilder("RAPPORT KOALATRI - " + DateTime.Now.ToString("dd/MM/yyyy HH:mm") + n + n + b);
        Action<string, IEnumerable<string>> liste = (titre, l) => { if (l.Any()) { t.Append(n + titre + n); foreach (var x in l) t.Append("  - " + x + n); } };
        liste("AJOUTÉS CETTE FOIS", nouveaux); liste("À VÉRIFIER", problemes);
        liste("JEUX ABSENTS DE LA LISTE OFFICIELLE (nommés d'après leur dossier ou leur fichier)", inconnus);
        liste("AUTRES CONSOLES, NON RANGÉS", autres);
        File.WriteAllText(Path.Combine(dest, "Rapport Koalatri.txt"), t.ToString(), new UTF8Encoding(true));
        return "\r" + new string(' ', 70) + "\r" + b + n + "  Terminé ! Le détail est dans « Rapport Koalatri.txt ».";
    }
}
