import fs from 'fs';
import path from 'path';
import { ProxmoxConfig } from './proxmox';

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '../../data');
const SERVICES_FILE = path.join(DATA_DIR, 'services.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PROXMOX_CONFIG_FILE = path.join(DATA_DIR, 'proxmox.json');

export interface Service {
    id: string;
    name: string;
    url: string;
    icon: string;
    description: string;
    category: string;
    position: { x: number; y: number };
    status: 'online' | 'offline' | 'unknown';
    lastCheck?: number;
}

export interface User {
    username: string;
    passwordHash: string;
}

class Database {
    constructor() {
        this.ensureDataDir();
        this.initializeFiles();
    }

    private ensureDataDir(): void {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
    }

    private initializeFiles(): void {
        if (!fs.existsSync(SERVICES_FILE)) {
            this.writeServices([]);
        }
        if (!fs.existsSync(USERS_FILE)) {
            this.writeUsers([]);
        }
        if (!fs.existsSync(PROXMOX_CONFIG_FILE)) {
            fs.writeFileSync(PROXMOX_CONFIG_FILE, 'null', 'utf-8');
        }
    }

    // Services
    readServices(): Service[] {
        try {
            const data = fs.readFileSync(SERVICES_FILE, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            return [];
        }
    }

    writeServices(services: Service[]): void {
        const data = JSON.stringify(services, null, 2);
        fs.writeFileSync(SERVICES_FILE, data, 'utf-8');
    }

    addService(service: Omit<Service, 'id'>): Service {
        const services = this.readServices();
        const newService: Service = {
            ...service,
            id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        };
        services.push(newService);
        this.writeServices(services);
        return newService;
    }

    updateService(id: string, updates: Partial<Service>): Service | null {
        const services = this.readServices();
        const index = services.findIndex(s => s.id === id);
        if (index === -1) return null;

        services[index] = { ...services[index], ...updates };
        this.writeServices(services);
        return services[index];
    }

    deleteService(id: string): boolean {
        const services = this.readServices();
        const filtered = services.filter(s => s.id !== id);
        if (filtered.length === services.length) return false;

        this.writeServices(filtered);
        return true;
    }

    getService(id: string): Service | null {
        const services = this.readServices();
        return services.find(s => s.id === id) || null;
    }

    // Users
    readUsers(): User[] {
        try {
            const data = fs.readFileSync(USERS_FILE, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            return [];
        }
    }

    writeUsers(users: User[]): void {
        const data = JSON.stringify(users, null, 2);
        fs.writeFileSync(USERS_FILE, data, 'utf-8');
    }

    getUser(username: string): User | null {
        const users = this.readUsers();
        return users.find(u => u.username === username) || null;
    }

    addUser(user: User): void {
        const users = this.readUsers();
        users.push(user);
        this.writeUsers(users);
    }

    // Proxmox Configuration
    getProxmoxConfig(): ProxmoxConfig | null {
        try {
            const data = fs.readFileSync(PROXMOX_CONFIG_FILE, 'utf-8');
            const config = JSON.parse(data);
            return config || null;
        } catch (error) {
            return null;
        }
    }

    saveProxmoxConfig(config: ProxmoxConfig | null): void {
        const data = JSON.stringify(config, null, 2);
        fs.writeFileSync(PROXMOX_CONFIG_FILE, data, 'utf-8');
    }
    updateUser(username: string, updates: Partial<User>): boolean {
        const users = this.readUsers();
        const index = users.findIndex(u => u.username === username);

        if (index === -1) return false;

        users[index] = { ...users[index], ...updates };
        this.writeUsers(users);
        return true;
    }
}

export const db = new Database();
