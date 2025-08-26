import path from 'path';
import { fileURLToPath } from 'url';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'data.db');

import fs from 'fs';
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export async function getDb() {
  const db = await open({
    filename: DB_PATH,
    driver: sqlite3.Database,
  });
  await db.exec('PRAGMA foreign_keys = ON;');
  await migrate(db);
  return db;
}

async function migrate(db) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS observations (
      id TEXT PRIMARY KEY,
      date TEXT,
      location TEXT,
      risk TEXT,
      responsible TEXT,
      inspector TEXT,
      observation TEXT,
      actionTaken TEXT,
      photos TEXT, -- JSON array of URLs/objects
      createdAt TEXT,
      createdBy TEXT
    );

    CREATE TABLE IF NOT EXISTS trainings (
      id TEXT PRIMARY KEY,
      title TEXT,
      type TEXT,
      date TEXT,
      time TEXT,
      duration INTEGER,
      location TEXT,
      provider TEXT,
      instructor TEXT,
      description TEXT,
      isCertification INTEGER DEFAULT 0,
      issuingOrg TEXT,
      certificateNumber TEXT,
      issuedDate TEXT,
      expiryDate TEXT,
      status TEXT,
      createdAt TEXT,
      createdBy TEXT,
      updatedAt TEXT
    );
  `);
}
