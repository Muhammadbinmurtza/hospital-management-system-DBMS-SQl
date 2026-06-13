import { v4 as uuidv4 } from 'uuid';
import { getSupabase, shouldUseSupabase } from '../supabase/runtime';

export type Doctor = {
  id: string;
  doctor_number: string;
  user_id?: string;
  specialization: string;
  qualification?: string;
  experience_years: number;
  consultation_fee: number;
  available_days?: string[];
  available_from?: string;
  available_to?: string;
  max_appointments_per_day: number;
  department_id?: string;
};

const doctors: Doctor[] = [
  {
    id: 'd1',
    doctor_number: 'DR-0001',
    user_id: '22222222-2222-2222-2222-222222222222',
    specialization: 'General Medicine',
    qualification: 'MBBS',
    experience_years: 10,
    consultation_fee: 500,
    available_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    available_from: '09:00',
    available_to: '17:00',
    max_appointments_per_day: 20
  }
];

function genDoctorNumber() {
  return `DR-${String(doctors.length + 1).padStart(4, '0')}`;
}

export async function createDoctor(data: Partial<Doctor>): Promise<Doctor> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data: inserted, error } = await supabase
        .from('doctors')
        .insert({
          specialization: data.specialization || 'General Medicine',
          qualification: data.qualification,
          experience_years: data.experience_years || 0,
          consultation_fee: data.consultation_fee || 0,
          available_days: data.available_days || [],
          available_from: data.available_from,
          available_to: data.available_to,
          max_appointments_per_day: data.max_appointments_per_day || 20,
          department_id: data.department_id
        })
        .select('*')
        .single();

      if (error) throw error;
      return inserted as Doctor;
    }
  }

  const d: Doctor = {
    id: uuidv4(),
    doctor_number: genDoctorNumber(),
    specialization: data.specialization || 'General Medicine',
    qualification: data.qualification,
    experience_years: data.experience_years || 0,
    consultation_fee: data.consultation_fee || 0,
    available_days: data.available_days,
    available_from: data.available_from,
    available_to: data.available_to,
    max_appointments_per_day: data.max_appointments_per_day || 20,
    department_id: data.department_id
  };
  doctors.push(d);
  return d;
}

export async function getDoctor(id: string): Promise<Doctor | null> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('doctors').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return (data as Doctor) || null;
    }
  }

  return doctors.find(d => d.id === id) || null;
}

export async function listDoctors(): Promise<Doctor[]> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('doctors').select('*').order('doctor_number');
      if (error) throw error;
      return (data || []) as Doctor[];
    }
  }

  return doctors.slice();
}

export async function updateDoctor(id: string, data: Partial<Doctor>): Promise<Doctor | null> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data: updated, error } = await supabase
        .from('doctors')
        .update(data)
        .eq('id', id)
        .select('*')
        .maybeSingle();

      if (error) throw error;
      return (updated as Doctor) || null;
    }
  }

  const idx = doctors.findIndex(d => d.id === id);
  if (idx === -1) return null;
  doctors[idx] = { ...doctors[idx], ...data };
  return doctors[idx];
}
