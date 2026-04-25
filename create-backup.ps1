# NetCongestie Navigator — Backup script
# Uitvoeren vanuit de projectmap: .\create-backup.ps1

$datum = Get-Date -Format "yyyy-MM-dd"
$zipNaam = "netcongestie-navigator-backup-$datum.zip"
$bronmap = Split-Path -Parent $PSScriptRoot
$doelPad = Join-Path $bronmap $zipNaam

# Bestanden om uit te sluiten
$exclude = @("node_modules", "dist", ".env", ".git")

# Maak tijdelijke map
$tempDir = Join-Path $env:TEMP "nn-backup-$datum"
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

# Kopieer bestanden (exclusief node_modules etc.)
Get-ChildItem -Path $PSScriptRoot -Recurse | Where-Object {
    $fullPath = $_.FullName
    $skip = $false
    foreach ($ex in $exclude) {
        if ($fullPath -like "*\$ex*") { $skip = $true; break }
    }
    -not $skip
} | ForEach-Object {
    $relativePath = $_.FullName.Substring($PSScriptRoot.Length + 1)
    $destPath = Join-Path $tempDir "netcongestie-navigator\$relativePath"
    if ($_.PSIsContainer) {
        New-Item -ItemType Directory -Path $destPath -Force | Out-Null
    } else {
        $destDir = Split-Path $destPath -Parent
        New-Item -ItemType Directory -Path $destDir -Force | Out-Null
        Copy-Item -Path $_.FullName -Destination $destPath -Force
    }
}

# Maak ZIP
Compress-Archive -Path "$tempDir\netcongestie-navigator" -DestinationPath $doelPad -Force

# Opruimen
Remove-Item -Recurse -Force $tempDir

Write-Host "✅ Backup aangemaakt: $doelPad" -ForegroundColor Green
Write-Host "   Bestandsgrootte: $((Get-Item $doelPad).Length / 1KB) KB"
