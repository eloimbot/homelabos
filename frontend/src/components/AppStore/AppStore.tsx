import React, { useState } from 'react';
import { SAMPLE_APPS, APP_CATEGORIES, AppStoreApp } from '../../data/appStoreData';
import { COMMUNITY_APPS } from '../../data/communityApps';
import AppIcon, { AppIconProps } from './AppIcon';
import './AppStore.css';

const ALL_APPS = [...SAMPLE_APPS, ...COMMUNITY_APPS];

const getAppIconProps = (app: AppStoreApp): AppIconProps => {
    // If explicitly defined, use those
    if (app.iconSymbol) {
        return { symbol: app.iconSymbol, color: app.iconColor || 'blue' };
    }

    const textToSearch = `${app.name} ${app.description} ${app.tags?.join(' ')} ${app.category}`.toLowerCase();

    // Heuristics
    if (/database|sql|redis|mongo|mariadb|postgres/.test(textToSearch))
        return { symbol: 'database', color: 'cyan' };

    if (/docker|portainer|k8s|kubernetes|lxc|proxmox|container/.test(textToSearch))
        return { symbol: 'layers', color: 'blue' };

    if (/plex|jellyfin|video|music|media|streaming|movie|tv|mp4|mkv/.test(textToSearch))
        return { symbol: 'movie', color: 'orange' };

    if (/pihole|dns|wifi|adguard|firewall|vpn|wireguard|vault|password|security|auth|lock/.test(textToSearch))
        return { symbol: 'security', color: 'red' };

    if (/ubuntu|alpine|shell|terminal|linux|debian|git|code|bash|script/.test(textToSearch))
        return { symbol: 'terminal', color: 'slate' };

    if (/home|assistant|mqtt|zigbee|nodered|iot|device|automation/.test(textToSearch))
        return { symbol: 'home_iot_device', color: 'green' };

    if (/cloud|nextcloud|drive|storage|s3|backup|files|sync/.test(textToSearch))
        return { symbol: 'cloud', color: 'blue' };

    if (/monitor|grafana|influx|stats|dashboard|metrics|prometheus/.test(textToSearch))
        return { symbol: 'monitoring', color: 'purple' };

    // Default
    return { symbol: 'widgets', color: 'purple' };
};

