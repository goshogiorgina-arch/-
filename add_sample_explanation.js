const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

const explanation = "За да намерите пресечните точки с оста Ox, трябва да решите квадратното уравнение x^2 - 5x + 6 = 0 чрез разлагане на (x-2)(x-3)=0 или чрез дискриминанта.";

db.run("UPDATE questions SET explanation = ? WHERE id = 148", [explanation], function(err) {
    if (err) {
        console.error(err.message);
    } else {
        console.log(`Променени редове: ${this.changes}. Обяснението е добавено към въпрос ID 148.`);
    }
    db.close();
});
