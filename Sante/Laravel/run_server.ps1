$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

if (-not (Test-Path "vendor")) {
    Write-Host "Installation des dépendances composer..." -ForegroundColor Cyan
    composer install
}

if (-not (Test-Path '.\database\database.sqlite')) {
    New-Item -ItemType File -Path '.\database\database.sqlite' -Force | Out-Null
}

Write-Host 'Application disponible sur http://127.0.0.1:8005 ...'
php artisan serve --host=127.0.0.1 --port=8005
