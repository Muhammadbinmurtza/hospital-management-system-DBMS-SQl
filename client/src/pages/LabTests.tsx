import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface LabTest {
  id: string;
  patient_id: string;
  doctor_id: string;
  test_name: string;
  status: string;
  ordered_at: string;
  completed_at?: string;
  result_notes?: string;
  cost: number;
}

export function LabTests() {
  const [tests, setTests] = useState<LabTest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getLabTests().then(setTests).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading lab tests...</div>;

  return (
    <div>
      <h1>Lab Tests</h1>
      <table className="table">
        <thead>
          <tr>
            <th>Test Name</th>
            <th>Patient ID</th>
            <th>Doctor ID</th>
            <th>Status</th>
            <th>Cost</th>
            <th>Ordered</th>
            <th>Result Notes</th>
          </tr>
        </thead>
        <tbody>
          {tests.length === 0 ? (
            <tr><td colSpan={7} className="empty-cell">No lab tests found</td></tr>
          ) : (
            tests.map(t => (
              <tr key={t.id}>
                <td>{t.test_name}</td>
                <td>{(t.patient_id ?? '').substring(0, 8)}...</td>
                <td>{t.doctor_id}</td>
                <td><span className={`badge badge-${t.status === 'completed' ? 'completed' : t.status === 'processing' ? 'scheduled' : 'cancelled'}`}>{t.status}</span></td>
                <td>${t.cost}</td>
                <td>{new Date(t.ordered_at).toLocaleDateString()}</td>
                <td>{t.result_notes || '-'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
