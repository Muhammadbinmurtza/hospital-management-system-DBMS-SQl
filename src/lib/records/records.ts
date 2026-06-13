import { v4 as uuidv4 } from 'uuid';
import { getSupabase, shouldUseSupabase } from '../supabase/runtime';

export type MedicalRecord = {
  id: string;
  patient_id: string;
  doctor_id: string;
  diagnosis: string;
  symptoms?: string;
  treatment_plan?: string;
  created_at: string;
};

const records: MedicalRecord[] = [];

export async function createRecord(data: Omit<MedicalRecord, 'id' | 'created_at'>) {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data: inserted, error } = await supabase
        .from('medical_records')
        .insert(data)
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      return inserted as MedicalRecord;
    }
  }

  const r: MedicalRecord = { id: uuidv4(), created_at: new Date().toISOString(), ...data };
  records.push(r);
  return r;
}

export async function getRecordsByPatient(patient_id: string) {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('medical_records').select('*').eq('patient_id', patient_id).order('created_at', { ascending: false });
      if (error) {
        throw error;
      }

      return (data || []) as MedicalRecord[];
    }
  }

  return records.filter(r => r.patient_id === patient_id);
}

export async function updateRecord(id: string, data: Partial<MedicalRecord>) {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data: updated, error } = await supabase
        .from('medical_records')
        .update(data)
        .eq('id', id)
        .select('*')
        .maybeSingle();

      if (error) {
        throw error;
      }

      return (updated as MedicalRecord) || null;
    }
  }

  const idx = records.findIndex(r => r.id === id);
  if (idx === -1) return null;
  records[idx] = { ...records[idx], ...data };
  return records[idx];
}
