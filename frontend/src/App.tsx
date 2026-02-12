import React, { useState, useEffect } from 'react';
import Desktop from './components/Desktop/Desktop';
import Login from './components/Login';
import './App.css';

const App: React.FC = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('auth_token');
        setIsAuthenticated(!!token);
        setIsLoading(false);
    }, []);

    if (isLoading) {
        return (
            <div className="app-loading">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="app">
            {isAuthenticated ? (
                <Desktop />
            ) : (
                <Login onLogin={() => setIsAuthenticated(true)} />
            )}
        </div>
    );
};

export default App;
