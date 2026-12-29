    // ---------------------------------------------------------------- Pochettes rangées avec les jeux

    class Vignette { public string Fichier, Racine, Dossier, Tige, Ext, Origine; public byte[] Data; public int L, H; public long Taille; public bool Prise; }
    readonly List<Vignette> vignettes = new List<Vignette>();
    int pochettes, pochettesLa;

    static readonly Regex JeuRomStation = new Regex(@"^.+ - (\d{2,})$");
    /// Dossier du jeu : celui de RomStation (« Titre - 88400 ») s'il y en a un, avec tout ce qu'il contient.
    static string Racine(List<string> chemin) { for (int i = chemin.Count - 1; i >= 0; i--) if (JeuRomStation.IsMatch(chemin[i])) return string.Join("\\", chemin.Take(i + 1)); return null; }

    /// Format et dimensions, lus dans le fichier lui-même (l'extension peut mentir ou manquer).
    static string Mesurer(byte[] b, out int l, out int h)
    {
        l = h = 0; if (b.Length < 30) return null;
        if (b[0] == 0x89 && b[1] == 'P' && b[2] == 'N') { l = (int)Gros32(b, 16); h = (int)Gros32(b, 20); return ".png"; }
        if (b[0] == 'G' && b[1] == 'I' && b[2] == 'F') { l = b[6] | b[7] << 8; h = b[8] | b[9] << 8; return ".gif"; }
        if (b[0] == 'B' && b[1] == 'M') { l = BitConverter.ToInt32(b, 18); h = Math.Abs(BitConverter.ToInt32(b, 22)); return ".bmp"; }
        if (Mot(b, 0, 4) == "RIFF" && Mot(b, 8, 4) == "WEBP")
        {
            var t = Mot(b, 12, 4);
            if (t == "VP8X") { l = 1 + (b[24] | b[25] << 8 | b[26] << 16); h = 1 + (b[27] | b[28] << 8 | b[29] << 16); }
            else if (t == "VP8L") { l = 1 + (b[21] | (b[22] & 0x3F) << 8); h = 1 + (b[22] >> 6 | b[23] << 2 | (b[24] & 0xF) << 10); }
            else { l = (b[26] | b[27] << 8) & 0x3FFF; h = (b[28] | b[29] << 8) & 0x3FFF; }
            return ".webp";
        }
        if (b[0] == 0xFF && b[1] == 0xD8)
        {
            for (int p = 2; p + 9 < b.Length && b[p] == 0xFF;)
            {
                int m = b[p + 1]; if (m == 0xFF) { p++; continue; }
                if (m >= 0xC0 && m <= 0xCF && m != 0xC4 && m != 0xC8 && m != 0xCC) { h = b[p + 5] << 8 | b[p + 6]; l = b[p + 7] << 8 | b[p + 8]; break; }
                p += 2 + (b[p + 2] << 8 | b[p + 3]);
            }
            return ".jpg";
        }
        return null;
    }

    static bool Imageable(string x) { return x == "" || x == ".jpg" || x == ".jpeg" || x == ".png" || x == ".webp" || x == ".gif" || x == ".bmp" || x == ".jfif"; }

    void Image(string f, List<string> chemin)
    {
        var n = new FileInfo(f).Length; if (n < 400 || n > 15 << 20) return;
        var b = File.ReadAllBytes(f); int l, h; var x = Mesurer(b, out l, out h); if (x == null || l < 60 || h < 60) return;
        bool archive = f.StartsWith(temp); if (archive && n > 3 << 20) return;
        vignettes.Add(new Vignette { Fichier = f, Data = archive ? b : null, Racine = Racine(chemin), Dossier = string.Join("\\", chemin), Tige = Path.GetFileNameWithoutExtension(f), Ext = x, L = l, H = h, Taille = n, Origine = Origine(f, chemin) });
    }

    static readonly int[][] Ecrans = { new[] { 160, 144 }, new[] { 240, 160 }, new[] { 256, 240 }, new[] { 256, 224 }, new[] { 256, 192 }, new[] { 256, 384 }, new[] { 320, 224 }, new[] { 320, 240 }, new[] { 480, 272 }, new[] { 400, 240 }, new[] { 640, 448 } };

    /// Une pochette plutôt qu'une capture d'écran, un dos de boîte ou un logo.
    static int Note(Vignette v)
    {
        var n = (v.Tige + " " + v.Dossier.Substring(v.Dossier.LastIndexOf('\\') + 1)).ToLowerInvariant(); int s = 0;
        if (Regex.IsMatch(n, "cover|jaquette|pochette|box|front|recto|boite|boîte|artwork|2d")) s += 50;
        if (Regex.IsMatch(n, "screen|snap|capture|back|verso|title|logo|banner|bann|icon|icône|fanart|wallpaper|background|cartridge|cartouche|disc|map|manuel|manual")) s -= 70;
        foreach (var e in Ecrans) for (int k = 1; k <= 5; k++) if (v.L == e[0] * k && v.H == e[1] * k) s -= 60;
        double r = v.H / (double)v.L; s += r > 0.6 && r < 1.9 ? 12 : -40;
        return s + (int)Math.Min(10, (long)v.L * v.H / 40000);
    }

    void Pochettes()
    {
        if (vignettes.Count == 0) return;
        var parRacine = vignettes.Where(v => v.Racine != null).ToLookup(v => v.Racine);
        var parNom = vignettes.Where(v => v.Racine == null).ToLookup(v => Cle(Titre(Regex.Replace(v.Tige, @" - \d{2,}$", ""))));
        var parNumero = vignettes.Where(v => v.Racine == null && Regex.IsMatch(v.Tige, @"^\d{3,}([_-]\d+)?$")).ToLookup(v => Regex.Match(v.Tige, @"^\d+").Value);
        var autresVersions = versions.Values.ToLookup(v => jeuDe[v.Id]);
        foreach (var g in gardes.Values.OrderBy(v => v.S + v.Nom)) Proteger(g.Nom, () =>
        {
            Vignette mieux = null;
            // L'image du jeu gardé ; à défaut, celle d'une autre version du même jeu.
            foreach (var v in new[] { g }.Concat(autresVersions[jeuDe[g.Id]].Where(w => w != g)))
            {
                var chemin = v.Origine.Split('\\').ToList(); var tige = Path.GetFileNameWithoutExtension(chemin[chemin.Count - 1]); chemin.RemoveAt(chemin.Count - 1);
                var racine = Racine(chemin); IEnumerable<Vignette> l = new Vignette[0];
                if (racine != null) l = parRacine[racine].Concat(parNumero[JeuRomStation.Match(racine.Substring(racine.LastIndexOf('\\') + 1)).Groups[1].Value]);
                l = l.Concat(parNom[Cle(v.Nom)]).Concat(parNom[Cle(Titre(tige))]);
                mieux = l.Distinct().Where(x => Note(x) > 0).OrderByDescending(Note).ThenBy(x => x.Origine, StringComparer.OrdinalIgnoreCase).FirstOrDefault();
                if (mieux != null) break;
            }
            if (mieux == null) return; mieux.Prise = true;
            var d = Path.Combine(Path.Combine(Principales.Contains(g.S) ? dest : reste, "Pochettes"), Dossiers[g.S]); Directory.CreateDirectory(d);
            // Une image déjà là reste : c'est peut-être la tienne.
            if (Directory.GetFiles(d).Any(x => !x.EndsWith(".tmp") && string.Equals(Path.GetFileNameWithoutExtension(x), g.Nom, StringComparison.OrdinalIgnoreCase))) { pochettesLa++; return; }
            var c = Path.Combine(d, g.Nom + mieux.Ext); var t = c + ".tmp";
            if (mieux.Data != null) File.WriteAllBytes(t, mieux.Data); else { File.Copy(mieux.Fichier, t, true); File.SetAttributes(t, FileAttributes.Normal); }
            File.Move(t, c); pochettes++;
        });
    }
