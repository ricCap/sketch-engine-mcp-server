# Sketch Engine MCP Server

This MCP (Model Context Protocol) server provides access to the Sketch Engine API for corpus linguistics and text analysis.

Built with **Node.js 21+ Single Executable Applications (SEA)** for secure, standalone deployment.

## Quick Start

**No Node.js required for running!** Download the pre-built executable for your platform from the [releases page](https://github.com/ricCap/sketch-engine-mcp-server/releases).

### For Developers

Building from source requires **Node.js 21+**:

1. Install dependencies:
```bash
npm install
```

2. Build the server:
```bash
npm run build
```

3. Get your Sketch Engine API key:
   - Go to [https://www.sketchengine.eu](https://www.sketchengine.eu) and log in (or create a free account)
   - Click on your username in the top-right corner
   - Select **"My Account"** from the dropdown menu
   - In the Account page, find the **"API Key"** section
   - Click **"Generate API Key"** if you don't have one, or copy your existing key
   - Save this key securely - you'll need it for the configuration below

## Installation Options

### Option 1: Download Pre-built Executable (Recommended)

Download the standalone executable for your platform from the [releases page](https://github.com/ricCap/sketch-engine-mcp-server/releases):
- **Linux (x64)**: `sketch-engine-mcp-linux-x64`
- **macOS (Intel)**: `sketch-engine-mcp-macos-x64`
- **macOS (Apple Silicon)**: `sketch-engine-mcp-macos-arm64`
- **Windows (x64)**: `sketch-engine-mcp-win-x64.exe`

**Standalone executables with Node.js runtime included - no Node.js installation required!**

Built with Node.js 21+ Single Executable Applications (SEA) for:
- ✅ Enhanced security (addresses CVE-2024-24828)
- ✅ No external dependencies
- ✅ Smaller attack surface
- ✅ Official Node.js feature (no deprecated packages)

Make it executable (Linux/macOS only):
```bash
chmod +x sketch-engine-mcp-linux-x64
```

### Option 2: Build from Source

**Requirements**: Node.js 21+ (tested with Node.js 25)

```bash
git clone https://github.com/ricCap/sketch-engine-mcp-server.git
cd sketch-engine-mcp-server
npm install
npm run package
```

The standalone executable for your current platform will be in the `build/` directory.

**Note**: Node.js SEA requires building on each target platform. For cross-platform builds, use the GitHub Actions workflow or build on each platform individually.

## Configure with Claude Desktop

To use this MCP server with Claude Desktop, add the following configuration to your Claude Desktop config file:

**Location of config file:**
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

### Using Pre-built Executable (No Node.js Required):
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

### Using Source Build (Development - Requires Node.js 21+):
```json
{
  "mcpServers": {
    "sketch-engine": {
      "command": "node",
      "args": ["/path/to/sketch-engine-mcp-server/dist/index.js"],
      "env": {
        "SKETCH_ENGINE_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

Replace the path with the actual location of your executable/source and `your_api_key_here` with your actual Sketch Engine API key.

After adding this configuration, restart Claude Desktop to load the MCP server.

## Configure with Claude Code CLI (No Desktop Required)

**Good news!** You don't need Claude Desktop installed. Claude Code CLI uses the same configuration file.

### Setup for CLI-only usage:

1. **Create the config directory** (if it doesn't exist):
```bash
mkdir -p ~/.config/Claude
```

2. **Create or edit the config file**:
```bash
nano ~/.config/Claude/claude_desktop_config.json
```

3. **Add the MCP server configuration** (using pre-built executable - no Node.js needed):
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

Or using source build (development only - requires Node.js 21+):
```json
{
  "mcpServers": {
    "sketch-engine": {
      "command": "node",
      "args": ["/path/to/sketch-engine-mcp-server/dist/index.js"],
      "env": {
        "SKETCH_ENGINE_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

4. **Start or restart Claude Code CLI** to load the new MCP server

### Verify the server is working:
- List available corpora: "use sketch-engine to list available corpora"
- Search concordances: "Find concordances for 'the' in the susanne corpus using sketch-engine"
- Get corpus info: "Get information about the preloaded/susanne2_2 corpus using sketch-engine"

## Manual Server Usage

To run the server manually for testing:
```bash
npm start
```

## Available Tools

### Core Corpus Analysis
- **get_corpus_info**: Get statistics and information about a corpus
- **get_wordlist**: Generate frequency wordlists from a corpus
- **get_concordance**: Search for concordance lines using CQL queries
- **get_word_sketch**: Get grammatical relations and collocations for a lemma
- **get_word_sketch_diff**: Compare two words/lemmas via their collocations to observe behavioral differences
- **execute_cql_query**: Execute arbitrary CQL (Corpus Query Language) queries with full control over query parameters

### Advanced Analysis
- **get_frequency_distribution**: Get frequency distribution for queries
- **get_keywords**: Extract keywords by comparing two corpora
- **get_collocations**: Get collocations for a specific query

### Corpus Management
- **get_corpora**: List available corpora

## Usage Examples

### Quick Start with Claude
```
"Get the word sketch for 'happiness' using the EnTenTen21 corpus"
"Find collocations for 'artificial intelligence'"
"Show me a concordance search for 'climate change'"
```

📖 **For comprehensive examples, suggested prompts, and detailed workflows, see [EXAMPLES.md](docs/EXAMPLES.md)**

### API Parameter Examples

### Get corpus information
```json
{
  "corpname": "preloaded/susanne2_2",
  "format": "json"
}
```

### Search concordances
```json
{
  "corpname": "preloaded/susanne2_2",
  "q": "[word=\"the\"]",
  "pagesize": 20
}
```

### Generate wordlist
```json
{
  "corpname": "preloaded/susanne2_2",
  "wlattr": "lemma",
  "wlmaxitems": 50
}
```

### Get word sketch
```json
{
  "corpname": "preloaded/susanne2_2",
  "lemma": "run"
}
```

## Authentication

The server uses Bearer token authentication. You need a valid Sketch Engine API key.

### How to Generate Your API Key

1. **Visit Sketch Engine**: Go to [https://www.sketchengine.eu](https://www.sketchengine.eu)
2. **Create an account** (if you don't have one):
   - Click "Register" or "Sign up"
   - Sketch Engine offers free trial accounts with access to many corpora
3. **Log in** to your account
4. **Access your account settings**:
   - Click on your **username** in the top-right corner
   - Select **"My Account"** from the dropdown menu
5. **Generate your API key**:
   - Scroll to the **"API Key"** section
   - If you don't have a key, click **"Generate API Key"**
   - If you already have a key, it will be displayed here
   - **Copy the key** - you'll need it for the MCP server configuration
6. **Keep your key secure**: Treat it like a password and don't share it publicly

### Using Your API Key

Add the key to your Claude Desktop configuration file (see configuration sections above) in the `SKETCH_ENGINE_API_KEY` environment variable.

## Error Handling

The server includes comprehensive error handling for:
- Missing API keys
- Invalid parameters
- API rate limits
- Network errors
- Authentication failures

All errors are returned with descriptive messages to help diagnose issues.

## Technology & Security

### Single Executable Applications (SEA)

This server uses **Node.js 21+ Single Executable Applications** to create standalone executables:

- **Official Node.js Feature**: Native support since Node.js 21
- **Security**: Addresses CVE-2024-24828 (Local Privilege Escalation in deprecated `pkg` package)
- **No Dependencies**: Full Node.js runtime embedded in executable
- **Cross-Platform**: Build on each target platform for optimal compatibility

### Build Process

Executables are built using:
1. **TypeScript compilation** → JavaScript
2. **esbuild bundling** → Single bundle file
3. **SEA blob generation** → Platform-specific blob
4. **Binary injection** → Inject blob into Node.js binary
5. **Code signing** → Sign executable (macOS automatic)

### Performance Considerations

The SEA configuration prioritizes **cross-platform compatibility** over maximum performance:
- `useSnapshot: false` - Snapshots are platform-specific
- `useCodeCache: false` - Code cache is platform-specific

**Trade-off**: ~50-100ms slower startup time, but executables work across all platforms built by CI/CD.

For platform-specific optimized builds, enable these features in `sea-config.json`.

## Development

See [CLAUDE.md](CLAUDE.md) for comprehensive development documentation including:
- Building executables with Node.js SEA
- Platform-specific notes
- Performance optimization options
- CI/CD workflows
- Release process

## Contributing

Contributions are welcome! Please ensure:
- Node.js 21+ for development
- All tests pass: `npm test`
- Documentation is updated
- Code follows existing style

## License

See LICENSE file for details.