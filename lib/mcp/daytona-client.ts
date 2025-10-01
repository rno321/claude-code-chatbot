import axios, { AxiosInstance } from "axios";

export interface DaytonaWorkspace {
    id: string;
    name: string;
    target: string;
    status: string;
}

export class DaytonaClient {
    private apiClient: AxiosInstance;
    private apiUrl: string;
    private apiKey: string;

    constructor() {
        this.apiUrl = process.env.DAYTONA_API_URL || "http://localhost:3986";
        this.apiKey = process.env.DAYTONA_API_KEY || "";

        this.apiClient = axios.create({
            baseURL: this.apiUrl,
            headers: {
                "Content-Type": "application/json",
                ...(this.apiKey && { "Authorization": `Bearer ${this.apiKey}` }),
            },
        });
    }

    async connect() {
        // Test connection
        try {
            await this.apiClient.get("/health");
        } catch (error) {
            throw new Error(`Cannot connect to Daytona API at ${this.apiUrl}. Make sure Daytona MCP server is running with: daytona mcp start`);
        }
    }

    async createWorkspace(name: string, repository?: string): Promise<DaytonaWorkspace> {
        try {
            const response = await this.apiClient.post("/sandbox/create", {
                name,
                repository: repository || undefined,
            });
            return response.data;
        } catch (error) {
            throw new Error(`Failed to create workspace: ${error}`);
        }
    }

    async executeInWorkspace(workspaceId: string, command: string) {
        try {
            const response = await this.apiClient.post(`/sandbox/${workspaceId}/exec`, {
                command,
            });
            return {
                content: [{ type: "text" as const, text: response.data.output || response.data.stdout || "" }]
            };
        } catch (error) {
            throw new Error(`Failed to execute command in workspace: ${error}`);
        }
    }

    async writeFile(workspaceId: string, path: string, content: string) {
        try {
            const response = await this.apiClient.post(`/sandbox/${workspaceId}/file`, {
                path,
                content,
            });
            return {
                content: [{ type: "text" as const, text: "File written successfully" }]
            };
        } catch (error) {
            throw new Error(`Failed to write file: ${error}`);
        }
    }

    async readFile(workspaceId: string, path: string) {
        try {
            const response = await this.apiClient.get(`/sandbox/${workspaceId}/file`, {
                params: { path },
            });
            return {
                content: [{ type: "text" as const, text: response.data.content || response.data }]
            };
        } catch (error) {
            throw new Error(`Failed to read file: ${error}`);
        }
    }

    async getWorkspaceStatus(workspaceId: string) {
        try {
            const response = await this.apiClient.get(`/sandbox/${workspaceId}`);
            return response.data;
        } catch (error) {
            throw new Error(`Failed to get workspace status: ${error}`);
        }
    }

    async deleteWorkspace(workspaceId: string) {
        try {
            await this.apiClient.delete(`/sandbox/${workspaceId}`);
        } catch (error) {
            throw new Error(`Failed to delete workspace: ${error}`);
        }
    }

    async disconnect() {
        // No persistent connection to close
    }
}

