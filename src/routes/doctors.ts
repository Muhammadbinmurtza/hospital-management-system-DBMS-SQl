import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { listDoctors, getDoctor, createDoctor, updateDoctor } from '../lib/doctors/doctors';

const router = Router();

router.use(authMiddleware);

router.get('/', async (_req: AuthRequest, res: Response) => {
  try {
    const docs = await listDoctors();
    return res.json(docs);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const d = await getDoctor(req.params.id);
    if (!d) return res.status(404).json({ error: 'Doctor not found' });
    return res.json(d);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const doc = await createDoctor(req.body);
    return res.status(201).json(doc);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const doc = await updateDoctor(req.params.id, req.body);
    if (!doc) return res.status(404).json({ error: 'Doctor not found' });
    return res.json(doc);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
