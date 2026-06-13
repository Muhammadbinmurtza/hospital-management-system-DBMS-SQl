import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { listMedicines, lowStockAlerts } from '../lib/medicines/medicines';

const router = Router();
router.use(authMiddleware);

router.get('/', async (_req: AuthRequest, res: Response) => {
  try { return res.json(await listMedicines()); }
  catch (e: any) { return res.status(500).json({ error: e.message }); }
});

router.get('/low-stock', async (_req: AuthRequest, res: Response) => {
  try { return res.json(await lowStockAlerts()); }
  catch (e: any) { return res.status(500).json({ error: e.message }); }
});

export default router;
