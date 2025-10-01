import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

export interface DaytonaWorkspace {
    id: string;
    name: string;
    target: string;
    status: string;
}

export class DaytonaClient {
    private client: Client | null = null;
    private transport: StdioClientTransport | null = null;

    async connect() {
        this.transport = new StdioClientTransport({
            command: "npx",
            args: ["-y", "@daytona/mcp-server"],
            env: {
                ...process.env,
                DAYTONA_API_URL: process.env.DAYTONA_API_URL || "http://localhost:3986",
                DAYTONA_API_KEY: process.env.DAYTONA_API_KEY || "",
            },
        });

        this.client = new Client(
            {
                name: "prefect-workflow-generator",
                version: "1.0.0",
            },
            {
                capabilities: {},
            }
        );

        await this.client.connect(this.transport);
    }

    async createWorkspace(name: string, repository?: string): Promise<DaytonaWorkspace> {
        if (!this.client) {
            throw new Error("Client not connected");
        }

        const result = await this.client.callTool({
            name: "create_workspace",
            arguments: {
                name,
                repository: repository || "blank",
            },
        });

        return JSON.parse(result.content[0].text);
    }

    async executeInWorkspace(workspaceId: string, command: string) {
        if (!this.client) {
            throw new Error("Client not connected");
        }

        const result = await this.client.callTool({
            name: "execute_command",
            arguments: {
                workspaceId,
                command,
            },
        });

        return result;
    }

    async writeFile(workspaceId: string, path: string, content: string) {
        if (!this.client) {
            throw new Error("Client not connected");
        }

        const result = await this.client.callTool({
            name: "write_file",
            arguments: {
                workspaceId,
                path,
                content,
            },
        });

        return result;
    }

    async readFile(workspaceId: string, path: string) {
        if (!this.client) {
            throw new Error("Client not connected");
        }

        const result = await this.client.callTool({
            name: "read_file",
            arguments: {
                workspaceId,
                path,
            },
        });

        return result;
    }

    async getWorkspaceStatus(workspaceId: string) {
        if (!this.client) {
            throw new Error("Client not connected");
        }

        const result = await this.client.callTool({
            name: "get_workspace",
            arguments: {
                workspaceId,
            },
        });

        return JSON.parse(result.content[0].text);
    }

    async deleteWorkspace(workspaceId: string) {
        if (!this.client) {
            throw new Error("Client not connected");
        }

        await this.client.callTool({
            name: "delete_workspace",
            arguments: {
                workspaceId,
            },
        });
    }

    async disconnect() {
        if (this.client) {
            await this.client.close();
        }
    }
}

