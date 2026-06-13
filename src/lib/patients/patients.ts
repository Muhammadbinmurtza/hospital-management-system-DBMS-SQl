import { v4 as uuidv4 } from 'uuid';
import { getSupabase, shouldUseSupabase } from '../supabase/runtime';

export type Patient = {
  id: string;
  patient_number: string;
  full_name: string;
  date_of_birth?: string;
  gender?: string;
  phone?: string;
  email?: string;
  deleted_at?: string | null;
};

const patients: Patient[] = [];

function genPatientNumber() {
  return `P-${String(patients.length + 1).padStart(5, '0')}`;
}

export async function createPatient(data: Partial<Patient>): Promise<Patient> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data: inserted, error } = await supabase
        .from('patients')
        .insert({
          full_name: data.full_name || 'Unnamed',
          date_of_birth: data.date_of_birth,
          gender: data.gender,
          phone: data.phone,
          email: data.email,
          deleted_at: null
        })
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      return inserted as Patient;
    }
  }

  const p: Patient = {
    id: uuidv4(),
    patient_number: genPatientNumber(),
    full_name: data.full_name || 'Unnamed',
    date_of_birth: data.date_of_birth,
    gender: data.gender,
    phone: data.phone,
    email: data.email,
    deleted_at: null
  };
  patients.push(p);
  return p;
}

export async function getPatient(id: string): Promise<Patient | null> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('id', id)
        .is('deleted_at', null)
        .maybeSingle();

      if (error) {
        throw error;
      }

      return (data as Patient) || null;
    }
  }

  const p = patients.find(x => x.id === id && !x.deleted_at);
  return p || null;
}

export async function listPatients(): Promise<Patient[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return (data || []) as Patient[];
    }
  }

  return patients.filter(p => !p.deleted_at);
}

export async function updatePatient(id: string, data: Partial<Patient>): Promise<Patient | null> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data: updated, error } = await supabase
        .from('patients')
        .update({
          full_name: data.full_name,
          date_of_birth: data.date_of_birth,
          gender: data.gender,
          phone: data.phone,
          email: data.email,
          deleted_at: data.deleted_at ?? undefined
        })
        .eq('id', id)
        .is('deleted_at', null)
        .select('*')
        .maybeSingle();

      if (error) {
        throw error;
      }

      return (updated as Patient) || null;
    }
  }

  const idx = patients.findIndex(x => x.id === id && !x.deleted_at);
  if (idx === -1) return null;
  patients[idx] = { ...patients[idx], ...data };
  return patients[idx];
}

export async function softDeletePatient(id: string): Promise<boolean> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase
        .from('patients')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id)
        .is('deleted_at', null);

      if (error) {
        throw error;
      }

      return true;
    }
  }

  const p = patients.find(x => x.id === id && !x.deleted_at);
  if (!p) return false;
  p.deleted_at = new Date().toISOString();
  return true;
}
