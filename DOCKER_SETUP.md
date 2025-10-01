# Docker Setup Guide

The Prefect Workflow Generator uses Docker containers to create isolated sandbox environments for building workflows.

## Why Docker?

- **Isolation**: Each workflow build runs in its own container
- **Consistency**: Same environment every time
- **Security**: Sandboxed execution prevents system interference
- **Portability**: Works on any system with Docker installed

## Installation

### Windows

1. Download Docker Desktop: https://www.docker.com/products/docker-desktop
2. Run the installer
3. Start Docker Desktop
4. Verify installation:
   ```powershell
   docker --version
   docker ps
   ```

### macOS

1. Download Docker Desktop: https://www.docker.com/products/docker-desktop
2. Drag to Applications folder
3. Open Docker Desktop
4. Verify installation:
   ```bash
   docker --version
   docker ps
   ```

### Linux

```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker

# Verify
docker --version
docker ps
```

## Verifying Docker Setup

```bash
# Check Docker version
docker --version

# List running containers
docker ps

# Run a test container
docker run hello-world
```

## How It Works

When you create a workflow:

1. **Container Created**: A Python 3.10 Docker container is created
2. **Dependencies Installed**: Prefect and required packages are installed
3. **Code Generated**: Workflow files are created inside the container
4. **Files Extracted**: Generated code is copied out for deployment
5. **Cleanup**: Container is removed after deployment

## Configuration

The platform automatically manages Docker containers. No additional configuration needed!

### Default Settings

- **Base Image**: `python:3.10-slim`
- **Packages**: Prefect, pytest, requests, pandas
- **Workspace**: `/workspace` inside container
- **Auto-cleanup**: Containers removed after deployment

## Troubleshooting

### Docker Not Running

```bash
# Check if Docker daemon is running
docker ps

# If error, start Docker Desktop (Windows/Mac)
# Or start Docker service (Linux)
sudo systemctl start docker
```

### Permission Denied

```bash
# Linux: Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

### Container Cleanup

```bash
# List all containers (including stopped)
docker ps -a

# Remove specific container
docker rm <container-id>

# Remove all stopped containers
docker container prune
```

### Port Conflicts

Docker containers for workflow building don't expose ports, so no conflicts occur.

## Advanced Usage

### Custom Docker Images

To use a custom base image, modify `lib/sandbox/docker-sandbox.ts`:

```typescript
// Change this line
const { stdout: containerId } = await execAsync(
  `docker run -d --name ${containerName} your-custom-image:tag tail -f /dev/null`
);
```

### Resource Limits

Add resource limits to prevent excessive resource usage:

```typescript
docker run -d --name ${containerName} \\
  --memory="512m" \\
  --cpus="1.0" \\
  python:3.10-slim tail -f /dev/null
```

### Persistent Volumes

For debugging, mount a volume to inspect generated code:

```typescript
docker run -d --name ${containerName} \\
  -v ./debug:/workspace \\
  python:3.10-slim tail -f /dev/null
```

## Security Considerations

- Containers run with default privileges (non-root user recommended)
- Network access is available (for package installation)
- Containers are ephemeral and removed after use
- No sensitive data is stored in containers

## Performance Tips

1. **Pre-pull base image**: `docker pull python:3.10-slim`
2. **Use BuildKit**: Enable in Docker Desktop settings
3. **Increase Docker resources**: Allocate more CPU/RAM in Docker Desktop
4. **Clean up regularly**: `docker system prune`

## Alternatives to Docker

If Docker isn't available, see `IMPLEMENTATION_NOTES.md` for alternatives:

- E2B Cloud Sandboxes
- Modal.com
- Direct code generation (no sandbox)

---

**Need Help?** Check the [Docker documentation](https://docs.docker.com/) or open an issue.
