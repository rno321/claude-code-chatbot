# Setup Guide

This guide will walk you through setting up the Prefect Workflow Generator platform from scratch.

## Step 1: Prerequisites Setup

### Install Node.js

```bash
# Using nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
nvm use 20
```

### Install Daytona

```bash
# Install Daytona CLI
curl -sf https://download.daytona.io/daytona/install.sh | sh

# Start Daytona server
daytona server
```

## Step 2: API Keys Setup

### Anthropic API Key

1. Go to https://console.anthropic.com
2. Sign in or create an account
3. Navigate to API Keys
4. Create a new API key
5. Copy the key (you won't see it again!)

### Prefect Cloud Setup

1. Sign up at https://app.prefect.cloud
2. Create a workspace
3. Go to Settings → API Keys
4. Create a new API key
5. Note your workspace ID (format: `account_id/workspace_id`)

### GitHub Token Setup

1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Select scopes:
   - `repo` (Full control of private repositories)
   - `admin:org` (Full control of orgs and teams)
4. Generate and copy the token

### Exa API Key

1. Visit https://exa.ai
2. Sign up for an account
3. Navigate to API section
4. Generate an API key

## Step 3: GitHub Organization Setup

1. Ensure you have access to the `AutoflowsDotDev` organization
2. Or create your own organization and update the `GITHUB_ORG` environment variable

## Step 4: Project Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd claude-code-chatbot

# Install dependencies
npm install
```

## Step 5: Environment Configuration

Create a `.env.local` file:

```bash
cp env.template .env.local
```

Edit `.env.local` with your actual values:

```env
# Anthropic API Key
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxx

# Prefect Cloud
PREFECT_API_KEY=pnu_xxxxxxxxxxxxxxxxxxxxx
PREFECT_WORKSPACE=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

# GitHub
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxx
GITHUB_ORG=AutoflowsDotDev

# Exa API Key
EXA_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Daytona API
DAYTONA_API_URL=http://localhost:3986
DAYTONA_API_KEY=your_daytona_api_key_if_required
```

## Step 6: Start Daytona MCP Server

```bash
# Initialize Daytona MCP (first time only)
daytona mcp init

# Start the MCP server
daytona mcp start

# The server will run on http://localhost:3986
```

## Step 7: Run the Application

```bash
# Start the development server
npm run dev
```

Open http://localhost:3000 in your browser.

## Step 8: Test the Platform

### Basic Test

1. Open the chat interface
2. Type: "Create a simple hello world workflow"
3. Answer any clarifying questions
4. Wait for the workflow to be built and deployed

### Verify Deployment

1. Check GitHub: https://github.com/AutoflowsDotDev
   - You should see a new repository
2. Check Prefect Cloud: https://app.prefect.cloud
   - You should see a new deployment

## Troubleshooting

### Cannot Connect to Daytona

```bash
# Check if Daytona MCP server is running
ps aux | grep daytona

# Stop and restart Daytona MCP server
# Press Ctrl+C if running in foreground, then:
daytona mcp start
```

### API Key Issues

```bash
# Test Anthropic API
curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{"model":"claude-3-5-sonnet-20241022","max_tokens":1024,"messages":[{"role":"user","content":"Hello"}]}'

# Test Prefect Cloud
curl -H "Authorization: Bearer $PREFECT_API_KEY" \
  https://api.prefect.cloud/api/accounts/<account-id>/workspaces/<workspace-id>/deployments/filter

# Test GitHub
curl -H "Authorization: token $GITHUB_TOKEN" \
  https://api.github.com/user
```

### Port Already in Use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
PORT=3001 npm run dev
```

## Production Deployment

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
# Go to Settings → Environment Variables
```

### Deploy to Other Platforms

The application is a standard Next.js app and can be deployed to:

- Vercel (recommended)
- Netlify
- AWS Amplify
- Google Cloud Run
- Docker container

## Next Steps

1. Read the [README.md](./README.md) for usage instructions
2. Try creating different types of workflows
3. Explore the codebase to understand the architecture
4. Contribute improvements!

## Security Checklist

- [ ] All API keys are in `.env.local` (not committed)
- [ ] `.env.local` is in `.gitignore`
- [ ] GitHub token has minimal required permissions
- [ ] Prefect API key is workspace-specific
- [ ] Daytona is running in a secure environment
- [ ] HTTPS is enabled in production

## Support

If you encounter issues:

1. Check the logs in your browser console
2. Check the terminal where `npm run dev` is running
3. Review Daytona logs: `daytona server logs`
4. Create an issue on GitHub with:
   - Error messages
   - Steps to reproduce
   - Environment details
