import { listPatients as getPatients } from '../patients/patients';
import { listAppointments } from '../appointments/appointments';
import { listInvoices } from '../billing/billing';
import { getSupabase, shouldUseSupabase } from '../supabase/runtime';

export async function totalPatientsCount() {
  const p = await getPatients();
  return p.length;
}

export async function totalAppointmentsCount() {
  const a = await listAppointments();
  return a.length;
}

export async function totalRevenue() {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('invoices').select('total');
      if (error) {
        throw error;
      }

      return (data || []).reduce((sum, row) => sum + Number(row.total || 0), 0);
    }
  }

  const invoices = await listInvoices();
  return invoices.reduce((sum, invoice) => sum + invoice.total, 0);
}
