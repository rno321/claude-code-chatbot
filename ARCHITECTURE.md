# Architecture Documentation

## Overview

The Prefect Workflow Generator is a sophisticated platform that combines multiple technologies to automate workflow creation from natural language descriptions.

## System Components

### 1. Frontend Layer (Next.js)

**Location**: `/app`, `/components`

**Responsibilities**:

- Render the chat interface
- Handle user interactions
- Display workflow build progress
- Show deployment results

**Key Files**:

- `app/page.tsx` - Main landing page
- `components/ChatInterface.tsx` - Chat UI component
- `app/globals.css` - Styling

**Technology**: React 18, Next.js 14, Tailwind CSS

### 2. API Layer

**Location**: `/app/api`

**Endpoints**:

#### `/api/chat` (POST)

- Processes user messages
- Interfaces with Chatbot Agent
- Triggers sandbox creation when ready
- Returns AI responses

#### `/api/sandbox/status` (GET)

- Retrieves sandbox session status
- Returns build progress

#### `/api/sandbox/question` (POST)

- Receives questions from sandbox
- Webhook for bidirectional communication

#### `/api/sandbox/cleanup` (POST)

- Cleans up completed sandbox sessions
- Deletes Daytona workspaces

#### `/api/deploy` (POST)

- Orchestrates final deployment
- Pushes to GitHub
- Creates Prefect deployment

### 3. Chatbot Agent

**Location**: `/lib/chatbot/agent.ts`

**Responsibilities**:

- Process user messages using Claude AI
- Ask clarifying questions
- Build context about workflow requirements
- Determine when enough information is gathered
- Generate detailed prompts for claude-code

**Key Methods**:

- `processMessage()` - Main message handler
- `analyzeReadiness()` - Determines if ready for sandbox
- `buildDetailedPrompt()` - Creates comprehensive prompt

**AI Model**: Claude 3.5 Sonnet

### 4. MCP Clients

#### Exa Search Client

**Location**: `/lib/mcp/exa-client.ts`

**Purpose**: Search for code examples and documentation

**Methods**:

- `searchCode()` - Search GitHub and code repositories
- `searchWeb()` - General web search

#### Daytona Client

**Location**: `/lib/mcp/daytona-client.ts`

**Purpose**: Manage sandbox workspaces

**Methods**:

- `createWorkspace()` - Create isolated development environment
- `executeInWorkspace()` - Run commands in workspace
- `writeFile()` - Write files to workspace
- `readFile()` - Read files from workspace
- `deleteWorkspace()` - Cleanup workspace

### 5. Sandbox Orchestrator

**Location**: `/lib/sandbox/orchestrator.ts`

**Responsibilities**:

- Create and manage sandbox sessions
- Install claude-code in sandbox
- Send prompts to claude-code
- Monitor build progress
- Handle cleanup

**Key Methods**:

- `createSession()` - Initialize new sandbox
- `sendToClaudeCode()` - Send build instructions
- `buildDetailedPrompt()` - Generate structured prompt
- `cleanupSession()` - Remove sandbox

### 6. Communication Bridge

**Location**: `/lib/communication/bridge.ts`

**Purpose**: Enable bidirectional communication between sandbox and chatbot

**How It Works**:

1. Sandbox creates `QUESTIONS.md` when clarification needed
2. Bridge monitors for this file
3. Questions are sent to chatbot
4. User answers via chat interface
5. Bridge writes answers to `ANSWERS.md`
6. Creates `.continue` flag file
7. claude-code resumes work

**Key Methods**:

- `monitorSandboxForQuestions()` - Poll for questions
- `streamSandboxUpdates()` - Stream build logs
- `setupWebhook()` - Configure callback endpoint

### 7. Integration Layer

#### Prefect Client

**Location**: `/lib/integrations/prefect.ts`

**Purpose**: Interact with Prefect Cloud API

**Methods**:

- `createDeployment()` - Create Prefect deployment
- `listDeployments()` - List existing deployments
- `runDeployment()` - Trigger workflow run
- `getFlowRunStatus()` - Check run status

#### GitHub Client

**Location**: `/lib/integrations/github.ts`

**Purpose**: Interact with GitHub API

**Methods**:

- `createRepository()` - Create new repo in AutoflowsDotDev
- `pushCode()` - Push workflow files to repo
- `setupGitHubActions()` - Configure CI/CD

### 8. Deployment Orchestrator

**Location**: `/lib/deployment/orchestrator.ts`

**Responsibilities**:

- Coordinate the entire deployment process
- Collect files from sandbox
- Create GitHub repository
- Push code to GitHub
- Set up GitHub Actions
- Create Prefect deployment
- Monitor deployment status

**Deployment Flow**:

```
Sandbox → Collect Files → GitHub Repo → Push Code → Setup CI/CD → Prefect Deployment
```

## Data Flow

### Workflow Creation Flow

