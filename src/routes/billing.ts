import { Router, Response } from 'express';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { createInvoice, getInvoice, listInvoices, payInvoice } from '../lib/billing/billing';

const router = Router();

router.use(authMiddleware);

router.get('/', async (_req: AuthRequest, res: Response) => {
  try {
    const invoices = await listInvoices();
    return res.json(invoices);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const inv = await getInvoice(req.params.id);
    if (!inv) return res.status(404).json({ error: 'Invoice not found' });
    return res.json(inv);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { patient_id, items, discount, tax } = req.body;
    if (!patient_id || !items || !Array.isArray(items)) {
      return res.status(400).json({ error: 'patient_id and items array are required' });
    }
    const invoice = await createInvoice(patient_id, items, discount || 0, tax || 0);
    return res.status(201).json(invoice);
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

router.post('/:id/pay', async (req: AuthRequest, res: Response) => {
  try {
    const ok = await payInvoice(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Invoice not found' });
    return res.json({ success: true });
  } catch (e: any) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
