# Tworzy na pulpicie skrot do aplikacji. Plik bez polskich znakow, bo stary PowerShell zle je czyta.
param([string]$desktop = [Environment]::GetFolderPath("Desktop"))
$root = Split-Path $PSScriptRoot -Parent
$exe = Join-Path $root 'node_modules\electron\dist\electron.exe'
if (-not (Test-Path $exe)) { Write-Error 'Brak Electrona. Najpierw uruchom: npm install'; exit 1 }
$final = Join-Path $desktop 'PearGardenAPI.lnk'
$temp = Join-Path $desktop 'pear-garden-api-nowy.lnk'
$link = (New-Object -ComObject WScript.Shell).CreateShortcut($temp)
$link.TargetPath = $exe
$link.Arguments = '"' + $root + '"'
$link.WorkingDirectory = $root
$link.IconLocation = (Join-Path $root 'ikona\ogrod.ico') + ',0'
$link.Save()
Move-Item -LiteralPath $temp -Destination $final -Force
Write-Output 'Gotowe: skrot jest na pulpicie.'
