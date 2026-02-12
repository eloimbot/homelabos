import React, { useState } from 'react';
import api from '../utils/api';
import './Login.css';

interface LoginProps {
    onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await api.post('/auth/login', { username, password });
            localStorage.setItem('auth_token', response.data.token);
            onLogin();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            {/* Background Decoration */}
            <div className="login-bg-glow top-left"></div>
            <div className="login-bg-glow bottom-right"></div>

            <div className="login-content">
                {/* Logo */}
                <div className="login-logo">
                    <span className="material-symbols-outlined" style={{ fontSize: '48px' }}>asterisk</span>
                </div>

                <div className="login-card">
                    <div className="login-header">
                        <h1 className="login-title">HomeLab OS</h1>
                        <p className="login-subtitle">Sistema de Gestión de Homelab</p>
                    </div>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div>
                            <label className="form-group-label" htmlFor="username">Usuario</label>
                            <div className="input-wrapper">
                                <div className="input-icon">
                                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>person</span>
                                </div>
                                <input
                                    type="text"
                                    id="username"
                                    className="login-input"
                                    placeholder="Ingresa tu usuario"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div>
                            <label className="form-group-label" htmlFor="password">Contraseña</label>
                            <div className="input-wrapper">
                                <div className="input-icon">
                                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>lock</span>
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    className="login-input"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                                        {showPassword ? 'visibility_off' : 'visibility'}
                                    </span>
                                </button>
                            </div>
                        </div>

                        {error && <div className="error-message">{error}</div>}

                        <div className="login-options">
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                <input type="checkbox" style={{ width: 'auto' }} />
                                Recordarme
                            </label>
                            <a href="#" className="login-link" style={{ textDecoration: 'none', color: 'inherit' }}>¿Olvidaste tu contraseña?</a>
                        </div>

                        <button type="submit" className="login-btn" disabled={loading}>
                            {loading ? 'Iniciando sesión...' : (
                                <>
                                    <span>Iniciar Sesión</span>
                                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>login</span>
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="login-footer">
                    <div className="footer-divider"></div>
                    <p className="footer-text">
                        Credenciales por defecto:<br />
                        <span className="footer-creds">admin / admin123</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
