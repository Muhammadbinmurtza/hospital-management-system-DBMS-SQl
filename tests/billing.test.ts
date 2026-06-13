import { describe, it, expect } from 'vitest';
import { createInvoice, getInvoice, payInvoice } from '../src/lib/billing/billing';

describe('billing module', () => {
  it('creates invoice, retrieves it, and marks as paid', async () => {
    const inv = await createInvoice('p1', [ { description: 'Consultation', category: 'consultation', quantity: 1, unit_price: 50 } ], 0, 0);
    expect(inv).toHaveProperty('id');
    const fetched = await getInvoice(inv.id);
    expect(fetched).not.toBeNull();
    expect(fetched?.total).toBe(50);
    const paid = await payInvoice(inv.id);
    expect(paid).toBe(true);
    const after = await getInvoice(inv.id);
    expect(after?.status).toBe('paid');
  });
});
