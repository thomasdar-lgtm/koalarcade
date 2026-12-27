param($code, $donnees)
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
Write-Host ''
Write-Host '  KOALATRI' -ForegroundColor Cyan
Write-Host '  Range et renomme tes jeux rétro. Tes fichiers d''origine ne sont jamais modifiés.'
Write-Host ''
try {
    Add-Type -AssemblyName System.Windows.Forms
    Add-Type -TypeDefinition $code -ReferencedAssemblies 'System.IO.Compression', 'System.IO.Compression.FileSystem', 'System.Core'
    $auto = [bool]$env:KT_DEST
    $memoire = Join-Path $env:APPDATA 'koalatri.txt'
    $avant = @(); if (Test-Path -LiteralPath $memoire) { $avant = @([IO.File]::ReadAllLines($memoire)) }

    function Choisir($texte, $depart) {
        $f = New-Object Windows.Forms.Form -Property @{ TopMost = $true; ShowInTaskbar = $false }
        $d = New-Object Windows.Forms.FolderBrowserDialog -Property @{ Description = $texte; ShowNewFolderButton = $true }
        if ($depart -and (Test-Path -LiteralPath $depart)) { $d.SelectedPath = $depart }
        if ($d.ShowDialog($f) -ne 'OK') { return $null }
        $d.SelectedPath
    }
    $source = $env:KT_SOURCE
    if (-not $source) {
        $depart = 'C:\RomStation\app\games\downloads'; if ($avant.Count -gt 0) { $depart = $avant[0] }
        Write-Host '  1. Choisis le dossier où se trouvent tes jeux en vrac...'
        $source = Choisir 'Dossier où se trouvent tes jeux en vrac (tous ses sous-dossiers seront fouillés)' $depart
        if (-not $source) { Write-Host '  Annulé.'; return }
    }
    $dest = $env:KT_DEST
    if (-not $dest) {
        $depart = $null; if ($avant.Count -gt 1) { $depart = $avant[1] }
        if (-not $depart) { foreach ($l in [IO.DriveInfo]::GetDrives()) { if ($l.IsReady) { foreach ($n in 'Mon Drive', 'My Drive') { $c = Join-Path $l.Name $n; if (Test-Path -LiteralPath $c) { $depart = $c } } } } }
        Write-Host '  2. Choisis où créer le dossier propre...'
        $dest = Choisir 'Où créer le dossier « Jeux Rétro » (par exemple dans ton Google Drive)' $depart
        if (-not $dest) { Write-Host '  Annulé.'; return }
        [IO.File]::WriteAllLines($memoire, [string[]]@($source, $dest))
        if ((Split-Path $dest -Leaf) -ne 'Jeux Rétro') { $dest = Join-Path $dest 'Jeux Rétro' }
    }
    $sept = $null
    foreach ($c in "$env:ProgramFiles\7-Zip\7z.exe", "${env:ProgramFiles(x86)}\7-Zip\7z.exe") { if (Test-Path -LiteralPath $c) { $sept = $c; break } }
    Write-Host ''
    Write-Host "  De   : $source"
    Write-Host "  Vers : $dest"
    Write-Host ''
    $r = [Koalatri]::Trier($source, $dest, $donnees, $sept)
    Write-Host $r
    if (-not $auto) { Start-Process explorer.exe "`"$dest`"" }
} catch {
    Write-Host ''
    Write-Host "  Problème : $($_.Exception.Message)" -ForegroundColor Red
    Write-Host '  Envoie une capture de cette fenêtre à Claude.'
    if ($env:KT_DEST) { exit 1 }
}
