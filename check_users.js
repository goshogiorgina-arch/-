const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

console.log("Checking users table content...");
db.all("SELECT id, email, role, school, class_level, class_section FROM users", [], (err, rows) => {
    if (err) {
        console.error("Error fetching users:", err.message);
    } else {
        console.log(`Found ${rows.length} users:`);
        rows.forEach(r => {
            console.log(`- ${r.email} | Role: ${r.role} | School: "${r.school}" | Class: ${r.class_level}-${r.class_section}`);
        });
    }
    db.close();
});
