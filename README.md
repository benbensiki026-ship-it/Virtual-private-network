# SecureVPN - Enterprise-Grade VPN Solution

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux%20%7C%20iOS%20%7C%20Android-lightgrey.svg)
![Language](https://img.shields.io/badge/language-C%2B%2B17%20%7C%20JavaScript-orange.svg)

A modern, full-featured VPN application with a beautiful cross-platform client interface and robust C++ server backend.

## 🌟 Features

### Security
- **AES-256 Encryption**: Military-grade encryption for all traffic
- **Perfect Forward Secrecy**: Unique keys for each session
- **DNS Leak Protection**: Prevents DNS queries from leaking outside the tunnel
- **Kill Switch**: Automatically blocks internet if VPN disconnects
- **No-Logs Policy**: Zero logging of user activity

### Network
- **22+ Global Servers**: Servers across North America, Europe, Asia Pacific, and more
- **Multiple Protocols**: Support for WireGuard, OpenVPN, and IKEv2
- **Smart Server Selection**: Automatically choose the best server based on load and latency
- **Split Tunneling**: Route specific apps through VPN while others use regular connection

### User Experience
- **Modern UI**: Clean, intuitive interface with dark/light themes
- **Real-time Statistics**: Monitor connection duration, data transfer, and latency
- **Quick Connect**: One-click connection to optimal server
- **Multi-platform**: Works on Windows, macOS, Linux, iOS, and Android
- **Lightweight**: Minimal resource usage

## 🌍 Server Locations

### North America
- 🇺🇸 United States (New York, Los Angeles, Chicago)
- 🇨🇦 Canada (Toronto)

### Europe
- 🇬🇧 United Kingdom (London)
- 🇩🇪 Germany (Frankfurt)
- 🇫🇷 France (Paris)
- 🇳🇱 Netherlands (Amsterdam)
- 🇨🇭 Switzerland (Zurich)
- 🇸🇪 Sweden (Stockholm)
- 🇪🇸 Spain (Madrid)
- 🇮🇹 Italy (Milan)

### Asia Pacific
- 🇯🇵 Japan (Tokyo)
- 🇸🇬 Singapore
- 🇦🇺 Australia (Sydney)
- 🇰🇷 South Korea (Seoul)
- 🇮🇳 India (Mumbai)
- 🇭🇰 Hong Kong

### South America
- 🇧🇷 Brazil (São Paulo)
- 🇦🇷 Argentina (Buenos Aires)

### Middle East & Africa
- 🇦🇪 UAE (Dubai)
- 🇿🇦 South Africa (Johannesburg)

## 📋 Requirements

### Server
- C++17 compatible compiler (GCC 7+, Clang 5+, MSVC 2017+)
- OpenSSL 1.1.1+
- CMake 3.10+ (optional)
- Linux/Unix system (recommended)

### Client
- Modern web browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- For desktop app: Electron or similar framework
- For mobile: React Native, Flutter, or native wrapper

## 🚀 Quick Start

### Building the Server

#### Using Make (Recommended for Linux/macOS):
```bash
# Clone the repository
cd securevpn

# Build the server
make

# Run the server
make run-server

# Or specify a custom port
./bin/vpn_server 8443
```

#### Using CMake:
```bash
mkdir build && cd build
cmake ..
make
./bin/vpn_server 8443
```

#### Manual Compilation:
```bash
g++ -std=c++17 -pthread -o vpn_server server/vpn_server.cpp -lssl -lcrypto
./vpn_server 8443
```

### Running the Client

#### For Web Browser:
```bash
# Navigate to client directory
cd client

# Open with any HTTP server
python3 -m http.server 8000
# Or use Node.js http-server
npx http-server -p 8000

# Open browser to http://localhost:8000
```

#### For Desktop (Using Electron):
```bash
# Install Electron
npm install -g electron

# Create package.json if needed
# Run with Electron
electron client/
```

#### For Mobile (React Native):
The client can be easily adapted for React Native:
1. Convert HTML/CSS to React Native components
2. Use native networking libraries
3. Build with `react-native run-android` or `react-native run-ios`

## 📖 Usage Guide

### Connecting to VPN

1. **Launch the Application**
   - Open the client interface (web, desktop, or mobile)

2. **Select a Server**
   - Browse available servers by region
   - Use search to find specific locations
   - Click on a server to select it

3. **Connect**
   - Click the large "Connect" button
   - Wait for connection to establish (usually 1-3 seconds)
   - Status indicator will turn green when connected

4. **Monitor Connection**
   - View real-time statistics:
     - Connection duration
     - Download/upload speeds
     - Current ping latency
   - All traffic is now encrypted and routed through VPN

5. **Disconnect**
   - Click "Disconnect" button when done
   - Internet connection returns to normal

### Advanced Settings

Access settings by clicking the gear icon in the top-right corner:

- **Auto-connect on Startup**: Automatically connect when app launches
- **Kill Switch**: Block all internet if VPN disconnects unexpectedly
- **DNS Leak Protection**: Force all DNS queries through VPN tunnel
- **Protocol Selection**: Choose between WireGuard, OpenVPN, or IKEv2
- **Theme**: Select dark, light, or auto theme

## 🏗️ Architecture

### Server Architecture
```
vpn_server.cpp
├── SSL/TLS Encryption Layer
├── Connection Manager
│   ├── Session Handling
│   ├── Authentication
│   └── IP Assignment
├── Packet Router
│   ├── Encryption/Decryption
│   ├── Traffic Forwarding
│   └── NAT Traversal
└── Statistics & Monitoring
```

### Client Architecture
```
client/
├── index.html         # Main UI structure
├── css/
│   └── style.css     # Modern, responsive styling
├── js/
│   └── app.js        # Application logic
└── assets/           # Icons and images
```

### Communication Flow
```
Client Device
    ↓ (HTTPS/TLS)
VPN Server
    ↓ (Encrypted Tunnel)
Internet Destination
```

## 🔒 Security Features

### Encryption
- **Cipher**: AES-256-GCM
- **Key Exchange**: ECDHE (Elliptic Curve Diffie-Hellman)
- **Authentication**: HMAC-SHA256
- **Perfect Forward Secrecy**: Yes

### Privacy
- No traffic logs stored
- No connection timestamps
- No IP address logging
- No DNS query logging
- Anonymous payment options supported

### Additional Protections
- IPv6 leak protection
- WebRTC leak protection
- DNS leak protection
- Kill switch functionality
- Automatic reconnection on network changes

## 🛠️ Development

### Project Structure
```
securevpn/
├── server/
│   ├── vpn_server.cpp      # Main server implementation
│   └── vpn_client.h        # Client library header
├── client/
│   ├── index.html          # Main UI
│   ├── css/
│   │   └── style.css       # Styling
│   └── js/
│       └── app.js          # Client logic
├── docs/
│   └── README.md           # This file
├── CMakeLists.txt          # CMake build configuration
├── Makefile                # Make build configuration
└── LICENSE                 # License information
```

### Building for Production

#### Server (Linux):
```bash
# Optimized build
g++ -std=c++17 -O3 -pthread -o vpn_server server/vpn_server.cpp -lssl -lcrypto
strip vpn_server

# Create systemd service (optional)
sudo cp vpn_server /usr/local/bin/
sudo systemctl enable vpn-server
```

#### Client (Desktop with Electron):
```bash
# Install dependencies
npm install electron electron-builder

# Build for all platforms
npm run build
```

### Testing

```bash
# Run server with debug output
./vpn_server 8443 --debug

# Test connection
curl -v https://localhost:8443

# Monitor traffic
tcpdump -i any port 8443
```

## 📱 Platform Support

### Desktop
- ✅ Windows 10/11
- ✅ macOS 10.15+
- ✅ Linux (Ubuntu 20.04+, Fedora, Arch, etc.)

### Mobile
- ✅ iOS 13+
- ✅ Android 8.0+

### Browser
- ✅ Chrome/Chromium 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 🐛 Troubleshooting

### Connection Issues

**Problem**: Cannot connect to server
- Check firewall allows port 8443
- Verify server is running: `ps aux | grep vpn_server`
- Check logs for errors

**Problem**: Connection drops frequently
- Enable kill switch in settings
- Try different protocol (WireGuard → OpenVPN)
- Select server with lower load

### Performance Issues

**Problem**: Slow speeds
- Select geographically closer server
- Check server load percentage
- Disable unnecessary features (e.g., double VPN)

**Problem**: High latency
- Switch to server with lower ping
- Check local network connection
- Disable background downloads

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Contact: support@securevpn.example.com
- Documentation: https://docs.securevpn.example.com

## 🙏 Acknowledgments

- OpenSSL team for encryption libraries
- WireGuard developers for modern VPN protocol
- Community contributors

## ⚠️ Disclaimer

This VPN solution is provided for educational and legitimate privacy purposes. Users are responsible for complying with all applicable laws and regulations in their jurisdiction. The developers assume no liability for misuse of this software.

---

**Made with ❤️ for privacy and security**
