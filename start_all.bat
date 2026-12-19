@echo off
echo Starting InterviBot Full Stack...

echo Starting AI Engine...
start cmd /k "cd ai-engine && python -m app.main"

echo Starting Backend Service...
start cmd /k "cd backend && node src/server.js"

echo Starting Frontend Application...
start cmd /k "cd frontend && npm run dev -- --host 127.0.0.1"

echo All services starting! Please check the opened windows for logs.
echo Frontend will be available at http://127.0.0.1:5173
pause
