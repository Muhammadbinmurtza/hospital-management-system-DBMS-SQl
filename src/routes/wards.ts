import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { listWards, listAllBeds } from '../lib/wards/wards';

const router = Router();
router.use(authMiddleware);

router.get('/', async (_req: AuthRequest, res: Response) => {
  try { return res.json(await listWards()); }
  catch (e: any) { return res.status(500).json({ error: e.message }); }
});

router.get('/beds', async (_req: AuthRequest, res: Response) => {
  try { return res.json(await listAllBeds()); }
  catch (e: any) { return res.status(500).json({ error: e.message }); }
});

export default router;
