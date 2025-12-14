#ifndef VPN_CLIENT_H
#define VPN_CLIENT_H

#include <string>
#include <functional>
#include <atomic>
#include <thread>
#include <chrono>

enum class ConnectionState {
    DISCONNECTED,
    CONNECTING,
    CONNECTED,
    DISCONNECTING,
    ERROR
};

struct ConnectionStats {
    uint64_t bytesReceived;
    uint64_t bytesSent;
    int ping;
    std::chrono::time_point<std::chrono::system_clock> connectTime;
    std::string serverLocation;
    std::string assignedIP;
};

class VPNClient {
private:
    std::atomic<ConnectionState> state;
    int socketFd;
    std::string currentServer;
    std::string sessionId;
    ConnectionStats stats;
    std::thread connectionThread;
    std::function<void(ConnectionState)> stateCallback;
    std::function<void(const ConnectionStats&)> statsCallback;
    
    void updateState(ConnectionState newState) {
        state = newState;
        if (stateCallback) {
            stateCallback(newState);
        }
    }
    
    void updateStats() {
        if (statsCallback) {
            statsCallback(stats);
        }
    }
    
    bool createTunnel(const std::string& serverIP, int port) {
        // Create socket
        socketFd = socket(AF_INET, SOCK_STREAM, 0);
        if (socketFd < 0) {
            return false;
        }
        
        struct sockaddr_in serverAddr;
        serverAddr.sin_family = AF_INET;
        serverAddr.sin_port = htons(port);
        inet_pton(AF_INET, serverIP.c_str(), &serverAddr.sin_addr);
        
        // Connect to server
        if (connect(socketFd, (struct sockaddr*)&serverAddr, sizeof(serverAddr)) < 0) {
            close(socketFd);
            socketFd = -1;
            return false;
        }
        
        return true;
    }
    
    void runConnection() {
        stats.connectTime = std::chrono::system_clock::now();
        stats.bytesReceived = 0;
        stats.bytesSent = 0;
        
        updateState(ConnectionState::CONNECTED);
        
        // Main VPN loop
        char buffer[4096];
        while (state == ConnectionState::CONNECTED) {
            // Handle network traffic through tunnel
            // This is simplified - production would handle actual packet routing
            
            std::this_thread::sleep_for(std::chrono::milliseconds(100));
            updateStats();
        }
    }
    
public:
    VPNClient() : state(ConnectionState::DISCONNECTED), socketFd(-1) {}
    
    ~VPNClient() {
        disconnect();
    }
    
    void setStateCallback(std::function<void(ConnectionState)> callback) {
        stateCallback = callback;
    }
    
    void setStatsCallback(std::function<void(const ConnectionStats&)> callback) {
        statsCallback = callback;
    }
    
    bool connect(const std::string& serverCode, const std::string& serverIP, int port) {
        if (state != ConnectionState::DISCONNECTED) {
            return false;
        }
        
        updateState(ConnectionState::CONNECTING);
        
        if (!createTunnel(serverIP, port)) {
            updateState(ConnectionState::ERROR);
            return false;
        }
        
        currentServer = serverCode;
        
        connectionThread = std::thread(&VPNClient::runConnection, this);
        return true;
    }
    
    void disconnect() {
        if (state == ConnectionState::DISCONNECTED) {
            return;
        }
        
        updateState(ConnectionState::DISCONNECTING);
        
        if (socketFd >= 0) {
            close(socketFd);
            socketFd = -1;
        }
        
        if (connectionThread.joinable()) {
            connectionThread.join();
        }
        
        updateState(ConnectionState::DISCONNECTED);
    }
    
    ConnectionState getState() const {
        return state;
    }
    
    ConnectionStats getStats() const {
        return stats;
    }
};

#endif // VPN_CLIENT_H
