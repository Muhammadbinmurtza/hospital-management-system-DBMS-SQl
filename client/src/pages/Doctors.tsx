import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface Doctor {
  id: string;
  doctor_number: string;
  specialization: string;
  qualification?: string;
  experience_years: number;
  consultation_fee: number;
  available_days?: string[];
  available_from?: string;
  available_to?: string;
}

export function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDoctors().then(setDoctors).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading doctors...</div>;

  return (
    <div>
      <h1>Doctors</h1>
      <table className="table">
        <thead>
          <tr>
            <th>Number</th>
            <th>Specialization</th>
            <th>Qualification</th>
            <th>Experience</th>
            <th>Fee</th>
            <th>Available Days</th>
            <th>Hours</th>
          </tr>
        </thead>
        <tbody>
          {doctors.length === 0 ? (
            <tr><td colSpan={7} className="empty-cell">No doctors found</td></tr>
          ) : (
            doctors.map(d => (
              <tr key={d.id}>
                <td>{d.doctor_number}</td>
                <td>{d.specialization}</td>
                <td>{d.qualification || '-'}</td>
                <td>{d.experience_years} yrs</td>
                <td>${d.consultation_fee}</td>
                <td>{(d.available_days || []).join(', ')}</td>
                <td>{d.available_from || '-'} - {d.available_to || '-'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
