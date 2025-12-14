#!/bin/bash

# SecureVPN Installation Script
# Run with: sudo ./install.sh

echo "=================================="
echo "SecureVPN Installation"
echo "=================================="
echo ""

# Check for root privileges
if [ "$EUID" -ne 0 ]; then
    echo "Please run as root (use sudo)"
    exit 1
fi

# Check if server binary exists, if not, build it
if [ ! -f "bin/vpn_server" ]; then
    echo "Server binary not found. Building from source..."
    
    # Check for required dependencies
    if ! command -v g++ &> /dev/null; then
        echo "Error: g++ not found. Please install build-essential:"
        echo "  Ubuntu/Debian: sudo apt-get install build-essential libssl-dev"
        echo "  Fedora/RHEL:   sudo dnf install gcc-c++ make openssl-devel"
        exit 1
    fi
    
    if ! pkg-config --exists openssl &> /dev/null; then
        echo "Error: OpenSSL development libraries not found."
        echo "  Ubuntu/Debian: sudo apt-get install libssl-dev"
        echo "  Fedora/RHEL:   sudo dnf install openssl-devel"
        exit 1
    fi
    
    # Build the server
    make all
    
    if [ ! -f "bin/vpn_server" ]; then
        echo "Error: Build failed. Please check the output above."
        exit 1
    fi
    
    echo "Build successful!"
fi

# Install server
echo "Installing server binary..."
mkdir -p /usr/local/bin
cp bin/vpn_server /usr/local/bin/
chmod +x /usr/local/bin/vpn_server

# Install client
echo "Installing client files..."
mkdir -p /usr/local/share/securevpn
cp -r client /usr/local/share/securevpn/

# Install documentation
cp README.md /usr/local/share/securevpn/

echo ""
echo "=================================="
echo "Installation Complete!"
echo "=================================="
echo ""
echo "To start the VPN server:"
echo "  vpn_server 8443"
echo ""
echo "To access the client:"
echo "  Open /usr/local/share/securevpn/client/index.html in a web browser"
echo "  Or use a local web server:"
echo "    cd /usr/local/share/securevpn/client"
echo "    python3 -m http.server 8000"
echo "    Open http://localhost:8000 in your browser"
echo ""
echo "For mobile apps, see docs/MOBILE_SETUP.md"
echo ""
