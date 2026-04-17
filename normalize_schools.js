const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('antigravity.db');

db.serialize(() => {
    console.log('--- USERS SCHOOLS ---');
    db.all('SELECT id, email, full_name, role, school FROM users', (err, rows) => {
        if (err) {
            console.error('Error:', err);
            return;
        }
        rows.forEach(u => {
            console.log(`ID: ${u.id} | Name: ${u.full_name} | Role: ${u.role} | School: [${u.school}]`);
        });
        
        // Let's normalize everything to be sure
        console.log('Normalizing school names...');
        db.run("UPDATE users SET school = TRIM(school) WHERE school IS NOT NULL", (err) => {
            if (err) console.error('Update error:', err);
            else console.log('Normalization complete.');
            db.close();
        });
    });
});
