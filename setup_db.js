const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) { console.error('DB Error:', err.message); process.exit(1); }
    console.log('Connected to antigravity.db');
});

// All subjects and their topics per grade
const SUBJECTS = {
    'Математика': {
        grades: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        topics: ['Числа и операции', 'Геометрия', 'Измервания', 'Задачи с думи', 'Дроби', 'Уравнения', 'Функции', 'Вероятности']
    },
    'Чужди езици': {
        grades: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        topics: ['Лексика', 'Граматика', 'Четене', 'Писане', 'Слушане и говорене']
    },
    'Природни науки': {
        grades: [1, 2, 3, 4],
        topics: ['Жива природа', 'Нежива природа', 'Човекът', 'Грижа за природата', 'Животни и растения']
    },
    'Химия': {
        grades: [7, 8, 9, 10, 11, 12],
        topics: ['Атоми и молекули', 'Химични реакции', 'Разтвори', 'Органична химия', 'Периодична система', 'Електрохимия']
    },
    'Биология': {
        grades: [5, 6, 7, 8, 9, 10, 11, 12],
        topics: ['Клетка и тъкани', 'Растения', 'Животни', 'Човешко тяло', 'Екология', 'Еволюция', 'Генетика']
    },
    'Физика': {
        grades: [6, 7, 8, 9, 10, 11, 12],
        topics: ['Механика', 'Топлинни явления', 'Електричество', 'Оптика', 'Ядерна физика', 'Вълни и трептения']
    },
    'История': {
        grades: [5, 6, 7, 8, 9, 10, 11, 12],
        topics: ['Праистория', 'Античност', 'Средновековие', 'Ново време', 'Нова история', 'Съвременна история', 'История на България']
    },
    'География': {
        grades: [5, 6, 7, 8, 9, 10, 11, 12],
        topics: ['Картография', 'Физическа география', 'Климат', 'Население и селища', 'Стопанство', 'География на България']
    },
    'Информационни технологии': {
        grades: [5, 6, 7, 8, 9, 10, 11, 12],
        topics: ['Основи на компютъра', 'Текстообработка', 'Електронни таблици', 'Интернет и мрежи', 'Програмиране', 'Бази данни', 'Уеб дизайн']
    },
    'Гражданско образование': {
        grades: [5, 6, 7, 8, 9, 10, 11, 12],
        topics: ['Права и задължения', 'Демокрация', 'Конституция', 'Европейски съюз', 'Глобални проблеми']
    },
    'Философия': {
        grades: [9, 10, 11, 12],
        topics: ['Логика', 'Етика', 'Философия на познанието', 'Социална философия', 'Метафизика']
    }
};

db.serialize(() => {
    // Create tables
    db.run(`CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        subject TEXT NOT NULL,
        grade INTEGER,
        difficulty_level INTEGER DEFAULT 1,
        is_published INTEGER DEFAULT 1,
        image_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => { if (err) console.error('courses table:', err.message); else console.log('✓ courses table ready'); });

    db.run(`CREATE TABLE IF NOT EXISTS course_topics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        course_id INTEGER,
        title TEXT,
        has_quiz INTEGER DEFAULT 0,
        quiz_id TEXT
    )`, (err) => { if (err) console.error('course_topics table:', err.message); else console.log('✓ course_topics table ready'); });

    db.run(`CREATE TABLE IF NOT EXISTS quizzes (
        id TEXT PRIMARY KEY,
        course_id INTEGER,
        title TEXT NOT NULL,
        topic TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => { if (err) console.error('quizzes table:', err.message); else console.log('✓ quizzes table ready'); });

    db.run(`CREATE TABLE IF NOT EXISTS questions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quiz_id TEXT,
        question_text TEXT NOT NULL,
        type TEXT DEFAULT 'multiple_choice',
        options TEXT,
        correct_index INTEGER,
        keywords TEXT,
        explanation TEXT,
        points INTEGER DEFAULT 2,
        xp INTEGER DEFAULT 5,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => { if (err) console.error('questions table:', err.message); else console.log('✓ questions table ready'); });

    // Wait for tables to be created then seed
    setTimeout(() => {
        db.get('SELECT COUNT(*) as count FROM courses', (err, row) => {
            if (err) { console.error('Count error:', err.message); return; }
            if (row.count > 0) {
                console.log(`\n✓ Database already has ${row.count} courses. Skipping seed.`);
                console.log('Done! Restart the server to apply changes.');
                db.close();
                return;
            }

            console.log('\nSeeding courses...');
            let total = 0;

            Object.entries(SUBJECTS).forEach(([subject, data]) => {
                data.grades.forEach(grade => {
                    const title = `${subject} за ${grade}. клас`;
                    const difficulty = Math.min(Math.ceil(grade / 3), 4);
                    db.run(
                        `INSERT INTO courses (title, subject, grade, difficulty_level, is_published) VALUES (?, ?, ?, ?, 1)`,
                        [title, subject, grade, difficulty],
                        function (err) {
                            if (err) { console.error('Insert error:', err.message); return; }
                            const courseId = this.lastID;
                            total++;

                            // Insert topics for this course (first 5)
                            const topics = data.topics.slice(0, 5);
                            topics.forEach(topic => {
                                db.run(
                                    `INSERT INTO course_topics (course_id, title, has_quiz, quiz_id) VALUES (?, ?, 0, NULL)`,
                                    [courseId, topic]
                                );
                            });
                        }
                    );
                });
            });

            setTimeout(() => {
                db.get('SELECT COUNT(*) as count FROM courses', (err, row) => {
                    console.log(`\n✅ Done! Inserted ${row ? row.count : total} courses.`);
                    console.log('📌 Now restart the server: Ctrl+C → node server.js');
                    db.close();
                });
            }, 1000);
        });
    }, 500);
});
