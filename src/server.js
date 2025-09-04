import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase } from './db.js';
import authRouter from './routes/auth.js';
import employeesRouter from './routes/employees.js';
import { authenticateJwt } from './middleware/auth.js';

const app = express();

// Security and parsing
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// DB init
initializeDatabase();

// Static UI
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Auth
app.use('/api/auth', authRouter);

// Employees (protected)
app.use('/api/employees', authenticateJwt, employeesRouter);

// Fallback to UI
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

