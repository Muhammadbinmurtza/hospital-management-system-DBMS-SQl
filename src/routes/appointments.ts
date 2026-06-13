import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { createAppointment, getAppointment, listAppointments, updateAppointment, deleteAppointment } from '../lib/appointments/appointments';

const router = Router();

router.use(authMiddleware);

router.get('/', async (_req: AuthRequest, res: Response) => {
  try {
    const apps = await listAppointments();
    return res.json(apps);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const a = await getAppointment(req.params.id);
    if (!a) return res.status(404).json({ error: 'Appointment not found' });
    return res.json(a);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const appt = await createAppointment(req.body);
    return res.status(201).json(appt);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const appt = await updateAppointment(req.params.id, req.body);
    if (!appt) return res.status(404).json({ error: 'Appointment not found' });
    return res.json(appt);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const ok = await deleteAppointment(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Appointment not found' });
    return res.json({ success: true });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
