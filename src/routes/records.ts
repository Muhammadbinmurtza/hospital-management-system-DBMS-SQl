import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { createRecord, getRecordsByPatient, updateRecord } from '../lib/records/records';

const router = Router();

router.use(authMiddleware);

router.get('/patient/:patientId', async (req: AuthRequest, res: Response) => {
  try {
    const records = await getRecordsByPatient(req.params.patientId);
    return res.json(records);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const record = await createRecord(req.body);
    return res.status(201).json(record);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const record = await updateRecord(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Record not found' });
    return res.json(record);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
