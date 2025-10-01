import axios from "axios";

export interface PrefectDeployment {
    id: string;
    name: string;
    flow_id: string;
    work_pool_name?: string;
}

export class PrefectClient {
    private apiUrl: string;
    private apiKey: string;
    private workspaceId: string;

    constructor() {
        this.apiKey = process.env.PREFECT_API_KEY || "";
        this.workspaceId = process.env.PREFECT_WORKSPACE || "";
        this.apiUrl = `https://api.prefect.cloud/api/accounts/${this.getAccountId()}/workspaces/${this.workspaceId}`;
    }

    private getAccountId(): string {
        // Extract account ID from workspace ID (format: account_id/workspace_id)
        return this.workspaceId.split("/")[0];
    }

    private getHeaders() {
        return {
            "Authorization": `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
        };
    }

    async createDeployment(
        flowName: string,
        deploymentName: string,
        workPoolName: string = "default"
    ): Promise<PrefectDeployment> {
        try {
            const response = await axios.post(
                `${this.apiUrl}/deployments`,
                {
                    name: deploymentName,
                    flow_name: flowName,
                    work_pool_name: workPoolName,
                    is_schedule_active: true,
                },
                { headers: this.getHeaders() }
            );

            return response.data;
        } catch (error) {
            console.error("Error creating Prefect deployment:", error);
            throw error;
        }
    }

    async listDeployments(): Promise<PrefectDeployment[]> {
        try {
            const response = await axios.post(
                `${this.apiUrl}/deployments/filter`,
                {},
                { headers: this.getHeaders() }
            );

            return response.data;
        } catch (error) {
            console.error("Error listing Prefect deployments:", error);
            throw error;
        }
    }

    async runDeployment(deploymentId: string, parameters?: Record<string, any>) {
        try {
            const response = await axios.post(
                `${this.apiUrl}/deployments/${deploymentId}/create_flow_run`,
                {
                    parameters: parameters || {},
                },
                { headers: this.getHeaders() }
            );

            return response.data;
        } catch (error) {
            console.error("Error running Prefect deployment:", error);
            throw error;
        }
    }

    async getFlowRunStatus(flowRunId: string) {
        try {
            const response = await axios.get(
                `${this.apiUrl}/flow_runs/${flowRunId}`,
                { headers: this.getHeaders() }
            );

            return response.data;
        } catch (error) {
            console.error("Error getting flow run status:", error);
            throw error;
        }
    }
}

export const prefectClient = new PrefectClient();

