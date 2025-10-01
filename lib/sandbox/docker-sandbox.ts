import { exec } from "child_process";
import { promisify } from "util";
import { writeFile, readFile, unlink } from "fs/promises";
import path from "path";
import { tmpdir } from "os";

const execAsync = promisify(exec);

export interface DockerWorkspace {
    id: string;
    containerId: string;
    status: string;
}

export class DockerSandboxClient {
    async connect() {
        // Verify Docker is available
        try {
            await execAsync("docker --version");
        } catch (error) {
            throw new Error(
                "Docker is not available. Please install Docker: https://docs.docker.com/get-docker/"
            );
        }
    }

    async createWorkspace(
        name: string,
        repository?: string
    ): Promise<DockerWorkspace> {
        try {
            // Sanitize name for Docker
            const sanitizedName = name.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
            const containerName = `workflow-${sanitizedName}-${Date.now()}`;

            // Create and start container
            const { stdout: containerId } = await execAsync(
                `docker run -d --name ${containerName} python:3.10-slim tail -f /dev/null`
            );

            const trimmedId = containerId.trim();

            // Install Prefect and common dependencies
            await execAsync(
                `docker exec ${trimmedId} pip install --quiet prefect pytest requests pandas`
            );

            return {
                id: trimmedId,
                containerId: trimmedId,
                status: "ready",
            };
        } catch (error) {
            throw new Error(`Failed to create Docker workspace: ${error}`);
        }
    }

    async executeInWorkspace(workspaceId: string, command: string) {
        try {
            const { stdout, stderr } = await execAsync(
                `docker exec ${workspaceId} sh -c "${command.replace(/"/g, '\\"')}"`
            );

            return {
                content: [
                    {
                        type: "text" as const,
                        text: stdout || stderr || "Command executed",
                    },
                ],
            };
        } catch (error: any) {
            return {
                content: [
                    {
                        type: "text" as const,
                        text: `Error: ${error.message}\n${error.stderr || ""}`,
                    },
                ],
            };
        }
    }

    async writeFile(workspaceId: string, filePath: string, content: string) {
        try {
            // Create temp file
            const tempFile = path.join(
                tmpdir(),
                `${Date.now()}-${path.basename(filePath)}`
            );
            await writeFile(tempFile, content);

            // Ensure directory exists in container
            const dir = path.dirname(filePath);
            await execAsync(`docker exec ${workspaceId} mkdir -p ${dir}`);

            // Copy to container
            await execAsync(`docker cp ${tempFile} ${workspaceId}:${filePath}`);

            // Cleanup temp file
            await unlink(tempFile);

            return {
                content: [{ type: "text" as const, text: "File written successfully" }],
            };
        } catch (error) {
            throw new Error(`Failed to write file: ${error}`);
        }
    }

    async readFile(workspaceId: string, filePath: string) {
        try {
            const tempFile = path.join(tmpdir(), `${Date.now()}-read`);

            // Copy from container
            await execAsync(`docker cp ${workspaceId}:${filePath} ${tempFile}`);

            // Read file
            const content = await readFile(tempFile, "utf-8");

            // Cleanup
            await unlink(tempFile);

            return {
                content: [{ type: "text" as const, text: content }],
            };
        } catch (error) {
            throw new Error(`Failed to read file ${filePath}: ${error}`);
        }
    }

    async getWorkspaceStatus(workspaceId: string) {
        try {
            const { stdout } = await execAsync(
                `docker inspect --format='{{.State.Status}}' ${workspaceId}`
            );

            return {
                id: workspaceId,
                status: stdout.trim(),
            };
        } catch (error) {
            throw new Error(`Failed to get workspace status: ${error}`);
        }
    }

    async deleteWorkspace(workspaceId: string) {
        try {
            await execAsync(`docker rm -f ${workspaceId}`);
        } catch (error) {
            // Silently fail if container doesn't exist
            console.warn(`Failed to delete workspace ${workspaceId}:`, error);
        }
    }

    async disconnect() {
        // No persistent connection to close
    }
}

