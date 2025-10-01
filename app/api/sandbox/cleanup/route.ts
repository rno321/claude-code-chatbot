import { NextRequest, NextResponse } from "next/server";
import { sandboxOrchestrator } from "@/lib/sandbox/orchestrator";

export async function POST(req: NextRequest) {
    try {
        const { sessionId } = await req.json();

        if (!sessionId) {
            return NextResponse.json(
                { error: "Session ID is required" },
                { status: 400 }
            );
        }

        await sandboxOrchestrator.cleanupSession(sessionId);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error cleaning up sandbox:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

