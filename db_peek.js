const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    console.log('--- TABLES ---');
    db.all("SELECT name FROM sqlite_master WHERE type='table'", [], (err, tables) => {
        if (err) {
            console.error(err);
            return;
        }
        tables.forEach(table => {
            console.log(`\nTable: ${table.name}`);
            db.all(`PRAGMA table_info(${table.name})`, [], (err, columns) => {
                if (err) return;
                console.log('Columns:', columns.map(c => `${c.name} (${c.type})`).join(', '));
            });
            db.all(`SELECT COUNT(*) as count FROM ${table.name}`, [], (err, result) => {
                if (err) return;
                console.log(`Count: ${result[0].count}`);
            });
            db.all(`SELECT * FROM ${table.name} LIMIT 3`, [], (err, rows) => {
                if (err) return;
                if (rows.length > 0) {
                    console.log('Sample Data (First 3 rows):');
                    console.log(JSON.stringify(rows, null, 2));
                } else {
                    console.log('Sample Data: (Empty Table)');
                }
            });
        });
    });
});
