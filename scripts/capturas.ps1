# Capturas de pantalla con Edge headless para verificar que el hero (y cada estación) entra sin scroll.
# Uso: powershell -File scripts/capturas.ps1 -Url http://localhost:4321/ -Out docs/capturas -Nombre hero
param(
  [string]$Url = 'http://localhost:4321/',
  [string]$Out = 'docs/capturas',
  [string]$Nombre = 'hero',
  [string[]]$Tamanos = @('320x568', '360x640', '390x844', '430x932', '667x375', '844x390', '768x1024', '1024x768', '1366x768', '1440x900', '1920x1080', '2560x1440')
)
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
New-Item -ItemType Directory -Force $Out | Out-Null
$perfil = Join-Path $env:TEMP 'mm-edge-capturas'
$Tamanos = $Tamanos | ForEach-Object { $_ -split ',' } | Where-Object { $_ }
foreach ($t in $Tamanos) {
  $w, $h = $t.Split('x')
  $archivo = Join-Path (Resolve-Path $Out) "$Nombre-$t.png"
  & $edge --headless=new --disable-gpu --hide-scrollbars --no-first-run --force-device-scale-factor=1 `
    --user-data-dir="$perfil" --virtual-time-budget=3000 --window-size="$w,$h" --screenshot="$archivo" $Url 2>$null | Out-Null
  Write-Output "$t -> $archivo"
}
