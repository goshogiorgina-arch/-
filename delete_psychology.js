const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('antigravity.db');
db.run("DELETE FROM courses WHERE subject = 'Психология'", (err) => {
    if (err) console.error(err);
    else console.log('Курсовете по Психология са изтрити окончателно от базата данни!');
});
