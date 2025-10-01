# Implementation Notes

## Daytona Integration - Important Information

### Current Status

The Daytona MCP server (`daytona mcp start`) is designed for AI assistant integrations (Claude Desktop, Cursor, Windsurf), **not** for programmatic API access.

### The Challenge

- **Daytona MCP Server**: Runs on port 3986, but is meant for stdio-based MCP protocol communication with AI tools
- **No Public REST API**: Daytona doesn't currently expose a REST API for sandbox management
- **MCP npm Package**: The `@daytona/mcp-server` package doesn't exist in npm

### Solutions & Alternatives

#### Option 1: Use Docker Directly (Recommended for MVP)

Instead of Daytona, use Docker containers for sandboxes:

```typescript
// lib/sandbox/docker-sandbox.ts
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export class DockerSandbox {
  async createSandbox(name: string) {
    const { stdout } = await execAsync(
      `docker run -d --name ${name} node:20-alpine tail -f /dev/null`
    );
    return stdout.trim();
  }

  async executeCommand(containerId: string, command: string) {
    const { stdout } = await execAsync(`docker exec ${containerId} ${command}`);
    return stdout;
  }

  async cleanup(containerId: string) {
    await execAsync(`docker rm -f ${containerId}`);
  }
}
```

#### Option 2: Use E2B Sandboxes

E2B provides cloud sandboxes with a proper API:

```bash
npm install @e2b/sdk
```

```typescript
import { Sandbox } from "@e2b/sdk";

const sandbox = await Sandbox.create();
await sandbox.runCode("pip install prefect");
// ... use sandbox
await sandbox.close();
```

#### Option 3: Use Modal

Modal.com provides cloud compute with simple API:

```bash
pip install modal
```

```python
import modal
stub = modal.Stub("prefect-builder")

@stub.function()
def build_workflow(prompt: str):
    # Build workflow
    pass
```

#### Option 4: Mock Sandboxes (Development Only)

For development/demo, mock the sandbox:

```typescript
export class MockSandbox {
  async createWorkspace() {
    return { id: "mock-" + Date.now(), status: "ready" };
  }

  async executeInWorkspace(id: string, cmd: string) {
    // Return mock response
    return { content: [{ type: "text", text: "Mock execution complete" }] };
  }
}
```

### Recommended Approach

**For Production**: Use Docker or E2B
**For MVP/Demo**: Use Docker locally
**For Scale**: Use E2B or Modal

### Implementation Path

1. **Phase 1 (Current)**: Mock sandbox for UI/UX development
2. **Phase 2**: Implement Docker-based sandboxes
3. **Phase 3**: Add E2B or Modal for cloud execution

## Alternative: Simplified Architecture

Instead of complex sandboxing, consider:

### Direct Claude Code Generation

```typescript
// Generate code directly with Claude API
const response = await anthropic.messages.create({
  model: "claude-3-5-sonnet-20241022",
  messages: [
    {
      role: "user",
      content: `Generate a complete Prefect workflow for: ${requirements}`,
    },
  ],
});

// Extract code from response
const workflowCode = extractCode(response.content);

// Push directly to GitHub
await githubClient.pushCode(repoName, [
  { path: "workflow.py", content: workflowCode },
]);
```

**Pros**:

- Simpler architecture
- No sandbox management
- Faster development
- Lower operational complexity

**Cons**:

- No code testing in sandbox
- No iterative development
- No question/answer loop during build

## Current Implementation

The current codebase uses a **hybrid approach**:

1. **Chatbot**: Fully functional with Claude API ✅
2. **Sandbox**: Abstracted interface, ready for implementation ⚠️
3. **Deployment**: Fully functional with GitHub + Prefect ✅

### To Complete Sandbox Integration

Choose one implementation:

```typescript
// lib/sandbox/implementations/
├── docker-sandbox.ts      // Docker-based (recommended for local)
├── e2b-sandbox.ts         // E2B cloud sandboxes
├── modal-sandbox.ts       // Modal compute
└── mock-sandbox.ts        // Development/demo

// Update orchestrator to use chosen implementation
import { DockerSandbox } from './implementations/docker-sandbox';
```

## Docker Implementation Example

```typescript
// lib/sandbox/implementations/docker-sandbox.ts
import { exec } from "child_process";
import { promisify } from "util";
import { writeFile, readFile } from "fs/promises";
import path from "path";

const execAsync = promisify(exec);

export class DockerSandbox {
  async createWorkspace(name: string) {
    // Create container with Python
    const { stdout: containerId } = await execAsync(
      `docker run -d --name workflow-${name} python:3.10-slim tail -f /dev/null`
    );

    // Install Prefect
    await execAsync(`docker exec ${containerId.trim()} pip install prefect`);

    return {
      id: containerId.trim(),
      workspaceId: containerId.trim(),
      status: "ready",
    };
  }

  async executeInWorkspace(workspaceId: string, command: string) {
    const { stdout, stderr } = await execAsync(
      `docker exec ${workspaceId} sh -c "${command}"`
    );

    return {
      content: [
        {
          type: "text" as const,
          text: stdout || stderr,
        },
      ],
    };
  }

  async writeFile(workspaceId: string, filePath: string, content: string) {
    // Write to temp file
    const tempFile = `/tmp/${Date.now()}-${path.basename(filePath)}`;
    await writeFile(tempFile, content);

    // Copy to container
    await execAsync(`docker cp ${tempFile} ${workspaceId}:${filePath}`);

    return {
      content: [
        {
          type: "text" as const,
          text: "File written",
        },
      ],
    };
  }

  async readFile(workspaceId: string, filePath: string) {
    const tempFile = `/tmp/${Date.now()}-read`;

    // Copy from container
    await execAsync(`docker cp ${workspaceId}:${filePath} ${tempFile}`);

    // Read file
    const content = await readFile(tempFile, "utf-8");

    return {
      content: [
        {
          type: "text" as const,
          text: content,
        },
      ],
    };
  }

  async deleteWorkspace(workspaceId: string) {
    await execAsync(`docker rm -f ${workspaceId}`);
  }
}
```

## Next Steps

1. **Choose Implementation**: Docker, E2B, Modal, or Mock
2. **Update DaytonaClient**: Replace with chosen implementation
3. **Update Documentation**: Reflect actual sandbox solution
4. **Test End-to-End**: Verify complete workflow

## Documentation Updates Needed

- [ ] Update README.md with actual sandbox solution
- [ ] Remove Daytona-specific instructions
- [ ] Add Docker/E2B setup instructions
- [ ] Update architecture diagrams
- [ ] Clarify requirements

---

**Current Recommendation**: Implement Docker-based sandboxes for local development, with option to upgrade to E2B for cloud deployment.
