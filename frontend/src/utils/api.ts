import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('auth_token');
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);

// Profile API
export const updateProfile = async (data: any) => {
    return api.post('/auth/profile', data);
};

// Proxmox API
export const getProxmoxConfig = async () => {
    return api.get('/proxmox/config');
};

export const saveProxmoxConfig = async (data: any) => {
    return api.post('/proxmox/config', data);
};

export const testProxmoxConnection = async (data: any) => {
    return api.post('/proxmox/test-connection', data);
};

export default api;
