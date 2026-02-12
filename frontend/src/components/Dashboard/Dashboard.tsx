import React from 'react';
import { useSystemStats } from '../../hooks/useSystemStats';
import './Dashboard.css';

const Dashboard: React.FC = () => {
    const { stats, connected } = useSystemStats();

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    };

    const formatUptime = (seconds: number) => {
        const days = Math.floor(seconds / 86400);
        const hours = Math.floor((seconds % 86400) / 3600);
        const mins = Math.floor((seconds % 3600) / 60);

        return `${days}d ${hours}h ${mins}m`;
    };

    const getUsageColor = (percent: number) => {
        if (percent < 60) return '#4ade80';
        if (percent < 80) return '#fbbf24';
        return '#f87171';
    };

    if (!connected || !stats) {
        return (
            <div className="dashboard">
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Conectando con el servidor...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h2>Dashboard del Sistema</h2>
                <div className="connection-status">
                    <div className="status-dot connected"></div>
                    <span>Conectado</span>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-header">
                        <span className="stat-icon">💻</span>
                        <h3>CPU</h3>
                    </div>
                    <div className="stat-body">
                        <div className="stat-main">
                            <span className="stat-value" style={{ color: getUsageColor(stats.cpu.usage) }}>
                                {stats.cpu.usage.toFixed(1)}%
                            </span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${stats.cpu.usage}%`,
                                    backgroundColor: getUsageColor(stats.cpu.usage)
                                }}
                            />
                        </div>
                        <div className="stat-details">
                            <p>{stats.cpu.cores} núcleos</p>
                            <p className="stat-model">{stats.cpu.model}</p>
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <span className="stat-icon">🧠</span>
                        <h3>Memoria RAM</h3>
                    </div>
                    <div className="stat-body">
                        <div className="stat-main">
                            <span className="stat-value" style={{ color: getUsageColor(stats.memory.usagePercent) }}>
                                {stats.memory.usagePercent.toFixed(1)}%
                            </span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${stats.memory.usagePercent}%`,
                                    backgroundColor: getUsageColor(stats.memory.usagePercent)
                                }}
                            />
                        </div>
                        <div className="stat-details">
                            <p>{formatBytes(stats.memory.used)} / {formatBytes(stats.memory.total)}</p>
                            <p>{formatBytes(stats.memory.free)} libres</p>
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <span className="stat-icon">💾</span>
                        <h3>Almacenamiento</h3>
                    </div>
                    <div className="stat-body">
                        <div className="stat-main">
                            <span className="stat-value" style={{ color: getUsageColor(stats.disk.usagePercent) }}>
                                {stats.disk.usagePercent.toFixed(1)}%
                            </span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${stats.disk.usagePercent}%`,
                                    backgroundColor: getUsageColor(stats.disk.usagePercent)
                                }}
                            />
                        </div>
                        <div className="stat-details">
                            <p>{formatBytes(stats.disk.used)} / {formatBytes(stats.disk.total)}</p>
                            <p>{formatBytes(stats.disk.free)} libres</p>
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-header">
                        <span className="stat-icon">⏱️</span>
                        <h3>Tiempo Activo</h3>
                    </div>
                    <div className="stat-body">
                        <div className="stat-main">
                            <span className="stat-value uptime">
                                {formatUptime(stats.uptime)}
                            </span>
                        </div>
                        <div className="stat-details">
                            <p>Sistema operativo</p>
                            <p className="stat-model">Última actualización: {new Date(stats.timestamp).toLocaleTimeString('es-ES')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
