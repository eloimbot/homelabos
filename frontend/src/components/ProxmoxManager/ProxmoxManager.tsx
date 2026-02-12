import React, { useState, useEffect } from 'react';
import './ProxmoxManager.css';
import ProxmoxConfig from '../ProxmoxConfig/ProxmoxConfig';
import ProxmoxConsole from '../ProxmoxConsole/ProxmoxConsole';

interface Container {
    vmid: number;
    name: string;
    status: 'running' | 'stopped';
    type: 'lxc' | 'qemu';
    cpus: number;
    maxmem: number;
    uptime: number;
}

const ProxmoxManager: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'containers' | 'config'>('containers');
    const [containers, setContainers] = useState<Container[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedContainer, setSelectedContainer] = useState<Container | null>(null);

    // Command Execution
    const [command, setCommand] = useState('');
    const [commandOutput, setCommandOutput] = useState('');
    const [executing, setExecuting] = useState(false);
    const [showConsole, setShowConsole] = useState(false);
    const [nodeInfo, setNodeInfo] = useState<any>(null);

    useEffect(() => {
        if (activeTab === 'containers') {
            loadContainers();
        }
    }, [activeTab]);

    const loadContainers = async () => {
        setLoading(true);
        try {
            // Get node info first
            const configResp = await fetch('/api/proxmox/config', {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            if (configResp.ok) {
                const config = await configResp.json();
                setNodeInfo(config);
            }

            const [containersResp, vmsResp] = await Promise.all([
                fetch('/api/proxmox/containers', {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                }),
                fetch('/api/proxmox/vms', {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                })
            ]);

            let mergedResources: Container[] = [];

            if (containersResp.ok) {
                const containersData = await containersResp.json();
                mergedResources = [...mergedResources, ...containersData.map((c: any) => ({ ...c, type: 'lxc' }))];
            }

            if (vmsResp.ok) {
                const vmsData = await vmsResp.json();
                mergedResources = [...mergedResources, ...vmsData.map((v: any) => ({ ...v, type: 'qemu' }))];
            }

            setContainers(mergedResources);
        } catch (error) {
            console.error('Error loading containers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (vmid: number, action: 'start' | 'stop' | 'delete') => {
        if (action === 'delete' && !confirm('¿Estás seguro de eliminar este contenedor?')) return;

        try {
            const resourceType = containers.find(c => c.vmid === vmid)?.type || 'lxc';
            const endpoint = `/api/proxmox/${resourceType}/${vmid}${action === 'delete' ? '' : `/${action}`}`;

            const method = action === 'delete' ? 'DELETE' : 'POST';

            const response = await fetch(endpoint, {
                method,
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });

            if (response.ok) {
                loadContainers();
            }
        } catch (error) {
            console.error(`Error executing ${action}:`, error);
        }
    };

    const handleExecute = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedContainer || !command) return;

        setExecuting(true);
        try {
            const response = await fetch(`/api/proxmox/containers/${selectedContainer.vmid}/exec`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ command })
            });

            const data = await response.json();
            if (data.output) { // Backend might need adjustment to return stdout
                // The backend executeCommand returns "data.data" which is the task UPID usually for exec?
                // Wait, exec in Proxmox API via websocket is complex.
                // Sync exec via agent or simple commands returns PID.
                // Let's assume for now we get some output or just "Command sent".
                // Reviewing backend: executeCommand calls /nodes/{node}/lxc/{vmid}/exec
                // providing 'command'. content-type json.
                // This endpoint in Proxmox API returns a PID. It doesn't return output directly usually unless wait?
                // Actually commonly used "exec" via API is for creating a socket.
                // There is currently NO simple "run and get output" in Proxmox API without websockets.
                // EXCEPT maybe if we use the backend to SSH? But we don't have SSH setup.
                // For now, let's just show the result ID.
                setCommandOutput(`Comando enviado. PID: ${JSON.stringify(data)}`);
            } else {
                setCommandOutput(JSON.stringify(data, null, 2));
            }
        } catch (error: any) {
            setCommandOutput(`Error: ${error.message}`);
        } finally {
            setExecuting(false);
        }
    };

    const openConsole = (container: Container) => {
        setSelectedContainer(container);
        setShowConsole(true);
        setCommandOutput('');
        setCommand('');
    };

    return (
        <div className="proxmox-manager">
            <div className="pm-tabs">
                <button
                    className={activeTab === 'containers' ? 'active' : ''}
                    onClick={() => setActiveTab('containers')}
                >
                    📦 Contenedores
                </button>
                <button
                    className={activeTab === 'config' ? 'active' : ''}
                    onClick={() => setActiveTab('config')}
                >
                    ⚙️ Configuración
                </button>
                <button className="refresh-btn" onClick={loadContainers} title="Actualizar">
                    🔄
                </button>
                {nodeInfo && (
                    <button
                        className="node-term-btn"
                        onClick={() => {
                            setSelectedContainer(null);
                            setShowConsole(true);
                        }}
                    >
                        📟 Node Console ({nodeInfo.node})
                    </button>
                )}
            </div>

            <div className="pm-content">
                {activeTab === 'config' ? (
                    <ProxmoxConfig />
                ) : (
                    <div className="containers-list">
                        {loading ? (
                            <div className="loading">Cargando recursos...</div>
                        ) : containers.length === 0 ? (
                            <div className="empty-state">
                                <p>No se encontraron contenedores o no hay conexión.</p>
                                <button onClick={() => setActiveTab('config')}>Ir a Configuración</button>
                            </div>
                        ) : (
                            <div className="grid-view">
                                {containers.map(container => (
                                    <div key={container.vmid} className={`container-card ${container.status}`}>
                                        <div className="card-header">
                                            <span className={`status-dot ${container.status}`}></span>
                                            <h3>{container.name}</h3>
                                            <small>ID: {container.vmid}</small>
                                        </div>

                                        <div className="card-details">
                                            <div className="detail">
                                                <span>CPU</span>
                                                <div className="bar-container">
                                                    <div className="bar" style={{ width: '0%' }}></div> {/* Need stats API */}
                                                </div>
                                            </div>
                                            <div className="detail">
                                                <span>RAM</span>
                                                <span>{Math.round(container.maxmem / 1024 / 1024)} MB</span>
                                            </div>
                                        </div>

                                        <div className="card-actions">
                                            {container.status === 'stopped' ? (
                                                <button
                                                    className="btn-start"
                                                    onClick={() => handleAction(container.vmid, 'start')}
                                                >
                                                    ▶ Iniciar
                                                </button>
                                            ) : (
                                                <button
                                                    className="btn-stop"
                                                    onClick={() => handleAction(container.vmid, 'stop')}
                                                >
                                                    ⏹ Detener
                                                </button>
                                            )}
                                            <button
                                                className="btn-console"
                                                onClick={() => openConsole(container)}
                                                disabled={container.status !== 'running'}
                                            >
                                                _ Console
                                            </button>
                                            <button
                                                className="btn-delete"
                                                onClick={() => handleAction(container.vmid, 'delete')}
                                            >
                                                🗑
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Console Modal */}
            {showConsole && nodeInfo && (
                <ProxmoxConsole
                    vmid={selectedContainer?.vmid}
                    type={selectedContainer?.type}
                    node={nodeInfo.node}
                    onClose={() => setShowConsole(false)}
                />
            )}
        </div>
    );
};

export default ProxmoxManager;
