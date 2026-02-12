import express from 'express';
import fs from 'fs';
import path from 'path';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// Base directory for file management
// Default for LXC: /opt/homelab-os/files
const BASE_DIR = path.resolve(process.env.FILES_ROOT || (process.platform === 'win32' ? "c:/Users/user/Documents/homela os" : "/opt/homelab-os/files"));

// Ensure base directory exists
if (!fs.existsSync(BASE_DIR)) {
    fs.mkdirSync(BASE_DIR, { recursive: true });
}

router.get('/list', authMiddleware, (req, res) => {
    const relativePath = (req.query.path as string) || '';
    const absolutePath = path.resolve(BASE_DIR, relativePath);

    // Security check: ensure path is within BASE_DIR
    if (!absolutePath.startsWith(BASE_DIR)) {
        console.error(`Access denied: ${absolutePath} does not start with ${BASE_DIR}`);
        return res.status(403).json({ error: 'Access denied' });
    }

    try {
        if (!fs.existsSync(absolutePath)) {
            return res.status(404).json({ error: 'Path not found' });
        }

        const stats = fs.statSync(absolutePath);
        if (!stats.isDirectory()) {
            return res.status(400).json({ error: 'Path is not a directory' });
        }

        const items = fs.readdirSync(absolutePath).map(name => {
            const itemPath = path.join(absolutePath, name);
            const itemStats = fs.statSync(itemPath);
            return {
                name,
                path: path.relative(BASE_DIR, itemPath).replace(/\\/g, '/'),
                isDirectory: itemStats.isDirectory(),
                size: itemStats.size,
                mtime: itemStats.mtime
            };
        });

        res.json({
            currentPath: relativePath.replace(/\\/g, '/'),
            items
        });
    } catch (error) {
        res.status(500).json({ error: 'Error listing files' });
    }
});

router.get('/read', authMiddleware, (req, res) => {
    const filePath = req.query.path as string;
    if (!filePath) return res.status(400).json({ error: 'Path required' });

    const absolutePath = path.resolve(BASE_DIR, filePath);

    if (!absolutePath.startsWith(BASE_DIR)) {
        return res.status(403).json({ error: 'Access denied' });
    }

    try {
        if (!fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) {
            return res.status(404).json({ error: 'File not found' });
        }

        res.sendFile(absolutePath);
    } catch (error) {
        res.status(500).json({ error: 'Error reading file' });
    }
});

router.delete('/delete', authMiddleware, (req, res) => {
    const itemPath = req.query.path as string;
    if (!itemPath) return res.status(400).json({ error: 'Path required' });

    const absolutePath = path.resolve(BASE_DIR, itemPath);

    if (!absolutePath.startsWith(BASE_DIR)) {
        return res.status(403).json({ error: 'Access denied' });
    }

    try {
        if (!fs.existsSync(absolutePath)) {
            return res.status(404).json({ error: 'Not found' });
        }

        const stats = fs.statSync(absolutePath);
        if (stats.isDirectory()) {
            fs.rmSync(absolutePath, { recursive: true, force: true });
        } else {
            fs.unlinkSync(absolutePath);
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting item' });
    }
});

export default router;
