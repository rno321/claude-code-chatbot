# Prefect Workflow Generator Platform

An AI-powered platform that automates the creation, testing, and deployment of Prefect workflows using natural language conversations.

## 🚀 Features

- **Conversational Workflow Design**: Describe your automation needs in plain English
- **Intelligent Clarification**: AI asks targeted questions to fully understand your requirements
- **Automated Code Generation**: Uses claude-code in sandboxed environments to build production-ready workflows
- **Integrated Testing**: Automatically tests workflows before deployment
- **GitHub Integration**: Stores workflow code in the AutoflowsDotDev organization
- **Prefect Cloud Deployment**: Deploys workflows directly to Prefect Cloud
- **Bidirectional Communication**: Sandbox can ask questions back through the chatbot interface
- **MCP Tools Integration**: Uses Exa for code search and Daytona for sandbox management

## 🏗️ Architecture

```
┌─────────────────┐
│   Next.js UI    │  ← User interacts here
│   (Chatbot)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Chatbot Agent  │  ← Claude gathers requirements
│  (Claude AI)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Daytona Sandbox │  ← Isolated workspace created
│  + claude-code  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  GitHub Repo    │  ← Code stored in AutoflowsDotDev
│ (AutoflowsDotDev)│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Prefect Cloud   │  ← Workflow deployed and runs
└─────────────────┘
```

## 🛠️ Prerequisites

1. **Node.js** 18+ and npm
2. **Anthropic API Key** - Get from https://console.anthropic.com
3. **Prefect Cloud Account** - Sign up at https://app.prefect.cloud
4. **GitHub Token** - With access to AutoflowsDotDev organization
5. **Exa API Key** - For code search capabilities
6. **Daytona** - Running locally or accessible instance

## 📦 Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd claude-code-chatbot
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

Copy the template and fill in your API keys:

```bash
cp env.template .env.local
# Edit .env.local with your actual API keys
```

Or create `.env.local` manually:

```env
# Anthropic API Key
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Prefect Cloud
PREFECT_API_KEY=your_prefect_api_key_here
PREFECT_WORKSPACE=account_id/workspace_id

# GitHub
GITHUB_TOKEN=your_github_token_here
GITHUB_ORG=AutoflowsDotDev

# Exa API Key (for search)
EXA_API_KEY=your_exa_api_key_here

# Daytona API (for sandbox)
DAYTONA_API_URL=http://localhost:3986
DAYTONA_API_KEY=your_daytona_api_key_here
```

## 🚦 Getting Started

### 1. Start Daytona MCP Server (if running locally)

```bash
# Initialize Daytona MCP server (first time only)
daytona mcp init

# Start the MCP server
daytona mcp start
```

### 2. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Start Building Workflows

1. Describe your workflow in the chat interface
2. Answer clarifying questions from the AI
3. Review the proposed workflow design
4. Confirm to start sandbox generation
5. Monitor progress as the workflow is built, tested, and deployed
6. Access your workflow in Prefect Cloud and GitHub

## 📖 Usage Examples

### Example 1: Data Pipeline

**User**: "I need a daily workflow that fetches data from a PostgreSQL database, transforms it, and loads it into S3."

The chatbot will ask about:

- Database connection details
- Tables and queries
- Transformation logic
- S3 bucket configuration
- Error handling preferences
- Schedule timing

### Example 2: API Integration

**User**: "Create a workflow that monitors a REST API and sends Slack notifications when certain conditions are met."

The chatbot will clarify:

- API endpoint and authentication
- Monitoring conditions
- Slack webhook configuration
- Polling frequency
- Alert thresholds

## 🔧 API Endpoints

### Chat

**POST** `/api/chat`

```json
{
  "messages": [
    {
      "role": "user",
      "content": "Create a workflow that..."
    }
  ]
}
```

### Sandbox Status

**GET** `/api/sandbox/status?sessionId=<session-id>`

