<#
.SYNOPSIS
    Sync skills from skills/ (source of truth) to .agents/skills/ (Antigravity).
.DESCRIPTION
    Mengikuti pola HKA-web/Remotion:
    - skills/ adalah source of truth yang di-track git.
    - .agents/skills/ adalah salinan lokal untuk Antigravity (git-ignored).
    Jangan edit file di .agents/ langsung karena akan tertimpa saat sync.
#>

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$srcRoot = Join-Path $repoRoot "skills"
$destRoot = Join-Path $repoRoot ".agents\skills"

if (-not (Test-Path $srcRoot)) {
    Write-Error "Folder source tidak ditemukan: $srcRoot"
    exit 1
}

if (-not (Test-Path $destRoot)) {
    New-Item -ItemType Directory -Force -Path $destRoot | Out-Null
}

$skillDirs = Get-ChildItem -Path $srcRoot -Directory
foreach ($skill in $skillDirs) {
    $to = Join-Path $destRoot $skill.Name
    if (Test-Path $to) {
        Remove-Item -Recurse -Force $to
    }
    robocopy $skill.FullName $to /E /XD node_modules __pycache__ .git /XF *.pyc | Out-Null
    if ($LASTEXITCODE -ge 8) {
        Write-Error "Gagal sync skill '$($skill.Name)' (robocopy exit code $LASTEXITCODE)"
        exit 1
    }
    Write-Host "[OK] Synced skill: $($skill.Name) -> .agents\skills\$($skill.Name)"
}

Write-Host "Selesai. Semua skill di skills/ sudah di-sync ke .agents/skills/."
