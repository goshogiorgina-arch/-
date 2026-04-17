const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('D:/DPlubcho/antigravity.db');
db.all("SELECT id, subject, title FROM courses WHERE subject = 'Math'", [], (err, rows) => {
    if (err) { console.error(err); process.exit(1); }
    console.log(JSON.stringify(rows));
    db.close();
});