Returns the current status of a sandbox session.

### Deploy Workflow

**POST** `/api/deploy`

```json
{
  "workspaceId": "workspace-id",
  "workflowName": "My Workflow"
}
```

### Cleanup Sandbox

**POST** `/api/sandbox/cleanup`

```json
{
  "sessionId": "session-id"
}
```

## 🏗️ Project Structure

```
/
├── app/
│   ├── api/
│   │   ├── chat/           # Chat endpoint
│   │   ├── deploy/         # Deployment endpoint
│   │   └── sandbox/        # Sandbox management
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   └── ChatInterface.tsx   # Main chat UI
├── lib/
│   ├── chatbot/
│   │   └── agent.ts        # Chatbot intelligence
│   ├── communication/
│   │   └── bridge.ts       # Bidirectional communication
│   ├── deployment/
│   │   └── orchestrator.ts # Deployment orchestration
│   ├── integrations/
│   │   ├── github.ts       # GitHub API client
│   │   └── prefect.ts      # Prefect Cloud API client
│   ├── mcp/
│   │   ├── daytona-client.ts # Daytona MCP client
│   │   └── exa-client.ts   # Exa search MCP client
│   ├── sandbox/
│   │   └── orchestrator.ts # Sandbox management
│   └── types.ts            # TypeScript types
├── package.json
├── tsconfig.json
└── README.md
```

## 🔄 How It Works

### 1. Requirements Gathering Phase

The chatbot uses Claude AI to:

- Understand your workflow needs through conversation
- Ask targeted clarifying questions
- Validate technical feasibility
- Build a comprehensive requirements document

### 2. Sandbox Creation Phase

When requirements are complete:

- A Daytona workspace is created
- claude-code is installed in the workspace
- A detailed prompt is generated from the conversation
- The prompt is sent to claude-code

### 3. Build Phase

claude-code in the sandbox:

- Generates the Prefect workflow code
- Creates comprehensive tests
- Writes documentation
- If clarification needed, creates QUESTIONS.md

### 4. Communication Loop

If questions arise:

- Sandbox creates QUESTIONS.md
- Questions are relayed to the chatbot
- User answers through the chat interface
- Answers are sent back to the sandbox
- Build continues

### 5. Deployment Phase

Once build is complete:

- Code is collected from the sandbox
- GitHub repository is created in AutoflowsDotDev
- Code is pushed with proper structure
- GitHub Actions is configured for CI/CD
- Prefect deployment is created
- Workflow is ready to run!

## 🔐 Security Considerations

- All API keys should be stored in environment variables
- Never commit `.env.local` to version control
- Sandbox environments are isolated
- GitHub tokens should have minimal required permissions
- Prefect API keys should be workspace-specific

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

MIT

## 🆘 Troubleshooting

### Sandbox Creation Fails

- Check that Daytona is running
- Verify DAYTONA_API_URL is correct
- Ensure you have sufficient resources

### Deployment Fails

- Verify Prefect Cloud credentials
- Check GitHub token permissions
- Ensure AutoflowsDotDev organization access

### Chatbot Not Responding

- Verify ANTHROPIC_API_KEY is set
- Check API quota limits
- Review browser console for errors

## 📧 Support

For issues and questions:

- GitHub Issues: [Create an issue](https://github.com/AutoflowsDotDev/prefect-workflow-generator/issues)
- Documentation: [View docs](https://github.com/AutoflowsDotDev/prefect-workflow-generator/wiki)

## 🎯 Roadmap

- [ ] Support for multiple workflow frameworks (beyond Prefect)
- [ ] Visual workflow designer
- [ ] Workflow templates library
- [ ] Advanced monitoring and observability
- [ ] Multi-user collaboration
- [ ] Workflow versioning and rollback
- [ ] Cost estimation for workflows
- [ ] Custom MCP tool integration

---

Built with ❤️ using Next.js, Claude AI, Prefect, and MCP
