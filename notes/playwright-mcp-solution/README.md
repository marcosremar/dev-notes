# Playwright MCP Solution for Claude Code

A complete solution for running multiple Claude Code sessions simultaneously with isolated Playwright browser instances while sharing the same authentication profile.

## 🎯 Problem Solved

When running multiple Claude Code sessions, the default Playwright MCP configuration can cause:
- Browser profile conflicts and locks
- Session interference between instances
- Crashes and freezes
- Loss of authentication state

This solution enables:
- ✅ 3-4+ simultaneous Claude Code sessions
- ✅ Isolated browser instances per session
- ✅ Shared authentication (cookies/login state)
- ✅ No conflicts or crashes
- ✅ Consistent performance across all sessions

## 📋 Prerequisites

- macOS, Linux, or Windows
- Node.js and npm installed
- Claude Code installed
- GitHub CLI (`gh`) for authentication (optional)

## 🚀 Installation Guide

### Step 1: Install Playwright

```bash
npm install -g playwright
npx playwright install chromium
```

### Step 2: Export Your Browser Profile

Create a script to export your current browser cookies and authentication state:

```bash
mkdir -p /tmp/playwright-export
cd /tmp/playwright-export
npm init -y
npm install playwright
```

Create `export-cookies.js`:

```javascript
const { chromium } = require('playwright');

async function exportStorageState() {
  const userDataDir = '/Users/YOUR_USERNAME/.playwright-mcp-profile';
  const outputFile = '/Users/YOUR_USERNAME/.playwright-storage-state.json';
  
  console.log('Exporting cookies from existing profile...');
  
  const browser = await chromium.launchPersistentContext(userDataDir, {
    headless: true
  });
  
  const page = await browser.newPage();
  await page.goto('https://vast.ai', { waitUntil: 'domcontentloaded', timeout: 30000 });
  
  await browser.storageState({ path: outputFile });
  await browser.close();
  
  console.log(`Cookies saved to: ${outputFile}`);
}

exportStorageState().catch(console.error);
```

**Important**: Replace `YOUR_USERNAME` with your actual username.

Run the export:

```bash
node export-cookies.js
```

This creates `~/.playwright-storage-state.json` with all your cookies and authentication tokens.

### Step 3: Configure Claude Code

Edit your Claude Code configuration file:

**Location**: `~/.claude.json`

Find your project configuration (or create it) and add the MCP server:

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
            "--browser",
            "chromium",
            "--headless",
            "--isolated",
            "--storage-state",
            "/Users/YOUR_USERNAME/.playwright-storage-state.json"
          ],
          "env": {}
        }
      }
    }
  }
}
```

**Key parameters explained**:
- `--browser chromium`: Uses Chromium instead of Chrome
- `--headless`: Runs without visible windows (faster, less resource usage)
- `--isolated`: Each session gets its own isolated browser context in memory
- `--storage-state`: Path to your exported cookies file

### Step 4: Verify Configuration

Check if the MCP server is recognized:

```bash
claude mcp list
```

You should see:

```
playwright: npx @playwright/mcp@latest --browser chromium --headless --isolated --storage-state /Users/YOUR_USERNAME/.playwright-storage-state.json - ✓ Connected
```

### Step 5: Test Multiple Sessions

Open 3-4 terminal windows and start Claude Code in each:

```bash
# Terminal 1
cd /path/to/your/project
claude

# Terminal 2
cd /path/to/your/project
claude

# Terminal 3
cd /path/to/your/project
claude
```

Each session will have its own isolated Playwright instance with shared authentication!

## 🧪 Testing

### Test Script 1: Multiple Browser Instances

Create `test-multiple-sessions.js`:

```javascript
const { chromium } = require('playwright');

async function testSession(sessionId) {
  console.log(`[Session ${sessionId}] Starting...`);
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    storageState: '/Users/YOUR_USERNAME/.playwright-storage-state.json'
  });
  
  const page = await context.newPage();
  await page.goto('https://vast.ai', { waitUntil: 'domcontentloaded' });
  
  const cookies = await context.cookies();
  console.log(`[Session ${sessionId}] ✓ Loaded ${cookies.length} cookies`);
  
  await browser.close();
  console.log(`[Session ${sessionId}] ✓ Completed\n`);
}

