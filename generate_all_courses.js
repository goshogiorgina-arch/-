const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        process.exit(1);
    }
});

// Добавяме таймаут, ако базата е заключена
db.configure('busyTimeout', 5000);

const subjects = [
    'Математика', 
    'Български език', 
    'Английски език', 
    'Биология', 
    'История', 
    'География', 
    'Физика', 
    'Химия', 
    'Информационни технологии', 
    'Философия', 
    'Психология'
];

db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    const stmt = db.prepare(`
        INSERT INTO courses (title, subject, grade, difficulty_level, is_published, created_at)
        SELECT ?, ?, ?, ?, 1, CURRENT_TIMESTAMP
        WHERE NOT EXISTS (
            SELECT 1 FROM courses WHERE title = ?
        )
    `);

    let addedCount = 0;
    let errors = 0;

    for (const subject of subjects) {
        for (let grade = 1; grade <= 12; grade++) {
            const title = `${subject} за ${grade}. клас`;
            let difficulty = 1;
            if (grade >= 4) difficulty = 2;
            if (grade >= 7) difficulty = 3;
            if (grade >= 10) difficulty = 4;
            
            stmt.run(title, subject, grade, difficulty, title, function(err) {
                if (err) {
                    console.error('Грешка при:', title, err.message);
                    errors++;
                } else if (this.changes > 0) {
                    addedCount++;
                }
            });
        }
    }

    stmt.finalize();

    db.run('COMMIT', (err) => {
        if (err) {
            console.error('Грешка при запис (Transaction):', err.message);
        } else {
            console.log(`ГОТОВО! Добавени са ${addedCount} нови курса (от общо 132). Грешки: ${errors}`);
            if (errors > 0 || addedCount === 0) {
                console.log('ВАЖНО: Ако виждате грешка SQLITE_BUSY или 0 добавени (а липсват), ПРОГРАМАТА DB Browser Е ЗАКЛЮЧИЛА БАЗАТА!');
                console.log('Моля, натиснете "Write Changes" в DB Browser, ЗАТВОРЕТЕ програмата и пуснете скрипта пак.');
            }
        }
        db.close();
    });
});
