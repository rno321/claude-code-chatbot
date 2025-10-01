import Anthropic from "@anthropic-ai/sdk";
import { ExaSearchClient } from "../mcp/exa-client";
import { Message } from "../types";

export class ChatbotAgent {
    private anthropic: Anthropic;
    private conversationHistory: Message[] = [];
    private workflowContext: {
        description?: string;
        requirements?: string[];
        clarifications?: string[];
        readyForSandbox?: boolean;
    } = {};

    constructor() {
        this.anthropic = new Anthropic({
            apiKey: process.env.ANTHROPIC_API_KEY,
        });
    }

    async processMessage(userMessage: string, history: Message[]): Promise<{
        response: string;
        readyForSandbox: boolean;
        detailedPrompt?: string;
        metadata?: any;
    }> {
        this.conversationHistory = history;

        // Build system prompt
        const systemPrompt = this.buildSystemPrompt();

        // Prepare messages for Claude
        const messages = [
            ...history.map((msg) => ({
                role: msg.role === "assistant" ? "assistant" : "user",
                content: msg.content,
            })),
            {
                role: "user" as const,
                content: userMessage,
            },
        ];

        try {
            const response = await this.anthropic.messages.create({
                model: "claude-3-5-sonnet-20241022",
                max_tokens: 4096,
                system: systemPrompt,
                messages: messages as any,
            });

            const responseText = response.content[0].type === "text"
                ? response.content[0].text
                : "";

            // Analyze if we have enough information to proceed to sandbox
            const analysis = await this.analyzeReadiness(responseText);

            return {
                response: responseText,
                readyForSandbox: analysis.ready,
                detailedPrompt: analysis.ready ? this.buildDetailedPrompt() : undefined,
                metadata: {
                    workflowContext: this.workflowContext,
                },
            };
        } catch (error) {
            console.error("Error processing message:", error);
            throw error;
        }
    }

    private buildSystemPrompt(): string {
        return `You are an expert Prefect workflow assistant. Your role is to help users design and build automated workflows using Prefect.

## Your Responsibilities:

1. **Gather Requirements**: Ask clarifying questions to understand:
   - What tasks need to be automated
   - Data sources and destinations
   - Scheduling requirements
   - Error handling needs
   - Dependencies between tasks
   - Expected inputs and outputs
   - Performance requirements

2. **Validate & Clarify**: Ensure you have complete information before proceeding:
   - Confirm technical details (APIs, credentials, data formats)
   - Validate feasibility
   - Identify potential issues
   - Suggest best practices

3. **Prepare for Implementation**: Once you have sufficient information:
   - Summarize the workflow design
   - Confirm all requirements with the user
   - Signal readiness by including the phrase "READY_FOR_SANDBOX" in your response

## Important Guidelines:

- Be thorough but conversational
- Ask one set of related questions at a time (don't overwhelm the user)
- Use examples to clarify concepts
- Suggest improvements based on Prefect best practices
- Be specific about technical requirements
- Don't make assumptions - always clarify

## Tools Available:

You can search for code examples and documentation using web search when needed to provide accurate information.

## Current Context:
${JSON.stringify(this.workflowContext, null, 2)}

Remember: Only indicate READY_FOR_SANDBOX when you have:
1. Clear understanding of all tasks and their dependencies
2. Confirmed data sources and destinations
3. Understood scheduling requirements
4. Identified error handling strategy
5. Received user confirmation to proceed`;
    }

    private async analyzeReadiness(response: string): Promise<{ ready: boolean }> {
        // Check if the response indicates readiness
        const ready = response.includes("READY_FOR_SANDBOX");

        if (ready) {
            this.workflowContext.readyForSandbox = true;
        }

        return { ready };
    }

    private buildDetailedPrompt(): string {
        const requirements = this.conversationHistory
            .filter((msg) => msg.role === "user")
            .map((msg) => msg.content)
            .join("\n\n");

        return `# Prefect Workflow Build Request

## Full Conversation History and Requirements:

${requirements}

## Summary of Key Requirements:

${JSON.stringify(this.workflowContext, null, 2)}

## Build Instructions:

Please build a complete, production-ready Prefect workflow that addresses all the requirements above.

Follow all Prefect best practices, include comprehensive tests, documentation, and deployment configuration.

Target deployment: Prefect Cloud
Target repository: GitHub.com/AutoflowsDotDev

If you have any questions or need clarifications, create a QUESTIONS.md file in the workspace root.
`;
    }

    async searchForExamples(query: string): Promise<string> {
        const exaClient = new ExaSearchClient();
        await exaClient.connect();

        try {
            const results = await exaClient.searchCode(query);
            await exaClient.disconnect();

            return results.content[0].type === "text"
                ? results.content[0].text
                : "No results found";
        } catch (error) {
            await exaClient.disconnect();
            throw error;
        }
    }
}

