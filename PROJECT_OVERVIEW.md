# Prefect Workflow Generator - Project Overview

## 🎯 Project Goal

Create an AI-powered platform that generates, tests, and deploys Prefect workflows through natural language conversations. Users describe their automation needs in plain English, and the system builds production-ready workflows automatically.

## 🏗️ Complete Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      USER INTERFACE                          │
│  Next.js App - Modern chat interface for conversations      │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                   CHATBOT AGENT                              │
│  Claude 3.5 Sonnet - Gathers requirements & asks questions  │
│  - Validates workflow feasibility                           │
│  - Builds comprehensive context                             │
│  - Determines readiness for implementation                  │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                 MCP TOOL INTEGRATION                         │
│  ┌────────────────────┐    ┌────────────────────┐          │
│  │   Exa Search MCP   │    │   Daytona MCP      │          │
│  │  Code & Web Search │    │  Sandbox Manager   │          │
│  └────────────────────┘    └────────────────────┘          │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              SANDBOX ORCHESTRATION                           │
│  Daytona Workspace with claude-code installed               │
│  - Isolated development environment                         │
│  - Automated code generation                                │
│  - Built-in testing                                         │
│  - Question/answer pipeline back to user                    │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│           BIDIRECTIONAL COMMUNICATION                        │
│  Enables sandbox to ask clarification questions             │
│  - Sandbox creates QUESTIONS.md                             │
│  - Bridge relays to chatbot                                 │
│  - User answers via chat                                    │
│  - Answers sent back to sandbox                             │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│            DEPLOYMENT ORCHESTRATION                          │
│  Manages the entire deployment pipeline                     │
│  1. Collect code from sandbox                               │
│  2. Create GitHub repository (AutoflowsDotDev org)          │
│  3. Push code with proper structure                         │
│  4. Setup GitHub Actions for CI/CD                          │
│  5. Create Prefect Cloud deployment                         │
│  6. Monitor deployment status                               │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                  FINAL OUTPUTS                               │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │   GitHub Repo    │  │  Prefect Cloud   │                │
│  │  AutoflowsDotDev │  │   Deployment     │                │
│  │  - Source code   │  │  - Live workflow │                │
│  │  - Tests         │  │  - Scheduled run │                │
│  │  - CI/CD         │  │  - Monitoring    │                │
│  │  - Docs          │  │                  │                │
│  └──────────────────┘  └──────────────────┘                │
└─────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
claude-code-chatbot/
├── 📱 FRONTEND
│   ├── app/
│   │   ├── page.tsx                 # Main landing page
│   │   ├── layout.tsx               # App layout
│   │   ├── globals.css              # Global styles
│   │   └── api/                     # API routes
│   │       ├── chat/                # Chat endpoint
│   │       ├── deploy/              # Deployment endpoint
│   │       └── sandbox/             # Sandbox management
│   │           ├── status/          # Get sandbox status
│   │           ├── cleanup/         # Cleanup sandbox
│   │           └── question/        # Handle sandbox questions
│   └── components/
│       └── ChatInterface.tsx        # Main chat UI component
│
├── 🧠 CORE LOGIC
│   └── lib/
│       ├── chatbot/
│       │   └── agent.ts             # AI chatbot intelligence
│       ├── mcp/
│       │   ├── exa-client.ts        # Exa search MCP client
│       │   └── daytona-client.ts    # Daytona sandbox MCP client
│       ├── sandbox/
│       │   └── orchestrator.ts      # Sandbox session management
│       ├── communication/
│       │   └── bridge.ts            # Bidirectional communication
│       ├── deployment/
│       │   └── orchestrator.ts      # Deployment pipeline
│       ├── integrations/
│       │   ├── prefect.ts           # Prefect Cloud API
│       │   └── github.ts            # GitHub API
│       ├── types.ts                 # TypeScript type definitions
│       └── utils.ts                 # Utility functions
│
├── ⚙️ CONFIGURATION
│   ├── package.json                 # Dependencies & scripts
│   ├── tsconfig.json                # TypeScript configuration
│   ├── next.config.mjs              # Next.js configuration
│   ├── tailwind.config.ts           # Tailwind CSS config
│   ├── postcss.config.mjs           # PostCSS config
│   ├── .eslintrc.json               # ESLint rules
│   ├── .gitignore                   # Git ignore rules
│   ├── Dockerfile                   # Docker container config
│   ├── docker-compose.yml           # Docker Compose setup
│   └── .dockerignore                # Docker ignore rules
│
├── 🔧 SCRIPTS
│   └── scripts/
│       ├── setup.sh                 # Automated setup script
│       └── check-env.js             # Environment validator
│
└── 📚 DOCUMENTATION
    ├── README.md                    # Main documentation
    ├── QUICKSTART.md                # 5-minute quick start
    ├── SETUP.md                     # Detailed setup guide
    ├── ARCHITECTURE.md              # Technical architecture
    ├── CONTRIBUTING.md              # Contribution guidelines
    ├── PROJECT_OVERVIEW.md          # This file
    └── LICENSE                      # MIT license
