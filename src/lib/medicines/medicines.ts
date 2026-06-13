import { getSupabase, shouldUseSupabase } from '../supabase/runtime';

export type Medicine = {
  id: string;
  name: string;
  brand_name?: string;
  category?: string;
  unit: string;
  stock_quantity: number;
  reorder_level: number;
  unit_price: number;
  expiry_date?: string;
  supplier?: string;
};

export async function listMedicines(): Promise<Medicine[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('medicines').select('*').order('name');
      if (error) throw error;
      return (data || []) as Medicine[];
    }
  }
  return [];
}

export async function getMedicine(id: string): Promise<Medicine | null> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('medicines').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return (data as Medicine) || null;
    }
  }
  return null;
}

export async function lowStockAlerts(): Promise<Medicine[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('low_stock_alert_view').select('*');
      if (error) throw error;
      return (data || []) as Medicine[];
    }
  }
  return [];
}
