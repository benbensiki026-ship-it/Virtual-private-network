#include <iostream>
#include <string>
#include <vector>
#include <map>
#include <thread>
#include <mutex>
#include <cstring>
#include <unistd.h>
#include <arpa/inet.h>
#include <sys/socket.h>
#include <netinet/in.h>
#include <openssl/ssl.h>
#include <openssl/err.h>
#include <openssl/evp.h>
#include <openssl/rand.h>
#include <chrono>
#include <ctime>
#include <sstream>
#include <iomanip>

// Server configuration
struct ServerConfig {
    std::string country;
    std::string city;
    std::string ip;
    int port;
    int capacity;
    int currentLoad;
    bool isActive;
};

// Client session
struct ClientSession {
    int socketFd;
    std::string sessionId;
    std::string username;
    std::chrono::time_point<std::chrono::system_clock> connectTime;
    uint64_t bytesReceived;
    uint64_t bytesSent;
    std::string assignedIP;
};

class VPNServer {
private:
    std::map<std::string, ServerConfig> servers;
    std::map<int, ClientSession> activeSessions;
    std::mutex sessionMutex;
    SSL_CTX* sslContext;
    int serverSocket;
    bool isRunning;
    
    void initializeServers() {
        // North America
        servers["us-east"] = {"USA", "New York", "198.51.100.10", 8443, 1000, 0, true};
        servers["us-west"] = {"USA", "Los Angeles", "198.51.100.11", 8443, 1000, 0, true};
        servers["us-central"] = {"USA", "Chicago", "198.51.100.12", 8443, 800, 0, true};
        servers["ca-toronto"] = {"Canada", "Toronto", "198.51.100.20", 8443, 600, 0, true};
        
        // Europe
        servers["uk-london"] = {"United Kingdom", "London", "198.51.100.30", 8443, 1200, 0, true};
        servers["de-frankfurt"] = {"Germany", "Frankfurt", "198.51.100.31", 8443, 1000, 0, true};
        servers["fr-paris"] = {"France", "Paris", "198.51.100.32", 8443, 800, 0, true};
        servers["nl-amsterdam"] = {"Netherlands", "Amsterdam", "198.51.100.33", 8443, 900, 0, true};
        servers["ch-zurich"] = {"Switzerland", "Zurich", "198.51.100.34", 8443, 600, 0, true};
        servers["se-stockholm"] = {"Sweden", "Stockholm", "198.51.100.35", 8443, 500, 0, true};
        servers["es-madrid"] = {"Spain", "Madrid", "198.51.100.36", 8443, 600, 0, true};
        servers["it-milan"] = {"Italy", "Milan", "198.51.100.37", 8443, 500, 0, true};
        
        // Asia Pacific
        servers["jp-tokyo"] = {"Japan", "Tokyo", "198.51.100.40", 8443, 1000, 0, true};
        servers["sg-singapore"] = {"Singapore", "Singapore", "198.51.100.41", 8443, 800, 0, true};
        servers["au-sydney"] = {"Australia", "Sydney", "198.51.100.42", 8443, 600, 0, true};
        servers["kr-seoul"] = {"South Korea", "Seoul", "198.51.100.43", 8443, 700, 0, true};
        servers["in-mumbai"] = {"India", "Mumbai", "198.51.100.44", 8443, 900, 0, true};
        servers["hk-hongkong"] = {"Hong Kong", "Hong Kong", "198.51.100.45", 8443, 700, 0, true};
        
        // South America
        servers["br-saopaulo"] = {"Brazil", "São Paulo", "198.51.100.50", 8443, 500, 0, true};
        servers["ar-buenosaires"] = {"Argentina", "Buenos Aires", "198.51.100.51", 8443, 400, 0, true};
        
        // Middle East & Africa
        servers["ae-dubai"] = {"UAE", "Dubai", "198.51.100.60", 8443, 600, 0, true};
        servers["za-johannesburg"] = {"South Africa", "Johannesburg", "198.51.100.61", 8443, 400, 0, true};
    }
    
    void initializeSSL() {
        SSL_library_init();
        SSL_load_error_strings();
        OpenSSL_add_all_algorithms();
        
        const SSL_METHOD* method = TLS_server_method();
        sslContext = SSL_CTX_new(method);
        
        if (!sslContext) {
            std::cerr << "Unable to create SSL context" << std::endl;
            ERR_print_errors_fp(stderr);
            exit(EXIT_FAILURE);
        }
        
        // In production, load actual certificates
        // SSL_CTX_use_certificate_file(sslContext, "server.crt", SSL_FILETYPE_PEM);
        // SSL_CTX_use_PrivateKey_file(sslContext, "server.key", SSL_FILETYPE_PEM);
    }
    
