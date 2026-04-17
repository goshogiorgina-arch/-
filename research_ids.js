const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

const queries = [
    { name: 'Courses', sql: "SELECT id, title, subject FROM courses WHERE title LIKE '%гражданско%' OR title LIKE '%природни%' OR subject LIKE '%гражданско%' OR subject LIKE '%природни%'" },
];

db.serialize(() => {
    db.all(queries[0].sql, [], (err, rows) => {
        if (err) {
            console.error('Error fetching courses:', err.message);
            return;
        }

        console.log('--- FOUND COURSES ---');
        console.log(JSON.stringify(rows, null, 2));

        if (rows.length === 0) {
            console.log('No courses found matching the criteria.');
            db.close();
            return;
        }

        const courseIds = rows.map(r => r.id);
        
        db.all(`SELECT id, course_id, title FROM course_topics WHERE course_id IN (${courseIds.join(',')})`, [], (err, topics) => {
            console.log('\n--- FOUND TOPICS ---');
            console.log(JSON.stringify(topics, null, 2));

            db.all(`SELECT id, course_id, title FROM quizzes WHERE course_id IN (${courseIds.join(',')})`, [], (err, quizzes) => {
                console.log('\n--- FOUND QUIZZES ---');
                console.log(JSON.stringify(quizzes, null, 2));

                const quizIds = quizzes.map(q => `'${q.id}'`);
                if (quizIds.length > 0) {
                    db.all(`SELECT id, quiz_id, SUBSTR(question_text, 1, 50) as snippet FROM questions WHERE quiz_id IN (${quizIds.join(',')})`, [], (err, questions) => {
                        console.log('\n--- FOUND QUESTIONS (Samples) ---');
                        console.log(JSON.stringify(questions, null, 2));
                        db.close();
                    });
                } else {
                    console.log('\nNo quizzes found for these courses.');
                    db.close();
                }
            });
        });
    });
});
