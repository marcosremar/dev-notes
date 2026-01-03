# Quick Start Guide

Get up and running with Playwright MCP in 5 minutes.

## Prerequisites

- Node.js installed
- Claude Code installed
- Terminal access

## Installation Steps

### 1. Install Playwright

```bash
npm install -g playwright
npx playwright install chromium
```

### 2. Export Your Cookies

```bash
# Create temporary directory
mkdir -p /tmp/playwright-export
cd /tmp/playwright-export

# Initialize npm and install playwright
npm init -y
npm install playwright

# Download the export script
curl -O https://raw.githubusercontent.com/marcosremar/dev-notes/main/notes/playwright-mcp-solution/export-cookies.js

# Run the export
node export-cookies.js
```

This creates `~/.playwright-storage-state.json` with your browser cookies.

### 3. Configure Claude Code

Edit `~/.claude.json` and add to your project:

```json
{
  "projects": {
    "/path/to/your/project": {
      "mcpServers": {
        "playwright": {
          "type": "stdio",
          "command": "npx",
          "args": [
            "@playwright/mcp@latest",
            "--browser", "chromium",
            "--headless",
            "--isolated",
            "--storage-state",
            "~/.playwright-storage-state.json"
          ],
          "env": {}
        }
      }
    }
  }
}
```

**Important**: Replace `/path/to/your/project` with your actual project path.

### 4. Verify

```bash
claude mcp list
```

Should show:
```
playwright: ... - ✓ Connected
```

### 5. Test

Open multiple terminals and start Claude Code:

```bash
# Terminal 1
claude

# Terminal 2
claude

# Terminal 3
claude
```

All sessions will share the same authentication! 🎉

## Troubleshooting

### Not Connected?

1. Restart Claude Code
2. Check the path in `.claude.json` is correct
3. Verify storage-state.json exists: `ls -lh ~/.playwright-storage-state.json`

### Not Logged In?

Re-export cookies:
```bash
cd /tmp/playwright-export
node export-cookies.js
```

## Next Steps

- Read the [full documentation](./README.md)
- Run the [test scripts](./test-multiple-sessions.js)
- Customize for your needs

## Support

Issues? Check the [troubleshooting section](./README.md#troubleshooting) in the main README.
