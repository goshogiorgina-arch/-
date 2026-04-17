const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('D:/DPlubcho/antigravity.db');

db.serialize(() => {
    // Delete any course that has the same subject and grade as another course with a smaller ID
    db.all(`
        SELECT id FROM courses c1
        WHERE EXISTS (
            SELECT 1 FROM courses c2 
            WHERE c2.subject = c1.subject 
            AND c2.grade = c1.grade 
            AND c2.id < c1.id
        )
    `, [], (err, rows) => {
        if (err) {
            console.error('Error finding duplicates:', err);
            return;
        }
        
        if (rows.length === 0) {
            console.log('No duplicates found!');
            dumpFinal();
            return;
        }
        
        const ids = rows.map(r => r.id);
        const placeholders = ids.map(() => '?').join(',');
        
        db.run(`DELETE FROM course_topics WHERE course_id IN (${placeholders})`, ids);
        db.run(`DELETE FROM quizzes WHERE course_id IN (${placeholders})`, ids);
        db.run(`DELETE FROM courses WHERE id IN (${placeholders})`, ids, function(err) {
            if (err) console.error(err);
            else console.log(`Deleted ${this.changes} duplicate course(s).`);
            dumpFinal();
        });
    });
});

function dumpFinal() {
    db.all("SELECT id, subject, grade, title FROM courses ORDER BY grade ASC, subject ASC", [], (err, rows) => {
        if (!err) console.log(JSON.stringify(rows));
        db.close();
    });
}
