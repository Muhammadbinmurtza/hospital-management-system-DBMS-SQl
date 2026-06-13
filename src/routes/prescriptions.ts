import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { listPrescriptions, getPrescriptionItems } from '../lib/prescriptions/prescriptions';

const router = Router();
router.use(authMiddleware);

router.get('/', async (_req: AuthRequest, res: Response) => {
  try { return res.json(await listPrescriptions()); }
  catch (e: any) { return res.status(500).json({ error: e.message }); }
});

router.get('/:id/items', async (req: AuthRequest, res: Response) => {
  try { return res.json(await getPrescriptionItems(req.params.id)); }
  catch (e: any) { return res.status(500).json({ error: e.message }); }
});

export default router;
