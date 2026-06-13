import { describe, it, expect } from 'vitest';
import { totalPatientsCount, totalAppointmentsCount, totalRevenue } from '../src/lib/reports/reports';
import { createPatient } from '../src/lib/patients/patients';
import { createAppointment } from '../src/lib/appointments/appointments';
import { createInvoice } from '../src/lib/billing/billing';

describe('reports module', () => {
  it('computes basic counts and revenue placeholder', async () => {
    await createPatient({ full_name: 'R1' });
    await createAppointment({ patient_id: 'pX', doctor_id: 'dX', appointment_date: '2026-01-01', appointment_time: '10:00' });
    await createInvoice('pX', [ { description: 'X', category: 'test', quantity: 1, unit_price: 20 } ]);
    const pc = await totalPatientsCount();
    const ac = await totalAppointmentsCount();
    const rev = await totalRevenue();
    expect(pc).toBeGreaterThanOrEqual(1);
    expect(ac).toBeGreaterThanOrEqual(1);
    expect(typeof rev).toBe('number');
  });
});