```

## 🔑 Key Features

### 1. Intelligent Conversation

- Natural language workflow design
- Smart clarifying questions
- Context-aware responses
- Requirement validation

### 2. Automated Code Generation

- Uses claude-code in isolated sandboxes
- Production-ready Python code
- Comprehensive test suites
- Complete documentation

### 3. Bidirectional Communication

- Sandbox can ask questions
- Real-time status updates
- Progress monitoring
- Error reporting

### 4. Seamless Deployment

- Automatic GitHub repository creation
- CI/CD with GitHub Actions
- Prefect Cloud integration
- One-click deployment

### 5. Enterprise-Ready

- Comprehensive error handling
- Retry logic with backoff
- Security best practices
- Scalable architecture

## 🛠️ Technology Stack

| Layer         | Technology                       | Purpose                     |
| ------------- | -------------------------------- | --------------------------- |
| **Frontend**  | Next.js 14, React 18, TypeScript | Modern web interface        |
| **Styling**   | Tailwind CSS, Lucide Icons       | Beautiful, responsive UI    |
| **AI**        | Claude 3.5 Sonnet (Anthropic)    | Intelligent chatbot         |
| **MCP Tools** | Exa MCP, Daytona MCP             | Code search & sandboxes     |
| **Code Gen**  | claude-code                      | Automated workflow creation |
| **Workflows** | Prefect Cloud                    | Workflow orchestration      |
| **VCS**       | GitHub, Octokit                  | Version control & CI/CD     |
| **Container** | Docker, Docker Compose           | Containerization            |
| **Runtime**   | Node.js 20+                      | Server runtime              |

## 📊 User Journey

### Phase 1: Discovery (2-5 minutes)

1. User opens the chat interface
2. Describes workflow in plain English
3. AI asks clarifying questions
4. User provides additional details
5. AI validates feasibility

### Phase 2: Design (1-3 minutes)

1. AI summarizes the workflow design
2. Confirms all requirements
3. Gets user approval to proceed
4. Generates detailed technical prompt

### Phase 3: Build (3-10 minutes)

1. Sandbox workspace created
2. claude-code installed
3. Detailed prompt sent
4. Code generation begins
5. If questions arise, user is asked
6. Tests are created and run

### Phase 4: Deploy (1-2 minutes)

1. Code collected from sandbox
2. GitHub repository created
3. Code pushed with structure
4. GitHub Actions configured
5. Prefect deployment created
6. Workflow ready to run!

### Total Time: ~7-20 minutes

(vs. hours of manual development)

## 🔐 Security Features

- ✅ Environment-based API key management
- ✅ No hardcoded credentials
- ✅ Isolated sandbox environments
- ✅ Organization-scoped GitHub access
- ✅ Workspace-scoped Prefect access
- ✅ Automatic sandbox cleanup
- ✅ Input validation and sanitization

## 📈 Scalability Path

### Current (MVP)

- Single-server deployment
- In-memory session storage
- Sequential workflow processing

### Phase 2

- Redis for session management
- Job queue for async processing
- Horizontal scaling of Next.js

### Phase 3

- Microservices architecture
- Kubernetes orchestration
- Multi-region deployment
- Advanced monitoring & analytics

## 🎯 Use Cases

### Data Engineering

- ETL pipelines
- Data synchronization
- Database backups
- Data quality checks

### DevOps

- Infrastructure monitoring
- Log aggregation
- Deployment automation
- Health checks

### Business Operations

- Report generation
- Email automation
- CRM integration
- Analytics dashboards

### Integration

- API polling
- Webhook handlers
- Data migration
- Third-party sync

## 🚀 Getting Started

Choose your path:

**5-Minute Quick Start**
→ See [QUICKSTART.md](./QUICKSTART.md)

**Detailed Setup**
→ See [SETUP.md](./SETUP.md)

**Understand the System**
→ See [ARCHITECTURE.md](./ARCHITECTURE.md)

**Want to Contribute?**
→ See [CONTRIBUTING.md](./CONTRIBUTING.md)

## 📞 Support & Resources

- **Documentation**: This repository
- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Prefect Docs**: https://docs.prefect.io
- **Claude AI**: https://www.anthropic.com/claude
- **MCP Protocol**: https://modelcontextprotocol.io

## 🎉 Success Metrics

The platform is successful when:

- ✅ Non-technical users can create workflows
- ✅ Generated code is production-ready
- ✅ Time to deployment < 20 minutes
- ✅ Workflows run reliably in Prefect Cloud
- ✅ Users can iterate and improve workflows

## 🗺️ Roadmap

### Current (v0.1.0)

- ✅ Basic chatbot interface
- ✅ Claude integration
- ✅ MCP tools (Exa, Daytona)
- ✅ Sandbox orchestration
- ✅ GitHub integration
- ✅ Prefect Cloud deployment

### Next (v0.2.0)

- [ ] Workflow templates library
- [ ] Visual workflow preview
- [ ] Enhanced monitoring
- [ ] Multi-user support
- [ ] Workflow versioning

### Future (v1.0.0)

- [ ] Visual workflow designer
- [ ] Custom MCP tool integration
- [ ] Advanced scheduling options
- [ ] Cost estimation
- [ ] Team collaboration
- [ ] Workflow marketplace

## 💡 Key Innovations

1. **Conversational Workflow Design** - First platform to use natural language for Prefect workflows
2. **Bidirectional Sandbox Communication** - Unique Q&A pipeline between sandbox and user
3. **End-to-End Automation** - Complete flow from conversation to deployed workflow
4. **MCP Integration** - Leverages Model Context Protocol for extensibility
5. **Production-Ready Output** - Generates enterprise-grade code with tests and docs

## 🏆 Credits

Built with:

- Next.js by Vercel
- Claude by Anthropic
- Prefect by Prefect Technologies
- Daytona by Daytona
- Model Context Protocol

## 📄 License

MIT License - see [LICENSE](./LICENSE)

---

**Ready to revolutionize workflow automation?** 🚀

Start here: [QUICKSTART.md](./QUICKSTART.md)
