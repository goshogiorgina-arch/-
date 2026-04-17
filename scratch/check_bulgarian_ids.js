const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = 'd:/DPlubcho/antigravity.db';
const db = new sqlite3.Database(dbPath);

db.all("SELECT id, title FROM courses WHERE title LIKE '%Български%'", [], (err, rows) => {
    if (err) {
        console.error('Error:', err.message);
    } else {
        console.log('--- BULGARIAN COURSES ---');
        console.table(rows);
    }
    db.close();
});
