import { NextRequest, NextResponse } from "next/server";
import { ChatbotAgent } from "@/lib/chatbot/agent";
import { sandboxOrchestrator } from "@/lib/sandbox/orchestrator";
import { Message } from "@/lib/types";

export async function POST(req: NextRequest) {
    try {
        const { messages } = await req.json();

        if (!messages || !Array.isArray(messages)) {
            return NextResponse.json(
                { error: "Invalid messages format" },
                { status: 400 }
            );
        }

        const userMessage = messages[messages.length - 1].content;
        const history: Message[] = messages.slice(0, -1);

        const agent = new ChatbotAgent();
        const result = await agent.processMessage(userMessage, history);

        // If ready for sandbox, create a session and send the detailed prompt
        let sandboxStatus = undefined;
        if (result.readyForSandbox && result.detailedPrompt) {
            try {
                const session = await sandboxOrchestrator.createSession(result.detailedPrompt);

                // Send the detailed prompt to claude-code in the sandbox
                await sandboxOrchestrator.sendToClaudeCode(
                    session.id,
                    result.detailedPrompt
                );

                sandboxStatus = `Building workflow in sandbox (Session: ${session.id})`;
            } catch (error) {
                console.error("Error creating sandbox:", error);
                sandboxStatus = "Error creating sandbox - will retry";
            }
        }

        return NextResponse.json({
            message: result.response,
            metadata: {
                ...result.metadata,
                sandboxStatus,
            },
        });
    } catch (error) {
        console.error("Error in chat API:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

