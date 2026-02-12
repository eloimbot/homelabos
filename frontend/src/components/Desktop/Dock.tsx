import React from 'react';
import { useSystemStats } from '../../hooks/useSystemStats';
import SystemIcon from './SystemIcon';
import './Dock.css';

interface DockProps {
    onOpenDashboard: () => void;
    onOpenServices: () => void;
    onOpenAppStore: () => void;
    onOpenProxmox: () => void;
    onOpenFiles: () => void;
    onOpenTerminal: () => void;
    onLogout: () => void;
    openWindows: number;
}

const Dock: React.FC<DockProps> = ({ onOpenDashboard, onOpenServices, onOpenAppStore, onOpenProxmox, onOpenFiles, onOpenTerminal, onLogout }) => {
    const { stats } = useSystemStats();

    return (
        <div className="dock-container">
            {/* App Icons */}
            <div className="dock-icons">
                <SystemIcon type="dashboard" onClick={onOpenDashboard} showLabel={false} />
                <SystemIcon type="services" onClick={onOpenServices} showLabel={false} />
                <SystemIcon type="appstore" onClick={onOpenAppStore} showLabel={false} />
                <SystemIcon type="proxmox" onClick={onOpenProxmox} showLabel={false} />
                <SystemIcon type="files" onClick={onOpenFiles} showLabel={false} />
                <SystemIcon type="terminal" onClick={onOpenTerminal} showLabel={false} />
            </div>

            {/* Quick Stats */}
            {stats && (
                <div className="dock-stats">
                    <div className="stat-group">
                        <span className="stat-label">CPU</span>
                        <span className="stat-val">{stats.cpu.usage.toFixed(0)}%</span>
                    </div>
                    <div className="stat-group">
                        <span className="stat-label">RAM</span>
                        <span className="stat-val white">{stats.memory.usagePercent.toFixed(0)}%</span>
                    </div>
                    <div className="stat-group">
                        <span className="stat-label">DSK</span>
                        <span className="stat-val white">{stats.disk.usagePercent.toFixed(0)}%</span>
                    </div>
                </div>
            )}

            {/* Digital Clock */}
            <div className="dock-clock">
                <span className="clock-time">
                    {new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="clock-date">
                    {new Date().toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
                </span>
            </div>

            <button className="dock-btn logout-btn" onClick={onLogout} title="Cerrar Sesión">
                <span className="material-symbols-outlined">logout</span>
            </button>
        </div>
    );
};

export default Dock;
