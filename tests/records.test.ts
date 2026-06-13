import { describe, it, expect } from 'vitest';
import { createRecord, getRecordsByPatient, updateRecord } from '../src/lib/records/records';

describe('medical records module', () => {
  it('creates and retrieves records for a patient and updates them', async () => {
    const r = await createRecord({ patient_id: 'p1', doctor_id: 'd1', diagnosis: 'Flu' });
    expect(r).toHaveProperty('id');
    const list = await getRecordsByPatient('p1');
    expect(list.length).toBeGreaterThanOrEqual(1);
    const updated = await updateRecord(r.id, { diagnosis: 'Severe Flu' });
    expect(updated?.diagnosis).toBe('Severe Flu');
  });
});
