# Fenster für Windows: trägt die drei Apple-Schlüssel ins GitHub-Projekt ein. Prüft sie vorher bei Apple und speichert nichts auf dem Rechner.
#   powershell -NoProfile -ExecutionPolicy Bypass -STA -File werkzeug\schluessel.ps1 -Projekt wer/was -Kennung de.beispiel.app -KeyVorgabe … -IssuerVorgabe …
# Liegt neben apple.mjs, braucht node und gh mit Anmeldung. Als UTF-8 mit BOM speichern, sonst zeigt Windows PowerShell die Umlaute falsch.
param([Parameter(Mandatory)][string]$Projekt, [Parameter(Mandatory)][string]$Kennung, [string]$KeyVorgabe, [string]$IssuerVorgabe, [switch]$NurZeigen)
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
[Windows.Forms.Application]::EnableVisualStyles()
# Sonst setzt Windows vor jede Eingabe ein unsichtbares Zeichen (BOM). Es landet im Secret, und Xcode meldet „Auth error“.
[Console]::InputEncoding = New-Object Text.UTF8Encoding $false

# Schlüssel gehen über Umgebung und Eingabe an die Programme, nie über die Befehlszeile: die könnten andere Programme mitlesen.
function Invoke-Program([string]$Datei, [string]$Argumente, [string]$Eingabe, [hashtable]$Umgebung = @{}) {
    $i = New-Object Diagnostics.ProcessStartInfo $Datei, $Argumente
    $i.UseShellExecute = $false; $i.CreateNoWindow = $true
    $i.RedirectStandardInput = $true; $i.RedirectStandardOutput = $true; $i.RedirectStandardError = $true
    $i.StandardOutputEncoding = [Text.Encoding]::UTF8; $i.StandardErrorEncoding = [Text.Encoding]::UTF8
    foreach ($k in $Umgebung.Keys) { $i.EnvironmentVariables[$k] = $Umgebung[$k] }
    $p = [Diagnostics.Process]::Start($i)
    $b = [Text.Encoding]::ASCII.GetBytes($Eingabe)
    $p.StandardInput.BaseStream.Write($b, 0, $b.Length); $p.StandardInput.Close()
    $fehler = $p.StandardError.ReadToEndAsync(); $aus = $p.StandardOutput.ReadToEnd(); $p.WaitForExit()
    [pscustomobject]@{ Gut = $p.ExitCode -eq 0; Text = ($aus + $fehler.Result).Trim() -replace '::error::', '' }
}

$f = New-Object Windows.Forms.Form -Property @{ Text = "Apple-Schlüssel für $Projekt"; ClientSize = '560,330'; StartPosition = 'CenterScreen'; FormBorderStyle = 'FixedDialog'; MaximizeBox = $false; TopMost = $true; Font = New-Object Drawing.Font 'Segoe UI', 10 }
function Add-Feld([string]$Titel, [int]$Oben, [int]$Breite) {
    $f.Controls.Add((New-Object Windows.Forms.Label -Property @{ Text = $Titel; Left = 20; Top = $Oben; Width = 520; Height = 22 }))
    $t = New-Object Windows.Forms.TextBox -Property @{ Left = 20; Top = $Oben + 24; Width = $Breite; AccessibleName = $Titel }
    $f.Controls.Add($t); $t
}
$datei = Add-Feld 'Schlüsseldatei (AuthKey_….p8)' 16 390
$datei.ReadOnly = $true
$waehlen = New-Object Windows.Forms.Button -Property @{ Text = 'Auswählen'; Left = 420; Top = 38; Width = 120; Height = 30 }
$keyId = Add-Feld 'Key-ID (kommt aus dem Dateinamen)' 80 520
$issuer = Add-Feld 'Issuer-ID (steht über der Schlüsselliste bei Apple)' 144 390
$seite = New-Object Windows.Forms.Button -Property @{ Text = 'Seite öffnen'; Left = 420; Top = 166; Width = 120; Height = 30 }
$meldung = New-Object Windows.Forms.Label -Property @{ Left = 20; Top = 212; Width = 520; Height = 62 }
$los = New-Object Windows.Forms.Button -Property @{ Text = 'Prüfen und eintragen'; Left = 340; Top = 282; Width = 200; Height = 34 }
$f.Controls.AddRange(@($waehlen, $seite, $meldung, $los))
$f.AcceptButton = $los
$keyId.Text = $KeyVorgabe; $issuer.Text = $IssuerVorgabe
if ($KeyVorgabe) { $meldung.Text = "Wähle die Datei AuthKey_$KeyVorgabe.p8 aus. Nichts kopieren, der Rest ist schon ausgefüllt." }

$waehlen.Add_Click({
    $d = New-Object Windows.Forms.OpenFileDialog -Property @{ Filter = 'Apple-Schlüssel (*.p8)|*.p8'; Title = 'Schlüsseldatei auswählen'; InitialDirectory = "$HOME\Downloads" }
    if ($d.ShowDialog($f) -eq 'OK') {
        $datei.Text = $d.FileName
        if ([IO.Path]::GetFileName($d.FileName) -match 'AuthKey_([A-Z0-9]+)') { $keyId.Text = $Matches[1] }
    }
})
$seite.Add_Click({ Start-Process 'https://appstoreconnect.apple.com/access/integrations/api' })
$los.Add_Click({
    $k = $keyId.Text.Trim(); $s = $issuer.Text.Trim(); $g = [guid]::Empty
    if (-not $datei.Text) { $meldung.Text = 'Bitte zuerst die .p8-Datei auswählen.'; return }
    if ($k -notmatch '^[A-Z0-9]{8,}$') { $meldung.Text = 'Die Key-ID besteht aus Großbuchstaben und Ziffern.'; return }
    if (-not [guid]::TryParse($s, [ref]$g)) { $meldung.Text = 'Die Issuer-ID sieht so aus: 12345678-1234-1234-1234-123456789012'; return }
    $los.Enabled = $false
    try {
        $inhalt = [IO.File]::ReadAllText($datei.Text)
        $meldung.Text = 'Apple prüft die Schlüssel …'; $f.Refresh()
        $r = Invoke-Program 'node' "`"$PSScriptRoot\apple.mjs`"" '' @{ ASC_KEY_ID = $k; ASC_ISSUER_ID = $s; ASC_KEY_P8 = $inhalt; APPLE_TEAM_ID = 'vorhanden'; KENNUNG = $Kennung }
        if (-not $r.Gut) { $meldung.Text = $r.Text; return }
        $werte = [ordered]@{ ASC_KEY_ID = $k; ASC_ISSUER_ID = $s; ASC_KEY_P8 = $inhalt }
        foreach ($n in $werte.Keys) {
            $meldung.Text = "Trage $n bei GitHub ein …"; $f.Refresh()
            $r = Invoke-Program 'gh' "secret set $n -R $Projekt" $werte[$n]
            if (-not $r.Gut) { $meldung.Text = "GitHub hat $n nicht angenommen: $($r.Text)"; return }
        }
        $meldung.ForeColor = 'DarkGreen'
        $meldung.Text = 'Fertig. Alle drei Schlüssel sind eingetragen. Du kannst das Fenster schließen.'
    } catch { $meldung.Text = "Das hat nicht geklappt: $($_.Exception.Message)" } finally { $los.Enabled = $true }
})
if (-not $NurZeigen) { [void]$f.ShowDialog() }
