# NetCongestie Navigator — Backup script (OpenRouter versie)
# Uitvoeren vanuit de projectmap: .\create-backup-openrouter.ps1

$zipNaam = "netcongestie-navigator-backup-openrouter.zip"
$bronmap = $PSScriptRoot
$doelPad = Join-Path (Split-Path -Parent $PSScriptRoot) $zipNaam

$exclude = @("node_modules", "dist", ".env", ".git")

$tempDir = Join-Path $env:TEMP "nn-backup-openrouter"
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

Get-ChildItem -Path $bronmap -Recurse | Where-Object {
    $fullPath = $_.FullName
    $skip = $false
    foreach ($ex in $exclude) {
        if ($fullPath -like "*\$ex*") { $skip = $true; break }
    }
    -not $skip
} | ForEach-Object {
    $relativePath = $_.FullName.Substring($bronmap.Length + 1)
    $destPath = Join-Path $tempDir "netcongestie-navigator\$relativePath"
    if ($_.PSIsContainer) {
        New-Item -ItemType Directory -Path $destPath -Force | Out-Null
    } else {
        $destDir = Split-Path $destPath -Parent
        New-Item -ItemType Directory -Path $destDir -Force | Out-Null
        Copy-Item -Path $_.FullName -Destination $destPath -Force
    }
}

Compress-Archive -Path "$tempDir\netcongestie-navigator" -DestinationPath $doelPad -Force
Remove-Item -Recurse -Force $tempDir

Write-Host "✅ Backup aangemaakt: $doelPad" -ForegroundColor Green
Write-Host "   Bestandsgrootte: $([math]::Round((Get-Item $doelPad).Length / 1KB, 1)) KB"
