import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api/client';

interface Patient {
  id: string;
  patient_number: string;
  full_name: string;
  date_of_birth?: string;
  gender?: string;
  phone?: string;
  email?: string;
}

export function Patients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState({ full_name: '', date_of_birth: '', gender: '', phone: '', email: '' });
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    api.getPatients().then(setPatients).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ full_name: '', date_of_birth: '', gender: '', phone: '', email: '' });
    setEditing(null);
    setShowForm(false);
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.updatePatient(editing.id, form);
      } else {
        await api.createPatient(form);
      }
      resetForm();
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEdit = (p: Patient) => {
    setEditing(p);
    setForm({
      full_name: p.full_name,
      date_of_birth: p.date_of_birth || '',
      gender: p.gender || '',
      phone: p.phone || '',
      email: p.email || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this patient?')) return;
    try {
      await api.deletePatient(id);
      load();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading">Loading patients...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Patients</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(!showForm); }}>
          {showForm ? 'Cancel' : 'Add Patient'}
        </button>
      </div>

      {showForm && (
        <form className="card form-card" onSubmit={handleSubmit}>
          <h3>{editing ? 'Edit Patient' : 'New Patient'}</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input type="date" value={form.date_of_birth} onChange={e => setForm({ ...form, date_of_birth: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Gender</label>
              <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                <option value="">Select...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">
            {editing ? 'Update' : 'Create'} Patient
          </button>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>Number</th>
            <th>Full Name</th>
            <th>Gender</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {patients.length === 0 ? (
            <tr><td colSpan={6} className="empty-cell">No patients found</td></tr>
          ) : (
            patients.map(p => (
              <tr key={p.id}>
                <td>{p.patient_number}</td>
                <td>{p.full_name}</td>
                <td>{p.gender || '-'}</td>
                <td>{p.phone || '-'}</td>
                <td>{p.email || '-'}</td>
                <td className="actions">
                  <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(p)}>Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
