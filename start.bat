@echo off
echo Starting OmniFlow AI Local Server at http://127.0.0.1:8000 ...
start http://127.0.0.1:8000
python -m http.server 8000 --bind 127.0.0.1
pause
