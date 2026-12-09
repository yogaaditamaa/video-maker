# Sync skills/ (source of truth) -> .agents/skills/ (yang dibaca Antigravity)
# Jalankan dari root repo:
#   powershell -ExecutionPolicy Bypass -File scripts\sync-skills.ps1
# Jangan edit file di .agents/ langsung — isinya ketimpa tiap sync.
$ErrorActionPreference = 'Stop'
$root = (Get-Item $PSScriptRoot).Parent.FullName
$src = Join-Path $root 'skills'
$dst = Join-Path $root '.agents\skills'
if (-not (Test-Path $src)) { throw "Folder skills/ tidak ketemu di $root" }
New-Item -ItemType Directory -Force $dst | Out-Null
& robocopy $src $dst /MIR /XD .git | Out-Null
if ($LASTEXITCODE -gt 7) { throw "robocopy gagal (exit code $LASTEXITCODE)" }
Get-ChildItem $src -Directory | ForEach-Object { Write-Host "Synced: skills/$($_.Name) -> .agents/skills/$($_.Name)" }
Write-Host 'Sync selesai.'
