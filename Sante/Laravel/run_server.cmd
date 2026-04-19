@echo off
cd /d "%~dp0"
if not exist "vendor" (
  echo Installation des dependances Composer...
  composer install --no-interaction
)
if not exist "database\database.sqlite" (
  type nul > "database\database.sqlite"
)
echo Application disponible sur http://127.0.0.1:8005 ...
php artisan serve --host=127.0.0.1 --port=8005
