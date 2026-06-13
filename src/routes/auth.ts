import { Router, Request, Response } from 'express';
import { authenticateUser } from '../lib/auth/auth';

const router = Router();

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const result = await authenticateUser(email, password);
    if (!result.success) {
      return res.status(401).json({ error: result.error });
    }
    return res.json({ token: result.token });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
