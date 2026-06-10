const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'trackly.db');
const db = new sqlite3.Database(dbPath);

function initDb() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // 1. Companies table
      db.run(`
        CREATE TABLE IF NOT EXISTS companies (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          plan TEXT DEFAULT 'gratis',
          logo_path TEXT,
          primary_color TEXT DEFAULT '#ff6b2b',
          secondary_color TEXT DEFAULT '#0f0f18',
          tracking_bg TEXT DEFAULT 'default',
          welcome_msg TEXT DEFAULT 'Sigue tu envío en tiempo real',
          onboarding_completed INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
      
      // Dynamically add domain and integration columns to companies table if they don't exist
      const alterColumns = [
        "ALTER TABLE companies ADD COLUMN custom_domain TEXT DEFAULT NULL",
        "ALTER TABLE companies ADD COLUMN domain_verified INTEGER DEFAULT 0",
        "ALTER TABLE companies ADD COLUMN fedex_active INTEGER DEFAULT 0",
        "ALTER TABLE companies ADD COLUMN dhl_active INTEGER DEFAULT 0",
        "ALTER TABLE companies ADD COLUMN ups_active INTEGER DEFAULT 0",
        "ALTER TABLE companies ADD COLUMN gmail_active INTEGER DEFAULT 0",
        "ALTER TABLE companies ADD COLUMN gcal_active INTEGER DEFAULT 0"
      ];
      
      alterColumns.forEach(query => {
        db.run(query, [], (err) => {
          // Silent ignore if column already exists (SQLite throws error)
        });
      });

      // 2. Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password TEXT,
          google_id TEXT UNIQUE,
          company_id INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(company_id) REFERENCES companies(id)
        )
      `);

      // 3. Statuses table
      db.run(`
        CREATE TABLE IF NOT EXISTS statuses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          company_id INTEGER,
          name TEXT NOT NULL,
          color TEXT DEFAULT '#ff6b2b',
          step_number INTEGER NOT NULL,
          FOREIGN KEY(company_id) REFERENCES companies(id)
        )
      `);

      // 4. Shipments table
      db.run(`
        CREATE TABLE IF NOT EXISTS shipments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          company_id INTEGER NOT NULL,
          tracking_code TEXT UNIQUE NOT NULL,
          recipient_name TEXT NOT NULL,
          recipient_email TEXT,
          origin TEXT,
          destination TEXT,
          current_status_id INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(company_id) REFERENCES companies(id)
        )
      `);

      // 5. Tracking events table
      db.run(`
        CREATE TABLE IF NOT EXISTS tracking_events (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          shipment_id INTEGER NOT NULL,
          status_id INTEGER NOT NULL,
          location TEXT,
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(shipment_id) REFERENCES shipments(id),
          FOREIGN KEY(status_id) REFERENCES statuses(id)
        )
      `);

      // Check if standard default statuses exist (seed data)
      db.get("SELECT COUNT(*) as count FROM statuses WHERE company_id IS NULL", [], (err, row) => {
        if (err) return reject(err);
        if (row.count === 0) {
          const defaultStatuses = [
            { name: 'Orden Recibida', color: '#3b82f6', step: 1 },
            { name: 'En Preparación', color: '#eab308', step: 2 },
            { name: 'En Camino', color: '#ff6b2b', step: 3 },
            { name: 'En Destino', color: '#a855f7', step: 4 },
            { name: 'Entregado', color: '#22c55e', step: 5 }
          ];

          const stmt = db.prepare("INSERT INTO statuses (company_id, name, color, step_number) VALUES (NULL, ?, ?, ?)");
          defaultStatuses.forEach(s => stmt.run(s.name, s.color, s.step));
          stmt.finalize();
        }
        resolve();
      });
    });
  });
}

// Helper methods for queries using promises
const dbQuery = {
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, changes: this.changes });
      });
    });
  },

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
};

module.exports = {
  db,
  initDb,
  dbQuery
};
