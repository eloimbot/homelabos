import React, { useState, useEffect } from 'react';
import './ProxmoxConfig.css';

interface ProxmoxConfig {
    host: string;
    port: number;
    username: string;
    password?: string;
    tokenId?: string;
    tokenSecret?: string;
    node: string;
    verifySSL: boolean;
}

const ProxmoxConfig: React.FC = () => {
    const [config, setConfig] = useState<ProxmoxConfig>({
        host: '',
        port: 8006,
        username: 'root@pam',
        password: '',
        node: 'eloi',
        verifySSL: false
    });

    const [useToken, setUseToken] = useState(false);
    const [testing, setTesting] = useState(false);
    const [saving, setSaving] = useState(false);
    const [testResult, setTestResult] = useState<{ success: boolean; version?: string; error?: string } | null>(null);
    const [saveMessage, setSaveMessage] = useState<string>('');

    useEffect(() => {
        loadConfig();
    }, []);

    const loadConfig = async () => {
        try {
            const response = await fetch('/api/proxmox/config', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data) {
                    setConfig(prev => ({ ...prev, ...data }));
                    setUseToken(!!data.tokenId);
                }
            }
        } catch (error) {
            console.error('Error loading config:', error);
        }
    };

    const handleTestConnection = async () => {
        setTesting(true);
        setTestResult(null);

        try {
            const response = await fetch('/api/proxmox/test-connection', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(config)
            });

            const result = await response.json();
            setTestResult(result);
        } catch (error: any) {
            setTestResult({
                success: false,
                error: error.message
            });
        } finally {
            setTesting(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setSaveMessage('');

        try {
            const response = await fetch('/api/proxmox/config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(config)
            });

            if (response.ok) {
                setSaveMessage('✓ Configuración guardada correctamente');
                setTimeout(() => setSaveMessage(''), 3000);
            } else {
                setSaveMessage('✗ Error al guardar configuración');
            }
        } catch (error) {
            setSaveMessage('✗ Error al guardar configuración');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="proxmox-config">
            <div className="config-header">
                <h2>⚙️ Configuración de Proxmox</h2>
                <p>Configura la conexión a tu servidor Proxmox VE</p>
            </div>

            <div className="config-form">
                {/* Server Settings */}
                <div className="form-section">
                    <h3>Servidor</h3>

                    <div className="form-group">
                        <label>Host / IP</label>
                        <input
                            type="text"
                            placeholder="192.168.1.100"
                            value={config.host}
                            onChange={(e) => setConfig({ ...config, host: e.target.value })}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Puerto</label>
                            <input
                                type="number"
                                value={config.port}
                                onChange={(e) => setConfig({ ...config, port: parseInt(e.target.value) })}
                            />
                        </div>

                        <div className="form-group">
                            <label>Nodo</label>
                            <input
                                type="text"
                                placeholder="eloi"
                                value={config.node}
                                onChange={(e) => setConfig({ ...config, node: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={config.verifySSL}
                                onChange={(e) => setConfig({ ...config, verifySSL: e.target.checked })}
                            />
                            <span>Verificar certificado SSL</span>
                        </label>
                        <small>Desactivado por defecto para certificados auto-firmados</small>
                    </div>
                </div>

                {/* Authentication */}
                <div className="form-section">
                    <h3>Autenticación</h3>

                    <div className="auth-toggle">
                        <button
                            className={!useToken ? 'active' : ''}
                            onClick={() => setUseToken(false)}
                        >
                            Usuario/Contraseña
                        </button>
                        <button
                            className={useToken ? 'active' : ''}
                            onClick={() => setUseToken(true)}
                        >
                            API Token
                        </button>
                    </div>

                    {!useToken ? (
                        <>
                            <div className="form-group">
                                <label>Usuario</label>
                                <input
                                    type="text"
                                    placeholder="root@pam"
                                    value={config.username}
                                    onChange={(e) => setConfig({ ...config, username: e.target.value })}
                                />
                                <small>Formato: usuario@pam o usuario@pve</small>
                            </div>

                            <div className="form-group">
                                <label>Contraseña</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={config.password || ''}
                                    onChange={(e) => setConfig({ ...config, password: e.target.value })}
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="form-group">
                                <label>Usuario</label>
                                <input
                                    type="text"
                                    placeholder="root@pam"
                                    value={config.username}
                                    onChange={(e) => setConfig({ ...config, username: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Token ID</label>
                                <input
                                    type="text"
                                    placeholder="my-token"
                                    value={config.tokenId || ''}
                                    onChange={(e) => setConfig({ ...config, tokenId: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Token Secret</label>
                                <input
                                    type="password"
                                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                                    value={config.tokenSecret || ''}
                                    onChange={(e) => setConfig({ ...config, tokenSecret: e.target.value })}
                                />
                            </div>

                            <div className="info-box">
                                <strong>💡 Cómo crear un API Token:</strong>
                                <ol>
                                    <li>En Proxmox: Datacenter → Permissions → API Tokens</li>
                                    <li>Clic en "Add"</li>
                                    <li>Selecciona usuario y asigna un ID</li>
                                    <li>Desmarca "Privilege Separation" para permisos completos</li>
                                    <li>Copia el token secret (solo se muestra una vez)</li>
                                </ol>
                            </div>
                        </>
                    )}
                </div>

                {/* Test Connection */}
                <div className="form-section">
                    <button
                        className="btn-test"
                        onClick={handleTestConnection}
                        disabled={testing || !config.host || !config.username}
                    >
                        {testing ? '🔄 Probando...' : '🔌 Probar Conexión'}
                    </button>

                    {testResult && (
                        <div className={`test-result ${testResult.success ? 'success' : 'error'}`}>
                            {testResult.success ? (
                                <>
                                    <strong>✓ Conexión exitosa</strong>
                                    {testResult.version && <p>Proxmox VE {testResult.version}</p>}
                                </>
                            ) : (
                                <>
                                    <strong>✗ Error de conexión</strong>
                                    <p>{testResult.error}</p>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="form-actions">
                    <button
                        className="btn-save"
                        onClick={handleSave}
                        disabled={saving || !config.host || !config.username}
                    >
                        {saving ? 'Guardando...' : '💾 Guardar Configuración'}
                    </button>

                    {saveMessage && (
                        <span className={`save-message ${saveMessage.includes('✓') ? 'success' : 'error'}`}>
                            {saveMessage}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProxmoxConfig;
