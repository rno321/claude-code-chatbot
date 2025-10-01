# Migration to Docker Sandboxes

## Date: October 1, 2025

## Summary

Migrated from Daytona MCP to Docker-based sandboxes for workflow generation.

## Reason for Change

- Daytona MCP server (`daytona mcp start`) is designed for AI assistant integrations (Claude Desktop, Cursor), not programmatic API access
- The `@daytona/mcp-server` npm package doesn't exist
- Docker provides a more straightforward, widely-available solution for sandboxing

## Changes Made

### New Files Created

1. **`lib/sandbox/docker-sandbox.ts`** - Docker-based sandbox implementation

   - Creates Python Docker containers
   - Executes commands in containers
   - Manages file operations
   - Handles container cleanup

2. **`DOCKER_SETUP.md`** - Docker installation and configuration guide

3. **`IMPLEMENTATION_NOTES.md`** - Technical notes and alternatives

4. **`CHANGELOG_DOCKER.md`** - This file

### Files Modified

1. **`lib/sandbox/orchestrator.ts`**

   - Replaced `DaytonaClient` with `DockerSandboxClient`
   - Updated workspace creation logic
   - Added basic workflow structure generation

2. **`lib/deployment/orchestrator.ts`**

   - Updated to use `DockerSandboxClient`

3. **`lib/communication/bridge.ts`**

   - Updated to use `DockerSandboxClient`

4. **`lib/mcp/daytona-client.ts`**

   - Updated to attempt REST API connection (kept for reference)
   - Now shows clear error message about MCP server

5. **`README.md`**

   - Updated prerequisites (Docker instead of Daytona)
   - Updated getting started instructions
   - Removed Daytona-specific environment variables

6. **`env.template`**

   - Removed `DAYTONA_API_URL` and `DAYTONA_API_KEY`

7. **`scripts/setup.sh`**
   - Check for Docker instead of Daytona
   - Updated setup instructions

### Files Kept for Reference

- **`DAYTONA_GUIDE.md`** - Kept for users who want to use Daytona MCP with AI assistants
- **`lib/mcp/daytona-client.ts`** - Kept as reference implementation

## New Architecture

```
User Request
    ↓
Chatbot (Claude AI)
    ↓
Docker Sandbox Created
    ├── Python 3.10 container
    ├── Prefect installed
    └── Workflow files generated
    ↓
Files Extracted
    ↓
GitHub Repository Created
    ↓
Prefect Deployment Created
    ↓
Done!
```

## Prerequisites Now

1. **Docker** - Must be installed and running
2. Node.js 18+
3. Anthropic API Key
4. Prefect Cloud account
5. GitHub Token
6. Exa API Key (optional)

## Benefits

✅ **Simpler**: No need to run Daytona MCP server
✅ **Portable**: Docker is widely available
✅ **Reliable**: Well-tested Docker container management
✅ **Flexible**: Easy to customize base images
✅ **Isolated**: Strong security boundaries

## Migration Guide

If you were using the old Daytona-based version:

### 1. Install Docker

```bash
# Windows/Mac: Install Docker Desktop
# https://www.docker.com/products/docker-desktop

# Linux
curl -fsSL https://get.docker.com | sh
```

### 2. Update Environment Variables

Remove from `.env.local`:

```env
DAYTONA_API_URL=...
DAYTONA_API_KEY=...
```

### 3. Restart the Application

```bash
# Make sure Docker is running
docker ps

# Start the app
npm run dev
```

## Testing

To test the new Docker implementation:

```bash
# 1. Ensure Docker is running
docker --version
docker ps

# 2. Start the app
npm run dev

# 3. Create a test workflow through the UI

# 4. Check Docker containers
docker ps
docker ps -a

# 5. Clean up test containers
docker container prune
```

## Troubleshooting

### "Docker is not running"

```bash
# Start Docker Desktop (Windows/Mac)
# Or start Docker service (Linux):
sudo systemctl start docker
```

### "Permission denied"

```bash
# Linux only:
sudo usermod -aG docker $USER
newgrp docker
```

### Containers not cleaning up

```bash
# List all containers
docker ps -a | grep workflow

# Remove manually
docker rm -f <container-id>
```

## Future Enhancements

- [ ] Container resource limits (CPU, memory)
- [ ] Volume mounting for faster file operations
- [ ] Custom Docker images per workflow type
- [ ] Container pooling for performance
- [ ] Support for alternative sandbox providers (E2B, Modal)

## Rollback

If you need to rollback to Daytona:

1. Checkout the commit before this change
2. Follow original Daytona setup instructions
3. Start Daytona MCP server

## Questions?

See:

- `DOCKER_SETUP.md` for Docker help
- `IMPLEMENTATION_NOTES.md` for technical details
- `README.md` for updated setup instructions

---

**Impact**: This is a breaking change if you were using Daytona. Docker is now required instead.

**Action Required**: Install Docker and remove Daytona environment variables.
