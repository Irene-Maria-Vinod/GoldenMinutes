@echo off
rem Golden Minutes launcher: creates the virtual environment if needed, installs packages, starts the server.
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
  py -3.12 -m venv .venv 2>nul || py -3.11 -m venv .venv 2>nul || py -3.10 -m venv .venv 2>nul || py -m venv .venv 2>nul || python -m venv .venv || (echo Could not create .venv. Install Python 3.10-3.12. & pause & exit /b 1)
)
call .venv\Scripts\activate
python -c "import openvino, ultralytics, cv2, fastapi, uvicorn" 2>nul || pip install --default-timeout=120 --retries 10 -r requirements.txt
start "" http://127.0.0.1:8000
python -m uvicorn server:app --host 127.0.0.1 --port 8000
pause
