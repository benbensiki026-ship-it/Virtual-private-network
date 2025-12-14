# Mobile App Configuration Guide

This guide explains how to adapt the SecureVPN client for mobile platforms (iOS and Android).

## React Native Setup

### Prerequisites
```bash
npm install -g react-native-cli
# For iOS
sudo gem install cocoapods
# For Android
# Install Android Studio and SDK
```

### Creating React Native Project

```bash
npx react-native init SecureVPNMobile
cd SecureVPNMobile
```

### Required Dependencies

```bash
npm install --save \
  @react-navigation/native \
  @react-navigation/stack \
  react-native-gesture-handler \
  react-native-reanimated \
  react-native-screens \
  react-native-safe-area-context \
  @react-native-community/netinfo \
  react-native-vector-icons \
  @react-native-async-storage/async-storage
```

### Converting Web Client to React Native

#### 1. Main App Component
```javascript
// App.js
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './screens/HomeScreen';
import ServerListScreen from './screens/ServerListScreen';
import SettingsScreen from './screens/SettingsScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: '#0a0e1a' },
          headerTintColor: '#fff',
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Servers" component={ServerListScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

#### 2. Home Screen
```javascript
// screens/HomeScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';

export default function HomeScreen({ navigation }) {
  const [connected, setConnected] = useState(false);
  
  const toggleConnection = () => {
    setConnected(!connected);
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.statusContainer}>
        <View style={[styles.statusDot, connected && styles.connected]} />
        <Text style={styles.statusText}>
          {connected ? 'Connected' : 'Disconnected'}
        </Text>
      </View>
      
      <TouchableOpacity
        style={[styles.connectButton, connected && styles.connectedButton]}
        onPress={toggleConnection}
      >
        <Text style={styles.buttonText}>
          {connected ? 'Disconnect' : 'Connect'}
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.serverButton}
        onPress={() => navigation.navigate('Servers')}
      >
        <Text style={styles.serverButtonText}>Select Server</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e1a',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#6b7280',
    marginRight: 10,
  },
  connected: {
    backgroundColor: '#10b981',
  },
  statusText: {
    color: '#e8eaed',
    fontSize: 18,
    fontWeight: '600',
  },
  connectButton: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#0095ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  connectedButton: {
    backgroundColor: '#10b981',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
  },
  serverButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    backgroundColor: '#1c2333',
    borderRadius: 12,
  },
  serverButtonText: {
    color: '#00d4ff',
    fontSize: 16,
    fontWeight: '600',
  },
});
```

#### 3. Native VPN Module (iOS)

For iOS, create a native module to handle VPN connections:

```swift
// ios/VPNManager.swift
import NetworkExtension

@objc(VPNManager)
class VPNManager: NSObject {
  
  @objc
  func connect(_ serverAddress: String, port: NSNumber, resolver resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    
    let manager = NEVPNManager.shared()
    manager.loadFromPreferences { error in
      if error != nil {
        reject("VPN_ERROR", "Failed to load preferences", error)
        return
      }
      
      let protocolConfiguration = NEVPNProtocolIPSec()
      protocolConfiguration.serverAddress = serverAddress
      protocolConfiguration.username = "user"
      protocolConfiguration.passwordReference = self.getPasswordRef()
      protocolConfiguration.authenticationMethod = .sharedSecret
      protocolConfiguration.sharedSecretReference = self.getSharedSecretRef()
      protocolConfiguration.useExtendedAuthentication = true
      protocolConfiguration.disconnectOnSleep = false
      
      manager.protocolConfiguration = protocolConfiguration
      manager.isEnabled = true
      manager.localizedDescription = "SecureVPN"
      
      manager.saveToPreferences { error in
        if error != nil {
          reject("VPN_ERROR", "Failed to save preferences", error)
          return
        }
        
        do {
          try manager.connection.startVPNTunnel()
          resolve(true)
        } catch {
          reject("VPN_ERROR", "Failed to start VPN", error)
        }
      }
    }
  }
  
  @objc
  func disconnect(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    let manager = NEVPNManager.shared()
    manager.connection.stopVPNTunnel()
    resolve(true)
  }
  
