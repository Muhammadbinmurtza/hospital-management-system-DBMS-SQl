import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { listLabTests } from '../lib/labtests/labtests';

const router = Router();
router.use(authMiddleware);

router.get('/', async (_req: AuthRequest, res: Response) => {
  try { return res.json(await listLabTests()); }
  catch (e: any) { return res.status(500).json({ error: e.message }); }
});

export default router;
