@echo off
echo 🚀 Starting Engineer AI Development Environment...

echo 📡 Starting Backend Server...
cd backend
start "Backend Server" cmd /k "npm run dev"

echo 🎨 Starting Frontend Server...
cd ..
start "Frontend Server" cmd /k "npm start"

echo ✅ Both servers started!
echo 🔗 Frontend: http://localhost:3000
echo 🔗 Backend:  http://localhost:5000
echo.
echo Press any key to exit...
pause >nul
