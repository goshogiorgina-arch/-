const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

const sqls = [
    "ALTER TABLE users ADD COLUMN last_sign_in_at DATETIME",
    "ALTER TABLE quiz_history ADD COLUMN manual_topic TEXT",
    "ALTER TABLE quiz_history ADD COLUMN manual_course TEXT"
];

db.serialize(() => {
    sqls.forEach(sql => {
        db.run(sql, (err) => {
            if (err) {
                if (err.message.includes('duplicate column name')) {
                    console.log(`Column already exists: ${sql.split('ADD COLUMN ')[1]}`);
                } else {
                    console.error(`Error running SQL: ${sql}`, err.message);
                }
            } else {
                console.log(`Successfully run: ${sql}`);
            }
        });
    });
});

db.close();
