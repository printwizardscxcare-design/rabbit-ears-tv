param([Parameter(Mandatory=$true)][string]$Serial,[Parameter(Mandatory=$true)][ValidateSet('google-tv','fireos')][string]$Platform,[Parameter(Mandatory=$true)][string]$OutputDirectory,[string]$Adb='adb')
$ErrorActionPreference='Stop'
$manufacturer=(& $Adb -s $Serial shell getprop ro.product.manufacturer).Trim()
if($Platform -eq 'fireos' -and $manufacturer -notmatch 'Amazon'){throw 'Fire OS store captures require an Amazon device; do not relabel emulator images.'}
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
foreach($screen in @('guide','playback','captions')){
 Read-Host "Show $screen on the selected TV using approved content, then press Enter" | Out-Null
 $remote='/sdcard/rabbit-ears-store.png'
 & $Adb -s $Serial shell screencap -p $remote
 if($LASTEXITCODE -ne 0){throw 'Screenshot failed.'}
 & $Adb -s $Serial pull $remote (Join-Path $OutputDirectory "$Platform-$screen.png")
 if($LASTEXITCODE -ne 0){throw 'Screenshot transfer failed.'}
 & $Adb -s $Serial shell rm $remote
}
