import { Router, Response } from 'express';
import { monitor } from '../utils/monitor';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

// Get current system stats
router.get('/stats', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const stats = await monitor.getSystemStats();
        res.json(stats);
    } catch (error) {
        console.error('Error fetching system stats:', error);
        res.status(500).json({ error: 'Failed to fetch system stats' });
    }
});

// Get system info
router.get('/info', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const info = await monitor.getSystemInfo();
        res.json(info);
    } catch (error) {
        console.error('Error fetching system info:', error);
        res.status(500).json({ error: 'Failed to fetch system info' });
    }
});

export default router;
