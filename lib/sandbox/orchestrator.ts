import { DockerSandboxClient } from "./docker-sandbox";
import { SandboxSession } from "../types";

export class SandboxOrchestrator {
    private sessions: Map<string, SandboxSession> = new Map();

    async createSession(workflowDescription: string): Promise<SandboxSession> {
        const sessionId = `session-${Date.now()}`;
        const sandboxClient = new DockerSandboxClient();

        try {
            await sandboxClient.connect();

            const workspace = await sandboxClient.createWorkspace(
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

            // Create workspace directory structure
            await this.setupWorkspace(sandboxClient, workspace.id);

            session.status = "ready";

            await sandboxClient.disconnect();

            return session;
        } catch (error) {
            console.error("Error creating sandbox session:", error);
            throw error;
        }
    }

    private async setupWorkspace(client: DockerSandboxClient, workspaceId: string) {
        // Create workspace directory structure
        await client.executeInWorkspace(workspaceId, "mkdir -p /workspace/workflow/flows");
        await client.executeInWorkspace(workspaceId, "mkdir -p /workspace/workflow/tasks");
        await client.executeInWorkspace(workspaceId, "mkdir -p /workspace/workflow/tests");
        await client.executeInWorkspace(workspaceId, "mkdir -p /workspace/workflow/.github/workflows");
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

        const sandboxClient = new DockerSandboxClient();
        await sandboxClient.connect();

        try {
            session.status = "building";

            // Create a detailed prompt file
            const detailedPrompt = this.buildDetailedPrompt(prompt);
            await sandboxClient.writeFile(
                session.workspaceId,
                "/workspace/task.md",
                detailedPrompt
            );

            // For now, generate a basic workflow structure
            // In production, this would call Claude API to generate the actual code
            await this.generateWorkflowStructure(sandboxClient, session.workspaceId, detailedPrompt);

            session.status = "completed";

            await sandboxClient.disconnect();

            return "Workflow generated successfully";
        } catch (error) {
            session.status = "error";
            await sandboxClient.disconnect();
            throw error;
        }
    }

    private async generateWorkflowStructure(
        client: DockerSandboxClient,
        workspaceId: string,
        prompt: string
    ) {
        // Generate basic Prefect workflow structure
        // In production, this would use Claude API to generate actual code based on the prompt

        const mainFlow = `from prefect import flow, task
import logging

logger = logging.getLogger(__name__)

@task
def example_task():
    """Example task - replace with actual implementation"""
    logger.info("Executing example task")
    return "Task completed"

@flow(name="generated-workflow")
def main_workflow():
    """
    Auto-generated Prefect workflow
    
    TODO: Implement based on requirements
    """
    logger.info("Starting workflow")
    result = example_task()
    logger.info(f"Workflow completed: {result}")
    return result

if __name__ == "__main__":
    main_workflow()
`;

        const requirements = `prefect>=2.14.0
requests>=2.31.0
pandas>=2.0.0
pytest>=7.4.0
`;

        const readme = `# Auto-Generated Prefect Workflow

## Description

This workflow was automatically generated based on your requirements.

## Installation

\`\`\`bash
pip install -r requirements.txt
\`\`\`

## Usage

\`\`\`bash
python flows/main_flow.py
\`\`\`

## Deployment

\`\`\`bash
prefect deploy
\`\`\`
`;

        const prefectYaml = `name: generated-workflow
prefect-version: 2.14.0

deployments:
  - name: default
    entrypoint: flows/main_flow.py:main_workflow
    work_pool:
      name: default
`;

        // Write files
        await client.writeFile(workspaceId, "/workspace/workflow/flows/main_flow.py", mainFlow);
        await client.writeFile(workspaceId, "/workspace/workflow/requirements.txt", requirements);
        await client.writeFile(workspaceId, "/workspace/workflow/README.md", readme);
        await client.writeFile(workspaceId, "/workspace/workflow/prefect.yaml", prefectYaml);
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

        const sandboxClient = new DockerSandboxClient();
        await sandboxClient.connect();
        await sandboxClient.deleteWorkspace(session.workspaceId);
        await sandboxClient.disconnect();

        this.sessions.delete(sessionId);
    }
}

export const sandboxOrchestrator = new SandboxOrchestrator();

