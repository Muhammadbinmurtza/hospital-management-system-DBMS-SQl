import { describe, it, expect } from 'vitest';
import { createAppointment, getAppointment, listAppointments, updateAppointment, deleteAppointment } from '../src/lib/appointments/appointments';

describe('appointments module', () => {
  it('creates, reads, updates, lists, and deletes appointments', async () => {
    const a = await createAppointment({ patient_id: 'p1', doctor_id: 'd1', appointment_date: '2026-01-01', appointment_time: '09:00' });
    expect(a).toHaveProperty('id');
    const fetched = await getAppointment(a.id);
    expect(fetched).not.toBeNull();

    const listed = await listAppointments();
    expect(listed.length).toBeGreaterThanOrEqual(1);

    const updated = await updateAppointment(a.id, { status: 'confirmed' });
    expect(updated?.status).toBe('confirmed');

    const removed = await deleteAppointment(a.id);
    expect(removed).toBe(true);
  });
});
