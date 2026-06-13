import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { totalPatientsCount, totalAppointmentsCount, totalRevenue } from '../lib/reports/reports';

const router = Router();

router.use(authMiddleware);

router.get('/', async (_req: AuthRequest, res: Response) => {
  try {
    const [patients, appointments, revenue] = await Promise.all([
      totalPatientsCount(),
      totalAppointmentsCount(),
      totalRevenue()
    ]);
    return res.json({ patients, appointments, revenue });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
