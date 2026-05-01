#!/bin/bash

echo "🚀 Starting Engineer AI Development Environment..."

# Start Backend Server
echo "📡 Starting Backend Server..."
cd backend
npm run dev &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Start Frontend Server
echo "🎨 Starting Frontend Server..."
cd ..
npm start &
FRONTEND_PID=$!

echo "✅ Both servers started!"
echo "🔗 Frontend: http://localhost:3000"
echo "🔗 Backend:  http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for interrupt
trap "echo '🛑 Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
