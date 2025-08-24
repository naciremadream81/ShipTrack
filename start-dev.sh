#!/bin/bash

echo "🚀 Starting ShipTrack Development Environment..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found!"
    echo "📝 Please copy env.example to .env and configure your environment variables"
    echo "   cp env.example .env"
    echo "   Then edit .env with your database and other configuration"
    exit 1
fi

# Check if DATABASE_URL is set
if ! grep -q "DATABASE_URL=" .env || grep -q "DATABASE_URL=postgresql://username:password@host:port/database" .env; then
    echo "⚠️  DATABASE_URL not configured in .env file!"
    echo "📝 Please set your actual database connection string in .env"
    exit 1
fi

echo "✅ Environment configuration looks good"
echo "🔧 Installing dependencies..."
npm install

echo "🗄️  Setting up database schema..."
npm run db:push

echo "🚀 Starting development servers..."
echo "   Frontend: http://localhost:3000"
echo "   API: http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

npm run dev
