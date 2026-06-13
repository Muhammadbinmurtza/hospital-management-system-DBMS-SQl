import { v4 as uuidv4 } from 'uuid';
import { getSupabase, shouldUseSupabase } from '../supabase/runtime';

export type Appointment = {
  id: string;
  appointment_number: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string; // YYYY-MM-DD
  appointment_time: string; // HH:MM
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  notes?: string;
};

const appointments: Appointment[] = [];

function genAppointmentNumber() {
  return `APT-${String(appointments.length + 1).padStart(5, '0')}`;
}

export async function createAppointment(data: Partial<Appointment>): Promise<Appointment> {
  if (!data.patient_id || !data.doctor_id || !data.appointment_date || !data.appointment_time) {
    throw new Error('Missing required fields');
  }

  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data: inserted, error } = await supabase
        .from('appointments')
        .insert({
          patient_id: data.patient_id,
          doctor_id: data.doctor_id,
          appointment_date: data.appointment_date,
          appointment_time: data.appointment_time,
          status: data.status || 'scheduled',
          type: (data as Appointment & { type?: string }).type || 'in_person',
          notes: data.notes
        })
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      return inserted as Appointment;
    }
  }

  const a: Appointment = {
    id: uuidv4(),
    appointment_number: genAppointmentNumber(),
    patient_id: data.patient_id,
    doctor_id: data.doctor_id,
    appointment_date: data.appointment_date,
    appointment_time: data.appointment_time,
    status: data.status || 'scheduled',
    notes: data.notes
  };
  appointments.push(a);
  return a;
}

export async function getAppointment(id: string): Promise<Appointment | null> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('appointments').select('*').eq('id', id).maybeSingle();
      if (error) {
        throw error;
      }

      return (data as Appointment) || null;
    }
  }

  return appointments.find(a => a.id === id) || null;
}

export async function listAppointments(): Promise<Appointment[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('appointments').select('*').order('appointment_date', { ascending: false });
      if (error) {
        throw error;
      }

      return (data || []) as Appointment[];
    }
  }

  return appointments.slice();
}

export async function updateAppointment(id: string, data: Partial<Appointment>): Promise<Appointment | null> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data: updated, error } = await supabase
        .from('appointments')
        .update({
          patient_id: data.patient_id,
          doctor_id: data.doctor_id,
          appointment_date: data.appointment_date,
          appointment_time: data.appointment_time,
          status: data.status,
          notes: data.notes
        })
        .eq('id', id)
        .select('*')
        .maybeSingle();

      if (error) {
        throw error;
      }

      return (updated as Appointment) || null;
    }
  }

  const idx = appointments.findIndex(a => a.id === id);
  if (idx === -1) return null;
  appointments[idx] = { ...appointments[idx], ...data };
  return appointments[idx];
}

export async function deleteAppointment(id: string): Promise<boolean> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from('appointments').delete().eq('id', id);
      if (error) {
        throw error;
      }

      return true;
    }
  }

  const idx = appointments.findIndex(a => a.id === id);
  if (idx === -1) return false;
  appointments.splice(idx, 1);
  return true;
}
