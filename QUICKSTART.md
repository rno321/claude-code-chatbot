# Quick Start Guide

Get up and running with the Prefect Workflow Generator in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- API keys ready (see below)

## 1. Clone & Install (2 minutes)

```bash
# Clone the repository
git clone <your-repo-url>
cd claude-code-chatbot

# Run automated setup
npm run setup

# Or manual installation
npm install
```

## 2. Configure API Keys (2 minutes)

Edit `.env.local`:

```env
# Required
ANTHROPIC_API_KEY=sk-ant-your-key-here
PREFECT_API_KEY=pnu_your-key-here
PREFECT_WORKSPACE=account-id/workspace-id
GITHUB_TOKEN=ghp_your-token-here
GITHUB_ORG=AutoflowsDotDev

# Optional
EXA_API_KEY=your-exa-key
DAYTONA_API_URL=http://localhost:3986
```

### Where to Get API Keys

| Service           | URL                                | What You Need          |
| ----------------- | ---------------------------------- | ---------------------- |
| **Anthropic**     | https://console.anthropic.com      | API Key                |
| **Prefect Cloud** | https://app.prefect.cloud          | API Key + Workspace ID |
| **GitHub**        | https://github.com/settings/tokens | Personal Access Token  |
| **Exa**           | https://exa.ai                     | API Key (optional)     |

## 3. Start Daytona (30 seconds)

```bash
# Install Daytona (first time only)
curl -sf https://download.daytona.io/daytona/install.sh | sh

# Initialize Daytona MCP server (first time only)
daytona mcp init

# Start Daytona MCP server
daytona mcp start
```

## 4. Run the App (30 seconds)

```bash
# Verify environment variables
npm run check-env

# Start development server
npm run dev
```

Open http://localhost:3000 🚀

## 5. Create Your First Workflow (1 minute)

### Example 1: Simple Data Pipeline

In the chat:

```
Create a workflow that fetches data from a public API every hour and saves it to a CSV file
```

### Example 2: Database Sync

In the chat:

```
Build a workflow that syncs data between two PostgreSQL databases every night at 2 AM
```

### Example 3: Monitoring Workflow

In the chat:

```
Create a workflow that monitors a website's uptime and sends Slack alerts if it's down
```

## What Happens Next?

1. **AI Clarifies** - The chatbot asks questions about your workflow
2. **You Answer** - Provide details through the chat interface
3. **Sandbox Builds** - Code is generated automatically in a sandbox
4. **Tests Run** - Workflow is tested automatically
5. **Deploy** - Code is pushed to GitHub and deployed to Prefect Cloud
6. **Done!** - Your workflow is running in Prefect Cloud

## Troubleshooting

### "Cannot connect to Daytona"

```bash
# Check if Daytona MCP server is running
curl http://localhost:3986/health

# Start Daytona MCP server (if not running)
daytona mcp start
```

### "Anthropic API Error"

- Check your API key in `.env.local`
- Verify you have API credits at https://console.anthropic.com

### "Port 3000 already in use"

```bash
# Use a different port
PORT=3001 npm run dev
```

### "Missing environment variables"

```bash
# Check which variables are missing
npm run check-env
```

## Next Steps

- 📚 Read the [full README](./README.md) for detailed information
- 🏗️ Check [ARCHITECTURE.md](./ARCHITECTURE.md) to understand how it works
- 🛠️ See [SETUP.md](./SETUP.md) for advanced configuration
- 🤝 Read [CONTRIBUTING.md](./CONTRIBUTING.md) to contribute

## Common Workflows to Try

### 1. API Data Collection

```
Create a workflow that fetches cryptocurrency prices from CoinGecko API every 5 minutes and stores them in PostgreSQL
```

### 2. File Processing

```
Build a workflow that watches an S3 bucket for new CSV files, processes them with pandas, and uploads results to another bucket
```

### 3. ETL Pipeline

```
Create an ETL workflow that extracts data from MySQL, transforms it with Python, and loads it into Snowflake
```

### 4. Web Scraping

```
Build a workflow that scrapes product prices from a website daily and sends price change alerts via email
```

### 5. Report Generation

```
Create a workflow that generates a PDF report from database data every Monday morning and emails it to stakeholders
```

## Tips for Best Results

✅ **Be Specific** - Provide clear requirements

```
Good: "Fetch data from PostgreSQL table 'users', filter active users, and export to CSV"
Bad: "Move some data around"
```

✅ **Answer Questions** - The chatbot asks to ensure quality

```
Chatbot: "What format is your API response?"
You: "JSON with fields: id, name, email, created_at"
```

✅ **Confirm Design** - Review the proposed workflow before building

```
Chatbot: "I'll create a flow with 3 tasks: fetch, transform, save. Ready to build?"
You: "Yes, proceed"
```

✅ **Provide Credentials Carefully** - Never share actual passwords in chat

```
Good: "I'll provide credentials via environment variables"
Bad: "My password is hunter2"
```

## Getting Help

- 💬 GitHub Discussions for questions
- 🐛 GitHub Issues for bugs
- 📖 Documentation in this repo
- 🌐 Prefect Docs: https://docs.prefect.io

## Resources

- **Prefect Documentation**: https://docs.prefect.io
- **Claude AI**: https://www.anthropic.com/claude
- **Daytona**: https://www.daytona.io
- **MCP Protocol**: https://modelcontextprotocol.io

---

**Ready to automate?** Just type your workflow idea in the chat! 🎉
