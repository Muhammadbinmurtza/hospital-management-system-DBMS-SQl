import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface Ward { id: string; name: string; type: string; total_beds: number; charge_per_day: number; }
interface Bed { id: string; ward_id: string; bed_number: string; status: string; patient_id?: string; ward_name?: string; }

export function Wards() {
  const [wards, setWards] = useState<Ward[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getWards(), api.getBeds()])
      .then(([w, b]) => { setWards(w); setBeds(b); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading wards...</div>;

  return (
    <div>
      <h1>Wards & Beds</h1>

      <h2 style={{ marginTop: '1.5rem' }}>Wards</h2>
      <div className="stats-grid">
        {wards.map(w => (
          <div className="stat-card" key={w.id}>
            <div className="stat-value" style={{ fontSize: '1.2rem' }}>{w.name}</div>
            <div className="stat-label">{w.type} | {w.total_beds} beds | ${w.charge_per_day}/day</div>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: '1.5rem' }}>Beds</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Ward</th>
            <th>Bed #</th>
            <th>Status</th>
            <th>Patient ID</th>
          </tr>
        </thead>
        <tbody>
          {beds.length === 0 ? (
            <tr><td colSpan={4} className="empty-cell">No beds found</td></tr>
          ) : (
            beds.map(b => (
              <tr key={b.id}>
                <td>{b.ward_name || (b.ward_id ?? '').substring(0, 8)}</td>
                <td>{b.bed_number}</td>
                <td><span className={`badge badge-${b.status === 'available' ? 'completed' : b.status === 'occupied' ? 'scheduled' : 'cancelled'}`}>{b.status}</span></td>
                <td>{b.patient_id ? (b.patient_id ?? '').substring(0, 8) + '...' : '-'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
