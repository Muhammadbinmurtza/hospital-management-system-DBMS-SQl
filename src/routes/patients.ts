import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { createPatient, getPatient, listPatients, updatePatient, softDeletePatient } from '../lib/patients/patients';

const router = Router();

router.use(authMiddleware);

router.get('/', async (_req: AuthRequest, res: Response) => {
  try {
    const patients = await listPatients();
    return res.json(patients);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const p = await getPatient(req.params.id);
    if (!p) return res.status(404).json({ error: 'Patient not found' });
    return res.json(p);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const patient = await createPatient(req.body);
    return res.status(201).json(patient);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const patient = await updatePatient(req.params.id, req.body);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    return res.json(patient);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const ok = await softDeletePatient(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Patient not found' });
    return res.json({ success: true });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
