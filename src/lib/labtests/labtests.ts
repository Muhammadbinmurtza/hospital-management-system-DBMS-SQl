import { getSupabase, shouldUseSupabase } from '../supabase/runtime';

export type LabTest = {
  id: string;
  patient_id: string;
  doctor_id: string;
  test_name: string;
  status: string;
  ordered_at: string;
  completed_at?: string;
  result_notes?: string;
  cost: number;
};

export async function listLabTests(): Promise<LabTest[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('lab_tests').select('*').order('ordered_at', { ascending: false });
      if (error) throw error;
      return (data || []) as LabTest[];
    }
  }
  return [];
}
