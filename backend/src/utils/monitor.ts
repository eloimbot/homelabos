import si from 'systeminformation';
import axios from 'axios';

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

class Monitor {
    async getSystemStats(): Promise<SystemStats> {
        const [cpu, mem, disk, time] = await Promise.all([
            si.currentLoad(),
            si.mem(),
            si.fsSize(),
            si.time()
        ]);

        const cpuInfo = await si.cpu();
        const mainDisk = disk[0] || { size: 0, used: 0, available: 0 };

        return {
            cpu: {
                usage: Math.round(cpu.currentLoad * 10) / 10,
                cores: cpuInfo.cores,
                model: cpuInfo.manufacturer + ' ' + cpuInfo.brand
            },
            memory: {
                total: mem.total,
                used: mem.used,
                free: mem.free,
                usagePercent: Math.round((mem.used / mem.total) * 1000) / 10
            },
            disk: {
                total: mainDisk.size,
                used: mainDisk.used,
                free: mainDisk.available,
                usagePercent: Math.round((mainDisk.used / mainDisk.size) * 1000) / 10
            },
            uptime: time.uptime,
            timestamp: Date.now()
        };
    }

    async getSystemInfo(): Promise<SystemInfo> {
        const [osInfo, system] = await Promise.all([
            si.osInfo(),
            si.system()
        ]);

        return {
            hostname: osInfo.hostname,
            platform: osInfo.platform,
            distro: osInfo.distro,
            kernel: osInfo.kernel,
            arch: osInfo.arch
        };
    }

    async checkServiceHealth(url: string): Promise<{ status: 'online' | 'offline'; responseTime?: number }> {
        try {
            const start = Date.now();
            await axios.get(url, {
                timeout: 5000,
                validateStatus: (status) => status < 500
            });
            const responseTime = Date.now() - start;
            return { status: 'online', responseTime };
        } catch (error) {
            return { status: 'offline' };
        }
    }
}

export const monitor = new Monitor();
