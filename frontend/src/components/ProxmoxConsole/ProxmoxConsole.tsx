import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';
import './ProxmoxConsole.css';

interface ProxmoxConsoleProps {
    vmid?: number;
    type?: 'lxc' | 'qemu';
    node: string;
    onClose: () => void;
}

const ProxmoxConsole: React.FC<ProxmoxConsoleProps> = ({ vmid, type = 'lxc', node, onClose }) => {
    const terminalRef = useRef<HTMLDivElement>(null);
    const xtermRef = useRef<Terminal | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (!terminalRef.current) return;

        // Initialize xterm
        const term = new Terminal({
            cursorBlink: true,
            fontSize: 14,
            fontFamily: 'Menlo, Monaco, "Courier New", monospace',
            theme: {
                background: '#1e1e1e'
            }
        });

        const fitAddon = new FitAddon();
        term.loadAddon(fitAddon);
        term.open(terminalRef.current);
        fitAddon.fit();

        xtermRef.current = term;

        // Fetch ticket and start WebSocket
        const startConsole = async () => {
            try {
                const endpoint = vmid
                    ? `/api/proxmox/${type}/${vmid}/termproxy?node=${node}`
                    : `/api/proxmox/nodes/${node}/termproxy`;

                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });

                if (!response.ok) throw new Error('Failed to get termproxy ticket');
                const data = await response.json();

                // Connect to our proxy WebSocket
                const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
                const token = localStorage.getItem('token');
                let wsUrl = `${protocol}//${window.location.host}/ws/proxmox?node=${node}&port=${data.port}&vncticket=${encodeURIComponent(data.ticket)}&token=${token}`;

                if (vmid) {
                    wsUrl += `&vmid=${vmid}&type=${type}`;
                }

                const ws = new WebSocket(wsUrl);
                wsRef.current = ws;

                ws.onopen = () => {
                    term.writeln('\x1b[1;32mConectado a la consola de Proxmox\x1b[0m');
                };

                ws.onmessage = (event) => {
                    if (event.data instanceof Blob) {
                        const reader = new FileReader();
                        reader.onload = () => {
                            term.write(new Uint8Array(reader.result as ArrayBuffer));
                        };
                        reader.readAsArrayBuffer(event.data);
                    } else {
                        term.write(event.data);
                    }
                };

                ws.onclose = () => {
                    term.writeln('\x1b[1;31mConexión cerrada\x1b[0m');
                };

                ws.onerror = () => {
                    term.writeln('\x1b[1;31mError de conexión\x1b[0m');
                };

                term.onData((data) => {
                    if (ws.readyState === WebSocket.OPEN) {
                        ws.send(data);
                    }
                });

            } catch (error: any) {
                term.writeln(`\x1b[1;31mError: ${error.message}\x1b[0m`);
            }
        };

        startConsole();

        const handleResize = () => fitAddon.fit();
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            wsRef.current?.close();
            term.dispose();
        };
    }, [vmid, type, node]);

    return (
        <div className="proxmox-console-overlay" onClick={onClose}>
            <div className="proxmox-console-container" onClick={e => e.stopPropagation()}>
                <div className="console-header">
                    <h3>Consola: {vmid ? `${type} ${vmid}` : node}</h3>
                    <button onClick={onClose}>×</button>
                </div>
                <div ref={terminalRef} className="terminal-body" />
            </div>
        </div>
    );
};

export default ProxmoxConsole;
