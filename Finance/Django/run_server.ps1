$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$venvPython = Join-Path $PSScriptRoot '.venv\Scripts\python.exe'
$venvPip = Join-Path $PSScriptRoot '.venv\Scripts\pip.exe'

if (-not (Test-Path $venvPython)) {
    Write-Host 'Creation de l''environnement virtuel .venv ...'
    python -m venv .venv
}

Write-Host 'Installation des dependances (requirements.txt) ...'
& $venvPip install -q -r requirements.txt

Write-Host 'Demarrage du serveur sur http://127.0.0.1:8000 ...'
& $venvPython manage.py runserver 127.0.0.1:8000
