#!/usr/bin/env bash

# Build script for Node.js Single Executable Applications (SEA)
# This replaces the deprecated pkg package

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Building Sketch Engine MCP Server with Node.js SEA${NC}"
echo "=================================================="

# Ensure we're using Node.js 21+
NODE_VERSION=$(node --version | cut -d'.' -f1 | tr -d 'v')
if [ "$NODE_VERSION" -lt 21 ]; then
    echo -e "${RED}Error: Node.js 21+ is required for SEA support${NC}"
    echo "Current version: $(node --version)"
    echo "Please upgrade Node.js or use nvm: nvm install 25 && nvm use 25"
    exit 1
fi

echo -e "${GREEN}✓${NC} Using Node.js $(node --version)"

# Clean and prepare directories
echo -e "\n${YELLOW}Cleaning build directories...${NC}"
rm -rf dist build
mkdir -p dist build

# Step 1: Compile TypeScript
echo -e "\n${YELLOW}Step 1: Compiling TypeScript...${NC}"
npm run build

# Step 2: Bundle with esbuild
echo -e "\n${YELLOW}Step 2: Bundling with esbuild...${NC}"
npm run bundle

# Step 3: Generate SEA blob
echo -e "\n${YELLOW}Step 3: Generating SEA preparation blob...${NC}"
node --experimental-sea-config sea-config.json

# Step 4: Build platform-specific executables
echo -e "\n${YELLOW}Step 4: Building platform-specific executables...${NC}"

# Detect current platform
PLATFORM=$(uname -s | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m)

# Build for current platform first (for testing)
echo -e "${GREEN}Building for current platform: $PLATFORM-$ARCH${NC}"

case "$PLATFORM" in
    darwin)
        # macOS
        if [ "$ARCH" = "arm64" ]; then
            OUTPUT="build/sketch-engine-mcp-macos-arm64"
        else
            OUTPUT="build/sketch-engine-mcp-macos-x64"
        fi

        # Copy node binary
        cp $(command -v node) "$OUTPUT"

        # Remove signature
        codesign --remove-signature "$OUTPUT"

        # Inject blob
        npx postject "$OUTPUT" NODE_SEA_BLOB dist/sea-prep.blob \
            --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2 \
            --macho-segment-name NODE_SEA

        # Re-sign
        codesign --sign - "$OUTPUT"

        # Make executable
        chmod +x "$OUTPUT"

        echo -e "${GREEN}✓${NC} Built: $OUTPUT"
        ;;

    linux)
        OUTPUT="build/sketch-engine-mcp-linux-x64"

        # Copy node binary
        cp $(command -v node) "$OUTPUT"

        # Inject blob
        npx postject "$OUTPUT" NODE_SEA_BLOB dist/sea-prep.blob \
            --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2

        # Make executable
        chmod +x "$OUTPUT"

        echo -e "${GREEN}✓${NC} Built: $OUTPUT"
        ;;

    msys*|mingw*|cygwin*)
        # Windows build (recommended: use CI/CD or build via WSL for better compatibility)
        OUTPUT="build/sketch-engine-mcp-win-x64.exe"

        echo -e "${YELLOW}Note:${NC} Building on Windows native environment"
        echo "For better compatibility, consider building via CI/CD or WSL"

        # Copy node binary (using Node.js to handle Windows path separators)
        node -e "require('fs').copyFileSync(process.execPath, '$OUTPUT')"

        # Inject blob
        npx postject "$OUTPUT" NODE_SEA_BLOB dist/sea-prep.blob \
            --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2

        echo -e "${GREEN}✓${NC} Built: $OUTPUT"
        ;;

    *)
        echo -e "${RED}Error: Unknown platform $PLATFORM${NC}"
        echo "Supported platforms: darwin (macOS), linux, windows (via MSYS/MinGW/Cygwin)"
        echo "Please build on a supported platform or use CI/CD"
        exit 1
        ;;
esac

# Step 5: Copy documentation
echo -e "\n${YELLOW}Step 5: Copying documentation...${NC}"
if cp docs/USER_GUIDE.md CHANGELOG.md docs/EXAMPLES.md README.md build/ 2>/dev/null; then
    echo -e "${GREEN}✓${NC} Documentation copied"
else
    echo -e "${YELLOW}⚠${NC} Warning: Some documentation files could not be copied"
    echo "This is not critical, but release artifacts will be missing documentation"
fi

# Summary
echo -e "\n${GREEN}=================================================="
echo "Build complete!"
echo "==================================================${NC}"
echo ""
echo "Built executables:"
ls -lh build/sketch-engine-mcp-* 2>/dev/null || echo "No executables found"
echo ""
echo -e "${YELLOW}Note:${NC} Cross-platform builds require building on each target platform"
echo "or using CI/CD with platform-specific runners."
echo ""
echo "To test the executable:"
echo "  SKETCH_ENGINE_API_KEY=your_key ./build/sketch-engine-mcp-$(uname -s | tr '[:upper:]' '[:lower:]')-$(uname -m | sed 's/x86_64/x64/')"
