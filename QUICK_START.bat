@echo off
REM Installation & Setup Script pour OppoMatch Refactored
REM Windows Version
REM Utilisation: QUICK_START.bat

echo 🚀 OppoMatch - Configuration Rapide
echo ===================================
echo.

REM Frontend Setup
echo 📦 Frontend - Setup...
cd frontend

REM Check if node_modules exists
if not exist "node_modules" (
    echo    → npm install...
    call npm install
) else (
    echo    ✓ node_modules existe déjà
)

REM Create .env.local if not exists
if not exist ".env.local" (
    echo    → Création .env.local...
    (
        echo # Frontend Environment Variables
        echo VITE_API_BASE=http://localhost:5000
        echo VITE_WS_BASE=ws://localhost:5000
        echo VITE_API_TIMEOUT=30000
        echo VITE_WS_RECONNECT_INTERVAL=3000
        echo.
        echo # Feature Flags
        echo VITE_ENABLE_ANIMATIONS=true
        echo VITE_ENABLE_SOCKET_IO=true
    ) > .env.local
    echo    ✓ .env.local créé
) else (
    echo    ✓ .env.local existe déjà
)

cd ..

REM Backend Setup
echo.
echo ⚙️  Backend - Setup...
cd backend

REM Create .env if not exists
if not exist ".env" (
    echo    → Création .env...
    (
        echo # Backend Environment Variables
        echo DEBUG=False
        echo FLASK_ENV=development
        echo.
        echo # Database
        echo DATABASE_URL=sqlite:///oppomatch.db
        echo CHAT_PERSISTENCE=json
        echo.
        echo # API Keys (À remplir!^)
        echo ANTHROPIC_API_KEY=your_key_here
        echo JWT_SECRET_KEY=dev-secret-key-change-in-production
        echo.
        echo # CORS
        echo CORS_ORIGINS=http://localhost:5173,http://localhost:3000
        echo.
        echo # WebSocket
        echo ENABLE_SOCKET_IO=True
        echo WS_PORT=5000
        echo.
        echo # File Upload
        echo MAX_FILE_SIZE=5242880
        echo UPLOAD_FOLDER=uploads
    ) > .env
    echo    ✓ .env créé
    echo    ⚠️  À compléter: ANTHROPIC_API_KEY et JWT_SECRET_KEY
) else (
    echo    ✓ .env existe déjà
)

cd ..

echo.
echo ✅ Setup Terminé!
echo.
echo 📝 Prochaines étapes:
echo    1. Éditer frontend\.env.local si besoin
echo    2. Éditer backend\.env (IMPORTANT: JWT_SECRET_KEY^)
echo    3. Backend: pip install -r requirements.txt
echo    4. Backend: python app.py
echo    5. Frontend (nouveau terminal^): npm run dev
echo.
echo 🔗 URLs:
echo    Frontend: http://localhost:5173
echo    Backend: http://localhost:5000
echo.
pause
