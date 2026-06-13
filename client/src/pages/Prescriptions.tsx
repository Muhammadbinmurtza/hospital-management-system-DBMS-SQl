import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface Prescription {
  id: string;
  record_id: string;
  patient_id: string;
  doctor_id: string;
  status: string;
  notes?: string;
  created_at: string;
}

interface PrescriptionItem {
  id: string;
  prescription_id: string;
  medicine_id: string;
  dosage: string;
  frequency: string;
  duration_days?: number;
  quantity: number;
  instructions?: string;
}

export function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [items, setItems] = useState<PrescriptionItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPrescriptions().then(setPrescriptions).catch(console.error).finally(() => setLoading(false));
  }, []);

  const viewItems = async (id: string) => {
    setSelectedId(id);
    const data = await api.getPrescriptionItems(id);
    setItems(data);
  };

  if (loading) return <div className="loading">Loading prescriptions...</div>;

  return (
    <div>
      <h1>Prescriptions</h1>
      <table className="table">
        <thead>
          <tr>
            <th>Record ID</th>
            <th>Patient ID</th>
            <th>Doctor ID</th>
            <th>Status</th>
            <th>Notes</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {prescriptions.length === 0 ? (
            <tr><td colSpan={7} className="empty-cell">No prescriptions found</td></tr>
          ) : (
            prescriptions.map(p => (
              <tr key={p.id}>
                <td>{(p.record_id ?? '').substring(0, 8)}...</td>
                <td>{(p.patient_id ?? '').substring(0, 8)}...</td>
                <td>{p.doctor_id}</td>
                <td><span className={`badge badge-${p.status === 'dispensed' ? 'completed' : p.status}`}>{p.status}</span></td>
                <td>{p.notes || '-'}</td>
                <td>{new Date(p.created_at).toLocaleDateString()}</td>
                <td>
                  <button className="btn btn-sm btn-secondary" onClick={() => viewItems(p.id)}>View Items</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {selectedId && items.length > 0 && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h3>Prescription Items</h3>
          <table className="table">
            <thead>
              <tr><th>Medicine ID</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Qty</th><th>Instructions</th></tr>
            </thead>
            <tbody>
              {items.map(i => (
                <tr key={i.id}>
                  <td>{(i.medicine_id ?? '').substring(0, 8)}...</td>
                  <td>{i.dosage}</td>
                  <td>{i.frequency}</td>
                  <td>{i.duration_days ? `${i.duration_days} days` : '-'}</td>
                  <td>{i.quantity}</td>
                  <td>{i.instructions || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