  @objc
  func getStatus(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
    let manager = NEVPNManager.shared()
    let status = manager.connection.status
    
    var statusString = "disconnected"
    switch status {
    case .connected:
      statusString = "connected"
    case .connecting:
      statusString = "connecting"
    case .disconnecting:
      statusString = "disconnecting"
    default:
      statusString = "disconnected"
    }
    
    resolve(statusString)
  }
}
```

#### 4. Native VPN Module (Android)

```java
// android/app/src/main/java/com/securevpn/VPNModule.java
package com.securevpn;

import android.content.Intent;
import android.net.VpnService;
import com.facebook.react.bridge.*;

public class VPNModule extends ReactContextBaseJavaModule {
    
    private static final int VPN_REQUEST_CODE = 0x0F;
    
    public VPNModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }
    
    @Override
    public String getName() {
        return "VPNManager";
    }
    
    @ReactMethod
    public void connect(String serverAddress, int port, Promise promise) {
        Intent intent = VpnService.prepare(getReactApplicationContext());
        
        if (intent != null) {
            // Need to request permission
            promise.reject("VPN_PERMISSION", "VPN permission required");
        } else {
            // Start VPN service
            Intent serviceIntent = new Intent(getReactApplicationContext(), VPNService.class);
            serviceIntent.putExtra("server", serverAddress);
            serviceIntent.putExtra("port", port);
            getReactApplicationContext().startService(serviceIntent);
            promise.resolve(true);
        }
    }
    
    @ReactMethod
    public void disconnect(Promise promise) {
        Intent serviceIntent = new Intent(getReactApplicationContext(), VPNService.class);
        getReactApplicationContext().stopService(serviceIntent);
        promise.resolve(true);
    }
}
```

### Building for Mobile

#### iOS Build
```bash
cd ios
pod install
cd ..
react-native run-ios
```

#### Android Build
```bash
react-native run-android
```

## Flutter Alternative

If you prefer Flutter, here's a basic structure:

### pubspec.yaml
```yaml
dependencies:
  flutter:
    sdk: flutter
  flutter_vpn: ^0.1.0
  provider: ^6.0.0
  http: ^0.13.0
```

### Main App
```dart
// lib/main.dart
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'screens/home_screen.dart';
import 'providers/vpn_provider.dart';

void main() {
  runApp(
    ChangeNotifierProvider(
      create: (_) => VPNProvider(),
      child: MyApp(),
    ),
  );
}

class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'SecureVPN',
      theme: ThemeData.dark().copyWith(
        primaryColor: Color(0xFF00d4ff),
        scaffoldBackgroundColor: Color(0xFF0a0e1a),
      ),
      home: HomeScreen(),
    );
  }
}
```

## Progressive Web App (PWA)

For a web-based mobile experience, convert to PWA:

### manifest.json
```json
{
  "name": "SecureVPN",
  "short_name": "SecureVPN",
  "description": "Secure VPN Client",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0a0e1a",
  "theme_color": "#00d4ff",
  "icons": [
    {
      "src": "icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

### Service Worker
```javascript
// sw.js
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('securevpn-v1').then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/css/style.css',
        '/js/app.js',
      ]);
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
```

## Platform-Specific Features

### iOS Specific
- Network Extension framework for VPN
- Personal VPN configuration
- App Store compliance

### Android Specific
- VpnService API
- Always-on VPN support
- Per-app VPN routing

## Testing on Mobile

```bash
# iOS Simulator
react-native run-ios --simulator="iPhone 14 Pro"

# Android Emulator
react-native run-android

# Physical Device (iOS)
react-native run-ios --device

# Physical Device (Android)
adb devices
react-native run-android --deviceId=<device-id>
```

## Distribution

### iOS App Store
1. Configure app in App Store Connect
2. Archive in Xcode
3. Upload to App Store Connect
4. Submit for review

### Google Play Store
1. Create app in Google Play Console
2. Generate signed APK/AAB
3. Upload to Play Console
4. Submit for review

## Performance Optimization

- Use native modules for VPN operations
- Implement connection pooling
- Cache server list
- Optimize bundle size
- Enable Hermes (React Native)
- Use ProGuard (Android)

## Security Considerations

- Store credentials securely (Keychain/Keystore)
- Implement certificate pinning
- Use SafeAreaView for notches
- Handle background state properly
- Implement proper error handling
