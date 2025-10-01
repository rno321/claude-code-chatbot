import { DaytonaClient } from "../mcp/daytona-client";
import { SandboxSession } from "../types";

export class SandboxOrchestrator {
    private sessions: Map<string, SandboxSession> = new Map();

    async createSession(workflowDescription: string): Promise<SandboxSession> {
        const sessionId = `session-${Date.now()}`;
        const daytonaClient = new DaytonaClient();

        try {
            await daytonaClient.connect();

            const workspace = await daytonaClient.createWorkspace(
                `workflow-${sessionId}`,
                undefined
            );

            const session: SandboxSession = {
                id: sessionId,
                workspaceId: workspace.id,
                status: "initializing",
                messages: [],
            };

            this.sessions.set(sessionId, session);

            // Install claude-code in the workspace
            await this.installClaudeCode(daytonaClient, workspace.id);

            session.status = "ready";

            await daytonaClient.disconnect();

            return session;
        } catch (error) {
            console.error("Error creating sandbox session:", error);
            throw error;
        }
    }

    private async installClaudeCode(client: DaytonaClient, workspaceId: string) {
        // Install Node.js and claude-code
        await client.executeInWorkspace(workspaceId, "curl -fsSL https://deb.nodesource.com/setup_20.x | bash -");
        await client.executeInWorkspace(workspaceId, "apt-get install -y nodejs");
        await client.executeInWorkspace(workspaceId, "npm install -g @anthropic-ai/claude-code");
    }

    async sendToClaudeCode(
        sessionId: string,
        prompt: string,
        questionCallback?: (question: string) => Promise<string>
    ): Promise<string> {
        const session = this.sessions.get(sessionId);
        if (!session) {
            throw new Error("Session not found");
        }

        const daytonaClient = new DaytonaClient();
        await daytonaClient.connect();

        try {
            session.status = "building";

            // Create a detailed prompt file for claude-code
            const detailedPrompt = this.buildDetailedPrompt(prompt);
            await daytonaClient.writeFile(
                session.workspaceId,
                "/workspace/task.md",
                detailedPrompt
            );

            // Execute claude-code with the task
            const result = await daytonaClient.executeInWorkspace(
                session.workspaceId,
                `claude-code --task-file /workspace/task.md --output /workspace/workflow`
            );

            session.status = "completed";

            await daytonaClient.disconnect();

            return result.content[0].text;
        } catch (error) {
            session.status = "error";
            await daytonaClient.disconnect();
            throw error;
        }
    }

    private buildDetailedPrompt(userPrompt: string): string {
        return `# Prefect Workflow Generation Task

## User Requirements
${userPrompt}

## Technical Requirements

### 1. Project Setup
- Create a new Prefect workflow project
- Use Python 3.10+
- Include proper dependency management (requirements.txt or pyproject.toml)
- Follow Prefect best practices

### 2. Workflow Structure
- Use Prefect 2.x or 3.x syntax
- Implement proper error handling
- Add logging for debugging
- Include retry logic where appropriate
- Use appropriate task runners if needed

### 3. Code Quality
- Follow PEP 8 style guidelines
- Include docstrings for all functions and flows
- Add type hints
- Implement proper validation

### 4. Testing
- Create unit tests for tasks
- Create integration tests for the flow
- Ensure all tests pass

### 5. Deployment
- Create a deployment configuration
- Include GitHub Actions workflow for CI/CD
- Prepare for deployment to Prefect Cloud

### 6. Documentation
- Create a comprehensive README.md
- Document all configuration options
- Include usage examples
- Add troubleshooting guide

## Output Structure
Please create the following structure:
\`\`\`
/workspace/workflow/
├── flows/
│   └── main_flow.py
├── tasks/
│   └── (task files)
├── tests/
│   ├── test_tasks.py
│   └── test_flows.py
├── .github/
│   └── workflows/
│       └── deploy.yml
├── requirements.txt
├── prefect.yaml
└── README.md
\`\`\`

## Important Notes
- Target GitHub organization: AutoflowsDotDev
- Deploy to: Prefect Cloud
- If you need clarification, create a QUESTIONS.md file with your questions
`;
    }

    async getSessionStatus(sessionId: string): Promise<SandboxSession | null> {
        return this.sessions.get(sessionId) || null;
    }

    async cleanupSession(sessionId: string) {
        const session = this.sessions.get(sessionId);
        if (!session) return;

        const daytonaClient = new DaytonaClient();
        await daytonaClient.connect();
        await daytonaClient.deleteWorkspace(session.workspaceId);
        await daytonaClient.disconnect();

        this.sessions.delete(sessionId);
    }
}

export const sandboxOrchestrator = new SandboxOrchestrator();

