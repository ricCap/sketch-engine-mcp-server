# Sketch Engine MCP Server - User Guide

Welcome! This guide will help you download, install, and use the Sketch Engine MCP Server with Claude and other MCP-compatible AI assistants.

## Table of Contents
1. [What is This?](#what-is-this)
2. [Quick Start](#quick-start)
3. [Downloading the Server](#downloading-the-server)
4. [Installation](#installation)
5. [Configuration](#configuration)
   - [Claude Desktop & Claude Code CLI](#for-claude-desktop--claude-code-cli)
   - [Google Gemini Desktop](#for-google-gemini-desktop)
   - [Other MCP Clients](#for-other-mcp-clients)
6. [Getting Your API Key](#getting-your-api-key)
7. [Using the Server](#using-the-server)
8. [Troubleshooting](#troubleshooting)
9. [Examples](#examples)

## What is This?

The Sketch Engine MCP Server connects MCP-compatible AI assistants (like Claude and Gemini) to Sketch Engine, a powerful corpus linguistics platform. This allows you to:

- Search massive text corpora for linguistic patterns
- Analyze word usage and collocations
- Generate frequency wordlists
- Extract keywords and perform comparative analysis
- Get grammatical relations (word sketches)

**No coding required!** Just download, configure, and chat with your AI assistant to perform linguistic analysis.

## Quick Start

### 3-Step Setup

1. **Download** the pre-built executable for your system (see below)
2. **Get** your free Sketch Engine API key
3. **Configure** your AI assistant to use the server

That's it! No Node.js or programming knowledge needed.

## Downloading the Server

### Latest Release

Go to the [Releases page](https://github.com/YOUR_USERNAME/SketchEngineMCP/releases) and download the latest version for your operating system:

#### Choose Your Platform:

**🐧 Linux (x64)**
```
sketch-engine-mcp-linux-x64
```

**🍎 macOS (Intel)**
```
sketch-engine-mcp-macos-x64
```

**🍎 macOS (Apple Silicon - M1/M2/M3)**
```
sketch-engine-mcp-macos-arm64
```

**🪟 Windows (x64)**
```
sketch-engine-mcp-win-x64.exe
```

### What You Get

Each release includes:
- ✅ Standalone executable (Node.js runtime included - no installation needed!)
- ✅ This user guide (USER_GUIDE.md)
- ✅ Examples and usage documentation (EXAMPLES.md)
- ✅ Changelog showing what's new (CHANGELOG.md)

## Installation

### Step 1: Download and Prepare

1. Download the executable for your platform (see above)
2. Move it to a permanent location (e.g., `~/Applications/`, `C:\Program Files\`, etc.)
3. **Linux/macOS only**: Make it executable

```bash
# Linux/macOS - Make executable
chmod +x sketch-engine-mcp-linux-x64

# Optional: Move to a standard location
mv sketch-engine-mcp-linux-x64 ~/Applications/
```

```powershell
# Windows - Move to Program Files (run as Administrator)
Move-Item sketch-engine-mcp-win-x64.exe "C:\Program Files\SketchEngineMCP\"
```

### Step 2: Verify (Optional)

Test that the executable works:

```bash
# Linux/macOS
~/Applications/sketch-engine-mcp-linux-x64

# Windows
"C:\Program Files\SketchEngineMCP\sketch-engine-mcp-win-x64.exe"
```

You should see the server start. Press Ctrl+C to stop it.

## Configuration

### For Claude Desktop & Claude Code CLI

1. **Find your config file location:**
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
   - **Linux**: `~/.config/Claude/claude_desktop_config.json`

2. **Edit the config file** (create it if it doesn't exist):

```json
{
  "mcpServers": {
    "sketch-engine": {
      "command": "/path/to/sketch-engine-mcp-linux-x64",
      "env": {
        "SKETCH_ENGINE_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

**Important**: Replace `/path/to/sketch-engine-mcp-linux-x64` with the actual path where you saved the executable, and `your_api_key_here` with your actual API key (see [Getting Your API Key](#getting-your-api-key) section).

#### Platform-Specific Examples:

**macOS (Apple Silicon)**:
```json
{
  "mcpServers": {
    "sketch-engine": {
      "command": "/Users/yourname/Applications/sketch-engine-mcp-macos-arm64",
      "env": {
        "SKETCH_ENGINE_API_KEY": "abc123xyz789"
      }
    }
  }
}
```

**Windows**:
```json
{
  "mcpServers": {
    "sketch-engine": {
      "command": "C:\\Program Files\\SketchEngineMCP\\sketch-engine-mcp-win-x64.exe",
      "env": {
        "SKETCH_ENGINE_API_KEY": "abc123xyz789"
      }
    }
  }
}
```

**Linux**:
```json
{
  "mcpServers": {
    "sketch-engine": {
      "command": "/home/yourname/Applications/sketch-engine-mcp-linux-x64",
      "env": {
        "SKETCH_ENGINE_API_KEY": "abc123xyz789"
      }
    }
  }
}
```

3. **Restart Claude Desktop or Claude Code CLI** to load the new server

### For Google Gemini Desktop

Google's Gemini Desktop app also supports MCP servers!

1. **Find your config file location:**
   - **macOS**: `~/Library/Application Support/Google/Gemini/mcp_config.json`
   - **Windows**: `%APPDATA%\Google\Gemini\mcp_config.json`
   - **Linux**: `~/.config/Google/Gemini/mcp_config.json`

2. **Edit the config file** (create it if it doesn't exist):

```json
{
  "mcpServers": {
    "sketch-engine": {
      "command": "/path/to/sketch-engine-mcp-linux-x64",
      "env": {
        "SKETCH_ENGINE_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

#### Gemini Platform-Specific Examples:

**macOS (Apple Silicon)**:
```json
{
  "mcpServers": {
    "sketch-engine": {
      "command": "/Users/yourname/Applications/sketch-engine-mcp-macos-arm64",
      "env": {
        "SKETCH_ENGINE_API_KEY": "abc123xyz789"
      }
    }
  }
}
```

**Windows**:
```json
{
  "mcpServers": {
    "sketch-engine": {
      "command": "C:\\Program Files\\SketchEngineMCP\\sketch-engine-mcp-win-x64.exe",
      "env": {
        "SKETCH_ENGINE_API_KEY": "abc123xyz789"
      }
    }
  }
}
```

3. **Restart Gemini Desktop** to load the server

### For Other MCP Clients

Any MCP-compatible client can use this server! The general pattern is:

1. Find your client's MCP configuration file (usually JSON)
2. Add a server entry with:
   - **command**: Path to the executable
   - **env.SKETCH_ENGINE_API_KEY**: Your API key
3. Restart the client

Consult your specific MCP client's documentation for exact configuration details.

## Getting Your API Key

You need a free Sketch Engine account to get an API key:

### Step-by-Step:

1. **Visit** [https://www.sketchengine.eu](https://www.sketchengine.eu)

2. **Create a free account**:
   - Click "Register" or "Sign up"
   - Fill in your details
   - Verify your email
   - Sketch Engine offers free trial access to many corpora!

3. **Log in** to your account

4. **Access your account settings**:
   - Click your **username** (top-right corner)
   - Select **"My Account"**

5. **Generate your API key**:
   - Scroll to the **"API Key"** section
   - Click **"Generate API Key"** (if you don't have one)
   - **Copy the key** - you'll need this for configuration

6. **Keep it secure**: This key is like a password - don't share it publicly!

### Free vs Paid Accounts

- **Free accounts** get access to many public corpora
- **Paid accounts** unlock additional features and larger corpora
- This MCP server works with both account types!

## Using the Server

Once configured, you can chat naturally with your AI assistant to perform linguistic analysis:

### Basic Examples

**List available corpora:**
```
"What corpora are available in Sketch Engine?"
```

**Search for a word:**
```
"Find concordances for the word 'artificial' in the English Web corpus"
```

**Get word sketch:**
```
"Show me the word sketch for 'happiness'"
```

**Generate wordlist:**
```
"Generate a wordlist of the 50 most frequent words in the BNC corpus"
```

**Find collocations:**
```
"What words commonly collocate with 'climate change'?"
```

### Advanced Examples

**Keyword extraction:**
```
"Compare the BNC corpus with the News corpus and extract keywords"
```

**Frequency distribution:**
```
"Show me the frequency distribution of adjectives before the word 'intelligence'"
```

**CQL queries:**
```
"Search for nouns followed by 'of the' in the academic corpus"
```

For more examples, see the included [EXAMPLES.md](EXAMPLES.md) file.

## Troubleshooting

### Server Not Appearing in Your AI Assistant

**Problem**: The Sketch Engine tools don't show up

**Solutions**:
1. Check that the config file path is correct for your OS and application
2. Verify the executable path in the config is correct
3. Ensure the executable has execute permissions (Linux/macOS: `chmod +x`)
4. Restart your AI assistant completely
5. Check your application's MCP logs for errors

### API Key Errors

**Problem**: "Authentication failed" or "Invalid API key"

**Solutions**:
1. Verify your API key is correct (copy-paste from Sketch Engine)
2. Check for extra spaces or quotes in the config file
3. Ensure the key is placed in the `env.SKETCH_ENGINE_API_KEY` field
4. Try regenerating your API key in Sketch Engine

### Corpus Not Found

**Problem**: "CORPUS_NOT_FOUND" error

**Solutions**:
1. List available corpora first: "What corpora are available?"
2. Use the exact corpus name from the list
3. Some corpora require paid accounts
4. Try common public corpora like `preloaded/bnc2` (British National Corpus)

### Response Too Large

**Problem**: "Response too large" or cached response message

**Solutions**:
1. Reduce the number of results (use `pagesize` or `wlmaxitems` parameters)
2. Ask your AI assistant to use smaller queries
3. The server automatically caches large responses - they're not lost!
4. Ask your AI assistant to access the cached file directly

### Executable Won't Run

**Linux/macOS**: "Permission denied"
```bash
chmod +x sketch-engine-mcp-linux-x64
```

**macOS**: "Apple could not verify" or "cannot be opened because it is from an unidentified developer"

This is a security feature called **Gatekeeper** that protects your Mac from malware. The executables in this project are not notarized by Apple (which requires a paid Apple Developer account), but they are safe to use.

**Quick Fix - Option 1: Remove quarantine attribute (Recommended)**
```bash
# For Apple Silicon (M1/M2/M3)
xattr -d com.apple.quarantine ~/Downloads/sketch-engine-mcp-macos-arm64

# For Intel Macs
xattr -d com.apple.quarantine ~/Downloads/sketch-engine-mcp-macos-x64
```

Replace `~/Downloads/` with the actual path to where you downloaded the file.

**Quick Fix - Option 2: Right-click to open**
1. Right-click (or Control+click) on the file in Finder
2. Select "Open" from the context menu
3. Click "Open" in the security dialog that appears
4. macOS will remember this choice

**Why does this happen?**
- macOS blocks executables downloaded from the internet unless they're signed with an Apple Developer certificate AND notarized by Apple
- Notarization requires a $99/year Apple Developer account
- This project uses ad-hoc signing (free) which is sufficient for security but triggers Gatekeeper warnings

**Is it safe?**
- Yes! The source code is fully open and auditable on GitHub
- The executables are built directly from the source using GitHub Actions
- You can verify the build process in `.github/workflows/build-executables.yml`
- If you're concerned, you can build from source yourself (see DEVELOPMENT.md)

**Windows**: "Windows protected your PC"
- Click "More info" → "Run anyway"
- Or right-click → Properties → "Unblock"

## Examples

### Example Conversation

```
You: "I want to analyze how the word 'sustainable' is used in modern English"

AI Assistant: I'll help you analyze 'sustainable' using Sketch Engine. Let me:
1. Get the word sketch to see grammatical patterns
2. Find concordance examples
3. Show collocations

[AI Assistant uses the MCP tools automatically]

AI Assistant: Here's what I found:
- 'sustainable' commonly modifies: development, growth, future, energy
- Often appears with: more, most, environmentally, economically
- Found in 1,234 concordance lines across the corpus
[...]
```

### Linguistic Research Workflow

1. **Explore corpora**: "What English corpora are available?"
2. **Choose corpus**: "Use the English Web 2020 corpus"
3. **Search patterns**: "Find all instances of 'climate' followed by a noun"
4. **Analyze results**: "What are the top 20 nouns that follow 'climate'?"
5. **Export findings**: "Summarize the collocation patterns"

For comprehensive examples, see [EXAMPLES.md](EXAMPLES.md).

## Getting Help

### Resources

- **Examples**: See EXAMPLES.md included in this release
- **Changelog**: See CHANGELOG.md for version history and updates
- **Issues**: Report bugs at [GitHub Issues](https://github.com/YOUR_USERNAME/SketchEngineMCP/issues)
- **Sketch Engine Help**: [https://www.sketchengine.eu/guide/](https://www.sketchengine.eu/guide/)

### Common Questions

**Q: Do I need Node.js installed?**
A: No! The pre-built executables include everything you need.

**Q: Is this free?**
A: Yes! The MCP server is free and open source. You need a Sketch Engine account (free trial available).

**Q: Can I use this with Google Gemini?**
A: Yes! See the [Google Gemini Desktop](#for-google-gemini-desktop) configuration section.

**Q: What other AI assistants support MCP?**
A: Claude (Desktop and Code CLI) and Google Gemini Desktop currently support MCP. More may be added in the future.

**Q: How do I update to a new version?**
A: Download the new executable, replace the old one, and restart your AI assistant. Check CHANGELOG.md for changes.

**Q: Where is my data stored?**
A: Query results are cached in a `cache/` folder next to the executable. Delete this folder anytime to clear the cache.

## Version Information

Check CHANGELOG.md for version history and what's new in each release.

---

**Happy linguistic analysis!** 🎉

For technical documentation, see the [README.md](README.md).
