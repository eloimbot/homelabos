import { Router, Response } from 'express';
import { db, Service } from '../utils/database';
import { monitor } from '../utils/monitor';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

// Get all services
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const services = db.readServices();
        res.json(services);
    } catch (error) {
        console.error('Error fetching services:', error);
        res.status(500).json({ error: 'Failed to fetch services' });
    }
});

// Get single service
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const service = db.getService(req.params.id);
        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }
        res.json(service);
    } catch (error) {
        console.error('Error fetching service:', error);
        res.status(500).json({ error: 'Failed to fetch service' });
    }
});

// Create service
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const { name, url, icon, description, category, position } = req.body;

        if (!name || !url) {
            return res.status(400).json({ error: 'Name and URL are required' });
        }

        const newService = db.addService({
            name,
            url,
            icon: icon || '/icons/default.svg',
            description: description || '',
            category: category || 'general',
            position: position || { x: 0, y: 0 },
            status: 'unknown'
        });

        res.status(201).json(newService);
    } catch (error) {
        console.error('Error creating service:', error);
        res.status(500).json({ error: 'Failed to create service' });
    }
});

// Update service
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const updates = req.body;
        const updated = db.updateService(req.params.id, updates);

        if (!updated) {
            return res.status(404).json({ error: 'Service not found' });
        }

        res.json(updated);
    } catch (error) {
        console.error('Error updating service:', error);
        res.status(500).json({ error: 'Failed to update service' });
    }
});

// Delete service
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const deleted = db.deleteService(req.params.id);

        if (!deleted) {
            return res.status(404).json({ error: 'Service not found' });
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting service:', error);
        res.status(500).json({ error: 'Failed to delete service' });
    }
});

// Check service health
router.get('/:id/health', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const service = db.getService(req.params.id);
        if (!service) {
            return res.status(404).json({ error: 'Service not found' });
        }

        const health = await monitor.checkServiceHealth(service.url);

        // Update service status
        db.updateService(service.id, {
            status: health.status,
            lastCheck: Date.now()
        });

        res.json(health);
    } catch (error) {
        console.error('Error checking service health:', error);
        res.status(500).json({ error: 'Failed to check service health' });
    }
});

export default router;
