const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

function queryAll(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

async function exportToJson() {
    console.log('--- EXPORTING DATABASE TO JSON ---');
    const data = {
        courses: await queryAll('SELECT * FROM courses'),
        course_topics: await queryAll('SELECT * FROM course_topics'),
        quizzes: await queryAll('SELECT * FROM quizzes'),
        questions: (await queryAll('SELECT * FROM questions')).map(q => ({
            ...q,
            options: JSON.parse(q.options || '[]')
        }))
    };

    fs.writeFileSync('database_content.json', JSON.stringify(data, null, 2), 'utf8');
    console.log('SUCCESS: Generated database_content.json');
    db.close();
}

exportToJson();
