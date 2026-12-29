    // ---------------------------------------------------------------- Gros jeux et autres consoles

    /// Consoles dont l'extension suffit.
    static readonly Dictionary<string, string> ParExtension = new Dictionary<string, string> {
        { ".3ds", "3ds" }, { ".cci", "3ds" }, { ".cxi", "3ds" }, { ".3dsx", "3ds" }, { ".zcci", "3ds" }, { ".zcxi", "3ds" }, { ".z3dsx", "3ds" }, { ".cia", "cia" },
        { ".cso", "psp" }, { ".gg", "gg" }, { ".pce", "pce" }, { ".ngp", "ngp" }, { ".ngc", "ngp" }, { ".ws", "ws" }, { ".wsc", "ws" }, { ".fds", "fds" }, { ".vb", "vb" }, { ".32x", "32x" },
        { ".sg", "sg" }, { ".a26", "a26" }, { ".a78", "a78" }, { ".lnx", "lynx" }, { ".j64", "jaguar" }, { ".adf", "amiga" }, { ".d64", "c64" }, { ".cdi", "dc" }, { ".wbfs", "wii" }, { ".gcm", "gc" },
        { ".wux", "wiiu" }, { ".wud", "wiiu" }, { ".wua", "wiiu" }, { ".xci", "switch" }, { ".nsp", "switch" }, { ".xcz", "switch" }, { ".nsz", "switch" }, { ".vpk", "vita" } };
    /// Images de disque : il faut regarder dedans.
    static readonly HashSet<string> Images = new HashSet<string>(new[] { ".iso", ".rvz", ".wia", ".pbp", ".chd", ".img", ".mdf" });

    /// Nom de console dans les dossiers traversés, du plus proche au plus lointain. Ne sert que si le contenu ne dit rien.
    static readonly string[][] Mots = {
        new[] { "ps2", @"ps2|playstation 2" }, new[] { "ps3", @"ps3|playstation 3" }, new[] { "psp", @"psp|playstation portable" }, new[] { "vita", @"vita" }, new[] { "ps1x", @"psx|ps1|playstation|playstation 1" },
        new[] { "wiiu", @"wii ?u" }, new[] { "wii", @"wii" }, new[] { "gc", @"game ?cube|gc|ngc" }, new[] { "dc", @"dreamcast" }, new[] { "sat", @"saturn" }, new[] { "mcd", @"(mega|sega) ?cd" },
        new[] { "pcecd", @"pc engine cd|turbografx cd" }, new[] { "ncd", @"neo ?geo cd" }, new[] { "3do", @"3do" }, new[] { "xbox", @"xbox" }, new[] { "arcade", @"arcade|mame|fbneo|fba|cps ?[123]?|neo ?geo" }, new[] { "switch", @"switch" } };
    static string Indice(List<string> chemin)
    {
        for (int i = chemin.Count - 1; i >= 0; i--)
        {
            var n = " " + Regex.Replace(chemin[i].ToLowerInvariant(), @"[^a-z0-9]+", " ").Trim() + " ";
            foreach (var m in Mots) if (Regex.IsMatch(n, "^ (nintendo |sony |sega |microsoft |snk |jeux |roms? )*(" + m[1] + ")( jeux| roms?| isos?| games?)* $")) return m[0];
        }
        return null;
    }

    class Infos { public string S; public char Zone = ' '; public int Numero; public bool Chiffre; }

    static byte[] Lire(Stream s, long p, int n)
    {
        var b = new byte[n]; if (p < 0 || p >= s.Length) return b; s.Position = p; int k = 0, r; while (k < n && (r = s.Read(b, k, n - k)) > 0) k += r; return b;
    }
    static string Mot(byte[] b, int p, int n) { return Encoding.ASCII.GetString(b, p, n); }
    static uint Gros32(byte[] b, int p) { return (uint)(b[p] << 24 | b[p + 1] << 16 | b[p + 2] << 8 | b[p + 3]); }

    /// En-tête GameCube et Wii : quatre lettres (la dernière dit le pays), puis le numéro du disque.
    static Infos Cube(byte[] b, int p, string s) { return new Infos { S = s, Zone = Pays((char)b[p + 3]), Numero = b[p + 6] > 0 && b[p + 6] < 9 ? b[p + 6] + 1 : 0 }; }
    static char Pays(char c) { return c == 'F' ? 'F' : "PXYZ".IndexOf(c) >= 0 ? 'P' : c == 'E' ? 'E' : 'J'; }

    /// Que contient cette image de disque ? Null si rien n'est reconnu.
    static Infos Disque(string f)
    {
        using (var s = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
        {
            var t = Lire(s, 0, 0x200);
            if (Mot(t, 0, 3) == "RVZ" || Mot(t, 0, 3) == "WIA") return Cube(t, 0x58, Gros32(t, 0x48) == 2 ? "wii" : "gc");
            if (t[0] == 0 && Mot(t, 1, 3) == "PBP") { var m = Mot(Lire(s, BitConverter.ToUInt32(t, 0x24), 8), 0, 8); return new Infos { S = m == "PSISOIMG" || m == "PSTITLEI" ? "ps1x" : "psp" }; }
            if (Mot(t, 0, 8) == "MComprHD") return null;
            // Secteurs bruts (2352 octets) ou simples (2048).
            bool brut = t[0] == 0 && t[1] == 0xFF && t[10] == 0xFF && t[11] == 0; int pas = brut ? 2352 : 2048, de = brut ? (t[15] == 2 ? 24 : 16) : 0;
            Func<long, byte[]> secteur = n => Lire(s, n * pas + de, 2048);
            var a = Mot(Lire(s, brut ? 16 : 0, 32), 0, 32);
            if (a.StartsWith("SEGA SEGASATURN")) return new Infos { S = "sat" }; if (a.StartsWith("SEGA SEGAKATANA")) return new Infos { S = "dc" };
            if (a.StartsWith("SEGADISCSYSTEM") || a.StartsWith("SEGABOOTDISC")) return new Infos { S = "mcd" };
            if (a.StartsWith("\u0001ZZZZZ\u0001")) return new Infos { S = "3do" };
            if (!brut && Gros32(t, 0x18) == 0x5D1C9EA3) return Cube(t, 0, "wii"); if (!brut && Gros32(t, 0x1C) == 0xC2339F3D) return Cube(t, 0, "gc");
            if (Mot(Lire(s, 0x10000, 20), 0, 20) == "MICROSOFT*XBOX*MEDIA") return new Infos { S = "xbox" };
            var v = secteur(16); if (Mot(v, 1, 5) != "CD001") return null;
            var sys = Mot(v, 8, 32).Trim('\0', ' ');
            Func<string, string> racine = nom =>
            {
                long lba = BitConverter.ToUInt32(v, 158); int reste = (int)Math.Min(BitConverter.ToUInt32(v, 166), 65536);
                for (; reste > 0; reste -= 2048, lba++)
                {
                    var d = secteur(lba);
                    for (int p = 0; p < 2048 && d[p] > 33 && p + d[p] <= 2048; p += d[p]) if (Mot(d, p + 33, Math.Min((int)d[p + 32], d[p] - 33)).Split(';')[0].Equals(nom, StringComparison.OrdinalIgnoreCase)) return Mot(secteur(BitConverter.ToUInt32(d, p + 2)), 0, 512);
                }
                return null;
            };
            if (sys == "PSP GAME") { var u = racine("UMD_DATA.BIN") ?? "    "; return new Infos { S = "psp", Zone = u[2] == 'E' ? 'P' : u[2] == 'U' ? 'E' : 'J' }; }
            if (sys.StartsWith("PS3")) return new Infos { S = "ps3" };
            var c = racine("SYSTEM.CNF");
            if (c != null || sys == "PLAYSTATION")
            {
                var m = Regex.Match(c ?? "", @"S[CL]([EUP])[SDM]"); bool deux = c != null ? c.IndexOf("BOOT2", StringComparison.OrdinalIgnoreCase) >= 0 : s.Length > 800L << 20;
                return new Infos { S = deux ? "ps2" : "ps1x", Zone = !m.Success ? ' ' : m.Groups[1].Value == "E" ? 'P' : m.Groups[1].Value == "U" ? 'E' : 'J' };
            }
            if (racine("IPL.TXT") != null) return new Infos { S = "ncd" };
            return null;
        }
    }

    /// 3DS : même règle que dans Koalarcade pour savoir si la copie est encore chiffrée.
    static Infos Trois(string f)
    {
        using (var s = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
        {
            var t = Lire(s, 0, 0x200); long p = Mot(t, 0x100, 4) == "NCSD" ? BitConverter.ToUInt32(t, 0x120) * 0x200L : 0; var h = Lire(s, p, 0x200);
            if (Mot(h, 0x100, 4) != "NCCH") return new Infos { S = "3ds" };
            var code = Mot(h, 0x150, 10); return new Infos { S = "3ds", Zone = code[9] > ' ' ? Pays(code[9]) : ' ', Chiffre = (h[0x18F] & 4) == 0 };
        }
    }

    static readonly Regex NumeroDisque = new Regex(@"[ _.(\[-]*\b(?:disc|disk|disque|cd)[ _.-]*([1-9])\b(?: *(?:of|de|sur) *\d)?[)\]]?", RegexOptions.IgnoreCase);

    /// Titre d'un gros jeu, avec le numéro du disque : les disques d'un même jeu ne sont pas des doublons.
    static string TitreDisque(string f, List<string> chemin, int numero)
    {
        var noms2 = new List<string> { Path.GetFileNameWithoutExtension(f) }; for (int i = chemin.Count - 1; i >= Math.Max(0, chemin.Count - 3); i--) noms2.Add(chemin[i]);
        if (numero == 0) foreach (var n in noms2) { var m = NumeroDisque.Match(n); if (m.Success) { numero = m.Groups[1].Value[0] - '0'; break; } }
        var sans = NumeroDisque.Replace(Path.GetFileNameWithoutExtension(f), "").Trim(); if (sans == "") sans = "disc 1";
        var t = Numerote(Path.Combine(Path.GetDirectoryName(f), sans + Path.GetExtension(f)), chemin.Select(c => { var x = NumeroDisque.Replace(c, "").Trim(); return x == "" ? "files" : x; }).ToList());
        t = t ?? Path.GetFileNameWithoutExtension(f); return Propre(t) + (numero > 0 ? " (Disque " + numero + ")" : "");
    }

    /// Les gros fichiers ne sont jamais chargés en mémoire : une empreinte rapide, puis une copie directe.
    void Gros(string f, string x, List<string> chemin)
    {
        if (new FileInfo(f).Length == 0) { problemes.Add(Court(f) + " : fichier vide"); return; }
        string s; Infos i = null;
        if (ParExtension.TryGetValue(x, out s)) { if (s == "3ds") i = Trois(f); else if (s == "wii") { using (var w = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite)) i = Cube(Lire(w, 0x200, 0x20), 0, "wii"); } else i = new Infos { S = s }; }
        else i = Disque(f) ?? new Infos { S = Indice(chemin) ?? (x == ".chd" ? "chd" : null) };
        // Un disque d'ordinateur ou une image inconnue n'est pas un jeu de console : on le signale, sans le copier.
        if (i.S == null || i.S == "arcade") { autres.Add(Court(f)); return; }
        if (i.S == "gc" && x == ".gcm") i = Disque(f) ?? i;
        Ranger(f, x, chemin, i, TitreDisque(f, chemin, i.Numero));
    }

    void Ranger(string f, string x, List<string> chemin, Infos i, string titre)
    {
        var rapide = Rapide(f); var id = i.S + rapide; Voir(id);
        if (!vus.Add(id)) { if (passe == 1) doublons++; return; }
        if (passe == 2)
        {
            var g = versions[id]; if (gardes[jeuDe[id]] != g) return; long n = new FileInfo(f).Length; Annoncer(g);
            if (n > 50 << 20) Console.Write("\r" + new string(' ', 78) + "\r  2/2  copie de " + (g.Nom.Length > 45 ? g.Nom.Substring(0, 45) : g.Nom) + " (" + Taille(n) + ")...");
            Poser(g, n, c => Rapide(c) == g.Rapide, c => { File.Copy(f, c, true); File.SetAttributes(c, FileAttributes.Normal); }); return;
        }
        var indices = Path.GetFileName(f) + " " + string.Join(" ", chemin.Skip(Math.Max(0, chemin.Count - 4)));
        var l = Langue(i.S, new byte[0], indices); if (l < 4 && i.Zone != ' ') l = i.Zone == 'F' ? 4 : i.Zone == 'P' ? 3 : i.Zone == 'E' ? 2 : 1;
        Proposer(new Version { Id = id, S = i.S, Nom = titre, Region = "", X = x, Origine = Origine(f, chemin), Langue = l, Chiffre = i.Chiffre, Rapide = rapide, Taille = new FileInfo(f).Length,
            Sain = i.Chiffre || Regex.IsMatch(indices, @"\[b\d*\]|\((Beta|Proto|Demo|Sample|Pirate)", RegexOptions.IgnoreCase) ? 0 : 1, Numero = Numero(chemin), Date = File.GetLastWriteTime(f) });
    }

    static string Taille(long n) { return n >= 1L << 30 ? (n / (double)(1L << 30)).ToString("0.0") + " Go" : Math.Max(1, n >> 20) + " Mo"; }

    /// Un jeu d'arcade est une archive qu'il faut garder telle quelle, avec son nom exact.
    static bool Arcade(string f, List<string> chemin)
    {
        if (Ext(f) == ".rar") return false; bool dit = Indice(chemin) == "arcade"; if (dit && Ext(f) == ".7z") return true;
        if (Ext(f) != ".zip" || !dit && !Regex.IsMatch(Path.GetFileNameWithoutExtension(f), @"^(?=.*[a-z])[a-z0-9_]{2,12}$")) return false;
        try
        {
            using (var flux = new FileStream(f, FileMode.Open, FileAccess.Read, FileShare.ReadWrite)) using (var z = new ZipArchive(flux, ZipArchiveMode.Read))
            {
                var l = z.Entries.Where(e => e.Name != "").Select(e => Ext(e.Name)).ToList();
                if (l.Any(e => Connue(e))) return false; if (dit) return l.Count > 0;
                // Puces d'une borne : « .u12 », « .ic7 », « .1a », « .rom », « .bin »…
                return l.Count >= 3 && l.All(e => Regex.IsMatch(e, @"^\.(bin|rom|key|[a-z]{0,3}\d{1,3}[a-z]{0,2}|\d[a-z]\d?)$"));
            }
        }
        catch { return false; }
    }
    static bool Connue(string x) { return ParExtension.ContainsKey(x) || Images.Contains(x) || x == ".cue" || x == ".gdi" || Archives.Contains(x) || Regex.IsMatch(x, @"^\.(gb|gbc|gba|nes|sms|sfc|smc|gen|smd|md|z64|n64|v64|nds)$"); }

    // Archives déjà vues au premier passage : inutile de les rouvrir si tout ce qu'elles contiennent est écarté ou déjà rangé.
    readonly Dictionary<string, HashSet<string>> parArchive = new Dictionary<string, HashSet<string>>(StringComparer.OrdinalIgnoreCase);
    readonly HashSet<string> dejaLa = new HashSet<string>();
    HashSet<string> ouverte;
    void Voir(string id) { if (passe == 1 && ouverte != null) ouverte.Add(id); }
    bool Inutile(string f)
    {
        HashSet<string> l; if (!parArchive.TryGetValue(f, out l)) return false; if (l.Count == 0) return true;
        Func<string, bool> garde = id => gardes[jeuDe[id]].Id == id && !vus.Contains(id);
        if (l.Any(id => garde(id) && !dejaLa.Contains(id))) return false;
        foreach (var id in l.Where(garde).ToList()) { vus.Add(id); var v = versions[id]; presents++; Annoncer(v); Noter(v.S, v.Nom + v.X); }
        return true;
    }

    /// Ce que le rapport doit dire d'un jeu gardé.
    void Annoncer(Version g)
    {
        if (g.Officiel == 0 && noms.ContainsKey(g.S)) inconnus.Add(Dossiers[g.S] + " : " + g.Nom);
        if (g.Chiffre) problemes.Add(Dossiers[g.S] + " : " + g.Nom + " : copie encore chiffrée, Koalarcade ne pourra pas la lancer");
    }

    string Rep(string s) { return Path.Combine(Principales.Contains(s) ? dest : reste, Dossiers[s]); }
