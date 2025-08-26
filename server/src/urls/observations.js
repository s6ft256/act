import { Router } from 'express';
import { getDb } from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// List observations
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM observations ORDER BY datetime(createdAt) DESC');
    const data = rows.map(r => ({ ...r, photos: r.photos ? JSON.parse(r.photos) : [] }));
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: 'Failed to list observations' });
  }
});

// Get single observation
router.get('/:id', async (req, res) => {
  try {
    const db = await getDb();
    const row = await db.get('SELECT * FROM observations WHERE id = ?', req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    row.photos = row.photos ? JSON.parse(row.photos) : [];
    res.json(row);
  } catch (e) {
    res.status(500).json({ error: 'Failed to get observation' });
  }
});

// Create observation
router.post('/', async (req, res) => {
  try {
    const db = await getDb();
    const id = uuidv4();
    const now = new Date().toISOString();
    const {
      date,
      location,
      risk,
      responsible,
      inspector,
      observation,
      actionTaken,
      photos = [],
      createdBy = 'api'
    } = req.body || {};

    await db.run(
      `INSERT INTO observations (id, date, location, risk, responsible, inspector, observation, actionTaken, photos, createdAt, createdBy)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, date, location, risk, responsible, inspector, observation, actionTaken, JSON.stringify(photos), now, createdBy]
    );

    res.status(201).json({ id, createdAt: now });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create observation' });
  }
});

// Update observation
router.put('/:id', async (req, res) => {
  try {
    const db = await getDb();
    const existing = await db.get('SELECT id FROM observations WHERE id = ?', req.params.id);
    if (!existing) return res.status(404).json({ error: 'Not found' });

    const {
      date,
      location,
      risk,
      responsible,
      inspector,
      observation,
      actionTaken,
      photos
    } = req.body || {};

    const cur = await db.get('SELECT * FROM observations WHERE id = ?', req.params.id);
    const newPhotos = photos !== undefined ? photos : (cur.photos ? JSON.parse(cur.photos) : []);

    await db.run(
      `UPDATE observations SET date=?, location=?, risk=?, responsible=?, inspector=?, observation=?, actionTaken=?, photos=? WHERE id=?`,
      [
        date ?? cur.date,
        location ?? cur.location,
        risk ?? cur.risk,
        responsible ?? cur.responsible,
        inspector ?? cur.inspector,
        observation ?? cur.observation,
        actionTaken ?? cur.actionTaken,
        JSON.stringify(newPhotos),
        req.params.id
      ]
    );

    res.json({ id: req.params.id, updated: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update observation' });
  }
});

// Delete observation
router.delete('/:id', async (req, res) => {
  try {
    const db = await getDb();
    const result = await db.run('DELETE FROM observations WHERE id = ?', req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ id: req.params.id, deleted: true });
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete observation' });
  }
});

export default router;
