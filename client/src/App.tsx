import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Patients } from './pages/Patients';
import { Appointments } from './pages/Appointments';
import { Doctors } from './pages/Doctors';
import { Records } from './pages/Records';
import { Billing } from './pages/Billing';
import { Prescriptions } from './pages/Prescriptions';
import { Medicines } from './pages/Medicines';
import { Wards } from './pages/Wards';
import { LabTests } from './pages/LabTests';
import { Reports } from './pages/Reports';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/patients" element={<Patients />} />
              <Route path="/appointments" element={<Appointments />} />
              <Route path="/doctors" element={<Doctors />} />
              <Route path="/records" element={<Records />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/prescriptions" element={<Prescriptions />} />
              <Route path="/medicines" element={<Medicines />} />
              <Route path="/wards" element={<Wards />} />
              <Route path="/labtests" element={<LabTests />} />
              <Route path="/reports" element={<Reports />} />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
