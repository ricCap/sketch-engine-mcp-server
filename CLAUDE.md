# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Model Context Protocol (MCP) server that provides access to the Sketch Engine API for corpus linguistics and text analysis. The server exposes 8 tools for linguistic analysis including concordance searches, word sketches, wordlists, and corpus comparisons.

## Essential Commands

```bash
# Install dependencies
npm install

# Build the project (compiles TypeScript to dist/)
npm run build

# Start the server in production mode
npm start

# Start in development mode with auto-reload
npm run dev
```

## Architecture

### Core Structure
- **Single file architecture**: All functionality is in `src/index.ts` (~500 lines)
- **MCP Server**: Built on `@modelcontextprotocol/sdk` for tool integration with Claude
- **API Client**: Uses axios with Bearer token authentication to communicate with Sketch Engine API at `https://api.sketchengine.eu`
- **Input validation**: Uses Zod schemas for all tool parameters

### Key Components
1. **SketchEngineClient class** (`src/index.ts:65-117`): Handles all API communication
2. **Zod schemas** (`src/index.ts:14-63`): Define and validate input parameters for each tool
3. **MCP server setup** (`src/index.ts:119-344`): Registers 8 tools with their schemas
4. **Request handler** (`src/index.ts:346-471`): Routes tool calls and handles errors

### Available Tools
- `get_corpus_info`: Corpus statistics and metadata
- `get_wordlist`: Frequency-based word lists
- `get_concordance`: Search concordance lines with CQL queries
- `get_word_sketch`: Grammatical relations for lemmas
- `get_corpora`: List available corpora
- `get_frequency_distribution`: Query frequency analysis
- `get_keywords`: Comparative keyword extraction
- `get_collocations`: Collocation analysis

## Configuration

### Environment Variables
- `SKETCH_ENGINE_API_KEY`: Required Bearer token for Sketch Engine API access

### MCP Server Configuration
Add to Claude Desktop config (`~/.config/Claude/claude_desktop_config.json`):
```json
{
  "mcpServers": {
    "sketch-engine": {
      "command": "node",
      "args": ["/path/to/SketchEngineMCP/dist/index.js"],
      "env": {
        "SKETCH_ENGINE_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

## Error Handling
- Comprehensive error handling for missing API keys, invalid parameters, network errors
- Axios errors are caught and re-thrown with descriptive messages
- Process-level handlers for uncaught exceptions and unhandled rejections

## Response Caching & Size Management

The server implements automatic response caching and size management to prevent token limit errors:

### Caching System
- **Cache location**: `cache/` directory (created automatically)
- **Cache keys**: MD5 hash of tool name + parameters
- **Storage**: Full API responses stored as JSON files
- **Purpose**: Prevents loss of large API responses that exceed Claude's token limits

### Response Size Handling
- **Token limit**: 20,000 tokens (conservative limit below Claude's 25k max)
- **Large responses**: Automatically cached with summary provided to Claude
- **Token estimation**: ~4 characters per token for JSON data
- **Helpful hints**: Specific guidance for each tool on how to reduce response size

### Size Management by Tool
- **get_corpora**: Shows first 5 corpora, suggests specific corpus names
- **get_wordlist**: Shows first 10 words, recommends `wlmaxitems` parameter (20-50)
- **get_concordance**: Recommends `pagesize` parameter (10-20)
- **get_keywords**: Recommends smaller `wlmaxitems` values
- Other tools provide specific filtering advice

## Development Notes
- TypeScript compilation target: ES2022 with ESNext modules
- Uses ESM imports throughout
- All API responses are cached and size-checked before returning
- Server runs on stdio transport for MCP communication
- Cache files are persistent across server restarts