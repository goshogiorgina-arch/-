const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('antigravity.db');

db.all('SELECT id, title, subject FROM courses LIMIT 10', (err, rows) => {
    if (err) {
        console.error('Error fetching courses:', err);
    } else {
        console.log('--- Courses ---');
        console.table(rows);
    }

    db.all('SELECT COUNT(*) as count FROM quizzes', (err, rows) => {
        if (err) {
            console.error('Error fetching quizzes:', err);
        } else {
            console.log('--- Quiz Count ---');
            console.log(rows[0].count);
        }

        db.all('SELECT COUNT(*) as count FROM course_topics', (err, rows) => {
            if (err) {
                console.error('Error fetching topics:', err);
            } else {
                console.log('--- Course Topics Count ---');
                console.log(rows[0].count);
                db.close();
            }
        });
    });
});
