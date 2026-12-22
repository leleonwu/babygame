# 同步网页资源到 Android assets/www，并生成多分辨率启动图标
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$www = Join-Path $PSScriptRoot 'app\src\main\assets\www'

if (Test-Path $www) { Remove-Item -Recurse -Force $www }
New-Item -ItemType Directory -Force -Path $www | Out-Null

Copy-Item (Join-Path $root 'index.html') $www -Force
Copy-Item (Join-Path $root 'manifest.json') $www -Force
foreach ($dir in @('css', 'js', 'img', 'audio')) {
    Copy-Item -Recurse -Force (Join-Path $root $dir) (Join-Path $www $dir)
}

# 生成圆角柔和图标（使用 android/icon_source.jpg，避免 img/ 转 WebP 后 System.Drawing 无法读取）
Add-Type -AssemblyName System.Drawing
$srcPath = Join-Path $PSScriptRoot 'icon_source.jpg'
if (-not (Test-Path $srcPath)) { $srcPath = Join-Path $root 'img\fox_mascot.jpg' }
$srcImg = [System.Drawing.Image]::FromFile($srcPath)
$sizes = @{
    'mipmap-mdpi'    = 48
    'mipmap-hdpi'    = 72
    'mipmap-xhdpi'   = 96
    'mipmap-xxhdpi'  = 144
    'mipmap-xxxhdpi' = 192
}
foreach ($folder in $sizes.Keys) {
    $sz = $sizes[$folder]
    $outDir = Join-Path $PSScriptRoot "app\src\main\res\$folder"
    New-Item -ItemType Directory -Force -Path $outDir | Out-Null
    $bmp = New-Object System.Drawing.Bitmap($sz, $sz)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.Clear([System.Drawing.Color]::Transparent)

    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $r = [int]($sz * 0.22)
    $d = $r * 2
    $path.AddArc(0, 0, $d, $d, 180, 90)
    $path.AddArc($sz - $d, 0, $d, $d, 270, 90)
    $path.AddArc($sz - $d, $sz - $d, $d, $d, 0, 90)
    $path.AddArc(0, $sz - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    $g.SetClip($path)

    # 稍作居中放大突出小狐狸面部
    $pad = [int]($srcImg.Width * 0.08)
    $crop = $srcImg.Width - $pad * 2
    $destRect = New-Object System.Drawing.Rectangle(0, 0, $sz, $sz)
    $g.DrawImage($srcImg, $destRect, $pad, $pad, $crop, $crop, [System.Drawing.GraphicsUnit]::Pixel)

    $bmp.Save((Join-Path $outDir 'ic_launcher.png'), [System.Drawing.Imaging.ImageFormat]::Png)
    $path.Dispose()
    $g.Dispose()
    $bmp.Dispose()
}
$srcImg.Dispose()

$count = (Get-ChildItem -Recurse -File $www).Count
$mb = [math]::Round(((Get-ChildItem -Recurse -File $www | Measure-Object -Property Length -Sum).Sum / 1MB), 2)
Write-Host "SYNC OK: $count files, $mb MB in assets/www + mipmap icons generated"
