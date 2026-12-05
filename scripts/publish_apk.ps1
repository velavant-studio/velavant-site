param(
  [string]$Repo = "velavant-studio/velavant-studio",
  [string]$Tag = "builds",
  [string]$PorubezhyeApk = "K:\DEV\porubezhye\build\porubezhye-release.apk",
  [string]$CrimsonDossierApk = "K:\DEV\crimson_dossier\build\app\outputs\flutter-apk\app-release.apk",
  [switch]$OnlyPorubezhye,
  [switch]$OnlyCrimsonDossier
)

$ErrorActionPreference = "Stop"

$ghCmd = Get-Command gh -ErrorAction SilentlyContinue
$ghExe = if ($ghCmd) { $ghCmd.Source } elseif (Test-Path "C:\Program Files\GitHub CLI\gh.exe") { "C:\Program Files\GitHub CLI\gh.exe" } else { $null }
if (-not $ghExe) {
  throw "GitHub CLI (gh) not found. Install via: winget install --id GitHub.cli -e"
}

$uploads = @()
if (-not $OnlyCrimsonDossier) {
  if (-not (Test-Path $PorubezhyeApk)) { throw "Porubezhye APK not found: $PorubezhyeApk" }
  $uploads += @{ Src = $PorubezhyeApk; Name = "Porubezhye.apk" }
}
if (-not $OnlyPorubezhye) {
  if (-not (Test-Path $CrimsonDossierApk)) { throw "Crimson Dossier APK not found: $CrimsonDossierApk" }
  $uploads += @{ Src = $CrimsonDossierApk; Name = "CrimsonDossier.apk" }
}
if ($uploads.Count -eq 0) {
  throw "Nothing to upload."
}

$stageDir = Join-Path $env:TEMP ("velavant-apk-stage-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $stageDir -Force | Out-Null

try {
  $stagedPaths = @()
  foreach ($item in $uploads) {
    $dst = Join-Path $stageDir $item.Name
    Copy-Item -Path $item.Src -Destination $dst -Force
    $sizeMb = [math]::Round((Get-Item $dst).Length / 1MB, 1)
    Write-Output "Staged $($item.Name) ($sizeMb MB) from $($item.Src)"
    $stagedPaths += $dst
  }

  $releaseExists = $false
  $prevPref = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  & $ghExe release view $Tag --repo $Repo *> $null
  if ($LASTEXITCODE -eq 0) { $releaseExists = $true }
  $ErrorActionPreference = $prevPref

  if (-not $releaseExists) {
    Write-Output "Creating release '$Tag' in $Repo..."
    & $ghExe release create $Tag @stagedPaths `
      --repo $Repo `
      --title "Velavant Android Builds" `
      --notes "Official offline Android APK builds from Velavant Studio (velavant.ru)."
    if ($LASTEXITCODE -ne 0) { throw "gh release create failed with exit code $LASTEXITCODE" }
  } else {
    Write-Output "Updating assets in existing release '$Tag' in $Repo..."
    & $ghExe release upload $Tag @stagedPaths --repo $Repo --clobber
    if ($LASTEXITCODE -ne 0) { throw "gh release upload failed with exit code $LASTEXITCODE" }
  }

  Write-Output "Verifying published download URLs..."
  foreach ($item in $uploads) {
    $url = "https://github.com/$Repo/releases/download/$Tag/$($item.Name)"
    $resp = Invoke-WebRequest -Uri $url -Method Head -MaximumRedirection 5 -UseBasicParsing
    $lenMb = [math]::Round([double]$resp.Headers["Content-Length"] / 1MB, 1)
    Write-Output "OK $($resp.StatusCode) $url ($lenMb MB)"
  }
} finally {
  if (Test-Path $stageDir) {
    Remove-Item -Path $stageDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}
