import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api/client';

interface Appointment {
  id: string;
  appointment_number: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  notes?: string;
}

interface Doctor {
  id: string;
  doctor_number: string;
  specialization: string;
}

export function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [form, setForm] = useState({
    patient_id: '', doctor_id: '', appointment_date: '', appointment_time: '', status: 'scheduled', notes: ''
  });
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [apps, docs] = await Promise.all([api.getAppointments(), api.getDoctors()]);
      setAppointments(apps);
      setDoctors(docs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ patient_id: '', doctor_id: '', appointment_date: '', appointment_time: '', status: 'scheduled', notes: '' });
    setEditing(null);
    setShowForm(false);
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.updateAppointment(editing.id, form);
      } else {
        await api.createAppointment(form);
      }
      resetForm();
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEdit = (a: Appointment) => {
    setEditing(a);
    setForm({
      patient_id: a.patient_id,
      doctor_id: a.doctor_id,
      appointment_date: a.appointment_date,
      appointment_time: a.appointment_time,
      status: a.status,
      notes: a.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this appointment?')) return;
    try {
      await api.deleteAppointment(id);
      load();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading">Loading appointments...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Appointments</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(!showForm); }}>
          {showForm ? 'Cancel' : 'Add Appointment'}
        </button>
      </div>

      {showForm && (
        <form className="card form-card" onSubmit={handleSubmit}>
          <h3>{editing ? 'Edit Appointment' : 'New Appointment'}</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <div className="form-group">
              <label>Patient ID *</label>
              <input value={form.patient_id} onChange={e => setForm({ ...form, patient_id: e.target.value })} required placeholder="UUID or patient ID" />
            </div>
            <div className="form-group">
              <label>Doctor *</label>
              <select value={form.doctor_id} onChange={e => setForm({ ...form, doctor_id: e.target.value })} required>
                <option value="">Select doctor...</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>{d.doctor_number} - {d.specialization}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Date *</label>
              <input type="date" value={form.appointment_date} onChange={e => setForm({ ...form, appointment_date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Time *</label>
              <input type="time" value={form.appointment_time} onChange={e => setForm({ ...form, appointment_time: e.target.value })} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="scheduled">Scheduled</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no_show">No Show</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} />
          </div>
          <button type="submit" className="btn btn-primary">
            {editing ? 'Update' : 'Create'} Appointment
          </button>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Number</th>
            <th>Patient ID</th>
            <th>Doctor ID</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.length === 0 ? (
            <tr><td colSpan={7} className="empty-cell">No appointments found</td></tr>
          ) : (
            appointments.map(a => (
              <tr key={a.id}>
                <td>{a.appointment_number}</td>
                <td>{(a.patient_id ?? '').substring(0, 8)}...</td>
                <td>{a.doctor_id}</td>
                <td>{a.appointment_date}</td>
                <td>{a.appointment_time}</td>
                <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                <td className="actions">
                  <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(a)}>Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(a.id)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
