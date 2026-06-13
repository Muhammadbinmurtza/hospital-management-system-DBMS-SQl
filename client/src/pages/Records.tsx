import { useEffect, useState, FormEvent } from 'react';
import { api } from '../api/client';

interface MedicalRecord {
  id: string;
  patient_id: string;
  doctor_id: string;
  diagnosis: string;
  symptoms?: string;
  treatment_plan?: string;
  created_at: string;
}

export function Records() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState('');
  const [searched, setSearched] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patient_id: '', doctor_id: '', diagnosis: '', symptoms: '', treatment_plan: '' });
  const [error, setError] = useState('');

  const load = async (patientId: string) => {
    if (!patientId.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await api.getRecordsByPatient(patientId);
      setRecords(data);
    } catch (e) {
      console.error(e);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    load(searchId);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.createRecord(form);
      setShowForm(false);
      setForm({ patient_id: '', doctor_id: '', diagnosis: '', symptoms: '', treatment_plan: '' });
      if (searched) load(searchId);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Medical Records</h1>

      <form className="card" onSubmit={handleSearch} style={{ marginBottom: '1rem' }}>
        <div className="form-row" style={{ alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Search by Patient ID</label>
            <input value={searchId} onChange={e => setSearchId(e.target.value)} placeholder="Enter patient ID" />
          </div>
          <div className="form-group">
            <button type="submit" className="btn btn-primary">Search</button>
          </div>
        </div>
      </form>

      {searched && (
        <div className="page-header">
          <h2>Records for Patient</h2>
          <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setError(''); }}>
            {showForm ? 'Cancel' : 'Add Record'}
          </button>
        </div>
      )}

      {showForm && (
        <form className="card form-card" onSubmit={handleCreate}>
          <h3>New Medical Record</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <div className="form-group">
              <label>Patient ID *</label>
              <input value={form.patient_id} onChange={e => setForm({ ...form, patient_id: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Doctor ID *</label>
              <input value={form.doctor_id} onChange={e => setForm({ ...form, doctor_id: e.target.value })} required placeholder="d1" />
            </div>
          </div>
          <div className="form-group">
            <label>Diagnosis *</label>
            <input value={form.diagnosis} onChange={e => setForm({ ...form, diagnosis: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Symptoms</label>
            <textarea value={form.symptoms} onChange={e => setForm({ ...form, symptoms: e.target.value })} rows={2} />
          </div>
          <div className="form-group">
            <label>Treatment Plan</label>
            <textarea value={form.treatment_plan} onChange={e => setForm({ ...form, treatment_plan: e.target.value })} rows={2} />
          </div>
          <button type="submit" className="btn btn-primary">Create Record</button>
        </form>
      )}

      {loading ? (
        <div className="loading">Loading records...</div>
      ) : searched ? (
        <table className="table">
          <thead>
            <tr>
              <th>Doctor ID</th>
              <th>Diagnosis</th>
              <th>Symptoms</th>
              <th>Treatment Plan</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr><td colSpan={5} className="empty-cell">No records found</td></tr>
            ) : (
              records.map(r => (
                <tr key={r.id}>
                  <td>{r.doctor_id}</td>
                  <td>{r.diagnosis}</td>
                  <td>{r.symptoms || '-'}</td>
                  <td>{r.treatment_plan || '-'}</td>
                  <td>{new Date(r.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      ) : (
        <p className="hint">Enter a patient ID and click Search to view their medical records.</p>
      )}
    </div>
  );
}
