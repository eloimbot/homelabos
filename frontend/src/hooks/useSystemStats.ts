import { useState, useEffect } from 'react';
import { wsClient } from '../utils/websocket';
import { SystemStats } from '../types';

export const useSystemStats = () => {
    const [stats, setStats] = useState<SystemStats | null>(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        const handleStats = (data: SystemStats) => {
            setStats(data);
            setConnected(true);
        };

        wsClient.on('system-stats', handleStats);
        wsClient.connect();

        return () => {
            wsClient.off('system-stats', handleStats);
        };
    }, []);

    return { stats, connected };
};
