import { NextRequest, NextResponse } from "next/server";
import { sandboxOrchestrator } from "@/lib/sandbox/orchestrator";

export async function GET(req: NextRequest) {
    try {
        const sessionId = req.nextUrl.searchParams.get("sessionId");

        if (!sessionId) {
            return NextResponse.json(
                { error: "Session ID is required" },
                { status: 400 }
            );
        }

        const session = await sandboxOrchestrator.getSessionStatus(sessionId);

        if (!session) {
            return NextResponse.json(
                { error: "Session not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(session);
    } catch (error) {
        console.error("Error getting sandbox status:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

