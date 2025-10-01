import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

export class ExaSearchClient {
    private client: Client | null = null;
    private transport: StdioClientTransport | null = null;

    async connect() {
        this.transport = new StdioClientTransport({
            command: "npx",
            args: ["-y", "@modelcontextprotocol/server-exa"],
            env: {
                ...process.env,
                EXA_API_KEY: process.env.EXA_API_KEY || "",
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

    async searchCode(query: string, options?: { numResults?: number }) {
        if (!this.client) {
            throw new Error("Client not connected");
        }

        const result = await this.client.callTool({
            name: "exa_search",
            arguments: {
                query,
                type: "keyword",
                category: "github",
                numResults: options?.numResults || 5,
            },
        });

        return result;
    }

    async searchWeb(query: string, options?: { numResults?: number }) {
        if (!this.client) {
            throw new Error("Client not connected");
        }

        const result = await this.client.callTool({
            name: "exa_search",
            arguments: {
                query,
                type: "neural",
                numResults: options?.numResults || 5,
            },
        });

        return result;
    }

    async disconnect() {
        if (this.client) {
            await this.client.close();
        }
    }
}

