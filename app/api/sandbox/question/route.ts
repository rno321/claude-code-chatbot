import { NextRequest, NextResponse } from "next/server";
import { communicationBridge } from "@/lib/communication/bridge";

/**
 * Webhook endpoint for sandbox to send questions back to the chatbot
 */
export async function POST(req: NextRequest) {
    try {
        const { sessionId, workspaceId, question } = await req.json();

        if (!sessionId || !workspaceId || !question) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Store the question in a queue for the chatbot to pick up
        // In a production system, this would use Redis or a message queue
        // For now, we'll return it directly and expect the client to handle it

        return NextResponse.json({
            success: true,
            message: "Question received. Please check the chatbot interface for updates.",
            question,
        });
    } catch (error) {
        console.error("Error handling sandbox question:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

