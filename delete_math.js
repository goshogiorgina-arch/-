const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('D:/DPlubcho/antigravity.db');

db.serialize(() => {
    // Delete courses under the subject "Math"
    db.run("DELETE FROM courses WHERE subject = 'Math'", function(err) {
        if (err) {
            console.error('Error deleting courses:', err.message);
        } else {
            console.log(`Deleted ${this.changes} course(s) with subject 'Math'.`);
        }
    });

    // Also delete any orphaned topics/quizzes just in case
    db.run(`DELETE FROM course_topics WHERE course_id IN (183, 185)`, function(err) {
        if (!err && this.changes > 0) console.log(`Deleted ${this.changes} topics.`);
    });
    db.run(`DELETE FROM quizzes WHERE course_id IN (183, 185)`, function(err) {
        if (!err && this.changes > 0) console.log(`Deleted ${this.changes} quizzes.`);
    });
});

db.close((err) => {
    if (err) console.error(err.message);
    else console.log('Done cleaning up Math courses.');
});
