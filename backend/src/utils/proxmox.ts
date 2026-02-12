import axios, { AxiosInstance } from 'axios';
import https from 'https';

export interface ProxmoxConfig {
    host: string;
    port: number;
    username: string;
    password?: string;
    tokenId?: string;
    tokenSecret?: string;
    node: string;
    verifySSL: boolean;
}

export interface ProxmoxTicket {
    ticket: string;
    CSRFPreventionToken: string;
    username: string;
}

export interface LXCConfig {
    vmid?: number;
    hostname: string;
    ostemplate: string;
    cores: number;
    memory: number;
    rootfs: number;
    password: string;
    net0?: string;
    storage?: string;
    unprivileged?: boolean;
    start?: boolean;
}

export interface VMConfig {
    vmid?: number;
    name: string;
    cores: number;
    memory: number;
    disk: number;
    iso?: string;
    storage?: string;
    net0?: string;
}

class ProxmoxClient {
    private config: ProxmoxConfig | null = null;
    private client: AxiosInstance | null = null;
    private ticket: ProxmoxTicket | null = null;

    configure(config: ProxmoxConfig) {
        this.config = config;

        // Create axios instance with SSL verification disabled if needed
        this.client = axios.create({
            baseURL: `https://${config.host}:${config.port}/api2/json`,
            httpsAgent: new https.Agent({
                rejectUnauthorized: config.verifySSL
            }),
            timeout: 30000
        });
    }

    async authenticate(): Promise<boolean> {
        if (!this.client || !this.config) {
            throw new Error('Proxmox client not configured');
        }

        try {
            // Use API token if provided
            if (this.config.tokenId && this.config.tokenSecret) {
                this.client.defaults.headers.common['Authorization'] =
                    `PVEAPIToken=${this.config.username}!${this.config.tokenId}=${this.config.tokenSecret}`;
                return true;
            }

            // Otherwise use username/password
            if (!this.config.password) {
                throw new Error('Password or API token required');
            }

            const response = await this.client.post('/access/ticket', {
                username: this.config.username,
                password: this.config.password
            });

            this.ticket = response.data.data;

            // Set authentication headers
            if (this.ticket) {
                this.client.defaults.headers.common['Cookie'] = `PVEAuthCookie=${this.ticket.ticket}`;
                this.client.defaults.headers.common['CSRFPreventionToken'] = this.ticket.CSRFPreventionToken;
            }

            return true;
        } catch (error: any) {
            console.error('Proxmox authentication failed:', error.message);
            throw new Error('Failed to authenticate with Proxmox');
        }
    }

    async testConnection(): Promise<{ success: boolean; version?: string; error?: string }> {
        try {
            await this.authenticate();
            const response = await this.client!.get('/version');
            return {
                success: true,
                version: response.data.data.version
            };
        } catch (error: any) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async getNodes(): Promise<any[]> {
        if (!this.client) throw new Error('Client not configured');
        const response = await this.client.get('/nodes');
        return response.data.data;
    }

    async getContainers(node?: string): Promise<any[]> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.get(`/nodes/${targetNode}/lxc`);
        return response.data.data;
    }

