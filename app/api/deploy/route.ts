import { NextRequest, NextResponse } from "next/server";
import { deploymentOrchestrator } from "@/lib/deployment/orchestrator";

export async function POST(req: NextRequest) {
    try {
        const { workspaceId, workflowName } = await req.json();

        if (!workspaceId || !workflowName) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        const result = await deploymentOrchestrator.deployWorkflow(
            workspaceId,
            workflowName
        );

        if (result.success) {
            return NextResponse.json({
                success: true,
                githubUrl: result.githubUrl,
                deploymentId: result.deploymentId,
                message: "Workflow deployed successfully!",
            });
        } else {
            return NextResponse.json(
                {
                    success: false,
                    error: result.error,
                },
                { status: 500 }
            );
        }
    } catch (error) {
        console.error("Error deploying workflow:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

