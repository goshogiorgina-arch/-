const db = require('better-sqlite3')('antigravity.db');

const empty = db.prepare(`
  SELECT id, title, subject 
  FROM courses 
  WHERE subject IS NULL OR TRIM(subject) = '' OR title IS NULL OR TRIM(title) = ''
`).all();

const all = db.prepare(`SELECT id, title, subject FROM courses ORDER BY id`).all();

console.log('=== ВСИЧКИ КУРСОВЕ ===');
all.forEach(c => {
  const flag = (!c.subject || !c.title) ? ' <<<< НЕНУЖЕН' : '';
  console.log(`ID=${c.id} title="${c.title}" subject="${c.subject}"${flag}`);
});

console.log('\n=== НАМЕРЕНИ ЗАПИСИ БЕЗ ПРЕДМЕТ/ЗАГЛАВИЕ ===');
console.log(JSON.stringify(empty, null, 2));

db.close();
