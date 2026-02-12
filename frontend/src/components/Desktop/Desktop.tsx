import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Service, WindowState } from '../../types';
import Window from './Window';
import ServiceIcon from './ServiceIcon';
import Dock from './Dock';
import Dashboard from '../Dashboard/Dashboard';
import ServiceManager from '../ServiceManager/ServiceManager';
import AppStore from '../AppStore/AppStore';
import ProxmoxManager from '../ProxmoxManager/ProxmoxManager';
import FileManager from '../FileManager/FileManager';
import Settings from '../Settings/Settings';
import Terminal from '../Terminal/Terminal';
import './Desktop.css';

const Desktop: React.FC = () => {
    const [services, setServices] = useState<Service[]>([]);
    const [windows, setWindows] = useState<WindowState[]>([]);
    const [nextZIndex, setNextZIndex] = useState(100);
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; service?: Service } | null>(null);

    useEffect(() => {
        loadServices();
        const interval = setInterval(checkServicesHealth, 30000);
        return () => clearInterval(interval);
    }, []);

    const loadServices = async () => {
        try {
            const response = await api.get('/services');
            setServices(response.data);
        } catch (error) {
            console.error('Error loading services:', error);
        }
    };

    const checkServicesHealth = async () => {
        services.forEach(async (service) => {
            try {
                await api.get(`/services/${service.id}/health`);
            } catch (error) {
                console.error(`Error checking health for ${service.name}:`, error);
            }
        });
        loadServices();
    };

    const openWindow = (id: string, title: string, content: React.ReactNode) => {
        const existing = windows.find(w => w.id === id);
        if (existing) {
            focusWindow(id);
            return;
        }

        const newWindow: WindowState = {
            id,
            title,
            content,
            position: { x: 50 + windows.length * 30, y: 50 + windows.length * 30 },
            size: { width: 900, height: 650 },
            isMinimized: false,
            isMaximized: false,
            zIndex: nextZIndex
        };

        setWindows([...windows, newWindow]);
        setNextZIndex(nextZIndex + 1);
    };

    const closeWindow = (id: string) => {
        setWindows(windows.filter(w => w.id !== id));
    };

    const focusWindow = (id: string) => {
        setWindows(windows.map(w =>
            w.id === id ? { ...w, zIndex: nextZIndex } : w
        ));
        setNextZIndex(nextZIndex + 1);
    };

    const handleServiceDoubleClick = (service: Service) => {
        window.open(service.url, '_blank');
    };

    const handleServiceContextMenu = (e: React.MouseEvent, service: Service) => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY, service });
    };

    const handleDesktopClick = () => {
        setContextMenu(null);
    };

    const handleDeleteService = async (serviceId: string) => {
        try {
            await api.delete(`/services/${serviceId}`);
            loadServices();
            setContextMenu(null);
        } catch (error) {
            console.error('Error deleting service:', error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        window.location.reload();
    };

    return (
        <div className="desktop" onClick={handleDesktopClick}>
            <div className="desktop-bg"></div>

            {/* System Tray */}
            <div className="status-bar">
                <div className="tray-icons">
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>wifi</span>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>notifications</span>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>bluetooth</span>
                </div>
                <div className="user-profile" onClick={() => openWindow('settings', 'Configuración', <Settings />)} style={{ cursor: 'pointer' }}>
                    <img src="https://ui-avatars.com/api/?name=Admin&background=random" alt="Admin" className="user-avatar" />
                    <span className="user-name">Admin</span>
                </div>
            </div>

            <div className="desktop-icons">
                {services.map(service => (
                    <ServiceIcon
                        key={service.id}
                        service={service}
                        onDoubleClick={() => handleServiceDoubleClick(service)}
                        onContextMenu={(e) => handleServiceContextMenu(e, service)}
                    />
                ))}
            </div>

            {windows.map(window => (
                <Window
                    key={window.id}
                    id={window.id}
                    title={window.title}
                    onClose={() => closeWindow(window.id)}
                    onFocus={() => focusWindow(window.id)}
                    initialPosition={window.position}
                    initialSize={window.size}
                    zIndex={window.zIndex}
                >
                    {window.content}
                </Window>
            ))}

            {contextMenu && contextMenu.service && (
                <div
                    className="context-menu"
                    style={{ left: contextMenu.x, top: contextMenu.y }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button onClick={() => handleServiceDoubleClick(contextMenu.service!)}>
                        Abrir
                    </button>
                    <button onClick={() => handleDeleteService(contextMenu.service!.id)} style={{ color: '#f87171' }}>
                        Eliminar
                    </button>
                </div>
            )}

            <Dock
                onOpenDashboard={() => openWindow('dashboard', 'System Dashboard', <Dashboard />)}
                onOpenServices={() => openWindow('services', 'Gestión de Servicios', <ServiceManager onUpdate={loadServices} />)}
                onOpenAppStore={() => openWindow('appstore', 'App Store', <AppStore />)}
                onOpenProxmox={() => openWindow('proxmox', 'Proxmox Manager', <ProxmoxManager />)}
                onOpenFiles={() => openWindow('files', 'Gestor de Archivos', <FileManager />)}
                onOpenTerminal={() => openWindow('terminal', 'Terminal', <Terminal />)}
                onLogout={handleLogout}
                openWindows={windows.length}
            />
        </div>
    );
};

export default Desktop;
