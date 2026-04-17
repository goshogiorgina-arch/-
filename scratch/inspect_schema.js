const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('D:/DPlubcho/antigravity.db');
db.all("SELECT name, sql FROM sqlite_master WHERE type='table' AND name IN ('courses', 'quizzes', 'questions')", [], (err, rows) => {
    if (err) {
        console.error(err);
        process.exit(1);
    }
    rows.forEach(row => console.log('TABLE:', row.name, '\n', row.sql, '\n'));
    db.close();
});
