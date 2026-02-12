export interface Service {
    id: string;
    name: string;
    url: string;
    icon: string;
    description: string;
    category: string;
    position: { x: number; y: number };
    status: 'online' | 'offline' | 'unknown';
    lastCheck?: number;
}

export interface SystemStats {
    cpu: {
        usage: number;
        cores: number;
        model: string;
    };
    memory: {
        total: number;
        used: number;
        free: number;
        usagePercent: number;
    };
    disk: {
        total: number;
        used: number;
        free: number;
        usagePercent: number;
    };
    uptime: number;
    timestamp: number;
}

export interface SystemInfo {
    hostname: string;
    platform: string;
    distro: string;
    kernel: string;
    arch: string;
}

export interface WindowState {
    id: string;
    title: string;
    content: React.ReactNode;
    position: { x: number; y: number };
    size: { width: number; height: number };
    isMinimized: boolean;
    isMaximized: boolean;
    zIndex: number;
}
