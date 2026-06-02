#!/bin/bash
# Installation & Setup Script pour OppoMatch Refactored
# Utilisation: bash QUICK_START.sh

set -e

echo "🚀 OppoMatch - Configuration Rapide"
echo "=================================="
echo ""

# Frontend Setup
echo "📦 Frontend - Setup..."
cd frontend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "   → npm install..."
    npm install
else
    echo "   ✓ node_modules existe déjà"
fi

# Create .env.local if not exists
if [ ! -f ".env.local" ]; then
    echo "   → Création .env.local..."
    cat > .env.local << 'EOF'
# Frontend Environment Variables
VITE_API_BASE=http://localhost:5000
VITE_WS_BASE=ws://localhost:5000
VITE_API_TIMEOUT=30000
VITE_WS_RECONNECT_INTERVAL=3000

# Feature Flags
VITE_ENABLE_ANIMATIONS=true
VITE_ENABLE_SOCKET_IO=true
EOF
    echo "   ✓ .env.local créé"
else
    echo "   ✓ .env.local existe déjà"
fi

cd ..

# Backend Setup
echo ""
echo "⚙️  Backend - Setup..."
cd backend

# Create .env if not exists
if [ ! -f ".env" ]; then
    echo "   → Création .env..."
    cat > .env << 'EOF'
# Backend Environment Variables
DEBUG=False
FLASK_ENV=development

# Database
DATABASE_URL=sqlite:///oppomatch.db
CHAT_PERSISTENCE=json

# API Keys (À remplir!)
ANTHROPIC_API_KEY=your_key_here
JWT_SECRET_KEY=dev-secret-key-change-in-production

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# WebSocket
ENABLE_SOCKET_IO=True
WS_PORT=5000

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_FOLDER=uploads
EOF
    echo "   ✓ .env créé"
    echo "   ⚠️  À compléter: ANTHROPIC_API_KEY et JWT_SECRET_KEY"
else
    echo "   ✓ .env existe déjà"
fi

cd ..

echo ""
echo "✅ Setup Terminé!"
echo ""
echo "📝 Prochaines étapes:"
echo "   1. Éditer frontend/.env.local si besoin"
echo "   2. Éditer backend/.env (IMPORTANT: JWT_SECRET_KEY)"
echo "   3. Backend: pip install -r requirements.txt"
echo "   4. Backend: python app.py"
echo "   5. Frontend (nouveau terminal): npm run dev"
echo ""
echo "🔗 URLs:"
echo "   Frontend: http://localhost:5173"
echo "   Backend: http://localhost:5000"
echo ""
