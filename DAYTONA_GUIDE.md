# Daytona MCP Server Guide

Quick reference for using Daytona with the Prefect Workflow Generator.

## Installation

```bash
# Install Daytona CLI
curl -sf https://download.daytona.io/daytona/install.sh | sh

# Verify installation
daytona version
```

## MCP Server Commands

### Initialize (First Time Only)

```bash
# Initialize Daytona MCP server
daytona mcp init

# This sets up the MCP server configuration
```

### Start the Server

```bash
# Start the MCP server
daytona mcp start

# Server will run on http://localhost:3986
```

### Check Server Status

```bash
# Test if MCP server is running
curl http://localhost:3986/health

# Should return: OK
```

### Stop the Server

```bash
# If running in foreground, press Ctrl+C

# Or if running in background:
pkill -f "daytona mcp"
```

## Sandbox Management

### List Sandboxes

```bash
daytona sandbox list
```

### Create a Sandbox

```bash
daytona sandbox create <name>
```

### Delete a Sandbox

```bash
daytona sandbox delete <sandbox-id>
```

## Configuration

### View MCP Config

```bash
# Output JSON configuration
daytona mcp config
```

### Login to Daytona Cloud (Optional)

```bash
# If using Daytona Cloud
daytona login
```

## Integration with This Project

### How the App Uses Daytona

1. **MCP Server**: The app connects to Daytona's MCP server on `http://localhost:3986`
2. **Sandbox Creation**: When a workflow is ready, a sandbox is created via the MCP protocol
3. **Code Execution**: `claude-code` is installed and runs in the sandbox
4. **File Operations**: Code is written to and read from the sandbox
5. **Cleanup**: Sandboxes are deleted after deployment

### Environment Variables

```env
# Daytona MCP server URL
DAYTONA_API_URL=http://localhost:3986

# API key (if using Daytona Cloud or authentication)
DAYTONA_API_KEY=your_api_key_here
```

## Troubleshooting

### Server Won't Start

```bash
# Check if port 3986 is already in use
lsof -i :3986

# Kill any process using the port
kill -9 <PID>

# Try starting again
daytona mcp start
```

### Connection Refused

```bash
# Ensure MCP server is initialized
daytona mcp init

# Start the server
daytona mcp start

# Verify it's running
curl http://localhost:3986/health
```

### "Unknown command" Errors

Make sure you're using the correct command structure:

- ✅ `daytona mcp start` (correct)
- ❌ `daytona server` (old/incorrect)
- ❌ `daytona start` (incorrect)

### Version Issues

```bash
# Check your Daytona version
daytona version

# Update to latest version
curl -sf https://download.daytona.io/daytona/install.sh | sh
```

## Advanced Usage

### Run in Background

```bash
# Start MCP server in background
nohup daytona mcp start > /tmp/daytona-mcp.log 2>&1 &

# View logs
tail -f /tmp/daytona-mcp.log
```

### Custom Port

The default port is 3986. To use a different port, check the MCP config:

```bash
daytona mcp config
```

## Quick Reference

| Task             | Command                                                         |
| ---------------- | --------------------------------------------------------------- |
| Install          | `curl -sf https://download.daytona.io/daytona/install.sh \| sh` |
| Initialize MCP   | `daytona mcp init`                                              |
| Start MCP Server | `daytona mcp start`                                             |
| Check Status     | `curl http://localhost:3986/health`                             |
| Stop Server      | `Ctrl+C` or `pkill -f "daytona mcp"`                            |
| List Sandboxes   | `daytona sandbox list`                                          |
| Get Help         | `daytona --help`                                                |
| MCP Help         | `daytona mcp --help`                                            |

## Resources

- **Daytona Docs**: https://www.daytona.io/docs
- **MCP Protocol**: https://modelcontextprotocol.io
- **Daytona GitHub**: https://github.com/daytonaio

## Common Workflows

### First Time Setup

```bash
# 1. Install Daytona
curl -sf https://download.daytona.io/daytona/install.sh | sh

# 2. Initialize MCP server
daytona mcp init

# 3. Start MCP server
daytona mcp start

# 4. Verify it's running
curl http://localhost:3986/health
```

### Daily Usage

```bash
# Start the MCP server
daytona mcp start

# Run the Prefect Workflow Generator
npm run dev

# When done, stop the server
# Press Ctrl+C
```

### Cleanup Old Sandboxes

```bash
# List all sandboxes
daytona sandbox list

# Delete specific sandbox
daytona sandbox delete <sandbox-id>

# Or delete all (be careful!)
daytona sandbox list -q | xargs -I {} daytona sandbox delete {}
```

---

**Need Help?** Run `daytona --help` or `daytona mcp --help` for more information.
