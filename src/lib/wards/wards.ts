import { getSupabase, shouldUseSupabase } from '../supabase/runtime';

export type Ward = {
  id: string;
  name: string;
  type: string;
  total_beds: number;
  charge_per_day: number;
};

export type Bed = {
  id: string;
  ward_id: string;
  bed_number: string;
  status: string;
  patient_id?: string;
  admitted_at?: string;
  discharged_at?: string;
};

export async function listWards(): Promise<Ward[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('wards').select('*').order('name');
      if (error) throw error;
      return (data || []) as Ward[];
    }
  }
  return [];
}

export async function getBeds(wardId: string): Promise<Bed[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('beds').select('*').eq('ward_id', wardId).order('bed_number');
      if (error) throw error;
      return (data || []) as Bed[];
    }
  }
  return [];
}

export async function listAllBeds(): Promise<(Bed & { ward_name?: string })[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('beds').select('*, wards(name)').order('bed_number');
      if (error) throw error;
      return (data || []).map(b => ({ ...b, ward_name: b.wards?.name }));
    }
  }
  return [];
}
