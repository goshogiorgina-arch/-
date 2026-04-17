const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('antigravity.db');

db.serialize(() => {
    console.log('--- ALL USERS ---');
    db.all('SELECT id, email, full_name, role, school FROM users', (err, rows) => {
        if (err) {
            console.error('Error fetching users:', err);
        } else {
            console.log(JSON.stringify(rows, null, 2));
        }
        db.close();
    });
});
