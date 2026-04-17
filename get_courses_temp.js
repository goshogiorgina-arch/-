const sqlite3 = require('sqlite3').verbose();
const dbPath = 'd:/DPlubcho/antigravity.db';
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err);
        process.exit(1);
    }
});

db.all("SELECT id, title, subject, grade FROM courses WHERE subject LIKE '%Английски%' OR title LIKE '%Английски%' OR subject LIKE '%Чужди%' OR title LIKE '%Чужди%'", [], (err, rows) => {
    if (err) {
        throw err;
    }
    console.log(JSON.stringify(rows, null, 2));
    db.close();
});
