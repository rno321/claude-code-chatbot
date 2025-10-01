import { Octokit } from "@octokit/rest";

export class GitHubClient {
    private octokit: Octokit;
    private org: string;

    constructor() {
        this.octokit = new Octokit({
            auth: process.env.GITHUB_TOKEN,
        });
        this.org = process.env.GITHUB_ORG || "AutoflowsDotDev";
    }

    async createRepository(
        name: string,
        description: string,
        isPrivate: boolean = false
    ) {
        try {
            const response = await this.octokit.repos.createInOrg({
                org: this.org,
                name,
                description,
                private: isPrivate,
                auto_init: true,
            });

            return response.data;
        } catch (error) {
            console.error("Error creating GitHub repository:", error);
            throw error;
        }
    }

    async pushCode(
        repoName: string,
        files: Array<{ path: string; content: string }>,
        commitMessage: string = "Initial commit from Prefect Workflow Generator"
    ) {
        try {
            // Get the default branch
            const { data: repo } = await this.octokit.repos.get({
                owner: this.org,
                repo: repoName,
            });

            const defaultBranch = repo.default_branch;

            // Get the current commit SHA
            const { data: ref } = await this.octokit.git.getRef({
                owner: this.org,
                repo: repoName,
                ref: `heads/${defaultBranch}`,
            });

            const commitSha = ref.object.sha;

            // Get the current tree
            const { data: commit } = await this.octokit.git.getCommit({
                owner: this.org,
                repo: repoName,
                commit_sha: commitSha,
            });

            const baseTreeSha = commit.tree.sha;

            // Create blobs for each file
            const blobs = await Promise.all(
                files.map(async (file) => {
                    const { data: blob } = await this.octokit.git.createBlob({
                        owner: this.org,
                        repo: repoName,
                        content: Buffer.from(file.content).toString("base64"),
                        encoding: "base64",
                    });

                    return {
                        path: file.path,
                        mode: "100644" as const,
                        type: "blob" as const,
                        sha: blob.sha,
                    };
                })
            );

            // Create a new tree
            const { data: tree } = await this.octokit.git.createTree({
                owner: this.org,
                repo: repoName,
                base_tree: baseTreeSha,
                tree: blobs,
            });

            // Create a new commit
            const { data: newCommit } = await this.octokit.git.createCommit({
                owner: this.org,
                repo: repoName,
                message: commitMessage,
                tree: tree.sha,
                parents: [commitSha],
            });

            // Update the reference
            await this.octokit.git.updateRef({
                owner: this.org,
                repo: repoName,
                ref: `heads/${defaultBranch}`,
                sha: newCommit.sha,
            });

            return {
                commitSha: newCommit.sha,
                url: `https://github.com/${this.org}/${repoName}`,
            };
        } catch (error) {
            console.error("Error pushing code to GitHub:", error);
            throw error;
        }
    }

    async setupGitHubActions(repoName: string) {
        try {
            const workflowContent = `name: Deploy to Prefect Cloud

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.10'
      
      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          pip install -r requirements.txt
      
      - name: Run tests
        run: |
          pip install pytest
          pytest tests/
      
      - name: Deploy to Prefect Cloud
        env:
          PREFECT_API_KEY: \${{ secrets.PREFECT_API_KEY }}
          PREFECT_WORKSPACE: \${{ secrets.PREFECT_WORKSPACE }}
        run: |
          prefect deploy --all
`;

            await this.pushCode(
                repoName,
                [
                    {
                        path: ".github/workflows/deploy.yml",
                        content: workflowContent,
                    },
                ],
                "Add GitHub Actions workflow"
            );

            return { success: true };
        } catch (error) {
            console.error("Error setting up GitHub Actions:", error);
            throw error;
        }
    }
}

export const githubClient = new GitHubClient();

