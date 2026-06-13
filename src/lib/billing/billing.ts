import { v4 as uuidv4 } from 'uuid';
import { getSupabase, shouldUseSupabase } from '../supabase/runtime';

export type InvoiceItem = {
  id: string;
  description: string;
  category: string;
  quantity: number;
  unit_price: number;
  total_price: number;
};

export type Invoice = {
  id: string;
  invoice_number: string;
  patient_id: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: 'unpaid' | 'partial' | 'paid' | 'cancelled';
};

const invoices: Invoice[] = [];

function genInvoiceNumber() {
  return `INV-${String(invoices.length + 1).padStart(5, '0')}`;
}

export async function createInvoice(patient_id: string, items: Omit<InvoiceItem, 'id' | 'total_price'>[], discount = 0, tax = 0): Promise<Invoice> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const subtotal = items.reduce((s, x) => s + x.quantity * x.unit_price, 0);
      const total = Math.max(0, subtotal - discount + tax);

      const { data: invoiceRow, error: invoiceError } = await supabase
        .from('invoices')
        .insert({
          patient_id,
          subtotal,
          discount,
          tax,
          total,
          status: 'unpaid'
        })
        .select('*')
        .single();

      if (invoiceError) {
        throw invoiceError;
      }

      const invoiceItems = items.map(item => ({
        invoice_id: invoiceRow.id,
        description: item.description,
        category: item.category,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.quantity * item.unit_price
      }));

      const { error: itemsError } = await supabase.from('invoice_items').insert(invoiceItems);
      if (itemsError) {
        throw itemsError;
      }

      const { data: fetchedInvoice, error: fetchError } = await supabase
        .from('invoices')
        .select('*, invoice_items(*)')
        .eq('id', invoiceRow.id)
        .single();

      if (fetchError) {
        throw fetchError;
      }

      return {
        ...(fetchedInvoice as Invoice),
        items: ((fetchedInvoice as Invoice & { invoice_items?: InvoiceItem[] }).invoice_items || []) as InvoiceItem[]
      };
    }
  }

  const itm = items.map(i => ({ ...i, id: uuidv4(), total_price: i.quantity * i.unit_price }));
  const subtotal = itm.reduce((s, x) => s + x.total_price, 0);
  const total = Math.max(0, subtotal - discount + tax);
  const inv: Invoice = {
    id: uuidv4(),
    invoice_number: genInvoiceNumber(),
    patient_id,
    items: itm,
    subtotal,
    discount,
    tax,
    total,
    status: 'unpaid'
  };
  invoices.push(inv);
  return inv;
}

export async function getInvoice(id: string): Promise<Invoice | null> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('invoices').select('*, invoice_items(*)').eq('id', id).maybeSingle();
      if (error) {
        throw error;
      }

      if (!data) {
        return null;
      }

      return {
        ...(data as Invoice),
        items: ((data as Invoice & { invoice_items?: InvoiceItem[] }).invoice_items || []) as InvoiceItem[]
      };
    }
  }

  return invoices.find(i => i.id === id) || null;
}

export async function listInvoices(): Promise<Invoice[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('invoices').select('*, invoice_items(*)').order('created_at', { ascending: false });
      if (error) {
        throw error;
      }

      return (data || []).map((row: Invoice & { invoice_items?: InvoiceItem[] }) => ({
        ...(row as Invoice),
        items: row.invoice_items || []
      }));
    }
  }

  return invoices.slice();
}

export async function payInvoice(id: string): Promise<boolean> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase
        .from('invoices')
        .update({ status: 'paid', paid_at: new Date().toISOString() })
        .eq('id', id);

      if (error) {
        throw error;
      }

      return true;
    }
  }

  const inv = invoices.find(i => i.id === id);
  if (!inv) return false;
  inv.status = 'paid';
  return true;
}