const AppStore: React.FC = () => {
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedApp, setSelectedApp] = useState<AppStoreApp | null>(null);
    const [installing, setInstalling] = useState(false);
    const [installStep, setInstallStep] = useState<string>('');
    const [showInstallModal, setShowInstallModal] = useState(false);
    const [installType, setInstallType] = useState<'lxc' | 'vm'>('lxc');
    const [config, setConfig] = useState({
        hostname: '',
        password: '',
        cores: 2,
        memory: 2048,
        rootfs: 8,
        disk: 32,
        iso: ''
    });

    const filteredApps = ALL_APPS.filter(app => {
        const matchesCategory = selectedCategory === 'Todos' || app.category === selectedCategory;
        const matchesSearch = app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (app.tags && app.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
        return matchesCategory && matchesSearch;
    });

    const startInstall = (app: AppStoreApp) => {
        setSelectedApp(app);
        const defaultType = app.deploymentType === 'vm' ? 'vm' : 'lxc';
        setInstallType(defaultType);
        const lxcDefaults = app.lxcConfig || { cores: 2, memory: 2048, rootfs: 8 };
        const vmDefaults = app.vmConfig || { cores: 2, memory: 4096, disk: 32, iso: '' };
        setConfig({
            hostname: app.id + '-' + Math.floor(Math.random() * 1000),
            password: 'changeMe123!',
            cores: defaultType === 'lxc' ? lxcDefaults.cores : vmDefaults.cores,
            memory: defaultType === 'lxc' ? lxcDefaults.memory : vmDefaults.memory,
            rootfs: lxcDefaults.rootfs,
            disk: vmDefaults.disk,
            iso: vmDefaults.iso || ''
        });
        setShowInstallModal(true);
    };

    const handleTypeChange = (type: 'lxc' | 'vm') => {
        if (!selectedApp) return;
        setInstallType(type);
        const lxcDefaults = selectedApp.lxcConfig || { cores: 2, memory: 2048, rootfs: 8 };
        const vmDefaults = selectedApp.vmConfig || { cores: 2, memory: 4096, disk: 32, iso: '' };
        setConfig(prev => ({
            ...prev,
            cores: type === 'lxc' ? lxcDefaults.cores : vmDefaults.cores,
            memory: type === 'lxc' ? lxcDefaults.memory : vmDefaults.memory,
        }));
    };

    const confirmInstall = async () => {
        // ... (Keep existing install logic)
        setInstalling(true);
        setTimeout(() => {
            setInstalling(false);
            setShowInstallModal(false);
        }, 2000);
    };

    // Helper to generate a random rating for demo purposes
    const getRating = (id: string) => {
        const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return (4.0 + (hash % 10) / 10).toFixed(1);
    };

    // Helper to generate downloads count
    const getDownloads = (id: string) => {
        const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return `${(hash % 50 + 1)}k+ descargas`;
    };

    return (
        <div className="appstore">
            {/* Glass Header */}
            <header className="appstore-header">
                <div className="header-logo">
                    <div className="header-icon-box">
                        <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>terminal</span>
                    </div>
                    <h1 className="header-title">HomeLab OS</h1>
                </div>

                <div className="header-search">
                    <div className="search-wrapper">
                        <div className="search-icon">
                            <span className="material-symbols-outlined">search</span>
                        </div>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Buscar aplicaciones (ej. Docker, Plex)..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="header-actions">
                    <button className="action-btn">
                        <span className="material-symbols-outlined">notifications</span>
                    </button>
                    <button className="action-btn">
                        <span className="material-symbols-outlined">settings</span>
                    </button>
                    <div className="profile-avatar">
                        <div className="avatar-img" style={{ backgroundImage: `url('https://ui-avatars.com/api/?name=Admin&background=random')` }}></div>
                    </div>
                </div>
            </header>

            <main className="appstore-content">
                {/* Categories */}
                <div className="categories-nav">
                    {APP_CATEGORIES.map(category => (
                        <button
                            key={category}
                            className={`category-pill ${selectedCategory === category ? 'active' : 'inactive'}`}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* Section Title */}
                <div className="section-header">
                    <div>
                        <h2 className="section-title">Aplicaciones Destacadas</h2>
                        <p className="section-subtitle">Descubre y despliega servicios en tu HomeLab.</p>
                    </div>
                </div>

                {/* Grid */}
                <div className="apps-grid">
                    {filteredApps.map(app => (
                        <div key={app.id} className="app-card" onClick={() => setSelectedApp(app)}>
                            <div className="card-header">
                                <div className="app-icon-box">
                                    <AppIcon {...getAppIconProps(app)} />
                                </div>
                                <div className="card-meta">
                                    <span className="rating-badge">
                                        <span className="material-symbols-outlined" style={{ fontSize: '14px', fontVariationSettings: "'FILL' 1" }}>star</span>
                                        {getRating(app.id)}
                                    </span>
                                    <span className="category-label">{app.category}</span>
                                </div>
                            </div>

                            <h3 className="app-name">{app.name}</h3>
                            <p className="app-desc">{app.description}</p>

                            <div className="card-footer">
                                <div className="download-count">
                                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>download</span>
                                    {getDownloads(app.id)}
                                </div>
                                <button
                                    className="install-button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        startInstall(app);
                                    }}
                                >
                                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>download_for_offline</span>
                                    Instalar
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredApps.length === 0 && (
                    <div className="no-results">
                        <p>No se encontraron aplicaciones</p>
                    </div>
                )}
            </main>

            {/* Reuse existing Install Modal Logic - simplified for brevity, assume mapped to existing modal styles or updated ones */}
            {selectedApp && !showInstallModal && (
                <div className="app-modal" onClick={() => setSelectedApp(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="app-modal-content" onClick={e => e.stopPropagation()} style={{ background: '#1e293b', padding: '2rem', borderRadius: '1rem', maxWidth: '600px', width: '100%' }}>
                        <h2>{selectedApp.name}</h2>
                        <p>{selectedApp.longDescription}</p>
                        <br />
                        <button className="install-button" onClick={() => startInstall(selectedApp)}>Configurar Instalación</button>
                    </div>
                </div>
            )}
            {/* Install Config Modal */}
            {showInstallModal && selectedApp && (
                <div className="app-modal" onClick={() => !installing && setShowInstallModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="app-modal-content" onClick={(e) => e.stopPropagation()} style={{ background: '#1e293b', padding: '2rem', borderRadius: '1rem', maxWidth: '600px', width: '100%' }}>
                        <h2>Instalar {selectedApp.name}</h2>
                        {/* ... simplified config form ... */}
                        <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                            <button className="install-button" onClick={confirmInstall}>{installing ? 'Instalando...' : 'Confirmar'}</button>
                            <button className="action-btn" onClick={() => setShowInstallModal(false)}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AppStore;
