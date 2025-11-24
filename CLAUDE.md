# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Model Context Protocol (MCP) server that provides access to the Sketch Engine API for corpus linguistics and text analysis. The server exposes 9 tools for linguistic analysis including concordance searches, word sketches, wordlists, and corpus comparisons.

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
3. **MCP server setup** (`src/index.ts:119-344`): Registers 9 tools with their schemas
4. **Request handler** (`src/index.ts:346-471`): Routes tool calls and handles errors

### Available Tools
- `get_corpus_info`: Corpus statistics and metadata
- `get_wordlist`: Frequency-based word lists
- `get_concordance`: Search concordance lines with CQL queries
- `get_word_sketch`: Grammatical relations for lemmas
- `get_word_sketch_diff`: Compare two words/lemmas via their collocations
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

## Building Executables

The project uses **Node.js Single Executable Applications (SEA)** to create standalone executables that don't require Node.js installation on the target system.

### Requirements
- **Node.js 21+** (tested with Node.js 25)
- For cross-platform builds: Build on each target platform or use CI/CD with platform-specific runners

### Build Process
The build process is automated via the `scripts/build-sea.sh` script:

```bash
# Build executable for current platform
npm run package
```

This will:
1. Compile TypeScript to JavaScript (`npm run build`)
2. Bundle with esbuild (`npm run bundle`)
3. Generate SEA preparation blob using `sea-config.json`
4. Copy the Node.js binary for the current platform
5. Inject the blob using `postject`
6. Sign the binary (macOS only)
7. Copy documentation files

### Configuration Files
- `sea-config.json`: SEA configuration (main script, output blob, options)
- `scripts/build-sea.sh`: Build script that handles the entire SEA process

### Platform-Specific Notes
- **macOS**: Requires code signing (handled automatically during build)
- **Linux**: No special requirements
- **Windows**:
  - Cross-compilation not supported; must build on Windows
  - Recommended: Build via CI/CD (GitHub Actions) or WSL for better compatibility
  - Native Windows builds use Node.js to handle path separators correctly

### Performance Trade-offs

The SEA configuration (`sea-config.json`) disables startup snapshots and code cache for cross-platform compatibility:

- **`useSnapshot: false`**: Snapshots are platform-specific (architecture + OS)
  - Disabled to ensure executables work across different platforms
  - Trade-off: ~50-100ms slower startup time

- **`useCodeCache: false`**: V8 code cache is platform-specific
  - Disabled to prevent incompatibility between build and target platforms
  - Trade-off: Slightly higher initial memory usage and JIT compilation time

**For platform-specific production builds**: If you only target one platform, enable these features for better performance:
```json
{
  "useSnapshot": true,
  "useCodeCache": true
}
```

### Security Note
This migration from the deprecated `pkg` package addresses **CVE-2024-24828** (Local Privilege Escalation vulnerability). Node.js SEA is the officially recommended replacement.

## Release Process

### Documentation Update Policy

**CRITICAL**: Always update user-facing documentation BEFORE finalizing any PR or release:

1. **README.md** - Main user documentation, installation instructions, requirements
2. **docs/USER_GUIDE.md** - Detailed setup and usage guide
3. **docs/EXAMPLES.md** - Usage examples and workflows
4. **CLAUDE.md** - Development documentation (this file)
5. **CHANGELOG.md** - Version history (required for releases)

**Why this matters**: Out-of-date documentation confuses users, wastes support time, and damages project credibility. Documentation is code and must be treated with the same rigor.

### PR Preparation Checklist

**CRITICAL**: Before requesting PR review or marking a PR as ready, verify ALL items below:

#### Code Quality
- [ ] **Tests added**:
  - [ ] Unit tests for new client methods (`src/__tests__/client.test.ts`)
  - [ ] Validation tests for new/modified schemas (`src/__tests__/validation.test.ts`)
  - [ ] Integration tests if adding new tools (`src/__tests__/integration.test.ts`)
  - [ ] All tests passing (`npm test`)

