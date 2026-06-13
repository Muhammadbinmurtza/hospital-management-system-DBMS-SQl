const BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>)
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${url}`, { ...options, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  getPatients: () => request<any[]>('/patients'),
  getPatient: (id: string) => request<any>(`/patients/${id}`),
  createPatient: (data: any) =>
    request<any>('/patients', { method: 'POST', body: JSON.stringify(data) }),
  updatePatient: (id: string, data: any) =>
    request<any>(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePatient: (id: string) =>
    request<any>(`/patients/${id}`, { method: 'DELETE' }),

  getDoctors: () => request<any[]>('/doctors'),
  createDoctor: (data: any) =>
    request<any>('/doctors', { method: 'POST', body: JSON.stringify(data) }),

  getMedicines: () => request<any[]>('/medicines'),
  getLowStock: () => request<any[]>('/medicines/low-stock'),

  getPrescriptions: () => request<any[]>('/prescriptions'),
  getPrescriptionItems: (id: string) => request<any[]>(`/prescriptions/${id}/items`),

  getWards: () => request<any[]>('/wards'),
  getBeds: () => request<any[]>('/wards/beds'),

  getLabTests: () => request<any[]>('/labtests'),

  getAppointments: () => request<any[]>('/appointments'),
  getAppointment: (id: string) => request<any>(`/appointments/${id}`),
  createAppointment: (data: any) =>
    request<any>('/appointments', { method: 'POST', body: JSON.stringify(data) }),
  updateAppointment: (id: string, data: any) =>
    request<any>(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAppointment: (id: string) =>
    request<any>(`/appointments/${id}`, { method: 'DELETE' }),

  getRecordsByPatient: (patientId: string) =>
    request<any[]>(`/records/patient/${patientId}`),
  createRecord: (data: any) =>
    request<any>('/records', { method: 'POST', body: JSON.stringify(data) }),
  updateRecord: (id: string, data: any) =>
    request<any>(`/records/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  getInvoices: () => request<any[]>('/billing'),
  getInvoice: (id: string) => request<any>(`/billing/${id}`),
  createInvoice: (data: any) =>
    request<any>('/billing', { method: 'POST', body: JSON.stringify(data) }),
  payInvoice: (id: string) =>
    request<any>(`/billing/${id}/pay`, { method: 'POST' }),

  getReports: () => request<{ patients: number; appointments: number; revenue: number }>('/reports')
};