    std::string generateSessionId() {
        unsigned char buffer[16];
        RAND_bytes(buffer, 16);
        
        std::stringstream ss;
        for(int i = 0; i < 16; i++) {
            ss << std::hex << std::setw(2) << std::setfill('0') << (int)buffer[i];
        }
        return ss.str();
    }
    
    std::string assignVirtualIP() {
        static int ipCounter = 100;
        std::stringstream ss;
        ss << "10.8.0." << ipCounter++;
        return ss.str();
    }
    
    void handleClient(int clientSocket) {
        ClientSession session;
        session.socketFd = clientSocket;
        session.sessionId = generateSessionId();
        session.connectTime = std::chrono::system_clock::now();
        session.bytesReceived = 0;
        session.bytesSent = 0;
        session.assignedIP = assignVirtualIP();
        
        {
            std::lock_guard<std::mutex> lock(sessionMutex);
            activeSessions[clientSocket] = session;
        }
        
        std::cout << "New client connected: " << session.sessionId 
                  << " assigned IP: " << session.assignedIP << std::endl;
        
        // Handle VPN tunnel
        char buffer[4096];
        while (isRunning) {
            int bytesRead = recv(clientSocket, buffer, sizeof(buffer), 0);
            if (bytesRead <= 0) break;
            
            // Encrypt and forward traffic
            session.bytesReceived += bytesRead;
            
            // Process VPN packet (simplified)
            // In production: decrypt, route, re-encrypt
            
            session.bytesSent += bytesRead;
        }
        
        {
            std::lock_guard<std::mutex> lock(sessionMutex);
            activeSessions.erase(clientSocket);
        }
        
        close(clientSocket);
        std::cout << "Client disconnected: " << session.sessionId << std::endl;
    }
    
public:
    VPNServer() : isRunning(false), serverSocket(-1) {
        initializeServers();
        initializeSSL();
    }
    
    ~VPNServer() {
        stop();
        if (sslContext) {
            SSL_CTX_free(sslContext);
        }
    }
    
    bool start(int port) {
        serverSocket = socket(AF_INET, SOCK_STREAM, 0);
        if (serverSocket < 0) {
            std::cerr << "Failed to create socket" << std::endl;
            return false;
        }
        
        int opt = 1;
        setsockopt(serverSocket, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));
        
        struct sockaddr_in serverAddr;
        serverAddr.sin_family = AF_INET;
        serverAddr.sin_addr.s_addr = INADDR_ANY;
        serverAddr.sin_port = htons(port);
        
        if (bind(serverSocket, (struct sockaddr*)&serverAddr, sizeof(serverAddr)) < 0) {
            std::cerr << "Bind failed" << std::endl;
            close(serverSocket);
            return false;
        }
        
        if (listen(serverSocket, 50) < 0) {
            std::cerr << "Listen failed" << std::endl;
            close(serverSocket);
            return false;
        }
        
        isRunning = true;
        std::cout << "VPN Server started on port " << port << std::endl;
        
        // Accept connections
        while (isRunning) {
            struct sockaddr_in clientAddr;
            socklen_t clientLen = sizeof(clientAddr);
            
            int clientSocket = accept(serverSocket, (struct sockaddr*)&clientAddr, &clientLen);
            if (clientSocket < 0) {
                if (isRunning) {
                    std::cerr << "Accept failed" << std::endl;
                }
                continue;
            }
            
            std::thread clientThread(&VPNServer::handleClient, this, clientSocket);
            clientThread.detach();
        }
        
        return true;
    }
    
    void stop() {
        isRunning = false;
        if (serverSocket >= 0) {
            close(serverSocket);
            serverSocket = -1;
        }
    }
    
    std::vector<ServerConfig> getServerList() {
        std::vector<ServerConfig> list;
        for (auto& pair : servers) {
            list.push_back(pair.second);
        }
        return list;
    }
    
    std::map<std::string, int> getStatistics() {
        std::lock_guard<std::mutex> lock(sessionMutex);
        std::map<std::string, int> stats;
        stats["active_connections"] = activeSessions.size();
        stats["total_servers"] = servers.size();
        return stats;
    }
};

int main(int argc, char* argv[]) {
    int port = 8443;
    if (argc > 1) {
        port = std::atoi(argv[1]);
    }
    
    VPNServer server;
    
    std::cout << "==================================" << std::endl;
    std::cout << "  SecureVPN Server v1.0" << std::endl;
    std::cout << "==================================" << std::endl;
    
    if (!server.start(port)) {
        std::cerr << "Failed to start server" << std::endl;
        return 1;
    }
    
    return 0;
}
