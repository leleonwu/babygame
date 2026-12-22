# 一键生成 IIS 最小增量覆盖包（对比基准 Git 提交，默认对比 HEAD）
# 用法：powershell -ExecutionPolicy Bypass -File deploy\pack-patch.ps1 [-BaseRef 01e96c8]
param(
    [string]$BaseRef = 'HEAD'
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$patch = 'D:\Dev\BabyGame-IIS-Patch'
$full  = 'D:\Dev\BabyGame-IIS'

Push-Location $root
try {
    $changed = @(git diff --name-only $BaseRef)
    $untracked = @(git ls-files --others --exclude-standard)
    $all = @($changed + $untracked | Sort-Object -Unique)
    $webFiles = $all | Where-Object {
        $_ -match '^(index\.html|manifest\.json|version\.json|sw\.js|web\.config|css/|js/|img/|audio/)' -and
        (Test-Path (Join-Path $root $_))
    }

    if (Test-Path $patch) { Remove-Item -Recurse -Force $patch }
    New-Item -ItemType Directory -Force -Path $patch | Out-Null

    foreach ($rel in $webFiles) {
        $src = Join-Path $root $rel
        $dstP = Join-Path $patch $rel
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dstP) | Out-Null
        Copy-Item -Force $src $dstP

        if (Test-Path $full) {
            $dstF = Join-Path $full $rel
            New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dstF) | Out-Null
            Copy-Item -Force $src $dstF
        }
    }

    $cnt = @($webFiles).Count
    $kb = if ($cnt -gt 0) {
        [math]::Round(((Get-ChildItem -Recurse -File $patch | Measure-Object -Property Length -Sum).Sum / 1KB), 1)
    } else { 0 }
    Write-Host "PATCH READY: $patch ($cnt files, $kb KB)"
    $webFiles | ForEach-Object { Write-Host "  + $_" }
} finally {
    Pop-Location
}
