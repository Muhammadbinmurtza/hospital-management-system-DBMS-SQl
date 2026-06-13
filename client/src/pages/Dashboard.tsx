import { useEffect, useState } from 'react';
import { api } from '../api/client';

export function Dashboard() {
  const [reports, setReports] = useState({ patients: 0, appointments: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getReports().then(setReports).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{reports.patients}</div>
          <div className="stat-label">Total Patients</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{reports.appointments}</div>
          <div className="stat-label">Total Appointments</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">${(reports.revenue ?? 0).toFixed(2)}</div>
          <div className="stat-label">Total Revenue</div>
        </div>
      </div>
    </div>
  );
}
