import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import authRoutes from './src/routes/auth';
import patientRoutes from './src/routes/patients';
import appointmentRoutes from './src/routes/appointments';
import doctorRoutes from './src/routes/doctors';
import medicineRoutes from './src/routes/medicines';
import prescriptionRoutes from './src/routes/prescriptions';
import wardRoutes from './src/routes/wards';
import labTestRoutes from './src/routes/labtests';
import recordRoutes from './src/routes/records';
import billingRoutes from './src/routes/billing';
import reportRoutes from './src/routes/reports';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', port: PORT });
});

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/wards', wardRoutes);
app.use('/api/labtests', labTestRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/reports', reportRoutes);

const clientDist = path.resolve(__dirname, 'client', 'dist');
console.log(`[HMS] Frontend path: ${clientDist}`);
console.log(`[HMS] Frontend exists: ${fs.existsSync(clientDist)}`);

app.use(express.static(clientDist));
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'), (err) => {
    if (err) {
      res.status(200).json({ message: 'HMS API Server running. Frontend not built — run: cd client && npm run build' });
    }
  });
});

app.listen(PORT, () => {
  console.log(`HMS Server running on http://localhost:${PORT}`);
});

export default app;
