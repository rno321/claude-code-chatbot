import { DockerSandboxClient } from "../sandbox/docker-sandbox";
import { githubClient } from "../integrations/github";
import { prefectClient } from "../integrations/prefect";
import { communicationBridge } from "../communication/bridge";

export interface DeploymentResult {
    success: boolean;
    githubUrl?: string;
    deploymentId?: string;
    error?: string;
}

export class DeploymentOrchestrator {
    async deployWorkflow(
        workspaceId: string,
        workflowName: string
    ): Promise<DeploymentResult> {
        try {
            const sandboxClient = new DockerSandboxClient();
            await sandboxClient.connect();

            // Step 1: Collect all files from the sandbox
            const files = await this.collectWorkflowFiles(sandboxClient, workspaceId);

            // Step 2: Create GitHub repository
            const repoName = `workflow-${workflowName.toLowerCase().replace(/\s+/g, "-")}`;
            const repo = await githubClient.createRepository(
                repoName,
                `Prefect workflow: ${workflowName}`,
                false
            );

            // Step 3: Push code to GitHub
            await githubClient.pushCode(repoName, files, "Initial workflow implementation");

            // Step 4: Setup GitHub Actions for CI/CD
            await githubClient.setupGitHubActions(repoName);

            // Step 5: Create Prefect deployment
            const deployment = await prefectClient.createDeployment(
                workflowName,
                `${workflowName}-deployment`,
                "default"
            );

            await sandboxClient.disconnect();

            return {
                success: true,
                githubUrl: repo.html_url,
                deploymentId: deployment.id,
            };
        } catch (error) {
            console.error("Error deploying workflow:", error);
            return {
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
            };
        }
    }

    private async collectWorkflowFiles(
        client: DockerSandboxClient,
        workspaceId: string
    ): Promise<Array<{ path: string; content: string }>> {
        const files: Array<{ path: string; content: string }> = [];

        // Read common workflow files
        const filePaths = [
            "/workspace/workflow/flows/main_flow.py",
            "/workspace/workflow/requirements.txt",
            "/workspace/workflow/prefect.yaml",
            "/workspace/workflow/README.md",
            "/workspace/workflow/.github/workflows/deploy.yml",
        ];

        for (const filePath of filePaths) {
            try {
                const result = await client.readFile(workspaceId, filePath);
                if (result.content[0].type === "text") {
                    // Remove the /workspace/workflow/ prefix for GitHub
                    const relativePath = filePath.replace("/workspace/workflow/", "");
                    files.push({
                        path: relativePath,
                        content: result.content[0].text,
                    });
                }
            } catch (error) {
                console.warn(`Could not read file ${filePath}:`, error);
            }
        }

        // Also try to collect task files
        try {
            const tasksResult = await client.executeInWorkspace(
                workspaceId,
                "ls /workspace/workflow/tasks/"
            );

            if (tasksResult.content[0].type === "text") {
                const taskFiles = tasksResult.content[0].text.split("\n").filter(f => f.endsWith(".py"));

                for (const taskFile of taskFiles) {
                    const result = await client.readFile(
                        workspaceId,
                        `/workspace/workflow/tasks/${taskFile}`
                    );

                    if (result.content[0].type === "text") {
                        files.push({
                            path: `tasks/${taskFile}`,
                            content: result.content[0].text,
                        });
                    }
                }
            }
        } catch (error) {
            console.warn("Could not collect task files:", error);
        }

        // Collect test files
        try {
            const testsResult = await client.executeInWorkspace(
                workspaceId,
                "ls /workspace/workflow/tests/"
            );

            if (testsResult.content[0].type === "text") {
                const testFiles = testsResult.content[0].text.split("\n").filter(f => f.endsWith(".py"));

                for (const testFile of testFiles) {
                    const result = await client.readFile(
                        workspaceId,
                        `/workspace/workflow/tests/${testFile}`
                    );

                    if (result.content[0].type === "text") {
                        files.push({
                            path: `tests/${testFile}`,
                            content: result.content[0].text,
                        });
                    }
                }
            }
        } catch (error) {
            console.warn("Could not collect test files:", error);
        }

        return files;
    }

    async monitorDeployment(deploymentId: string): Promise<void> {
        // Poll Prefect Cloud for deployment status
        const maxAttempts = 30;
        let attempts = 0;

        while (attempts < maxAttempts) {
            try {
                const status = await prefectClient.getFlowRunStatus(deploymentId);
                console.log("Deployment status:", status);

                if (status.state?.type === "COMPLETED") {
                    console.log("Deployment completed successfully!");
                    return;
                } else if (status.state?.type === "FAILED") {
                    throw new Error("Deployment failed");
                }

                // Wait 2 seconds before checking again
                await new Promise((resolve) => setTimeout(resolve, 2000));
                attempts++;
            } catch (error) {
                console.error("Error monitoring deployment:", error);
                throw error;
            }
        }

        throw new Error("Deployment monitoring timed out");
    }
}

export const deploymentOrchestrator = new DeploymentOrchestrator();

