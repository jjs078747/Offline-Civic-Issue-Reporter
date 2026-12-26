import * as SQLite from 'expo-sqlite';
import { LocalReport, Report, Status, User } from './types';

const db = SQLite.openDatabaseSync('pcir.db');

db.execSync(`
  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY NOT NULL,
    userId TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL,
    lat REAL,
    lng REAL,
    photo TEXT NOT NULL,
    createdAt INTEGER NOT NULL,
    updatedAt INTEGER NOT NULL,
    isNew INTEGER NOT NULL DEFAULT 0,
    statusChanged INTEGER NOT NULL DEFAULT 0
  );
`);

function write(r: Report, isNew: number) {
  db.runSync(
    `INSERT OR REPLACE INTO reports VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    r.id, r.userId, r.title, r.description, r.category, r.status,
    r.lat, r.lng, r.photo, r.createdAt, r.updatedAt, isNew,
  );
}

export const addReport = (report: Report) => write(report, 1);

export function getReports(user: User) {
  return user.isAdmin
    ? db.getAllSync<LocalReport>('SELECT * FROM reports ORDER BY createdAt DESC')
    : db.getAllSync<LocalReport>(
        'SELECT * FROM reports WHERE userId = ? ORDER BY createdAt DESC',
        user.uid,
      );
}

export function setStatus(id: string, status: Status) {
  db.runSync(
    'UPDATE reports SET status = ?, updatedAt = ?, statusChanged = 1 WHERE id = ?',
    status, Date.now(), id,
  );
}

export function markSynced(id: string) {
  db.runSync('UPDATE reports SET isNew = 0, statusChanged = 0 WHERE id = ?', id);
}

export function saveFromServer(report: Report) {
  const local = db.getFirstSync<LocalReport>('SELECT * FROM reports WHERE id = ?', report.id);
  if (!local?.isNew && !local?.statusChanged) write(report, 0);
}
