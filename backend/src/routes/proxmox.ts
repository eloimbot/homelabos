import { Router, Request, Response } from 'express';
import { proxmoxClient, ProxmoxConfig, LXCConfig, VMConfig } from '../utils/proxmox';
import { authMiddleware } from '../middleware/auth';
import { db } from '../utils/database';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Get current Proxmox configuration
router.get('/config', async (req: Request, res: Response) => {
    try {
        const config = await db.getProxmoxConfig();

        // Don't send password/token secret to frontend
        if (config) {
            const { password, tokenSecret, ...safeConfig } = config;
            res.json(safeConfig);
        } else {
            res.json(null);
        }
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Save Proxmox configuration
router.post('/config', async (req: Request, res: Response) => {
    try {
        const config: ProxmoxConfig = req.body;

        // Validate required fields
        if (!config.host || !config.username || !config.node) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Save configuration
        await db.saveProxmoxConfig(config);

        // Configure client
        proxmoxClient.configure(config);

        res.json({ success: true, message: 'Configuration saved' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Test Proxmox connection
router.post('/test-connection', async (req: Request, res: Response) => {
    try {
        const config: ProxmoxConfig = req.body;

        // Temporarily configure client for testing
        proxmoxClient.configure(config);

        const result = await proxmoxClient.testConnection();
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get nodes
router.get('/nodes', async (req: Request, res: Response) => {
    try {
        const nodes = await proxmoxClient.getNodes();
        res.json(nodes);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get containers
router.get('/containers', async (req: Request, res: Response) => {
    try {
        const node = req.query.node as string | undefined;
        const containers = await proxmoxClient.getContainers(node);
        res.json(containers);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get VMs
router.get('/vms', async (req: Request, res: Response) => {
    try {
        const node = req.query.node as string | undefined;
        const vms = await proxmoxClient.getVMs(node);
        res.json(vms);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get storages
router.get('/storage', async (req: Request, res: Response) => {
    try {
        const node = req.query.node as string | undefined;
        const storages = await proxmoxClient.getStorages(node);
        res.json(storages);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get LXC templates
router.get('/templates', async (req: Request, res: Response) => {
    try {
        const storage = req.query.storage as string || 'local';
        const node = req.query.node as string | undefined;
        const templates = await proxmoxClient.getTemplates(storage, node);
        res.json(templates);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Create container
router.post('/containers/create', async (req: Request, res: Response) => {
    try {
        const config: LXCConfig = req.body;
        const node = req.query.node as string | undefined;

        const upid = await proxmoxClient.createContainer(config, node);
        res.json({ success: true, upid, message: 'Container creation started' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Start resource
router.post('/:type/:vmid/start', async (req: Request, res: Response) => {
    try {
        const vmid = parseInt(req.params.vmid);
        const { type } = req.params;
        const node = req.query.node as string | undefined;

        let upid;
        if (type === 'qemu' || type === 'vm') {
            upid = await proxmoxClient.startVM(vmid, node);
        } else {
            upid = await proxmoxClient.startContainer(vmid, node);
        }
        res.json({ success: true, upid });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Stop resource
router.post('/:type/:vmid/stop', async (req: Request, res: Response) => {
    try {
        const vmid = parseInt(req.params.vmid);
        const { type } = req.params;
        const node = req.query.node as string | undefined;

        let upid;
        if (type === 'qemu' || type === 'vm') {
            upid = await proxmoxClient.stopVM(vmid, node);
        } else {
            upid = await proxmoxClient.stopContainer(vmid, node);
        }
        res.json({ success: true, upid });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Delete resource
router.delete('/:type/:vmid', async (req: Request, res: Response) => {
    try {
        const vmid = parseInt(req.params.vmid);
        const { type } = req.params;
        const node = req.query.node as string | undefined;

        let upid;
        if (type === 'qemu' || type === 'vm') {
            upid = await proxmoxClient.deleteVM(vmid, node);
        } else {
            upid = await proxmoxClient.deleteContainer(vmid, node);
        }
        res.json({ success: true, upid });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Execute command in container
router.post('/containers/:vmid/exec', async (req: Request, res: Response) => {
    try {
        const vmid = parseInt(req.params.vmid);
        const { command } = req.body;
        const node = req.query.node as string | undefined;

        if (!command) {
            return res.status(400).json({ error: 'Command is required' });
        }

        const result = await proxmoxClient.executeCommand(vmid, command, node);
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get task status
router.get('/tasks/:upid/status', async (req: Request, res: Response) => {
    try {
        const upid = req.params.upid;
        const node = req.query.node as string | undefined;

        const status = await proxmoxClient.getTaskStatus(upid, node);
        res.json(status);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Create VM
router.post('/vms/create', async (req: Request, res: Response) => {
    try {
        const config: VMConfig = req.body;
        const node = req.query.node as string | undefined;

        const upid = await proxmoxClient.createVM(config, node);
        res.json({ success: true, upid, message: 'VM creation started' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// VM/Container Console Proxy
router.post('/:type/:vmid/vncproxy', async (req: Request, res: Response) => {
    try {
        const { vmid } = req.params;
        const { type } = req.params; // 'lxc' or 'qemu'
        const node = req.query.node as string | undefined;

        if (type !== 'lxc' && type !== 'qemu') {
            return res.status(400).json({ error: 'Invalid resource type' });
        }

        const data = await proxmoxClient.vncProxy(parseInt(vmid), type as 'lxc' | 'qemu', node);
        res.json(data);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/:type/:vmid/termproxy', async (req: Request, res: Response) => {
    try {
        const { vmid } = req.params;
        const { type } = req.params;
        const node = req.query.node as string | undefined;

        if (type !== 'lxc' && type !== 'qemu') {
            return res.status(400).json({ error: 'Invalid resource type' });
        }

        const data = await proxmoxClient.termProxy(parseInt(vmid), type as 'lxc' | 'qemu', node);
        res.json(data);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Node Console Proxy
router.post('/nodes/:node/termproxy', async (req: Request, res: Response) => {
    try {
        const { node } = req.params;
        const data = await proxmoxClient.nodeTermProxy(node);
        res.json(data);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
