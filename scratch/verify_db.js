const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, '../antigravity.db');
const db = new sqlite3.Database(dbPath);

console.log('--- Database Verification ---');

db.all("SELECT id, title, subject FROM courses WHERE subject LIKE '%литератур%' OR title LIKE '%литератур%'", [], (err, rows) => {
    if (err) {
        console.error(err);
        process.exit(1);
    }
    console.log(`Found ${rows.length} rows related to "литература".`);
    rows.forEach(row => console.log(`ID: ${row.id}, Title: ${row.title}, Subject: ${row.subject}`));
    
    db.all("SELECT id, title, subject FROM courses WHERE subject = 'Математика'", [], (err2, rows2) => {
        console.log(`Found ${rows2.length} courses with subject "Математика".`);
        db.close();
    });
});
