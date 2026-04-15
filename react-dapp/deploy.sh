#!/bin/bash

# GitHub Pages Deployment Script for React DApp

echo "🚀 Deploying React DApp to GitHub Pages..."

# Build the project
echo "📦 Building project..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo ""
    echo "📝 Next steps:"
    echo "1. Push code to GitHub:"
    echo "   git add ."
    echo "   git commit -m 'Deploy: Update DApp'"
    echo "   git push origin main"
    echo ""
    echo "2. Enable GitHub Pages in repo settings:"
    echo "   - Go to Settings > Pages"
    echo "   - Source: Deploy from branch"
    echo "   - Branch: gh-pages"
    echo ""
    echo "3. Or run automated deployment:"
    echo "   npm run deploy"
    echo ""
else
    echo "❌ Build failed!"
    exit 1
fi
