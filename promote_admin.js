const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

const email = process.argv[2];

if (!email) {
    console.log('Please provide an email: node promote_admin.js email@example.com');
    process.exit(1);
}

db.run("UPDATE users SET role = 'admin' WHERE email = ?", [email], function(err) {
    if (err) {
        console.error('Error:', err.message);
    } else if (this.changes === 0) {
        console.log('User not found.');
    } else {
        console.log(`Successfully promoted ${email} to admin.`);
    }
    db.close();
});
