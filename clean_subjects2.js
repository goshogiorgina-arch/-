const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('D:/DPlubcho/antigravity.db');

const allowedSubjects = [
    'Български език',
    'Математика',
    'Английски език',
    'Биология',
    'Физика',
    'Химия',
    'Информационни технологии',
    'История',
    'География',
    'Философия'
];

const placeholders = allowedSubjects.map(() => '?').join(',');

db.all(`SELECT id, subject FROM courses WHERE subject NOT IN (${placeholders})`, allowedSubjects, (err, rows) => {
    if (err) {
        console.error('Initial SELECT error:', err);
        return;
    }
    
    console.log(`Found ${rows.length} courses to delete.`);
    const courseIds = rows.map(r => r.id);
    
    if (courseIds.length === 0) {
        console.log('No extra courses to delete!');
        db.close();
        return;
    }

    const idPlaceholders = courseIds.map(() => '?').join(',');
    
    db.serialize(() => {
        db.run(`DELETE FROM course_topics WHERE course_id IN (${idPlaceholders})`, courseIds, function(err) {
            if (!err) console.log(`Deleted ${this.changes} topics.`);
        });
        db.run(`DELETE FROM quizzes WHERE course_id IN (${idPlaceholders})`, courseIds, function(err) {
            if (!err) console.log(`Deleted ${this.changes} quizzes.`);
        });
        db.run(`DELETE FROM courses WHERE id IN (${idPlaceholders})`, courseIds, function(err) {
            if (!err) console.log(`Deleted ${this.changes} courses.`);
        });
    });

    db.close((err) => {
        if (!err) console.log('Cleanup finished properly.');
    });
});
