// VPN Client Application
class VPNApp {
    constructor() {
        this.connected = false;
        this.connecting = false;
        this.selectedServer = null;
        this.connectionStartTime = null;
        this.statsInterval = null;
        this.servers = this.initializeServers();
        this.currentRegion = 'all';
        
        this.initializeElements();
        this.attachEventListeners();
        this.renderServers();
        this.loadSettings();
    }
    
    initializeServers() {
        return [
            // North America
            { id: 'us-east', country: 'USA', city: 'New York', flag: '🇺🇸', region: 'americas', load: 45, ping: 12, ip: '198.51.100.10' },
            { id: 'us-west', country: 'USA', city: 'Los Angeles', flag: '🇺🇸', region: 'americas', load: 38, ping: 28, ip: '198.51.100.11' },
            { id: 'us-central', country: 'USA', city: 'Chicago', flag: '🇺🇸', region: 'americas', load: 52, ping: 18, ip: '198.51.100.12' },
            { id: 'ca-toronto', country: 'Canada', city: 'Toronto', flag: '🇨🇦', region: 'americas', load: 31, ping: 22, ip: '198.51.100.20' },
            
            // Europe
            { id: 'uk-london', country: 'United Kingdom', city: 'London', flag: '🇬🇧', region: 'europe', load: 58, ping: 45, ip: '198.51.100.30' },
            { id: 'de-frankfurt', country: 'Germany', city: 'Frankfurt', flag: '🇩🇪', region: 'europe', load: 42, ping: 52, ip: '198.51.100.31' },
            { id: 'fr-paris', country: 'France', city: 'Paris', flag: '🇫🇷', region: 'europe', load: 35, ping: 48, ip: '198.51.100.32' },
            { id: 'nl-amsterdam', country: 'Netherlands', city: 'Amsterdam', flag: '🇳🇱', region: 'europe', load: 48, ping: 50, ip: '198.51.100.33' },
            { id: 'ch-zurich', country: 'Switzerland', city: 'Zurich', flag: '🇨🇭', region: 'europe', load: 28, ping: 55, ip: '198.51.100.34' },
            { id: 'se-stockholm', country: 'Sweden', city: 'Stockholm', flag: '🇸🇪', region: 'europe', load: 22, ping: 58, ip: '198.51.100.35' },
            { id: 'es-madrid', country: 'Spain', city: 'Madrid', flag: '🇪🇸', region: 'europe', load: 33, ping: 62, ip: '198.51.100.36' },
            { id: 'it-milan', country: 'Italy', city: 'Milan', flag: '🇮🇹', region: 'europe', load: 40, ping: 60, ip: '198.51.100.37' },
            
            // Asia Pacific
            { id: 'jp-tokyo', country: 'Japan', city: 'Tokyo', flag: '🇯🇵', region: 'asia', load: 55, ping: 125, ip: '198.51.100.40' },
            { id: 'sg-singapore', country: 'Singapore', city: 'Singapore', flag: '🇸🇬', region: 'asia', load: 62, ping: 145, ip: '198.51.100.41' },
            { id: 'au-sydney', country: 'Australia', city: 'Sydney', flag: '🇦🇺', region: 'asia', load: 38, ping: 180, ip: '198.51.100.42' },
            { id: 'kr-seoul', country: 'South Korea', city: 'Seoul', flag: '🇰🇷', region: 'asia', load: 47, ping: 130, ip: '198.51.100.43' },
            { id: 'in-mumbai', country: 'India', city: 'Mumbai', flag: '🇮🇳', region: 'asia', load: 68, ping: 165, ip: '198.51.100.44' },
            { id: 'hk-hongkong', country: 'Hong Kong', city: 'Hong Kong', flag: '🇭🇰', region: 'asia', load: 51, ping: 140, ip: '198.51.100.45' },
            
            // South America
            { id: 'br-saopaulo', country: 'Brazil', city: 'São Paulo', flag: '🇧🇷', region: 'americas', load: 44, ping: 115, ip: '198.51.100.50' },
            { id: 'ar-buenosaires', country: 'Argentina', city: 'Buenos Aires', flag: '🇦🇷', region: 'americas', load: 29, ping: 125, ip: '198.51.100.51' },
            
            // Middle East & Africa
            { id: 'ae-dubai', country: 'UAE', city: 'Dubai', flag: '🇦🇪', region: 'other', load: 41, ping: 95, ip: '198.51.100.60' },
            { id: 'za-johannesburg', country: 'South Africa', city: 'Johannesburg', flag: '🇿🇦', region: 'other', load: 25, ping: 185, ip: '198.51.100.61' },
        ];
    }
    
