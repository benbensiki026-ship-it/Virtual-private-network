#!/bin/bash

# SecureVPN Build and Package Script
# This script compiles the server, packages the client, and creates a distributable archive

set -e

echo "=================================="
echo "SecureVPN Build & Package Script"
echo "=================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Project information
PROJECT_NAME="SecureVPN"
VERSION="1.0.0"
BUILD_DIR="build"
DIST_DIR="dist"
PACKAGE_NAME="securevpn-${VERSION}"

# Function to print colored output
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check for required tools
check_requirements() {
    print_info "Checking build requirements..."
    
    local missing_tools=()
    
    if ! command -v g++ &> /dev/null; then
        missing_tools+=("g++")
    fi
    
    if ! command -v make &> /dev/null; then
        missing_tools+=("make")
    fi
    
    if ! pkg-config --exists openssl &> /dev/null; then
        missing_tools+=("openssl-dev")
    fi
    
    if [ ${#missing_tools[@]} -ne 0 ]; then
        print_error "Missing required tools: ${missing_tools[*]}"
        echo ""
        echo "Please install missing dependencies:"
        echo "  Ubuntu/Debian: sudo apt-get install build-essential libssl-dev"
        echo "  Fedora/RHEL:   sudo dnf install gcc-c++ make openssl-devel"
        echo "  Arch:          sudo pacman -S base-devel openssl"
        echo "  macOS:         brew install openssl"
        exit 1
    fi
    
    print_info "All requirements satisfied ✓"
}

# Clean previous builds
clean_build() {
    print_info "Cleaning previous builds..."
    rm -rf "${BUILD_DIR}" "${DIST_DIR}"
    make clean 2>/dev/null || true
    print_info "Clean complete ✓"
}

# Build server
build_server() {
    print_info "Building VPN server..."
    
    if [ ! -f "Makefile" ]; then
        print_error "Makefile not found!"
        exit 1
    fi
    
    make all
    
    if [ ! -f "bin/vpn_server" ]; then
        print_error "Server build failed!"
        exit 1
    fi
    
    print_info "Server build complete ✓"
}

# Prepare client files
prepare_client() {
    print_info "Preparing client files..."
    
    if [ ! -d "client" ]; then
        print_error "Client directory not found!"
        exit 1
    fi
    
    # Minify CSS and JS (optional)
    # If uglify-js and clean-css are installed, use them
    if command -v uglifyjs &> /dev/null && [ -f "client/js/app.js" ]; then
        print_info "Minifying JavaScript..."
        uglifyjs client/js/app.js -o client/js/app.min.js -c -m
    fi
    
    if command -v cleancss &> /dev/null && [ -f "client/css/style.css" ]; then
        print_info "Minifying CSS..."
        cleancss -o client/css/style.min.css client/css/style.css
    fi
    
    print_info "Client preparation complete ✓"
}

# Create distribution package
create_package() {
    print_info "Creating distribution package..."
    
    # Create distribution directory
    mkdir -p "${DIST_DIR}/${PACKAGE_NAME}"
    
    # Copy server binary
    mkdir -p "${DIST_DIR}/${PACKAGE_NAME}/server"
    cp bin/vpn_server "${DIST_DIR}/${PACKAGE_NAME}/server/"
    
    # Copy client files
    cp -r client "${DIST_DIR}/${PACKAGE_NAME}/"
    
    # Copy documentation
    cp README.md "${DIST_DIR}/${PACKAGE_NAME}/"
    
    # Create installation script
    cat > "${DIST_DIR}/${PACKAGE_NAME}/install.sh" << 'EOF'
#!/bin/bash

echo "Installing SecureVPN..."

# Check for root privileges
if [ "$EUID" -ne 0 ]; then
    echo "Please run as root (use sudo)"
    exit 1
fi

# Install server
cp server/vpn_server /usr/local/bin/
chmod +x /usr/local/bin/vpn_server

# Install client
mkdir -p /usr/local/share/securevpn
cp -r client /usr/local/share/securevpn/

echo "SecureVPN installed successfully!"
echo ""
echo "To start the server: vpn_server 8443"
echo "To access client: Open /usr/local/share/securevpn/client/index.html"
EOF
    
    chmod +x "${DIST_DIR}/${PACKAGE_NAME}/install.sh"
    
    # Create uninstall script
    cat > "${DIST_DIR}/${PACKAGE_NAME}/uninstall.sh" << 'EOF'
#!/bin/bash

echo "Uninstalling SecureVPN..."

# Check for root privileges
if [ "$EUID" -ne 0 ]; then
    echo "Please run as root (use sudo)"
    exit 1
fi

rm -f /usr/local/bin/vpn_server
rm -rf /usr/local/share/securevpn

echo "SecureVPN uninstalled successfully!"
EOF
    
    chmod +x "${DIST_DIR}/${PACKAGE_NAME}/uninstall.sh"
    
    # Create archive
    cd "${DIST_DIR}"
    tar -czf "${PACKAGE_NAME}.tar.gz" "${PACKAGE_NAME}"
    zip -r -q "${PACKAGE_NAME}.zip" "${PACKAGE_NAME}"
    cd ..
    
    print_info "Package created: ${DIST_DIR}/${PACKAGE_NAME}.tar.gz"
    print_info "Package created: ${DIST_DIR}/${PACKAGE_NAME}.zip"
}

# Generate checksums
generate_checksums() {
    print_info "Generating checksums..."
    
    cd "${DIST_DIR}"
    
    # SHA256 checksums
    if command -v sha256sum &> /dev/null; then
        sha256sum "${PACKAGE_NAME}.tar.gz" > "${PACKAGE_NAME}.tar.gz.sha256"
        sha256sum "${PACKAGE_NAME}.zip" > "${PACKAGE_NAME}.zip.sha256"
        print_info "SHA256 checksums generated ✓"
    elif command -v shasum &> /dev/null; then
        shasum -a 256 "${PACKAGE_NAME}.tar.gz" > "${PACKAGE_NAME}.tar.gz.sha256"
        shasum -a 256 "${PACKAGE_NAME}.zip" > "${PACKAGE_NAME}.zip.sha256"
        print_info "SHA256 checksums generated ✓"
    else
        print_warning "sha256sum not available, skipping checksum generation"
    fi
    
    cd ..
}

# Print summary
print_summary() {
    echo ""
    echo "=================================="
    echo "Build Summary"
    echo "=================================="
    echo "Project: ${PROJECT_NAME} v${VERSION}"
    echo "Build directory: ${BUILD_DIR}/"
    echo "Distribution: ${DIST_DIR}/"
    echo ""
    echo "Packages created:"
    ls -lh "${DIST_DIR}"/*.tar.gz "${DIST_DIR}"/*.zip 2>/dev/null || true
    echo ""
    echo "To install:"
    echo "  1. Extract the archive"
    echo "  2. Run: sudo ./install.sh"
    echo ""
    echo "To run server directly:"
    echo "  ./bin/vpn_server 8443"
    echo ""
    print_info "Build complete! ✓"
}

# Main execution
main() {
    check_requirements
    clean_build
    build_server
    prepare_client
    create_package
    generate_checksums
    print_summary
}

# Run main function
main "$@"