```
1. User Input
   ↓
2. Chatbot Agent (Claude AI)
   ↓ (asks questions)
3. User Answers
   ↓ (until READY_FOR_SANDBOX)
4. Create Sandbox (Daytona)
   ↓
5. Install claude-code
   ↓
6. Send Detailed Prompt
   ↓
7. claude-code Builds Workflow
   ↓ (if questions)
8. Communication Bridge ←→ User
   ↓ (when complete)
9. Collect Files
   ↓
10. Create GitHub Repo
    ↓
11. Push Code
    ↓
12. Create Prefect Deployment
    ↓
13. Done! ✅
```

### Communication Flow (When Sandbox Has Questions)

```
1. claude-code creates QUESTIONS.md
   ↓
2. Bridge detects file
   ↓
3. Parse questions
   ↓
4. Send to chatbot
   ↓
5. Display to user
   ↓
6. User answers
   ↓
7. Bridge writes ANSWERS.md
   ↓
8. Bridge creates .continue flag
   ↓
9. claude-code resumes
```

## Technology Stack

### Frontend

- **Framework**: Next.js 14 (React 18)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Language**: TypeScript

### Backend

- **Runtime**: Node.js 20+
- **API**: Next.js API Routes
- **HTTP Client**: Axios

### AI & MCP

- **Primary AI**: Claude 3.5 Sonnet (Anthropic)
- **MCP SDK**: @modelcontextprotocol/sdk
- **Search**: Exa MCP Server
- **Sandbox**: Daytona MCP Server
- **Code Generation**: claude-code (in sandbox)

### Integrations

- **Version Control**: GitHub (Octokit)
- **Workflow Platform**: Prefect Cloud
- **Sandbox**: Daytona

## Security Architecture

### API Key Management

- All keys stored in environment variables
- Never exposed to client
- Separate keys for different services

### Sandbox Isolation

- Each workflow build gets isolated workspace
- Workspaces are ephemeral
- Cleaned up after deployment

### GitHub Security

- Token with minimal required permissions
- Organization-scoped access
- All repos created in AutoflowsDotDev org

### Prefect Security

- Workspace-scoped API keys
- Deployments isolated to specific workspace

## Scalability Considerations

### Current Limitations

- Single-server deployment
- No persistent session storage
- Sequential sandbox creation

### Future Improvements

- **Queue System**: Redis or RabbitMQ for job queue
- **Session Store**: PostgreSQL or MongoDB for persistence
- **Horizontal Scaling**: Multiple Next.js instances
- **Caching**: Redis for frequently accessed data
- **Monitoring**: Prometheus + Grafana
- **Logging**: Structured logging with ELK stack

## Performance Optimization

### Client-Side

- React component memoization
- Lazy loading of heavy components
- Optimistic UI updates

### Server-Side

- Parallel MCP tool calls where possible
- Streaming responses for long operations
- Connection pooling for external APIs

### Sandbox

- Workspace reuse when possible
- Parallel file operations
- Incremental builds

## Error Handling

### Levels of Error Handling

1. **Client-Side**

   - User-friendly error messages
   - Retry mechanisms
   - Fallback UI

2. **API Layer**

   - Try-catch blocks
   - Proper HTTP status codes
   - Error logging

3. **MCP Layer**

   - Connection retry logic
   - Graceful degradation
   - Timeout handling

4. **Integration Layer**
   - API-specific error handling
   - Rate limit management
   - Circuit breakers

## Monitoring & Observability

### Logging

- Console logs for development
- Structured logging for production
- Different log levels (debug, info, warn, error)

### Metrics to Track

- Workflow creation success rate
- Average time to deployment
- Sandbox creation time
- API response times
- Error rates by component

### Recommended Tools

- **Application**: Vercel Analytics
- **APIs**: Datadog or New Relic
- **Errors**: Sentry
- **Logs**: Logtail or Papertrail

## Testing Strategy

### Unit Tests

- Component testing (React Testing Library)
- Function testing (Jest)
- API route testing

### Integration Tests

- MCP tool integration
- API endpoint testing
- End-to-end workflow creation

### Manual Testing Checklist

- [ ] Create simple workflow
- [ ] Create complex workflow with dependencies
- [ ] Test error handling
- [ ] Test question/answer flow
- [ ] Verify GitHub integration
- [ ] Verify Prefect deployment
- [ ] Test cleanup process

## Deployment Architecture

### Development

```
Local Machine
├── Next.js Dev Server (port 3000)
├── Daytona Server (port 3986)
└── MCP Servers (spawned on demand)
```

### Production

```
Vercel
├── Next.js App (serverless functions)
└── API Routes (edge functions)

External Services
├── Daytona (self-hosted or cloud)
├── Prefect Cloud
├── GitHub
└── Anthropic API
```

## Future Architecture Enhancements

1. **Microservices**: Split into separate services
2. **Event-Driven**: Use events for async operations
3. **Multi-Tenancy**: Support multiple organizations
4. **Workflow Templates**: Pre-built workflow library
5. **Visual Designer**: Drag-and-drop workflow builder
6. **Advanced Monitoring**: Real-time metrics dashboard
7. **Cost Tracking**: Monitor API usage and costs
8. **Webhook Support**: Custom integrations
