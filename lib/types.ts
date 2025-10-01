export interface Message {
    id: string;
    role: "user" | "assistant" | "system";
    content: string;
    timestamp: Date;
    metadata?: {
        sandboxStatus?: string;
        workflowId?: string;
        githubUrl?: string;
    };
}

export interface WorkflowRequest {
    description: string;
    requirements: string[];
    schedule?: string;
}

export interface SandboxSession {
    id: string;
    workspaceId: string;
    status: "initializing" | "ready" | "building" | "testing" | "deploying" | "completed" | "error";
    messages: Message[];
    workflowPath?: string;
}

