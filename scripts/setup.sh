#!/bin/bash

# Prefect Workflow Generator - Setup Script

set -e

echo "🚀 Prefect Workflow Generator Setup"
echo "===================================="
echo ""

# Check Node.js version
echo "📦 Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Error: Node.js 18 or higher is required"
    echo "   Current version: $(node -v)"
    exit 1
fi
echo "✅ Node.js version: $(node -v)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Check for .env.local
if [ ! -f .env.local ]; then
    echo "⚙️  Creating .env.local from template..."
    if [ -f env.template ]; then
        cp env.template .env.local
        echo "✅ Created .env.local from env.template"
    else
        cat > .env.local << 'EOF'
# Anthropic API Key
ANTHROPIC_API_KEY=

# Prefect Cloud
PREFECT_API_KEY=
PREFECT_WORKSPACE=

# GitHub
GITHUB_TOKEN=
GITHUB_ORG=AutoflowsDotDev

# Exa API Key (for search)
EXA_API_KEY=

# Daytona API (for sandbox)
DAYTONA_API_URL=http://localhost:3986
DAYTONA_API_KEY=
EOF
        echo "✅ Created .env.local"
    fi
    echo ""
    echo "⚠️  Please edit .env.local and add your API keys:"
    echo "   - ANTHROPIC_API_KEY (from https://console.anthropic.com)"
    echo "   - PREFECT_API_KEY (from https://app.prefect.cloud)"
    echo "   - PREFECT_WORKSPACE (from Prefect Cloud)"
    echo "   - GITHUB_TOKEN (from https://github.com/settings/tokens)"
    echo "   - EXA_API_KEY (from https://exa.ai)"
    echo ""
else
    echo "✅ .env.local already exists"
    echo ""
fi

# Check if Daytona is installed
echo "🔍 Checking for Daytona..."
if command -v daytona &> /dev/null; then
    echo "✅ Daytona is installed"
    
    # Check if Daytona MCP server is running
    if curl -s http://localhost:3986/health > /dev/null 2>&1; then
        echo "✅ Daytona MCP server is running"
    else
        echo "⚠️  Daytona MCP server is not running"
        echo "   Initialize (first time): daytona mcp init"
        echo "   Start server: daytona mcp start"
    fi
else
    echo "⚠️  Daytona is not installed"
    echo "   Install it with: curl -sf https://download.daytona.io/daytona/install.sh | sh"
fi
echo ""

# Final instructions
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env.local with your API keys"
echo "2. Initialize Daytona MCP (first time): daytona mcp init"
echo "3. Start Daytona MCP server: daytona mcp start"
echo "4. Run the development server: npm run dev"
echo "5. Open http://localhost:3000 in your browser"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Overview and usage"
echo "   - SETUP.md - Detailed setup guide"
echo "   - ARCHITECTURE.md - Technical architecture"
echo ""
echo "Happy workflow building! 🎉"