async function main() {
  const promises = [1, 2, 3, 4].map(id => testSession(id));
  await Promise.all(promises);
  console.log('🎉 All 4 sessions completed successfully!');
}

main().catch(console.error);
```

Run the test:

```bash
node test-multiple-sessions.js
```

Expected output:
```
[Session 1] Starting...
[Session 2] Starting...
[Session 3] Starting...
[Session 4] Starting...
[Session 1] ✓ Loaded 122 cookies
[Session 2] ✓ Loaded 122 cookies
[Session 3] ✓ Loaded 122 cookies
[Session 4] ✓ Loaded 122 cookies
[Session 1] ✓ Completed
[Session 2] ✓ Completed
[Session 3] ✓ Completed
[Session 4] ✓ Completed
🎉 All 4 sessions completed successfully!
```

### Test Script 2: Gmail Access Test

Create `test-gmail-access.js`:

```javascript
const { chromium } = require('playwright');

async function testGmailAccess() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    storageState: '/Users/YOUR_USERNAME/.playwright-storage-state.json'
  });
  
  const page = await context.newPage();
  await page.goto('https://mail.google.com/mail/u/0/#inbox', { 
    waitUntil: 'domcontentloaded',
    timeout: 30000 
  });
  
  await page.waitForTimeout(3000);
  
  const title = await page.title();
  console.log(`Page title: ${title}`);
  
  if (title.includes('Gmail')) {
    console.log('✅ Successfully logged into Gmail!');
  } else {
    console.log('⚠️  Not logged in - may need to re-export cookies');
  }
  
  await page.screenshot({ path: '/tmp/gmail-test.png' });
  console.log('📸 Screenshot saved to /tmp/gmail-test.png');
  
  await browser.close();
}

testGmailAccess().catch(console.error);
```

## 🔧 How It Works

### Architecture

```
┌─────────────────────┐
│ Claude Code Session 1│──→ MCP Server 1 ──→ Chromium Instance 1 (isolated)
└─────────────────────┘                           ↓
                                            storage-state.json
┌─────────────────────┐                           ↑
│ Claude Code Session 2│──→ MCP Server 2 ──→ Chromium Instance 2 (isolated)
└─────────────────────┘                           ↓
                                            storage-state.json
