const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.get("SELECT COUNT(*) as count FROM courses", (err, row) => {
        console.log(`Courses count: ${row ? row.count : 'Error'}`);
    });
    db.get("SELECT COUNT(*) as count FROM quizzes", (err, row) => {
        console.log(`Quizzes count: ${row ? row.count : 'Error'}`);
    });
    db.get("SELECT COUNT(*) as count FROM questions", (err, row) => {
        console.log(`Questions count: ${row ? row.count : 'Error'}`);
    });
});

db.close();
