import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';

const databaseFile = process.env.DATABASE_FILE || 'data.sqlite';

export const db = new Database(databaseFile);

export function initializeDatabase() {
  db.pragma('journal_mode = WAL');

  db.prepare(
    `CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`
  ).run();

  db.prepare(
    `CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      position TEXT,
      salary REAL CHECK (salary >= 0),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`
  ).run();

  // Seed initial admin if not exists
  let adminEmail = process.env.ADMIN_EMAIL;
  let adminPassword = process.env.ADMIN_PASSWORD;
  // Fallback defaults for development when .env is not available
  if (!adminEmail || !adminPassword) {
    adminEmail = 'admin@example.com';
    adminPassword = 'Admin@12345';
  }
  const existing = db.prepare('SELECT id FROM admins WHERE email = ?').get(adminEmail);
  if (!existing) {
    const passwordHash = bcrypt.hashSync(adminPassword, 10);
    db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run(adminEmail, passwordHash);
  }

  // Trigger to update updated_at on employees
  db.prepare(
    `CREATE TRIGGER IF NOT EXISTS trg_employees_updated
     AFTER UPDATE ON employees
     BEGIN
       UPDATE employees SET updated_at = datetime('now') WHERE id = NEW.id;
     END;`
  ).run();
}