- [ ] **Schema validation**:
  - [ ] Parameter validation added for all new parameters
  - [ ] Conditional/dependent parameters validated using `.refine()` when applicable
  - [ ] Error messages are clear and actionable

- [ ] **TypeScript**:
  - [ ] No TypeScript errors or warnings
  - [ ] Types properly imported and used
  - [ ] No unused imports or variables

#### Documentation
- [ ] **CHANGELOG.md**:
  - [ ] New features/fixes added to `[Unreleased]` section
  - [ ] Proper categorization (Added, Changed, Fixed, etc.)
  - [ ] Issue number referenced (e.g., `#13`)

- [ ] **docs/EXAMPLES.md**:
  - [ ] Usage examples added for new tools/features
  - [ ] Quick start prompts updated if applicable
  - [ ] Detailed usage section added with explanations

- [ ] **README.md** (if applicable):
  - [ ] Tool list updated if adding new tools
  - [ ] Installation/configuration updated if changed

- [ ] **docs/USER_GUIDE.md** (if applicable):
  - [ ] User-facing changes documented
  - [ ] Setup instructions updated if needed

#### Code Review Readiness
- [ ] **Self-review completed**:
  - [ ] No debug code, console.logs, or temporary comments
  - [ ] Code follows existing patterns and style
  - [ ] Commit messages are clear and descriptive

- [ ] **PR description**:
  - [ ] Clear explanation of changes
  - [ ] Links to related issues
  - [ ] Breaking changes highlighted (if any)

**Why this checklist exists**: PR #15 initially missed test coverage, schema validation, and documentation updates. This checklist ensures comprehensive PRs that don't require multiple review rounds.

### Before Every Release

**IMPORTANT**: When creating a new release, you MUST update these files:

1. **`CHANGELOG.md`** - REQUIRED for every release:
   - Move items from `[Unreleased]` section to a new version section
   - Add release date in ISO format: `## [X.Y.Z] - YYYY-MM-DD`
   - Categorize changes: Added, Changed, Deprecated, Removed, Fixed, Security
   - Update comparison links at the bottom of the file

2. **`package.json`** - Update version number:
   - Follow [Semantic Versioning](https://semver.org/): MAJOR.MINOR.PATCH
   - MAJOR: Breaking changes
   - MINOR: New features (backwards compatible)
   - PATCH: Bug fixes (backwards compatible)

3. **Review documentation** for accuracy:
   - `README.md` - Technical docs
   - `docs/USER_GUIDE.md` - User-facing installation guide
   - `docs/EXAMPLES.md` - Usage examples

### Creating a Release

See [RELEASE.md](docs/RELEASE.md) for complete step-by-step instructions.

**Quick reference:**
```bash
# 1. Update version in package.json and CHANGELOG.md
# 2. Commit changes
git add package.json CHANGELOG.md
git commit -m "Release v1.0.0"

# 3. Build release artifacts
npm run package

# 4. Create and push tag
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0

# 5. Create GitHub release (see docs/RELEASE.md for details)
```

### Release Checklist

- [ ] All tests passing (`npm test`)
- [ ] Version bumped in `package.json`
- [ ] `CHANGELOG.md` updated with new version and changes
- [ ] Documentation reviewed and updated
- [ ] Changes committed and pushed
- [ ] Git tag created and pushed
- [ ] GitHub release created with all executables and docs
- [ ] Release tested by downloading and running executables

### What Gets Included in Releases

When you run `npm run package`, these files are automatically included in the `build/` directory:
- Executable for current platform only (use CI/CD for multi-platform builds)
- `docs/USER_GUIDE.md` - User installation and usage guide
- `CHANGELOG.md` - Version history
- `docs/EXAMPLES.md` - Usage examples
- `README.md` - Technical documentation

**Note**: Unlike the deprecated `pkg` package, Node.js SEA requires building on each target platform. Use GitHub Actions CI/CD workflows to build for all platforms (Linux, macOS Intel/ARM, Windows).

All built executables and documentation should be uploaded as release assets on GitHub.
- Make sure to check that CLAUDE.md is up to date before finalising every PR
- memorize use preloaded/ententen21_tt31 as a default corpora for english if the user does not specify one