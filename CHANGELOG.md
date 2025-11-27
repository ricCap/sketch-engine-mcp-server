# Changelog

All notable changes to the Sketch Engine MCP Server will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.2] - 2025-11-27

### Security
- Updated body-parser dependency to address npm security vulnerability (#17)

## [0.3.1] - 2025-01-24

### Changed
- Enhanced USER_GUIDE.md with comprehensive macOS Gatekeeper troubleshooting section
  - Added detailed explanation of the "Apple could not verify" security warning
  - Provided two methods to bypass Gatekeeper: xattr command and right-click workaround
  - Explained why executables trigger Gatekeeper (lack of Apple notarization)
  - Added reassurance about executable safety with references to source code and GitHub Actions builds

## [0.3.0] - 2025-01-24

### Added
- `get_word_sketch_diff` tool for comparing two words/lemmas via their collocations (#13)
  - Support for three comparison modes: lemma comparison (default), word form comparison, and subcorpus comparison
  - Parameter validation ensures correct parameter dependencies (wordform1/2 for word form mode, subcorp1/2 for subcorpus mode)
  - Optional parameters for fine-tuning results: minfreq, maxcommon, maxexclusive, separate_blocks
  - Part of speech filtering with lpos parameter
- DEVELOPMENT.md with comprehensive technical documentation for developers
- Demo images (claude.gif, claude-output.png) for visual demonstration
- Default corpus note in CLAUDE.md for English queries

### Changed
- README.md completely reorganized for non-technical users
  - Simplified with plain language and removed technical jargon
  - Added step-by-step quick start guide (Download → API Key → Configure → Try)
  - Focused on user experience for linguists, researchers, and language learners
  - All technical content moved to DEVELOPMENT.md
  - Added friendly troubleshooting section with common issues
  - Clear "What Can You Do?" section with example queries

## [0.2.0] - 2025-11-23

### Added
- Node.js 21+ Single Executable Applications (SEA) support for secure, standalone deployment
- Standalone executables with embedded Node.js runtime (no Node.js installation required)
- `.nvmrc` file for consistent Node.js version management (Node.js 25)
- `scripts/build-sea.sh` automated build script for creating platform-specific executables
- `sea-config.json` configuration file for SEA blob generation
- Documentation update policy in CLAUDE.md requiring docs updates before PR finalization
- Cross-platform build instructions and performance trade-off documentation
- Enhanced security with official Node.js feature (addresses CVE-2024-24828)

### Changed
- **BREAKING**: Minimum Node.js version requirement increased from 18+ to 21+
- Build system migrated from deprecated `pkg` package to Node.js SEA
- CI testing matrix updated from [20.x, 25.x] to [21.x, 25.x]
- esbuild target changed from node25 to node21 for better compatibility
- GitHub Actions `build-executables.yml` completely rewritten for SEA multi-platform builds
- Comprehensive README.md updates with SEA information, security notes, and installation guide
- CLAUDE.md updated with SEA build process, performance considerations, and documentation policy
- Build script error handling improved with explicit error messages

### Removed
- `pkg` package and 87 dependencies (deprecated, security vulnerability CVE-2024-24828)

### Fixed
- CVE-2024-24828: Local Privilege Escalation vulnerability in deprecated pkg package
- High severity vulnerability in axios (via dependabot)
- Moderate severity vulnerability in js-yaml (via dependabot)

### Security
- Enhanced security by removing deprecated pkg package (CVE-2024-24828)
- Smaller attack surface using official Node.js SEA feature instead of third-party packaging
- No external runtime dependencies in executables

## [0.1.1] - 2025-11-23

### Added
- `execute_cql_query` tool for executing arbitrary CQL (Corpus Query Language) queries
- Support for simple CQL queries via `q` parameter with inline examples
- Support for complex CQL queries via `json` parameter (filters, sorts, parallel concordances)
- GitHub Actions CI/CD workflows for automated testing
- E2E testing in CI pipeline
- Comprehensive CQL examples in EXAMPLES.md
- Link to Sketch Engine CQL documentation in tool descriptions

### Changed
- Enhanced EXAMPLES.md with detailed CQL query patterns and use cases

### Fixed
- execute_cql_query and get_concordance tools parameter handling
- Integration tests with valid corpus and API response structure
- TypeScript errors in test suite
- Failing test for getConcordance action parameter

## [0.1.0] - 2025-11-19

### Added
- USER_GUIDE.md with comprehensive installation and usage instructions
- CHANGELOG.md to track version history
- Support documentation for Google Gemini Desktop configuration
- Instructions for obtaining Sketch Engine API keys in README

### Changed
- Improved README.md with detailed API key generation steps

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
- Comprehensive test suite with unit and integration tests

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

[Unreleased]: https://github.com/ricCap/sketch-engine-mcp-server/compare/v0.3.2...HEAD
[0.3.2]: https://github.com/ricCap/sketch-engine-mcp-server/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/ricCap/sketch-engine-mcp-server/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/ricCap/sketch-engine-mcp-server/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/ricCap/sketch-engine-mcp-server/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/ricCap/sketch-engine-mcp-server/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/ricCap/sketch-engine-mcp-server/compare/v1.0.0...v0.1.0
[1.0.0]: https://github.com/ricCap/sketch-engine-mcp-server/releases/tag/v1.0.0