    async getVMs(node?: string): Promise<any[]> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.get(`/nodes/${targetNode}/qemu`);
        return response.data.data;
    }

    async getNextVMID(): Promise<number> {
        if (!this.client) throw new Error('Client not configured');
        const response = await this.client.get('/cluster/nextid');
        return parseInt(response.data.data);
    }

    async createContainer(config: LXCConfig, node?: string): Promise<string> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;

        // Get next available VMID if not specified
        const vmid = config.vmid || await this.getNextVMID();

        const params: any = {
            vmid,
            hostname: config.hostname,
            ostemplate: config.ostemplate,
            cores: config.cores,
            memory: config.memory,
            rootfs: `${config.storage || 'local-lvm'}:${config.rootfs}`,
            password: config.password,
            unprivileged: config.unprivileged !== false ? 1 : 0,
            start: config.start ? 1 : 0
        };

        if (config.net0) {
            params.net0 = config.net0;
        } else {
            params.net0 = 'name=eth0,bridge=vmbr0,ip=dhcp';
        }

        const response = await this.client.post(`/nodes/${targetNode}/lxc`, params);
        return response.data.data; // Returns UPID (task ID)
    }

    async createVM(config: VMConfig, node?: string): Promise<string> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;

        const vmid = config.vmid || await this.getNextVMID();

        const params: any = {
            vmid,
            name: config.name,
            cores: config.cores,
            memory: config.memory,
            scsihw: 'virtio-scsi-pci',
            scsi0: `${config.storage || 'local-lvm'}:${config.disk}`,
            net0: config.net0 || 'virtio,bridge=vmbr0'
        };

        if (config.iso) {
            params.ide2 = `${config.iso},media=cdrom`;
        }

        const response = await this.client.post(`/nodes/${targetNode}/qemu`, params);
        return response.data.data;
    }

    async startContainer(vmid: number, node?: string): Promise<string> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.post(`/nodes/${targetNode}/lxc/${vmid}/status/start`);
        return response.data.data;
    }

    async stopContainer(vmid: number, node?: string): Promise<string> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.post(`/nodes/${targetNode}/lxc/${vmid}/status/stop`);
        return response.data.data;
    }

    async deleteContainer(vmid: number, node?: string): Promise<string> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.delete(`/nodes/${targetNode}/lxc/${vmid}`);
        return response.data.data;
    }

    // VM Management
    async startVM(vmid: number, node?: string): Promise<string> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.post(`/nodes/${targetNode}/qemu/${vmid}/status/start`);
        return response.data.data;
    }

    async stopVM(vmid: number, node?: string): Promise<string> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.post(`/nodes/${targetNode}/qemu/${vmid}/status/stop`);
        return response.data.data;
    }

    async deleteVM(vmid: number, node?: string): Promise<string> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.delete(`/nodes/${targetNode}/qemu/${vmid}`);
        return response.data.data;
    }

    async executeCommand(vmid: number, command: string, node?: string): Promise<any> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;

        const response = await this.client.post(`/nodes/${targetNode}/lxc/${vmid}/exec`, {
            command: command
        });

        return response.data.data;
    }

    async getTaskStatus(upid: string, node?: string): Promise<any> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.get(`/nodes/${targetNode}/tasks/${upid}/status`);
        return response.data.data;
    }

    async getStorages(node?: string): Promise<any[]> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.get(`/nodes/${targetNode}/storage`);
        return response.data.data;
    }

    async getTemplates(storage: string = 'local', node?: string): Promise<any[]> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.get(`/nodes/${targetNode}/storage/${storage}/content`, {
            params: { content: 'vztmpl' }
        });
        return response.data.data;
    }

    async vncProxy(vmid: number, type: 'lxc' | 'qemu', node?: string): Promise<any> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.post(`/nodes/${targetNode}/${type}/${vmid}/vncproxy`, {
            websocket: 1
        });
        return response.data.data;
    }

    async termProxy(vmid: number, type: 'lxc' | 'qemu', node?: string): Promise<any> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        const response = await this.client.post(`/nodes/${targetNode}/${type}/${vmid}/termproxy`);
        return response.data.data;
    }

    async nodeTermProxy(node: string): Promise<any> {
        if (!this.client) throw new Error('Client not configured');
        const response = await this.client.post(`/nodes/${node}/termproxy`);
        return response.data.data;
    }

    async vncWebSocket(vmid: number, type: 'lxc' | 'qemu', port: number, vncticket: string, node?: string): Promise<any> {
        if (!this.client || !this.config) throw new Error('Client not configured');
        const targetNode = node || this.config.node;
        // This is usually for getting the websocket path, proxied by our own server
        // But for internal API calls, we need the ticket and port from vncProxy first.
        return { port, vncticket };
    }
}

export const proxmoxClient = new ProxmoxClient();
