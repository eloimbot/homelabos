import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import path from 'path';
import authRoutes from './routes/auth';
import servicesRoutes from './routes/services';
import systemRoutes from './routes/system';
import proxmoxRoutes from './routes/proxmox';
import filesRoutes from './routes/files';
import { monitor } from './utils/monitor';
import { db } from './utils/database';
import https from 'https';
import url from 'url';
import jwt from 'jsonwebtoken';
import { spawn } from 'child_process';
import os from 'os';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/proxmox', proxmoxRoutes);
app.use('/api/files', filesRoutes);

// Serve static files from frontend build
const frontendPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendPath));

// Serve index.html for all other routes (SPA support)
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api') && !req.path.startsWith('/ws')) {
        res.sendFile(path.join(frontendPath, 'index.html'));
    }
});

// Create HTTP server
const server = http.createServer(app);

// WebSocket server for real-time updates
const wss = new WebSocketServer({ noServer: true });

const mainClients = new Set<WebSocket>();

server.on('upgrade', async (request, socket, head) => {
    const parsedUrl = url.parse(request.url || '', true);
    const { pathname, query } = parsedUrl;

    if (pathname === '/ws') {
        wss.handleUpgrade(request, socket, head, (ws) => {
            wss.emit('connection', ws, request);
        });
    } else if (pathname === '/ws/proxmox') {
        // Handle Proxmox WebSocket proxy
        const token = query.token;
        if (!token) {
            socket.destroy();
            return;
        }

        // Simple auth check
        try {
            const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key';
            jwt.verify(token as string, SECRET_KEY);
        } catch (err) {
            socket.destroy();
            return;
        }

        const proxmoxConfig = await db.getProxmoxConfig();
        if (!proxmoxConfig) {
            socket.destroy();
            return;
        }

        const { node, port, vncticket, type, vmid } = query;
        if (!node || !port || !vncticket) {
            socket.destroy();
            return;
        }

        // Connect to Proxmox
        const targetUrl = `wss://${proxmoxConfig.host}:${proxmoxConfig.port}/api2/json/nodes/${node}/${type || 'lxc'}/${vmid}/vncwebsocket?port=${port}&vncticket=${encodeURIComponent(vncticket as string)}`;

        const proxmoxWs = new WebSocket(targetUrl, {
            agent: new https.Agent({ rejectUnauthorized: proxmoxConfig.verifySSL }),
            headers: {
                'Cookie': `PVEAuthCookie=${vncticket}` // Proxmox often requires this or ticket in URL
            }
        });

        wss.handleUpgrade(request, socket, head, (clientWs) => {
            let pveConnected = false;

            proxmoxWs.on('open', () => {
                pveConnected = true;
            });

            proxmoxWs.on('message', (data) => {
                if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(data);
                }
            });

            clientWs.on('message', (data) => {
                if (proxmoxWs.readyState === WebSocket.OPEN) {
                    proxmoxWs.send(data);
                }
            });

            const closeAll = () => {
                if (proxmoxWs.readyState === WebSocket.OPEN) proxmoxWs.close();
                if (clientWs.readyState === WebSocket.OPEN) clientWs.close();
            };

            proxmoxWs.on('close', closeAll);
            clientWs.on('close', closeAll);
            proxmoxWs.on('error', closeAll);
            clientWs.on('error', closeAll);
        });
    } else if (pathname === '/ws/shell') {
        const token = query.token;
        if (!token) {
            socket.destroy();
            return;
        }

        try {
            const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key';
            jwt.verify(token as string, SECRET_KEY);
        } catch (err) {
            socket.destroy();
            return;
        }

        wss.handleUpgrade(request, socket, head, (clientWs) => {
            const isWin = os.platform() === 'win32';
            const shell = isWin ? 'powershell.exe' : 'bash';
            const shellProcess = spawn(shell, [], {
                env: process.env,
                cwd: process.cwd()
            });

            shellProcess.stdout.on('data', (data) => {
                if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(data);
                }
            });

            shellProcess.stderr.on('data', (data) => {
                if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(data);
                }
            });

            clientWs.on('message', (data) => {
                if (shellProcess.stdin.writable) {
                    shellProcess.stdin.write(data);
                }
            });

            const cleanup = () => {
                if (!shellProcess.killed) {
                    shellProcess.kill();
                }
                if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.close();
                }
            };

            shellProcess.on('exit', () => clientWs.close());
            clientWs.on('close', cleanup);
            clientWs.on('error', cleanup);
        });
    } else {
        socket.destroy();
    }
});

wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');
    mainClients.add(ws);

    ws.on('close', () => {
        console.log('WebSocket client disconnected');
        mainClients.delete(ws);
    });

    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        mainClients.delete(ws);
    });
});

// Broadcast system stats to all connected clients every 3 seconds
const broadcastSystemStats = async () => {
    if (mainClients.size === 0) return;

    try {
        const stats = await monitor.getSystemStats();
        const message = JSON.stringify({
            type: 'system-stats',
            data: stats
        });

        mainClients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    } catch (error) {
        console.error('Error broadcasting system stats:', error);
    }
};

// Start broadcasting interval
setInterval(broadcastSystemStats, 3000);

// Start server
server.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`🚀 HomeLab OS Server running on port ${PORT}`);
    console.log(`📊 Dashboard accessible at: http://<LXC-IP>:${PORT}`);
    console.log(`🔌 WebSocket: ws://<LXC-IP>:${PORT}/ws`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, closing server...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
