const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('D:/DPlubcho/antigravity.db');

const rules = [
    { subject: 'История', min: 5, max: 10 },
    { subject: 'География', min: 5, max: 10 },
    { subject: 'Биология', min: 7, max: 10 },
    { subject: 'Информационни технологии', min: 4, max: 10 },
    { subject: 'Философия', min: 8, max: 10 }
];

let tasks = rules.length;

rules.forEach(rule => {
    db.all(`SELECT id, grade FROM courses WHERE subject = ? AND (grade < ? OR grade > ?)`, [rule.subject, rule.min, rule.max], (err, rows) => {
        if (err) {
            console.error('Error fetching courses:', err);
            tasks--;
            return;
        }
        
        if (rows.length === 0) {
            console.log(`No out-of-range courses found for ${rule.subject}.`);
            tasks--;
            if (tasks === 0) db.close(() => console.log('Done.'));
            return;
        }
        
        console.log(`Found ${rows.length} out-of-range courses for ${rule.subject} (grades: ${rows.map(r => r.grade).join(', ')}).`);
        const ids = rows.map(r => r.id);
        const placeholders = ids.map(() => '?').join(',');
        
        db.serialize(() => {
            db.run(`DELETE FROM course_topics WHERE course_id IN (${placeholders})`, ids);
            db.run(`DELETE FROM quizzes WHERE course_id IN (${placeholders})`, ids);
            db.run(`DELETE FROM courses WHERE id IN (${placeholders})`, ids, function(err) {
                if (!err) {
                    console.log(`Successfully deleted ${this.changes} extra courses for ${rule.subject}.`);
                }
                tasks--;
                if (tasks === 0) {
                    db.close(() => console.log('Finished selective grade deletion.'));
                }
            });
        });
    });
});
