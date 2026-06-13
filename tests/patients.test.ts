import { describe, it, expect } from 'vitest';
import { createPatient, getPatient, listPatients, updatePatient, softDeletePatient } from '../src/lib/patients/patients';

describe('patients module', () => {
  it('creates, reads, updates, lists, and soft-deletes patients', async () => {
    const p = await createPatient({ full_name: 'Test Patient', phone: '123' });
    expect(p).toHaveProperty('id');
    const fetched = await getPatient(p.id);
    expect(fetched).not.toBeNull();
    expect(fetched?.full_name).toBe('Test Patient');

    const listed = await listPatients();
    expect(listed.length).toBeGreaterThanOrEqual(1);

    const updated = await updatePatient(p.id, { phone: '456' });
    expect(updated?.phone).toBe('456');

    const deleted = await softDeletePatient(p.id);
    expect(deleted).toBe(true);

    const after = await getPatient(p.id);
    expect(after).toBeNull();
  });
});
