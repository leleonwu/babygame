# 编译 v4.0 薄壳入口版 APK（极小体积，以后更新只需发服务端网页，平板免重装！）
# 用法：powershell -ExecutionPolicy Bypass -File android\build-apk-online.ps1 -ServerUrl "http://你的IP:端口"
# 说明：服务器地址不写入源代码仓库，只保存在打包时生成的 assets/server.json 内。
param(
    [Parameter(Mandatory = $true)]
    [string]$ServerUrl
)

$ErrorActionPreference = 'Stop'
if ($ServerUrl -notmatch '^https?://') {
    throw 'ServerUrl 必须以 http:// 或 https:// 开头'
}

$jdk     = 'D:\Android\tools\jdk\jdk-17\bin'
$sdk     = 'D:\Android\Sdk'
$bt      = "$sdk\build-tools\34.0.0"
$jar     = "$sdk\platforms\android-34\android.jar"
$proj    = $PSScriptRoot
$root    = Split-Path -Parent $proj
$appMain = Join-Path $proj 'app\src\main'
$build   = Join-Path $proj 'build-online'
$ksPropsPath = Join-Path $proj 'keystore.properties'
$apkDst  = Join-Path $root '豆豆学习岛-在线版.apk'

$env:JAVA_HOME = 'D:\Android\tools\jdk\jdk-17'
$env:Path = "$jdk;$bt;$env:Path"

if (Test-Path $build) { Remove-Item -Recurse -Force $build }
New-Item -ItemType Directory -Force -Path "$build\gen", "$build\classes", "$build\dex", "$build\assets" | Out-Null

# 确保启动图标存在
if (-not (Test-Path (Join-Path $appMain 'res\mipmap-xxxhdpi\ic_launcher.png'))) {
    & powershell -ExecutionPolicy Bypass -File (Join-Path $proj 'sync-assets.ps1')
}

# 动态生成在线入口版 AndroidManifest.xml（增加联网权限与 HTTP 明文放行）
$manifestPath = "$build\AndroidManifest.xml"
Set-Content -Path $manifestPath -Encoding UTF8 -Value @'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.doudou.island">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <application
        android:allowBackup="true"
        android:hardwareAccelerated="true"
        android:icon="@mipmap/ic_launcher"
        android:label="豆豆学习岛"
        android:supportsRtl="true"
        android:usesCleartextTraffic="true"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen">

        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|screenSize|keyboardHidden|smallestScreenSize|screenLayout"
            android:exported="true"
            android:launchMode="singleTask"
            android:screenOrientation="sensorLandscape">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
'@

# 写入构建时入口地址配置（不含在 Git 中）
$cfgJson = (@{ url = $ServerUrl.TrimEnd('/') } | ConvertTo-Json -Compress)
[System.IO.File]::WriteAllText("$build\assets\server.json", $cfgJson, (New-Object System.Text.UTF8Encoding $false))

Write-Host '[1/5] aapt2 compile...'
& "$bt\aapt2.exe" compile --dir (Join-Path $appMain 'res') -o "$build\res.zip"
if ($LASTEXITCODE -ne 0) { throw 'aapt2 compile failed' }

Write-Host '[2/5] aapt2 link...'
& "$bt\aapt2.exe" link `
    -I $jar `
    --manifest $manifestPath `
    --min-sdk-version 23 `
    --target-sdk-version 34 `
    --version-code 5 `
    --version-name 4.0.0 `
    --java "$build\gen" `
    -o "$build\unsigned.apk" `
    "$build\res.zip"
if ($LASTEXITCODE -ne 0) { throw 'aapt2 link failed' }

Write-Host '[3/5] javac...'
$javaFiles = @(Get-ChildItem -Recurse -Filter '*.java' "$build\gen", (Join-Path $appMain 'java') | ForEach-Object { $_.FullName })
& "$jdk\javac.exe" --release 11 -encoding UTF-8 -cp $jar -d "$build\classes" $javaFiles
if ($LASTEXITCODE -ne 0) { throw 'javac failed' }

Write-Host '[4/5] d8 & pack thin shell...'
$classFiles = @(Get-ChildItem -Recurse -Filter '*.class' "$build\classes" | ForEach-Object { $_.FullName })
& "$bt\d8.bat" --lib $jar --min-api 23 --release --output "$build\dex" $classFiles
if ($LASTEXITCODE -ne 0) { throw 'd8 failed' }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open("$build\unsigned.apk", [System.IO.Compression.ZipArchiveMode]::Update)
try {
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$build\dex\classes.dex", 'classes.dex', [System.IO.Compression.CompressionLevel]::NoCompression) | Out-Null
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, "$build\assets\server.json", 'assets/server.json', [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
} finally {
    $zip.Dispose()
}

Write-Host '[5/5] zipalign & apksigner...'
& "$bt\zipalign.exe" -f -p 4 "$build\unsigned.apk" "$build\aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'zipalign failed' }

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

$kb = [math]::Round(((Get-Item $apkDst).Length / 1KB), 1)
Write-Host "ONLINE APK READY: $apkDst ($kb KB)"
