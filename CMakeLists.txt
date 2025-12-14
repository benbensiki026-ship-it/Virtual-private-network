cmake_minimum_required(VERSION 3.10)
project(SecureVPN)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Find required packages
find_package(OpenSSL REQUIRED)
find_package(Threads REQUIRED)

# Server executable
add_executable(vpn_server
    server/vpn_server.cpp
)

target_link_libraries(vpn_server
    OpenSSL::SSL
    OpenSSL::Crypto
    Threads::Threads
)

# Set output directory
set_target_properties(vpn_server PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/bin"
)

# Installation
install(TARGETS vpn_server DESTINATION bin)
install(DIRECTORY client/ DESTINATION share/securevpn/client)
