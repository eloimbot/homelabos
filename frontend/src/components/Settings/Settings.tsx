import React, { useState, useEffect } from 'react';
import { updateProfile, getProxmoxConfig, saveProxmoxConfig, testProxmoxConnection } from '../../utils/api';
import './Settings.css';

const Settings: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'profile' | 'connection'>('profile');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Profile State
    const [username, setUsername] = useState('admin');
    const [newUsername, setNewUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Connection State
    const [proxmoxConfig, setProxmoxConfig] = useState({
        host: '',
        port: 8006,
        node: '',
        username: '',
        password: '',
        token: '',
        realm: 'pam',
        verifySSL: false
    });

    useEffect(() => {
        loadProxmoxConfig();
        // Load current username from localStorage or token decoding if applicable
        // For now defaulting to 'admin' or what's stored
    }, []);

    const loadProxmoxConfig = async () => {
        try {
            const response = await getProxmoxConfig();
            if (response.data) {
                setProxmoxConfig(prev => ({ ...prev, ...response.data }));
            }
        } catch (error) {
            console.error('Error loading config:', error);
        }
    };

    const handleProfileSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (newPassword && newPassword !== confirmPassword) {
            setMessage({ type: 'error', text: 'Las contraseñas no coinciden' });
            return;
        }

        setLoading(true);
        try {
            await updateProfile({
                currentUsername: username,
                newUsername: newUsername || undefined,
                newPassword: newPassword || undefined
            });
            setMessage({ type: 'success', text: 'Perfil actualizado correctamente' });
            if (newUsername) setUsername(newUsername);
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            setMessage({ type: 'error', text: error.response?.data?.error || 'Error al actualizar perfil' });
        } finally {
            setLoading(false);
        }
    };

    const handleConnectionSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);
        setLoading(true);

        try {
            await saveProxmoxConfig(proxmoxConfig);
            setMessage({ type: 'success', text: 'Configuración guardada correctamente' });
        } catch (error: any) {
            setMessage({ type: 'error', text: error.response?.data?.error || 'Error al guardar configuración' });
        } finally {
            setLoading(false);
        }
    };

    const handleTestConnection = async () => {
        setMessage(null);
        setLoading(true);
        try {
            const response = await testProxmoxConnection(proxmoxConfig);
            if (response.data.success) {
                setMessage({ type: 'success', text: `Conexión exitosa! Versión: ${response.data.version}` });
            } else {
                setMessage({ type: 'error', text: `Error de conexión: ${response.data.error}` });
            }
        } catch (error: any) {
            setMessage({ type: 'error', text: 'Error al probar conexión' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="settings-container">
            <div className="settings-sidebar">
                <button
                    className={`settings-tab ${activeTab === 'profile' ? 'active' : ''}`}
                    onClick={() => setActiveTab('profile')}
                >
                    <span className="material-symbols-outlined">person</span>
                    Perfil
                </button>
                <button
                    className={`settings-tab ${activeTab === 'connection' ? 'active' : ''}`}
                    onClick={() => setActiveTab('connection')}
                >
                    <span className="material-symbols-outlined">dns</span>
                    Conexión Proxmox
                </button>
            </div>

            <div className="settings-content">
                {message && (
                    <div className={`status-message ${message.type} mb-6`}>
                        <span className="material-symbols-outlined">
                            {message.type === 'success' ? 'check_circle' : 'error'}
                        </span>
                        {message.text}
                    </div>
                )}

                {activeTab === 'profile' ? (
                    <div className="settings-section">
                        <h2 className="settings-section-title">Perfil de Usuario</h2>
                        <p className="settings-section-desc">Actualiza tus credenciales de acceso a Homelab OS.</p>

                        <form onSubmit={handleProfileSubmit} className="settings-form">
                            <div className="form-field">
                                <label className="form-label">Usuario Actual</label>
                                <input type="text" className="form-input" value={username} disabled />
                            </div>

                            <div className="form-field">
                                <label className="form-label">Nuevo Usuario</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={newUsername}
                                    onChange={e => setNewUsername(e.target.value)}
                                    placeholder="Dejar en blanco para mantener actual"
                                />
                            </div>

                            <div className="form-field">
                                <label className="form-label">Nueva Contraseña</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={newPassword}
                                    onChange={e => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="form-field">
                                <label className="form-label">Confirmar Contraseña</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="btn-group">
                                <button type="submit" className="btn-save" disabled={loading}>
                                    <span className="material-symbols-outlined">save</span>
                                    {loading ? 'Guardando...' : 'Guardar Cambios'}
                                </button>
                            </div>
                        </form>
                    </div>
                ) : (
                    <div className="settings-section">
                        <h2 className="settings-section-title">Conexión Proxmox</h2>
                        <p className="settings-section-desc">Configura la conexión con tu servidor Proxmox VE.</p>

                        <form onSubmit={handleConnectionSubmit} className="settings-form">
                            <div className="form-field">
                                <label className="form-label">Host / IP</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={proxmoxConfig.host}
                                    onChange={e => setProxmoxConfig({ ...proxmoxConfig, host: e.target.value })}
                                    placeholder="192.168.1.100"
                                    required
                                />
                            </div>

                            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-field">
                                    <label className="form-label">Puerto</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={proxmoxConfig.port}
                                        onChange={e => setProxmoxConfig({ ...proxmoxConfig, port: Number(e.target.value) })}
                                        required
                                    />
                                </div>
                                <div className="form-field">
                                    <label className="form-label">Nodo</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={proxmoxConfig.node}
                                        onChange={e => setProxmoxConfig({ ...proxmoxConfig, node: e.target.value })}
                                        placeholder="pve"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-field">
                                <label className="form-label">Usuario Proxmox</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={proxmoxConfig.username}
                                    onChange={e => setProxmoxConfig({ ...proxmoxConfig, username: e.target.value })}
                                    placeholder="root@pam"
                                    required
                                />
                            </div>

                            <div className="form-field">
                                <label className="form-label">Contraseña / Token</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={proxmoxConfig.password || ''}
                                    onChange={e => setProxmoxConfig({ ...proxmoxConfig, password: e.target.value })}
                                    placeholder="••••••••"
                                />
                            </div>

                            <div className="form-checkbox-group">
                                <input
                                    type="checkbox"
                                    id="verifySSL"
                                    className="form-checkbox"
                                    checked={proxmoxConfig.verifySSL}
                                    onChange={e => setProxmoxConfig({ ...proxmoxConfig, verifySSL: e.target.checked })}
                                />
                                <label htmlFor="verifySSL" className="form-label" style={{ marginBottom: 0 }}>Verificar SSL (Recomendado)</label>
                            </div>

                            <div className="btn-group">
                                <button type="button" className="btn-secondary" onClick={handleTestConnection} disabled={loading}>
                                    <span className="material-symbols-outlined">wifi_tethering</span>
                                    Probar Conexión
                                </button>
                                <button type="submit" className="btn-save" disabled={loading}>
                                    <span className="material-symbols-outlined">save</span>
                                    {loading ? 'Guardando...' : 'Guardar Configuración'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Settings;
