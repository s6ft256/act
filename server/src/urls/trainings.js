import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// List trainings
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM trainings ORDER BY datetime(date) DESC');
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to list trainings' });
  }
});

// Get single training
router.get('/:id', async (req, res) => {
  try {
    const db = await getDb();
    const row = await db.get('SELECT * FROM trainings WHERE id = ?', req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to get training' });
  }
});

// Create training
router.post('/', async (req, res) => {
  try {
    const db = await getDb();
    const id = uuidv4();
    const now = new Date().toISOString();
    const {
      title,
      type,
      date,
      time,
      duration,
      location,
      provider,
      instructor,
      description,
      isCertification = 0,
      issuingOrg = null,
      certificateNumber = null,
      issuedDate = null,
      expiryDate = null,
      status = 'scheduled',
      createdBy = 'api'
    } = req.body || {};

    await db.run(
      `INSERT INTO trainings (
        id, title, type, date, time, duration, location, provider, instructor, description,
        isCertification, issuingOrg, certificateNumber, issuedDate, expiryDate, status,
        createdAt, createdBy, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, title, type, date, time, duration, location, provider, instructor, description,
        isCertification ? 1 : 0, issuingOrg, certificateNumber, issuedDate, expiryDate, status,
        now, createdBy, now
      ]
    );

    res.status(201).json({ id, createdAt: now });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create training' });
  }
});

// Update training
router.put('/:id', async (req, res) => {
  try {
    const db = await getDb();
    const cur = await db.get('SELECT * FROM trainings WHERE id = ?', req.params.id);
    if (!cur) return res.status(404).json({ error: 'Not found' });

    const now = new Date().toISOString();
    const data = { ...cur, ...req.body };

    await db.run(
      `UPDATE trainings SET title=?, type=?, date=?, time=?, duration=?, location=?, provider=?, instructor=?, description=?,
       isCertification=?, issuingOrg=?, certificateNumber=?, issuedDate=?, expiryDate=?, status=?, updatedAt=? WHERE id=?`,
      [
        data.title, data.type, data.date, data.time, data.duration, data.location, data.provider, data.instructor, data.description,
        data.isCertification ? 1 : 0, data.issuingOrg, data.certificateNumber, data.issuedDate, data.expiryDate, data.status, now, req.params.id
      ]
    );

    res.json({ id: req.params.id, updated: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update training' });
  }
});

// Delete training
router.delete('/:id', async (req, res) => {
  try {
    const db = await getDb();
    const result = await db.run('DELETE FROM trainings WHERE id = ?', req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ id: req.params.id, deleted: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to delete training' });
  }
});

export default router;
