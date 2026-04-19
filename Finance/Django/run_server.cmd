@echo off
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  echo Creation du venv...
  python -m venv .venv
)
call .venv\Scripts\pip.exe install -q -r requirements.txt
echo Demarrage sur http://127.0.0.1:8000 ...
".venv\Scripts\python.exe" manage.py runserver 127.0.0.1:8000
