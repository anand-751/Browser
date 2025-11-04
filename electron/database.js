// electron/database.js
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = path.join(__dirname, 'history.db');
const db = new sqlite3.Database(dbPath);

// Initialize DB
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS search_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      query TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS clicked_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      link TEXT NOT NULL,
      query TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

function addSearch(query) {
  db.run('INSERT INTO search_history (query) VALUES (?)', [query]);
}

function addClick(link, query) {
  db.run('INSERT INTO clicked_links (link, query) VALUES (?, ?)', [link, query]);
}

function getHistory(callback) {
  db.all(
    `
      SELECT 'search' AS type, query AS data, timestamp FROM search_history
      UNION ALL
      SELECT 'click' AS type, link AS data, timestamp FROM clicked_links
      ORDER BY timestamp DESC
    `,
    [],
    (err, rows) => {
      if (err) callback(err);
      else callback(null, rows);
    }
  );
}

module.exports = { addSearch, addClick, getHistory };
