const Database = require('better-sqlite3');
const db = new Database('antigravity.db');

try {
    const info = db.prepare(`DELETE FROM courses WHERE subject IS NULL OR TRIM(subject) = '' OR subject = 'null'`).run();
    console.log(`Успешно изтрити ${info.changes} курса без предмет/заглавие.`);
} catch (error) {
    console.error('Грешка при изтриване:', error);
} finally {
    db.close();
}
