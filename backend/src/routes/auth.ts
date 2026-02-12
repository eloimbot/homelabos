import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { db } from '../utils/database';
import { generateToken } from '../middleware/auth';

const router = Router();

// Initialize default admin user if no users exist
const initializeDefaultUser = async () => {
    const users = db.readUsers();
    if (users.length === 0) {
        const defaultUsername = process.env.DEFAULT_USERNAME || 'admin';
        const defaultPassword = process.env.DEFAULT_PASSWORD || 'admin123';
        const passwordHash = await bcrypt.hash(defaultPassword, 10);

        db.addUser({
            username: defaultUsername,
            passwordHash
        });

        console.log(`Default user created: ${defaultUsername}`);
    }
};

initializeDefaultUser();

// Login
router.post('/login', async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }

        const user = db.getUser(username);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const validPassword = await bcrypt.compare(password, user.passwordHash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = generateToken(username);

        res.json({
            token,
            username
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Verify token
router.get('/verify', async (req: Request, res: Response) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }

        // Token verification is done by middleware
        res.json({ valid: true });
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
});

// Update profile
router.post('/profile', async (req: Request, res: Response) => {
    try {
        const { currentUsername, newUsername, newPassword } = req.body;

        if (!currentUsername) {
            return res.status(400).json({ error: 'Current username required' });
        }

        const user = db.getUser(currentUsername);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const updates: any = {};
        if (newUsername) updates.username = newUsername;
        if (newPassword) {
            updates.passwordHash = await bcrypt.hash(newPassword, 10);
        }

        const success = db.updateUser(currentUsername, updates);
        if (success) {
            // Generate new token if username changed
            const token = newUsername ? generateToken(newUsername) : undefined;
            res.json({ success: true, token, username: newUsername || currentUsername });
        } else {
            res.status(500).json({ error: 'Failed to update user' });
        }
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
