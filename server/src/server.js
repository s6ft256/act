import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import observationsRouter from './urls/observations.js';
import trainingsRouter from './urls/trainings.js';
import uploadRouter from './urls/upload.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Config
const PORT = process.env.PORT || 4000;
const ORIGIN = process.env.ORIGIN || '*';
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

// Middleware
app.use(cors({ origin: ORIGIN }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files for uploaded images
app.use('/uploads', express.static(UPLOAD_DIR));

// Routers
app.use('/api/observations', observationsRouter);
app.use('/api/trainings', trainingsRouter);
app.use('/api/upload', uploadRouter);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