┌─────────────────────┐                           ↑
│ Claude Code Session 3│──→ MCP Server 3 ──→ Chromium Instance 3 (isolated)
└─────────────────────┘
```

**Each session**:
1. Spawns its own MCP server process (stdio communication)
2. Creates an isolated Chromium browser context in memory
3. Loads cookies from the shared `storage-state.json` file (read-only)
4. Operates completely independently from other sessions

**Why it doesn't conflict**:
- `--isolated`: Each browser runs in separate memory space
- `--storage-state`: File is only read, never written during session
- stdio protocol: Each MCP server is a separate process with isolated I/O

## 📊 Performance

### Resource Usage (per session)

- **Memory**: ~150-200MB per Chromium instance
- **CPU**: Peaks during page navigation, idle otherwise
- **Disk**: Temporary profiles in `/tmp` (auto-cleaned)

### Recommended Limits

- **8GB RAM**: 3-4 sessions comfortably
- **16GB RAM**: 6-8 sessions
- **32GB+ RAM**: 10+ sessions

## 🔄 Updating Cookies

If you log into new websites or your authentication expires:

1. Close all Claude Code sessions
2. Re-run the export script:
   ```bash
   cd /tmp/playwright-export
   node export-cookies.js
   ```
3. Restart Claude Code sessions

The new `storage-state.json` will be loaded automatically.

## 🐛 Troubleshooting

### Issue: "Extension connection timeout"

**Cause**: Wrong MCP configuration or conflicting server name.

**Solution**: 
- Ensure server name is `playwright` (not `playwright-extension`)
- Use `type: "stdio"` (not `type: "http"`)
- Restart Claude Code after config changes

### Issue: "Not logged in" when accessing sites

**Cause**: Cookies expired or not exported correctly.

**Solution**:
1. Check if storage-state.json exists and has content:
   ```bash
   ls -lh ~/.playwright-storage-state.json
   cat ~/.playwright-storage-state.json | python3 -c "import json,sys; print(f'Cookies: {len(json.load(sys.stdin)[\"cookies\"])}')"
   ```
2. Re-export cookies with the script
3. Verify the path in `.claude.json` is correct

### Issue: Sessions still conflicting

**Cause**: Not using `--isolated` flag.

**Solution**: Double-check your `.claude.json` has `--isolated` in the args array.

### Issue: High memory usage

**Cause**: Too many sessions for available RAM.

**Solution**: 
- Close some Claude Code sessions
- Use `--headless` to reduce memory (already in config)
- Monitor with: `ps aux | grep chromium`

## 📝 Configuration Files

### Complete `.claude.json` Example

```json
{
  "projects": {
    "/Users/marcos/CascadeProjects/dumontcloud": {
      "allowedTools": [],
      "mcpContextUris": [],
      "mcpServers": {
        "playwright": {
          "type": "stdio",
          "command": "npx",
          "args": [
            "@playwright/mcp@latest",
            "--browser",
            "chromium",
            "--headless",
            "--isolated",
            "--storage-state",
            "/Users/marcos/.playwright-storage-state.json"
          ],
          "env": {}
        }
      },
      "enabledMcpjsonServers": [],
      "disabledMcpjsonServers": []
    }
  }
}
```

### Storage State Structure

The `storage-state.json` file contains:

```json
{
  "cookies": [
    {
      "name": "cookie_name",
      "value": "cookie_value",
      "domain": ".example.com",
      "path": "/",
      "expires": 1234567890,
      "httpOnly": true,
      "secure": true,
      "sameSite": "Lax"
    }
  ],
  "origins": [
    {
      "origin": "https://example.com",
      "localStorage": []
    }
  ]
}
```

## 🎓 Advanced Usage

### Custom Browser Arguments

Add custom Chromium flags:

```json
"args": [
  "@playwright/mcp@latest",
  "--browser", "chromium",
  "--headless",
  "--isolated",
  "--storage-state", "/path/to/storage-state.json",
  "--",
  "--disable-blink-features=AutomationControlled",
  "--disable-dev-shm-usage"
]
```

### Using with Headed Mode (Debug)

For debugging, remove `--headless`:

```json
"args": [
  "@playwright/mcp@latest",
  "--browser", "chromium",
  "--isolated",
  "--storage-state", "/path/to/storage-state.json"
]
```

This opens visible browser windows for each session.

### Per-Project Storage State

Use different profiles for different projects:

```json
{
  "projects": {
    "/path/to/project-a": {
      "mcpServers": {
        "playwright": {
          "args": ["...", "--storage-state", "/path/to/project-a-cookies.json"]
        }
      }
    },
    "/path/to/project-b": {
      "mcpServers": {
        "playwright": {
          "args": ["...", "--storage-state", "/path/to/project-b-cookies.json"]
        }
      }
    }
  }
}
```

## ✅ Verification Checklist

Before considering the setup complete, verify:

- [ ] `claude mcp list` shows playwright server as Connected
- [ ] Storage-state.json exists and contains cookies
- [ ] Can open 2+ Claude Code sessions without errors
- [ ] Test script runs successfully with 4 parallel sessions
- [ ] Authenticated sites (Gmail, GitHub, etc.) work in all sessions

## 🔗 References

- [Playwright MCP Documentation](https://github.com/microsoft/playwright-mcp)
- [Claude Code MCP Guide](https://docs.anthropic.com/claude/docs/mcp)
- [Playwright Storage State API](https://playwright.dev/docs/auth#reuse-signed-in-state)

## 📄 License

MIT License - Free to use and modify.

## 🤝 Contributing

Found an improvement? Feel free to:
1. Fork this repository
2. Create a feature branch
3. Submit a pull request

## 📧 Support

For issues or questions:
- Open an issue on GitHub
- Check the troubleshooting section above
- Review Playwright MCP logs: `~/.claude/logs/`

---

**Last Updated**: January 2026  
**Tested On**: macOS (Apple Silicon), Claude Code v2.0.67  
**Status**: ✅ Production Ready