    initializeElements() {
        this.connectBtn = document.getElementById('connectBtn');
        this.statusIndicator = document.getElementById('statusIndicator');
        this.statusLabel = document.getElementById('statusLabel');
        this.statusDetail = document.getElementById('statusDetail');
        this.serverList = document.getElementById('serverList');
        this.searchInput = document.getElementById('searchInput');
        this.regionTabs = document.querySelectorAll('.region-tab');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.settingsModal = document.getElementById('settingsModal');
        this.closeSettings = document.getElementById('closeSettings');
        this.connectionStats = document.getElementById('connectionStats');
    }
    
    attachEventListeners() {
        this.connectBtn.addEventListener('click', () => this.toggleConnection());
        this.searchInput.addEventListener('input', (e) => this.filterServers(e.target.value));
        
        this.regionTabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchRegion(tab.dataset.region));
        });
        
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.closeSettings.addEventListener('click', () => this.closeSettingsModal());
        
        // Close modal on outside click
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) {
                this.closeSettingsModal();
            }
        });
        
        // Settings inputs
        document.getElementById('autoConnect').addEventListener('change', (e) => {
            this.saveSetting('autoConnect', e.target.checked);
        });
        
        document.getElementById('killSwitch').addEventListener('change', (e) => {
            this.saveSetting('killSwitch', e.target.checked);
        });
        
        document.getElementById('dnsProtection').addEventListener('change', (e) => {
            this.saveSetting('dnsProtection', e.target.checked);
        });
        
        document.getElementById('protocol').addEventListener('change', (e) => {
            this.saveSetting('protocol', e.target.value);
        });
        
        document.getElementById('theme').addEventListener('change', (e) => {
            this.saveSetting('theme', e.target.value);
        });
    }
    
    renderServers(filter = '') {
        this.serverList.innerHTML = '';
        
        let filteredServers = this.servers;
        
        // Apply region filter
        if (this.currentRegion !== 'all') {
            filteredServers = filteredServers.filter(s => s.region === this.currentRegion);
        }
        
        // Apply search filter
        if (filter) {
            const searchTerm = filter.toLowerCase();
            filteredServers = filteredServers.filter(s => 
                s.country.toLowerCase().includes(searchTerm) ||
                s.city.toLowerCase().includes(searchTerm)
            );
        }
        
        filteredServers.forEach(server => {
            const serverItem = this.createServerElement(server);
            this.serverList.appendChild(serverItem);
        });
    }
    
    createServerElement(server) {
        const div = document.createElement('div');
        div.className = 'server-item';
        if (this.selectedServer && this.selectedServer.id === server.id) {
            div.classList.add('selected');
        }
        
        const loadClass = server.load < 50 ? '' : server.load < 75 ? 'medium' : 'high';
        
        div.innerHTML = `
            <div class="server-info">
                <div class="server-flag">${server.flag}</div>
                <div class="server-details">
                    <div class="server-name">${server.country}</div>
                    <div class="server-location">${server.city}</div>
                </div>
            </div>
            <div class="server-meta">
                <div class="server-load">
                    <div class="load-bar">
                        <div class="load-fill ${loadClass}" style="width: ${server.load}%"></div>
                    </div>
                    <span>${server.load}%</span>
                </div>
                <div class="server-ping">${server.ping}ms</div>
            </div>
        `;
        
        div.addEventListener('click', () => this.selectServer(server));
        
        return div;
    }
    
    selectServer(server) {
        this.selectedServer = server;
        this.renderServers(this.searchInput.value);
        
        if (!this.connected) {
            this.statusDetail.textContent = `Ready to connect to ${server.city}, ${server.country}`;
        }
    }
    
    switchRegion(region) {
        this.currentRegion = region;
        this.regionTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.region === region);
        });
        this.renderServers(this.searchInput.value);
    }
    
    filterServers(query) {
        this.renderServers(query);
    }
    
    async toggleConnection() {
        if (this.connected) {
            this.disconnect();
        } else {
            await this.connect();
        }
    }
    
    async connect() {
        if (!this.selectedServer) {
            this.showNotification('Please select a server first', 'warning');
            return;
        }
        
        if (this.connecting) return;
        
        this.connecting = true;
        this.updateConnectionUI('connecting');
        
        // Simulate connection process
        await this.sleep(1500);
        
        this.connected = true;
        this.connecting = false;
        this.connectionStartTime = Date.now();
        
        this.updateConnectionUI('connected');
        this.startStatsUpdate();
        
        this.showNotification(`Connected to ${this.selectedServer.city}`, 'success');
    }
    
    disconnect() {
        this.connected = false;
        this.connectionStartTime = null;
        this.updateConnectionUI('disconnected');
        this.stopStatsUpdate();
        
        this.showNotification('Disconnected', 'info');
    }
    
    updateConnectionUI(state) {
        const connectText = this.connectBtn.querySelector('.connect-text');
        
        this.connectBtn.classList.remove('connected', 'connecting');
        this.statusIndicator.classList.remove('connected', 'connecting');
        
        switch (state) {
            case 'connecting':
                this.connectBtn.classList.add('connecting');
                this.statusIndicator.classList.add('connecting');
                connectText.textContent = 'Connecting...';
                this.statusLabel.textContent = 'Connecting';
                this.statusDetail.textContent = `Establishing secure connection to ${this.selectedServer.city}...`;
                this.connectionStats.style.display = 'none';
                break;
                
            case 'connected':
                this.connectBtn.classList.add('connected');
                this.statusIndicator.classList.add('connected');
                connectText.textContent = 'Disconnect';
                this.statusLabel.textContent = 'Connected';
                this.statusDetail.textContent = `Protected via ${this.selectedServer.city}, ${this.selectedServer.country}`;
                this.connectionStats.style.display = 'grid';
                break;
                
            case 'disconnected':
                connectText.textContent = 'Connect';
                this.statusLabel.textContent = 'Disconnected';
                this.statusDetail.textContent = this.selectedServer 
                    ? `Ready to connect to ${this.selectedServer.city}, ${this.selectedServer.country}`
                    : 'Click connect to secure your connection';
                this.connectionStats.style.display = 'none';
                break;
        }
    }
    
    startStatsUpdate() {
        this.updateStats();
        this.statsInterval = setInterval(() => this.updateStats(), 1000);
    }
    
    stopStatsUpdate() {
        if (this.statsInterval) {
            clearInterval(this.statsInterval);
            this.statsInterval = null;
        }
    }
    
    updateStats() {
        if (!this.connected || !this.connectionStartTime) return;
        
        const duration = Math.floor((Date.now() - this.connectionStartTime) / 1000);
        const hours = Math.floor(duration / 3600);
        const minutes = Math.floor((duration % 3600) / 60);
        const seconds = duration % 60;
        
        document.getElementById('duration').textContent = 
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        // Simulate data transfer (random increments)
        const download = (Math.random() * 50 + 10).toFixed(1);
        const upload = (Math.random() * 20 + 5).toFixed(1);
        
        document.getElementById('download').textContent = `${download} MB`;
        document.getElementById('upload').textContent = `${upload} MB`;
        document.getElementById('ping').textContent = `${this.selectedServer.ping} ms`;
    }
    
    openSettings() {
        this.settingsModal.classList.add('active');
    }
    
    closeSettingsModal() {
        this.settingsModal.classList.remove('active');
    }
    
    loadSettings() {
        const settings = {
            autoConnect: localStorage.getItem('autoConnect') === 'true',
            killSwitch: localStorage.getItem('killSwitch') === 'true',
            dnsProtection: localStorage.getItem('dnsProtection') !== 'false',
            protocol: localStorage.getItem('protocol') || 'wireguard',
            theme: localStorage.getItem('theme') || 'dark'
        };
        
        document.getElementById('autoConnect').checked = settings.autoConnect;
        document.getElementById('killSwitch').checked = settings.killSwitch;
        document.getElementById('dnsProtection').checked = settings.dnsProtection;
        document.getElementById('protocol').value = settings.protocol;
        document.getElementById('theme').value = settings.theme;
    }
    
    saveSetting(key, value) {
        localStorage.setItem(key, value);
    }
    
    showNotification(message, type = 'info') {
        // Simple notification (can be enhanced with a proper notification component)
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.vpnApp = new VPNApp();
});
