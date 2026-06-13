import { describe, it, expect } from 'vitest';
import { authenticateUser } from '../src/lib/auth/auth';
import { createPatient, getPatient } from '../src/lib/patients/patients';
import { createAppointment, getAppointment } from '../src/lib/appointments/appointments';
import { createInvoice, getInvoice } from '../src/lib/billing/billing';
import { createRecord, getRecordsByPatient } from '../src/lib/records/records';

describe('integration flow', () => {
  it('runs a basic flow: auth -> patient -> appointment -> invoice -> record', async () => {
    const auth = await authenticateUser('admin@hms.com', 'admin123');
    expect(auth.success).toBe(true);

    const patient = await createPatient({ full_name: 'Integration Patient' });
    expect(patient).toHaveProperty('id');

    const appointment = await createAppointment({ patient_id: patient.id, doctor_id: 'd1', appointment_date: '2026-01-02', appointment_time: '11:00' });
    expect(appointment).toHaveProperty('id');

    const invoice = await createInvoice(patient.id, [ { description: 'Consult', category: 'consultation', quantity: 1, unit_price: 100 } ]);
    expect(invoice).toHaveProperty('id');

    const record = await createRecord({ patient_id: patient.id, doctor_id: 'd1', diagnosis: 'Checkup' });
    expect(record).toHaveProperty('id');

    const fetchedPatient = await getPatient(patient.id);
    expect(fetchedPatient).not.toBeNull();

    const fetchedAppointment = await getAppointment(appointment.id);
    expect(fetchedAppointment).not.toBeNull();

    const fetchedInvoice = await getInvoice(invoice.id);
    expect(fetchedInvoice).not.toBeNull();

    const records = await getRecordsByPatient(patient.id);
    expect(records.length).toBeGreaterThanOrEqual(1);
  });
});
