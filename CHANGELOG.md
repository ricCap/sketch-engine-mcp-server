# Changelog

All notable changes to the Sketch Engine MCP Server will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- `execute_cql_query` tool for executing arbitrary CQL (Corpus Query Language) queries
- Support for simple CQL queries via `q` parameter with inline examples
- Support for complex CQL queries via `json` parameter (filters, sorts, parallel concordances)
- Comprehensive CQL examples in EXAMPLES.md
- Link to Sketch Engine CQL documentation in tool description
- USER_GUIDE.md with comprehensive installation and usage instructions
- CHANGELOG.md to track version history
- Support documentation for Google Gemini Desktop configuration
- Instructions for obtaining Sketch Engine API keys in README

### Changed
- Improved README.md with detailed API key generation steps
- Enhanced EXAMPLES.md with detailed CQL query patterns and use cases

## [1.0.0] - 2025-10-04

### Added
- Initial release of Sketch Engine MCP Server
- 8 MCP tools for corpus linguistics analysis:
  - `get_corpus_info` - Get statistics and metadata about a corpus
  - `get_wordlist` - Generate frequency-based word lists
  - `get_concordance` - Search concordance lines with CQL queries
  - `get_word_sketch` - Get grammatical relations for lemmas
  - `get_corpora` - List available corpora
  - `get_frequency_distribution` - Analyze query frequency distributions
  - `get_keywords` - Extract keywords by comparing corpora
  - `get_collocations` - Get collocation analysis for queries
- Automatic response caching system to handle large API responses
- Response size management with intelligent summaries
- Comprehensive error handling for API errors and validation
- Standalone executable packaging for all major platforms (Linux, macOS, Windows)
- No Node.js installation required for pre-built executables
- Bearer token authentication with Sketch Engine API
- Zod schema validation for all tool parameters
- Support for Claude Desktop and Claude Code CLI
- EXAMPLES.md with detailed usage examples and workflows
- Cache directory for persistent storage of large responses
- Token limit protection (20,000 token conservative limit)
- Platform-specific installation scripts

### Security
- API key stored as environment variable
- No API key logging or exposure in error messages
- Secure Bearer token authentication

---

## Release Notes

### Version 1.0.0 - First Stable Release

This is the first stable release of the Sketch Engine MCP Server. It provides a complete, production-ready integration between Claude/Gemini and Sketch Engine's corpus linguistics platform.

**Key Features:**
- ✅ All 8 core Sketch Engine API endpoints supported
- ✅ Standalone executables (no dependencies required)
- ✅ Automatic caching for large responses
- ✅ Cross-platform support (Linux, macOS, Windows)
- ✅ Compatible with Claude Desktop, Claude Code CLI, and Google Gemini Desktop
- ✅ Comprehensive documentation and examples

**What's Included:**
- Pre-built executables for all major platforms
- USER_GUIDE.md - Complete installation and usage guide
- EXAMPLES.md - Detailed linguistic analysis examples
- README.md - Technical documentation
- CLAUDE.md - Development guidance for Claude Code

**Getting Started:**
1. Download the appropriate executable for your platform from the releases page
2. Get a free Sketch Engine API key from https://www.sketchengine.eu
3. Configure your AI assistant (Claude or Gemini) with the server
4. Start analyzing corpora!

---

## How to Read This Changelog

- **Added**: New features
- **Changed**: Changes to existing functionality
- **Deprecated**: Features that will be removed in future versions
- **Removed**: Features that have been removed
- **Fixed**: Bug fixes
- **Security**: Security improvements or fixes

## Version Numbering

We use [Semantic Versioning](https://semver.org/):
- **MAJOR** version (X.0.0): Incompatible API changes
- **MINOR** version (0.X.0): New functionality, backwards compatible
- **PATCH** version (0.0.X): Bug fixes, backwards compatible

## Stay Updated

Check this file with each new release to see what's changed, improved, or fixed!

[Unreleased]: https://github.com/YOUR_USERNAME/SketchEngineMCP/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/YOUR_USERNAME/SketchEngineMCP/releases/tag/v1.0.0
