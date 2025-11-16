# Changelog

All notable changes to the Sketch Engine MCP Server will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial MCP server implementation with 8 tools for corpus linguistics analysis:
  - `get_corpus_info` - Get statistics and metadata about a corpus
  - `get_wordlist` - Generate frequency-based word lists
  - `get_concordance` - Search concordance lines with CQL queries
  - `get_word_sketch` - Get grammatical relations for lemmas
  - `get_corpora` - List available corpora
  - `get_frequency_distribution` - Analyze query frequency distributions
  - `get_keywords` - Extract keywords by comparing corpora
  - `get_collocations` - Get collocation analysis for queries
  - `execute_cql_query` - Execute arbitrary CQL (Corpus Query Language) queries
- Support for simple CQL queries via `q` parameter with inline examples
- Support for complex CQL queries via `json` parameter (filters, sorts, parallel concordances)
- Automatic response caching system to handle large API responses
- Response size management with intelligent summaries
- Comprehensive error handling for API errors and validation
- Standalone executable packaging for all major platforms (Linux, macOS, Windows)
- No Node.js installation required for pre-built executables
- Bearer token authentication with Sketch Engine API
- Zod schema validation for all tool parameters
- Support for Claude Desktop and Claude Code CLI
- Support for Google Gemini Desktop configuration
- EXAMPLES.md with detailed usage examples and workflows
- Comprehensive CQL examples in EXAMPLES.md
- Link to Sketch Engine CQL documentation in tool descriptions
- USER_GUIDE.md with comprehensive installation and usage instructions
- CHANGELOG.md to track version history
- Cache directory for persistent storage of large responses
- Token limit protection (20,000 token conservative limit)
- Platform-specific installation scripts
- Instructions for obtaining Sketch Engine API keys in README
- GitHub Actions CI/CD workflows for automated testing
- Comprehensive test suite with unit and integration tests

### Changed
- Improved README.md with detailed API key generation steps
- Enhanced EXAMPLES.md with detailed CQL query patterns and use cases

### Security
- API key stored as environment variable
- No API key logging or exposure in error messages
- Secure Bearer token authentication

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

[Unreleased]: https://github.com/ricCap/sketch-engine-mcp-server/compare/main...HEAD
