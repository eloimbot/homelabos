import React from 'react';
import './SystemIcon.css';

export type SystemAppType = 'dashboard' | 'services' | 'appstore' | 'proxmox' | 'settings' | 'files' | 'terminal';

interface SystemIconProps {
    type: SystemAppType;
    onClick: () => void;
    label?: string;
    showLabel?: boolean;
}

const ICON_MAP: Record<SystemAppType, string> = {
    dashboard: 'dashboard',
    services: 'dns',
    appstore: 'shopping_bag',
    proxmox: 'storage',
    settings: 'settings_suggest',
    files: 'folder',
    terminal: 'terminal'
};

const LABEL_MAP: Record<SystemAppType, string> = {
    dashboard: 'Dashboard',
    services: 'Servicios',
    appstore: 'App Store',
    proxmox: 'Proxmox',
    settings: 'Ajustes',
    files: 'Archivos',
    terminal: 'Terminal'
};

const SystemIcon: React.FC<SystemIconProps> = ({ type, onClick, label, showLabel = true }) => {
    return (
        <div className="flex flex-col items-center gap-2 group" onClick={onClick}>
            <div className={`system-icon ${type}`}>
                <span className="material-symbols-outlined">
                    {ICON_MAP[type]}
                </span>
            </div>
            {showLabel && (
                <span className="text-white text-xs font-medium tracking-wide drop-shadow-md opacity-80 group-hover:opacity-100 transition-opacity">
                    {label || LABEL_MAP[type]}
                </span>
            )}
        </div>
    );
};

export default SystemIcon;
