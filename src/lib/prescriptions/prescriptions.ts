import { getSupabase, shouldUseSupabase } from '../supabase/runtime';

export type Prescription = {
  id: string;
  record_id: string;
  patient_id: string;
  doctor_id: string;
  status: string;
  notes?: string;
  created_at: string;
};

export type PrescriptionItem = {
  id: string;
  prescription_id: string;
  medicine_id: string;
  dosage: string;
  frequency: string;
  duration_days?: number;
  quantity: number;
  instructions?: string;
};

export async function listPrescriptions(): Promise<Prescription[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('prescriptions').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as Prescription[];
    }
  }
  return [];
}

export async function getPrescriptionItems(prescriptionId: string): Promise<PrescriptionItem[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('prescription_items').select('*').eq('prescription_id', prescriptionId);
      if (error) throw error;
      return (data || []) as PrescriptionItem[];
    }
  }
  return [];
}
