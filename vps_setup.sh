#!/bin/bash

# ClinicKeeper VPS Quick Setup Script
# This script helps automate the deployment process on your VPS

set -e  # Exit on error

echo "🏥 ClinicKeeper VPS Setup Script"
echo "=================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root
if [ "$EUID" -eq 0 ]; then 
    echo -e "${RED}⚠️  Please do not run this script as root${NC}"
    exit 1
fi

# Check Node.js installation
echo "📋 Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js 20.x or higher first"
    echo "Visit: https://nodejs.org/ or use nvm"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${YELLOW}⚠️  Node.js version is older than 18. Recommended: 20+${NC}"
fi

echo -e "${GREEN}✓${NC} Node.js $(node -v) found"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ PostgreSQL is not installed${NC}"
    echo "Please install PostgreSQL 16.x first"
    exit 1
fi

echo -e "${GREEN}✓${NC} PostgreSQL found"

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} npm $(npm -v) found"
echo ""

# Database configuration
echo "🗄️  Database Configuration"
echo "=========================="
read -p "Enter PostgreSQL database name [clinickeeper]: " DB_NAME
DB_NAME=${DB_NAME:-clinickeeper}

read -p "Enter PostgreSQL username [clinickeeper_user]: " DB_USER
DB_USER=${DB_USER:-clinickeeper_user}

read -sp "Enter PostgreSQL password: " DB_PASS
echo ""

read -p "Enter PostgreSQL host [localhost]: " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "Enter PostgreSQL port [5432]: " DB_PORT
DB_PORT=${DB_PORT:-5432}

DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}"

# Application configuration
echo ""
echo "⚙️  Application Configuration"
echo "============================="
read -p "Enter application port [5000]: " APP_PORT
APP_PORT=${APP_PORT:-5000}

# Create .env file
echo ""
echo "📝 Creating environment configuration..."
cat > .env << EOF
NODE_ENV=production
PORT=${APP_PORT}
DATABASE_URL=${DATABASE_URL}
SESSION_SECRET=$(openssl rand -base64 32 2>/dev/null || echo "change-this-to-a-random-string")
EOF

echo -e "${GREEN}✓${NC} .env file created"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install --production

# Build application
echo ""
echo "🔨 Building application..."
npm run build

# Setup database
echo ""
echo "🗄️  Setting up database..."
npm run db:push

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "🚀 To start the application:"
echo "   npm start"
echo ""
echo "Or use PM2 for production:"
echo "   npm install -g pm2"
echo "   pm2 start npm --name clinickeeper -- start"
echo "   pm2 save"
echo "   pm2 startup"
echo ""
echo "🔐 Default admin credentials:"
echo "   Email: admin@hospital.com"
echo "   Password: admin123"
echo "   ⚠️  CHANGE IMMEDIATELY AFTER FIRST LOGIN!"
echo ""
echo "📖 For more details, see DEPLOYMENT_GUIDE.md"
