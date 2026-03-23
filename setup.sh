#!/bin/bash

# Quick Setup Script for Budai Lakás Kereső

echo "🏡 Budai Lakás Kereső - Setup Script"
echo "===================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed"
echo ""

# Install Playwright
echo "🎭 Installing Playwright Chromium..."
npx playwright install chromium
npx playwright install-deps chromium

if [ $? -ne 0 ]; then
    echo "❌ Failed to install Playwright"
    exit 1
fi

echo "✅ Playwright installed"
echo ""

# Check for .env file
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your GEMINI_API_KEY"
    echo ""
    echo "Get your free Gemini API key at:"
    echo "👉 https://aistudio.google.com/app/apikey"
    echo ""
else
    echo "✅ .env file already exists"
fi

# Create data directory
mkdir -p data

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env and add your GEMINI_API_KEY"
echo "2. Run: npm run scrape     (to scrape listings)"
echo "3. Run: npm run analyze    (to analyze with AI)"
echo "4. Run: npm run build      (to generate static site)"
echo ""
echo "Or run all at once:"
echo "npm run deploy"
echo ""
echo "The generated site will be in the /docs directory"
echo ""
