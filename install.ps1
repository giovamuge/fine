# Installs the latest fine release into %LOCALAPPDATA%\Programs\fine (or $env:FINE_INSTALL_DIR)
# and adds it to the user's PATH.
#   irm https://raw.githubusercontent.com/giovamuge/fine/main/install.ps1 | iex
$ErrorActionPreference = 'Stop'
$repo = 'giovamuge/fine'
$dir = if ($env:FINE_INSTALL_DIR) { $env:FINE_INSTALL_DIR } else { Join-Path $env:LOCALAPPDATA 'Programs\fine' }
$arch = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
$target = switch ($arch) {
  'AMD64' { 'x86_64-pc-windows-msvc' }
  'ARM64' { 'aarch64-pc-windows-msvc' }
  default { throw "Sistema non supportato: $arch. Compila con: cargo install --git https://github.com/$repo" }
}
$url = "https://github.com/$repo/releases/latest/download/fine-$target.zip"
$tmp = Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid())
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
  Write-Host "Scarico $url"
  $ProgressPreference = 'SilentlyContinue'
  Invoke-WebRequest -UseBasicParsing $url -OutFile "$tmp\fine.zip"
  Invoke-WebRequest -UseBasicParsing "$url.sha256" -OutFile "$tmp\fine.zip.sha256"
  $expected = ((Get-Content "$tmp\fine.zip.sha256" -Raw) -split '\s+')[0].ToLower()
  $actual = (Get-FileHash -Algorithm SHA256 "$tmp\fine.zip").Hash.ToLower()
  if ($expected -ne $actual) { throw 'Checksum non valido: download interrotto.' }
  Expand-Archive "$tmp\fine.zip" -DestinationPath $tmp -Force
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
  Copy-Item "$tmp\fine.exe" (Join-Path $dir 'fine.exe') -Force
} finally {
  Remove-Item -Recurse -Force $tmp
}
Write-Host "Installato $dir\fine.exe"
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
if (-not (($userPath -split ';') -contains $dir)) {
  [Environment]::SetEnvironmentVariable('Path', ($(if ($userPath) { "$userPath;" }) + $dir), 'User')
  $env:Path = "$env:Path;$dir"
  Write-Host "Aggiunto $dir al PATH dell'utente (vale per i nuovi terminali)."
}
Write-Host 'Ora esegui: fine init'
