param([Parameter(Mandatory=$true)][ValidateSet('androidtv','fireos')][string]$Platform,[Parameter(Mandatory=$true)][string]$SigningConfig,[string]$GradleExecutable)
$ErrorActionPreference='Stop'
$config=Get-Content -LiteralPath $SigningConfig -Raw | ConvertFrom-Json
$names=@('TV_UPLOAD_STORE_FILE','TV_UPLOAD_STORE_PASSWORD','TV_UPLOAD_KEY_ALIAS','TV_UPLOAD_KEY_PASSWORD')
$previous=@{};foreach($name in $names){$previous[$name]=[Environment]::GetEnvironmentVariable($name,'Process')}
try {
 $env:TV_UPLOAD_STORE_FILE=$config.storeFile
 $env:TV_UPLOAD_STORE_PASSWORD=(Get-Content -LiteralPath $config.passwordFile -Raw).Trim()
 $env:TV_UPLOAD_KEY_PASSWORD=$env:TV_UPLOAD_STORE_PASSWORD
 $env:TV_UPLOAD_KEY_ALIAS=$config.alias
 if(-not $GradleExecutable){$GradleExecutable=Join-Path (Split-Path $PSScriptRoot -Parent) "gradlew.bat"}
 $task=if($Platform -eq 'androidtv'){'bundleAndroidtvRelease'}else{'assembleFireosRelease'}
 Push-Location (Split-Path $PSScriptRoot -Parent)
 try { & $GradleExecutable --no-daemon $task; if($LASTEXITCODE -ne 0){throw 'Store build failed.'} } finally {Pop-Location}
} finally {foreach($name in $names){[Environment]::SetEnvironmentVariable($name,$previous[$name],'Process')}}
