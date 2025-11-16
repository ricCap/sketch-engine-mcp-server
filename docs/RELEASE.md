# Release Instructions

This document provides instructions for creating and publishing releases of the Sketch Engine MCP Server.

## Prerequisites

- Git repository with write access
- Node.js 18+ installed
- GitHub account with repository access
- All tests passing (`npm test`)

## Release Checklist

### 1. Pre-Release Preparation

- [ ] Ensure all changes are committed and pushed
- [ ] Run tests: `npm test`
- [ ] Update version number in `package.json`
- [ ] Update `CHANGELOG.md` with new version and changes
- [ ] Review and update documentation if needed
- [ ] Commit version bump and changelog updates

### 2. Build Release Artifacts

```bash
# Build executables and copy documentation
npm run package

# This will create:
# - build/sketch-engine-mcp-linux-x64
# - build/sketch-engine-mcp-macos-x64
# - build/sketch-engine-mcp-macos-arm64
# - build/sketch-engine-mcp-win-x64.exe
# - build/USER_GUIDE.md
# - build/CHANGELOG.md
# - build/EXAMPLES.md
# - build/README.md
```

### 3. Test the Executables

Test at least one platform executable:

```bash
# Linux/macOS
chmod +x build/sketch-engine-mcp-linux-x64
./build/sketch-engine-mcp-linux-x64

# Windows (PowerShell)
.\build\sketch-engine-mcp-win-x64.exe
```

The server should start without errors (it will wait for stdio input).

### 4. Create Git Tag

```bash
# Create annotated tag
git tag -a v1.0.0 -m "Release version 1.0.0"

# Push tag to GitHub
git push origin v1.0.0
```

### 5. Create GitHub Release

#### Option A: Using GitHub Web Interface (Recommended)

1. Go to your repository on GitHub
2. Click **"Releases"** in the right sidebar
3. Click **"Draft a new release"**
4. Fill in the release form:
   - **Tag version**: Select the tag you just created (e.g., `v1.0.0`)
   - **Release title**: `v1.0.0` (or descriptive name like "v1.0.0 - Initial Release")
   - **Description**: Copy the relevant section from `CHANGELOG.md`
5. **Upload release assets** (drag and drop):
   - `build/sketch-engine-mcp-linux-x64`
   - `build/sketch-engine-mcp-macos-x64`
   - `build/sketch-engine-mcp-macos-arm64`
   - `build/sketch-engine-mcp-win-x64.exe`
   - `build/USER_GUIDE.md`
   - `build/CHANGELOG.md`
   - `build/EXAMPLES.md`
   - `build/README.md`
6. Check **"Set as the latest release"** (if applicable)
7. Click **"Publish release"**

#### Option B: Using GitHub CLI

```bash
# Install GitHub CLI if needed: https://cli.github.com/

# Create release with assets
gh release create v1.0.0 \
  build/sketch-engine-mcp-linux-x64 \
  build/sketch-engine-mcp-macos-x64 \
  build/sketch-engine-mcp-macos-arm64 \
  build/sketch-engine-mcp-win-x64.exe \
  build/USER_GUIDE.md \
  build/CHANGELOG.md \
  build/EXAMPLES.md \
  build/README.md \
  --title "v1.0.0 - Initial Release" \
  --notes-file RELEASE_NOTES.md
```

### 6. Post-Release

- [ ] Verify the release appears on the GitHub releases page
- [ ] Test downloading and running executables from the release
- [ ] Announce the release (if applicable)
- [ ] Update documentation links if they reference version numbers

## Version Numbering

We follow [Semantic Versioning](https://semver.org/):

- **MAJOR** version (`X.0.0`): Breaking changes, incompatible API changes
- **MINOR** version (`0.X.0`): New features, backwards compatible
- **PATCH** version (`0.0.X`): Bug fixes, backwards compatible

### Examples:
- `1.0.0` → `1.0.1`: Bug fixes only
- `1.0.0` → `1.1.0`: New features added, backwards compatible
- `1.0.0` → `2.0.0`: Breaking changes, API incompatible with v1.x

## Changelog Updates

When updating `CHANGELOG.md`:

1. Move items from `[Unreleased]` to a new version section
2. Add release date in ISO format: `## [1.0.0] - 2025-10-04`
3. Categorize changes under:
   - **Added**: New features
   - **Changed**: Changes to existing functionality
   - **Deprecated**: Features to be removed in future versions
   - **Removed**: Removed features
   - **Fixed**: Bug fixes
   - **Security**: Security improvements
4. Update comparison links at the bottom of the file

## Automated Release (Optional)

### GitHub Actions Workflow

You can automate releases using GitHub Actions. Create `.github/workflows/release.yml`:

```yaml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Build executables
        run: npm run package

      - name: Create Release
        uses: softprops/action-gh-release@v1
        with:
          files: |
            build/sketch-engine-mcp-*
            build/USER_GUIDE.md
            build/CHANGELOG.md
            build/EXAMPLES.md
            build/README.md
          body_path: RELEASE_NOTES.md
          draft: false
          prerelease: false
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

This workflow will automatically build and create a release when you push a tag.

## Troubleshooting

### Build Fails

- Ensure all dependencies are installed: `npm ci`
- Check Node.js version: `node --version` (should be 18+)
- Clear build directory: `rm -rf build/` and rebuild

### Upload Fails

- Check file sizes (GitHub has a 2GB limit per file)
- Ensure you have write permissions to the repository
- Verify GitHub CLI is authenticated: `gh auth status`

### Executable Won't Run

- **Linux/macOS**: Add execute permissions: `chmod +x <file>`
- **macOS**: Remove quarantine: `xattr -d com.apple.quarantine <file>`
- **Windows**: Right-click → Properties → "Unblock"

## Support

For questions or issues with the release process, open an issue on GitHub.

---

**Remember**: Always test thoroughly before releasing! 🚀
