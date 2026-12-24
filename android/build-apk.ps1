# 一键同步网页资源并直接使用官方 Android SDK 编译签名 APK（全路径强制使用 POSIX 正斜杠 '/'，避免 Windows aapt2 反斜杠陷阱）
$ErrorActionPreference = 'Stop'

$jdk     = 'D:\Android\tools\jdk\jdk-17\bin'
$sdk     = 'D:\Android\Sdk'
$bt      = "$sdk\build-tools\34.0.0"
$jar     = "$sdk\platforms\android-34\android.jar"
$proj    = $PSScriptRoot
$root    = Split-Path -Parent $proj
$appMain = Join-Path $proj 'app\src\main'
$build   = Join-Path $proj 'build-direct'
$ks      = Join-Path $proj 'doudou.jks'
$apkDst  = Join-Path $root '垚垚学习岛.apk'

$env:JAVA_HOME = 'D:\Android\tools\jdk\jdk-17'
$env:Path = "$jdk;$bt;$env:Path"

# 1. 同步网页资源并生成启动图标
& powershell -ExecutionPolicy Bypass -File (Join-Path $proj 'sync-assets.ps1')

if (Test-Path $build) { Remove-Item -Recurse -Force $build }
New-Item -ItemType Directory -Force -Path "$build\gen", "$build\classes", "$build\dex" | Out-Null

# 2. aapt2 编译并链接资源（不传入 -A，避免 Windows 版 aapt2 在 zip 中写入反斜杠）
Write-Host '[1/5] aapt2 compile...'
& "$bt\aapt2.exe" compile --dir (Join-Path $appMain 'res') -o "$build\res.zip"
if ($LASTEXITCODE -ne 0) { throw 'aapt2 compile failed' }

Write-Host '[2/5] aapt2 link...'
& "$bt\aapt2.exe" link `
    -I $jar `
    --manifest (Join-Path $appMain 'AndroidManifest.xml') `
    --min-sdk-version 23 `
    --target-sdk-version 34 `
    --version-code 4 `
    --version-name 3.1.0 `
    --java "$build\gen" `
    -o "$build\unsigned.apk" `
    "$build\res.zip"
if ($LASTEXITCODE -ne 0) { throw 'aapt2 link failed' }

# 3. 编译 Java 源码
Write-Host '[3/5] javac...'
$javaFiles = @(Get-ChildItem -Recurse -Filter '*.java' "$build\gen", (Join-Path $appMain 'java') | ForEach-Object { $_.FullName })
& "$jdk\javac.exe" --release 11 -encoding UTF-8 -cp $jar -d "$build\classes" $javaFiles
if ($LASTEXITCODE -ne 0) { throw 'javac failed' }

# 4. d8 转为 classes.dex
Write-Host '[4/5] d8 & pack assets (POSIX / paths)...'
$classFiles = @(Get-ChildItem -Recurse -Filter '*.class' "$build\classes" | ForEach-Object { $_.FullName })
& "$bt\d8.bat" --lib $jar --min-api 23 --release --output "$build\dex" $classFiles
if ($LASTEXITCODE -ne 0) { throw 'd8 failed' }

# 使用 .NET ZipFile 手动以正斜杠 '/' 写入 classes.dex 和 assets/www/**（媒体文件无压缩 Stored，秒开）
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$noCompressExt = @('.mp3', '.jpg', '.jpeg', '.png', '.svg', '.webp', '.dex')
$zip = [System.IO.Compression.ZipFile]::Open("$build\unsigned.apk", [System.IO.Compression.ZipArchiveMode]::Update)
try {
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$build\dex\classes.dex", 'classes.dex', [System.IO.Compression.CompressionLevel]::NoCompression) | Out-Null

    $assetsRoot = (Join-Path $appMain 'assets').TrimEnd('\')
    $files = Get-ChildItem -Recurse -File $assetsRoot
    foreach ($f in $files) {
        $rel = $f.FullName.Substring($assetsRoot.Length + 1).Replace('\', '/')
        $entryName = 'assets/' + $rel
        $ext = $f.Extension.ToLowerInvariant()
        $level = if ($noCompressExt -contains $ext) {
            [System.IO.Compression.CompressionLevel]::NoCompression
        } else {
            [System.IO.Compression.CompressionLevel]::Optimal
        }
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $entryName, $level) | Out-Null
    }
} finally {
    $zip.Dispose()
}

# 5. zipalign + apksigner 签名（v1 + v2 + v3）
Write-Host '[5/5] zipalign & apksigner...'
& "$bt\zipalign.exe" -f -p 4 "$build\unsigned.apk" "$build\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'zipalign failed' }

if (-not (Test-Path $ks)) { throw "Keystore missing: $ks" }
$ksPropsPath = Join-Path $proj 'keystore.properties'
if (-not (Test-Path $ksPropsPath)) { throw "keystore.properties missing: $ksPropsPath" }
$ksProps = @{}
Get-Content $ksPropsPath | ForEach-Object {
    if ($_ -match '^\s*([^#=]+?)\s*=\s*(.+?)\s*$') { $ksProps[$matches[1]] = $matches[2] }
}
& "$bt\apksigner.bat" sign `
    --ks (Join-Path $proj $ksProps['storeFile']) `
    --ks-key-alias $ksProps['keyAlias'] `
    --ks-pass ("pass:" + $ksProps['storePassword']) `
    --key-pass ("pass:" + $ksProps['keyPassword']) `
    --v1-signing-enabled true `
    --v2-signing-enabled true `
    --v3-signing-enabled true `
    --out $apkDst `
    "$build\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'apksigner failed' }

$mb = [math]::Round(((Get-Item $apkDst).Length / 1MB), 2)
Write-Host "APK READY: $apkDst ($mb MB)"
