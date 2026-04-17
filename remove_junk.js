const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    console.log("Removing junk subjects: Math, Test, Testing...");
    
    // 1. Get IDs of courses to delete
    db.all("SELECT id FROM courses WHERE subject IN ('Math', 'Test', 'Testing')", (err, rows) => {
        if (err) {
            console.error(err);
            return;
        }
        
        const courseIds = rows.map(r => r.id);
        if (courseIds.length === 0) {
            console.log("No junk courses found.");
            db.close();
            return;
        }
        
        console.log(`Deleting courses: ${courseIds.join(', ')}`);
        
        // 2. Delete related data
        courseIds.forEach(courseId => {
            db.run("DELETE FROM course_topics WHERE course_id = ?", [courseId]);
            db.all("SELECT id FROM quizzes WHERE course_id = ?", [courseId], (err, qRows) => {
                if (!err && qRows) {
                    qRows.forEach(q => {
                        db.run("DELETE FROM questions WHERE quiz_id = ?", [q.id]);
                        db.run("DELETE FROM quizzes WHERE id = ?", [q.id]);
                    });
                }
            });
        });
        
        // 3. Delete the courses themselves
        db.run("DELETE FROM courses WHERE id IN (" + courseIds.join(',') + ")", (err) => {
            if (err) console.error(err);
            else console.log("Junk courses and related data removed successfully.");
            db.close();
        });
    });
});
