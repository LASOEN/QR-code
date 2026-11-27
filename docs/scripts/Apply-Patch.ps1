# Fanfare QR-Kassa - gecontroleerd patchen, met bronversiecontrole, SHA256 en back-up.
# PATCH-ZIP moet patch.json bevatten met {schema:1, from:"1.0.0", to:"1.1.0", files:[{path:"docs/...",sha256:"..."},...]}
param([Parameter(Mandatory=$true)][string]$PatchZip)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (-not [IO.Path]::IsPathRooted($PatchZip)) { $PatchZip = Join-Path $root $PatchZip }
$PatchZip = [IO.Path]::GetFullPath($PatchZip)
if (-not (Test-Path -LiteralPath $PatchZip -PathType Leaf)) { throw "Patch ZIP niet gevonden: $PatchZip" }
$old = (Get-Content -LiteralPath (Join-Path $root 'VERSIE.txt') -Raw).Trim()
$tmp = Join-Path ([IO.Path]::GetTempPath()) ("fanfare-patch-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tmp | Out-Null
$backup = $null
try {
  Expand-Archive -LiteralPath $PatchZip -DestinationPath $tmp -Force
  $manifestPath = Join-Path $tmp 'patch.json'
  if (-not (Test-Path -LiteralPath $manifestPath)) { throw 'Patch is ongeldig: patch.json ontbreekt.' }
  $meta = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
  if ($meta.schema -ne 1) { throw 'Patchformaat onbekend.' }
  if ([string]$meta.from -ne $old) { throw "Verkeerde bronversie. Geinstalleerd: $old; patch verwacht: $($meta.from)" }
  if ([version]$meta.to -le [version]$old) { throw 'Patchversie moet hoger zijn dan de bronversie.' }
  if (@($meta.files).Count -lt 4) { throw 'Patch bevat te weinig bestanden.' }
  $pathList = @($meta.files | ForEach-Object { [string]$_.path })
  foreach ($required in @('VERSIE.txt','docs/version.json','docs/assets/config.js','docs/sw.js')) {
    if ($pathList -cnotcontains $required) { throw "Patch mist verplicht bestand: $required" }
  }
  if (($pathList | Select-Object -Unique).Count -ne $pathList.Count) { throw 'Dubbele paden in patch.' }
  foreach ($f in @($meta.files)) {
    $path = [string]$f.path
    if (-not ($path -cmatch '^(docs/[a-zA-Z0-9_./-]+|VERSIE[.]txt|CHANGELOG[.]md|THIRD_PARTY_LICENSES[.]txt)$') -or $path -match '(^|/)[.]{2}(/|$)' -or $path -match '(^|/)[.](/|$)') {
      throw "Onveilig patchpad: $path"
    }
    $source = Join-Path $tmp ($path -replace '/', [IO.Path]::DirectorySeparatorChar)
    if (-not (Test-Path -LiteralPath $source -PathType Leaf)) { throw "Bestand ontbreekt: $path" }
    $actual = (Get-FileHash -Algorithm SHA256 -LiteralPath $source).Hash.ToLowerInvariant()
    if ($actual -ne [string]$f.sha256.ToLowerInvariant()) { throw "SHA256 komt niet overeen: $path" }
  }
  $newVersion = (Get-Content -LiteralPath (Join-Path $tmp 'VERSIE.txt') -Raw).Trim()
  if ($newVersion -ne [string]$meta.to) { throw 'VERSIE.txt klopt niet met patch.json.' }
  $newConfig = Get-Content -LiteralPath (Join-Path $tmp 'docs/assets/config.js') -Raw
  $newSW = Get-Content -LiteralPath (Join-Path $tmp 'docs/sw.js') -Raw
  $newVersionJSON = Get-Content -LiteralPath (Join-Path $tmp 'docs/version.json') -Raw | ConvertFrom-Json
  if ($newConfig -notmatch [regex]::Escape("appVersion: '$newVersion'")) { throw 'Configversie wijkt af.' }
  if ($newSW -notmatch [regex]::Escape("fanfare-qr-kassa-$newVersion")) { throw 'Cacheversie wijkt af.' }
  if ([string]$newVersionJSON.version -ne $newVersion) { throw 'version.json wijkt af.' }
  $stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
  $backup = Join-Path $root ("backups\Backup_v" + $old + '_' + $stamp)
  New-Item -ItemType Directory -Force -Path $backup | Out-Null
  Copy-Item -LiteralPath (Join-Path $root 'docs') -Destination (Join-Path $backup 'docs') -Recurse
  foreach ($f in @('VERSIE.txt','CHANGELOG.md','THIRD_PARTY_LICENSES.txt')) {
    if (Test-Path -LiteralPath (Join-Path $root $f)) { Copy-Item -LiteralPath (Join-Path $root $f) -Destination (Join-Path $backup $f) }
  }
  foreach ($f in @($meta.files)) {
    $path = ([string]$f.path).Replace('/', [IO.Path]::DirectorySeparatorChar)
    $target = Join-Path $root $path
    $targetDir = Split-Path -Parent $target
    if (-not (Test-Path -LiteralPath $targetDir)) { New-Item -ItemType Directory -Force -Path $targetDir | Out-Null }
    Copy-Item -LiteralPath (Join-Path $tmp $path) -Destination $target -Force
  }
  Write-Host "PATCH GESLAAGD: $old -> $newVersion" -ForegroundColor Green
  Write-Host "Back-up: $backup"
} catch {
  if ($backup -and (Test-Path -LiteralPath (Join-Path $backup 'docs'))) {
    Remove-Item -LiteralPath (Join-Path $root 'docs') -Recurse -Force
    Copy-Item -LiteralPath (Join-Path $backup 'docs') -Destination (Join-Path $root 'docs') -Recurse
    foreach ($f in @('VERSIE.txt','CHANGELOG.md','THIRD_PARTY_LICENSES.txt')) {
      if (Test-Path -LiteralPath (Join-Path $backup $f)) { Copy-Item -LiteralPath (Join-Path $backup $f) -Destination (Join-Path $root $f) -Force }
    }
  }
  Write-Error $_
  exit 1
} finally {
  if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
}
