import { DockerSandboxClient } from "../sandbox/docker-sandbox";
import { ChatbotAgent } from "../chatbot/agent";
import { Message } from "../types";

export interface QuestionResponse {
    question: string;
    answer: string;
}

export class CommunicationBridge {
    private pendingQuestions: Map<string, {
        question: string;
        resolve: (answer: string) => void;
        reject: (error: Error) => void;
    }> = new Map();

    /**
     * Monitors a sandbox session for questions from claude-code
     * Returns questions back to the chatbot for user response
     */
    async monitorSandboxForQuestions(
        workspaceId: string,
        onQuestion: (question: string) => Promise<string>
    ): Promise<void> {
        const sandboxClient = new DockerSandboxClient();
        await sandboxClient.connect();

        try {
            // Check for QUESTIONS.md file
            const questionsFile = await this.checkForQuestionsFile(sandboxClient, workspaceId);

            if (questionsFile) {
                // Parse questions and send to chatbot
                const questions = this.parseQuestions(questionsFile);

                for (const question of questions) {
                    const answer = await onQuestion(question);
                    await this.sendAnswerToSandbox(sandboxClient, workspaceId, question, answer);
                }
            }
        } finally {
            await sandboxClient.disconnect();
        }
    }

    private async checkForQuestionsFile(
        client: DockerSandboxClient,
        workspaceId: string
    ): Promise<string | null> {
        try {
            const result = await client.readFile(workspaceId, "/workspace/QUESTIONS.md");
            return result.content[0].type === "text" ? result.content[0].text : null;
        } catch (error) {
            // File doesn't exist
            return null;
        }
    }

    private parseQuestions(content: string): string[] {
        // Parse markdown file to extract questions
        const lines = content.split("\n");
        const questions: string[] = [];
        let currentQuestion = "";

        for (const line of lines) {
            if (line.startsWith("## ") || line.startsWith("# ")) {
                if (currentQuestion) {
                    questions.push(currentQuestion.trim());
                }
                currentQuestion = line.replace(/^#+\s*/, "");
            } else if (line.trim() && !line.startsWith("---")) {
                currentQuestion += " " + line.trim();
            }
        }

        if (currentQuestion) {
            questions.push(currentQuestion.trim());
        }

        return questions;
    }

    private async sendAnswerToSandbox(
        client: DockerSandboxClient,
        workspaceId: string,
        question: string,
        answer: string
    ): Promise<void> {
        // Create an ANSWERS.md file with the responses
        const answersContent = `# Answers to Questions\n\n## ${question}\n\n${answer}\n\n`;

        await client.writeFile(
            workspaceId,
            "/workspace/ANSWERS.md",
            answersContent
        );

        // Signal to claude-code to continue (by creating a continue flag file)
        await client.writeFile(
            workspaceId,
            "/workspace/.continue",
            "Questions answered, you may proceed"
        );
    }

    /**
     * Streams updates from the sandbox to the chatbot
     */
    async streamSandboxUpdates(
        workspaceId: string,
        onUpdate: (update: string) => void
    ): Promise<void> {
        const sandboxClient = new DockerSandboxClient();
        await sandboxClient.connect();

        try {
            // Read the build log
            const logResult = await sandboxClient.readFile(workspaceId, "/workspace/build.log");

            if (logResult.content[0].type === "text") {
                onUpdate(logResult.content[0].text);
            }
        } catch (error) {
            console.error("Error streaming sandbox updates:", error);
        } finally {
            await sandboxClient.disconnect();
        }
    }

    /**
     * Creates a webhook endpoint for sandbox to call back
     */
    async setupWebhook(sessionId: string, callbackUrl: string): Promise<void> {
        // Store the webhook configuration
        // This would be called by the sandbox when it needs to ask questions
        console.log(`Webhook setup for session ${sessionId}: ${callbackUrl}`);
    }
}

export const communicationBridge = new CommunicationBridge();

