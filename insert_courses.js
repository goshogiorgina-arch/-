const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
        return;
    }
    console.log('Connected to the SQLite database.');

    const coursesToInsert = [
        { id: 3, title: 'Математика за 6. клас', description: null, subject: 'Математика', grade: 6, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 4, title: 'Математика за 7. клас', description: null, subject: 'Математика', grade: 7, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 5, title: 'Математика за 8. клас', description: null, subject: 'Математика', grade: 8, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 6, title: 'Математика за 9. клас', description: null, subject: 'Математика', grade: 9, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 7, title: 'Математика за 10. клас', description: null, subject: 'Математика', grade: 10, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 8, title: 'Математика за 4. клас', description: null, subject: 'Математика', grade: 4, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 9, title: 'Математика за 12. клас', description: null, subject: 'Математика', grade: 12, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 22, title: 'Чужди езици за 1. клас', description: null, subject: 'Чужди езици', grade: 1, difficulty_level: 1, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 23, title: 'Чужди езици за 2. клас', description: null, subject: 'Чужди езици', grade: 2, difficulty_level: 1, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 24, title: 'Чужди езици за 3. клас', description: null, subject: 'Чужди езици', grade: 3, difficulty_level: 1, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 25, title: 'Чужди езици за 4. клас', description: null, subject: 'Чужди езици', grade: 4, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 26, title: 'Чужди езици за 5. клас', description: null, subject: 'Чужди езици', grade: 5, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 27, title: 'Чужди езици за 6. клас', description: null, subject: 'Чужди езици', grade: 6, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 28, title: 'Чужди езици за 7. клас', description: null, subject: 'Чужди езици', grade: 7, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 29, title: 'Чужди езици за 8. клас', description: null, subject: 'Чужди езици', grade: 8, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 30, title: 'Чужди езици за 9. клас', description: null, subject: 'Чужди езици', grade: 9, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 31, title: 'Чужди езици за 10. клас', description: null, subject: 'Чужди езици', grade: 10, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 32, title: 'Чужди езици за 11. клас', description: null, subject: 'Чужди езици', grade: 11, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 33, title: 'Чужди езици за 12. клас', description: null, subject: 'Чужди езици', grade: 12, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 36, title: 'Математика за 11. клас', description: null, subject: 'Математика', grade: 11, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 38, title: 'Химия за 7. клас', description: null, subject: 'Химия', grade: 7, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 39, title: 'Химия за 8. клас', description: null, subject: 'Химия', grade: 8, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 40, title: 'Химия за 9. клас', description: null, subject: 'Химия', grade: 9, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 41, title: 'Химия за 10. клас', description: null, subject: 'Химия', grade: 10, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 42, title: 'Химия за 11. клас', description: null, subject: 'Химия', grade: 11, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 43, title: 'Химия за 12. клас', description: null, subject: 'Химия', grade: 12, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 44, title: 'Биология за 5. клас', description: null, subject: 'Биология', grade: 5, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 45, title: 'Биология за 6. клас', description: null, subject: 'Биология', grade: 6, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 46, title: 'Биология за 7. клас', description: null, subject: 'Биология', grade: 7, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 47, title: 'Биология за 8. клас', description: null, subject: 'Биология', grade: 8, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 48, title: 'Биология за 9. клас', description: null, subject: 'Биология', grade: 9, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 49, title: 'Биология за 10. клас', description: null, subject: 'Биология', grade: 10, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 50, title: 'Математика за 3. клас', description: null, subject: 'Математика', grade: 3, difficulty_level: 1, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 51, title: 'Биология за 12. клас', description: null, subject: 'Биология', grade: 12, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 52, title: 'Физика за 6. клас', description: null, subject: 'Физика', grade: 6, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 53, title: 'Физика за 7. клас', description: null, subject: 'Физика', grade: 7, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 54, title: 'Физика за 8. клас', description: null, subject: 'Физика', grade: 8, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 55, title: 'Физика за 9. клас', description: null, subject: 'Физика', grade: 9, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 56, title: 'Математика за 5. клас', description: null, subject: 'Математика', grade: 5, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 57, title: 'Физика за 11. клас', description: null, subject: 'Физика', grade: 11, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 58, title: 'Физика за 12. клас', description: null, subject: 'Физика', grade: 12, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 59, title: 'История за 5. клас', description: null, subject: 'История', grade: 5, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 60, title: 'История за 6. клас', description: null, subject: 'История', grade: 6, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 61, title: 'История за 7. клас', description: null, subject: 'История', grade: 7, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 62, title: 'История за 8. клас', description: null, subject: 'История', grade: 8, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 63, title: 'История за 9. клас', description: null, subject: 'История', grade: 9, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 64, title: 'История за 10. клас', description: null, subject: 'История', grade: 10, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 65, title: 'История за 11. клас', description: null, subject: 'История', grade: 11, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 66, title: 'История за 12. клас', description: null, subject: 'История', grade: 12, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 67, title: 'География за 5. клас', description: null, subject: 'География', grade: 5, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 68, title: 'География за 6. клас', description: null, subject: 'География', grade: 6, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 69, title: 'География за 7. клас', description: null, subject: 'География', grade: 7, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 70, title: 'География за 8. клас', description: null, subject: 'География', grade: 8, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 72, title: 'География за 10. клас', description: null, subject: 'География', grade: 10, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 73, title: 'География за 11. клас', description: null, subject: 'География', grade: 11, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 74, title: 'География за 12. клас', description: null, subject: 'География', grade: 12, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 75, title: 'Информационни технологии за 5. клас', description: null, subject: 'Информационни технологии', grade: 5, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 76, title: 'Информационни технологии за 6. клас', description: null, subject: 'Информационни технологии', grade: 6, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 77, title: 'Информационни технологии за 7. клас', description: null, subject: 'Информационни технологии', grade: 7, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 78, title: 'Информационни технологии за 8. клас', description: null, subject: 'Информационни технологии', grade: 8, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 79, title: 'Информационни технологии за 9. клас', description: null, subject: 'Информационни технологии', grade: 9, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 80, title: 'Информационни технологии за 10. клас', description: null, subject: 'Информационни технологии', grade: 10, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 81, title: 'Информационни технологии за 11. клас', description: null, subject: 'Информационни технологии', grade: 11, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 82, title: 'Информационни технологии за 12. клас', description: null, subject: 'Информационни технологии', grade: 12, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 91, title: 'Философия за 9. клас', description: null, subject: 'Философия', grade: 9, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 92, title: 'Философия за 10. клас', description: null, subject: 'Философия', grade: 10, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 93, title: 'Философия за 11. клас', description: null, subject: 'Философия', grade: 11, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 94, title: 'Философия за 12. клас', description: null, subject: 'Философия', grade: 12, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 95, title: 'Физика за 10. клас', description: null, subject: 'Физика', grade: 10, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 96, title: 'География за 9. клас', description: null, subject: 'География', grade: 9, difficulty_level: 3, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
        { id: 97, title: 'Биология за 11. клас', description: null, subject: 'Биология', grade: 11, difficulty_level: 4, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' }
    ];

    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        const stmt = db.prepare(`
            INSERT OR IGNORE INTO courses (id, title, description, subject, grade, difficulty_level, is_published, image_url, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const c of coursesToInsert) {
            stmt.run(c.id, c.title, c.description, c.subject, c.grade, c.difficulty_level, c.is_published, c.image_url, c.created_at);
        }

        stmt.finalize();

        // Also add logic to insert missing class 1 and 2 courses since user requested it potentially
        const extraCourses = [
            { id: 1, title: 'Въведение в JavaScript', description: 'Основи на програмирането.', subject: 'Информационни технологии', grade: 10, difficulty_level: 1, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' },
            { id: 2, title: 'Български език за 7. клас', description: 'Граматика, Литература и Правопис. Подготовка за НВО.', subject: 'Български език', grade: 7, difficulty_level: 2, is_published: 1, image_url: null, created_at: '2026-02-24 10:39:58' }
        ];

        const stmt2 = db.prepare(`
            INSERT OR IGNORE INTO courses (id, title, description, subject, grade, difficulty_level, is_published, image_url, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const c of extraCourses) {
            stmt2.run(c.id, c.title, c.description, c.subject, c.grade, c.difficulty_level, c.is_published, c.image_url, c.created_at);
        }

        stmt2.finalize();

        db.run('COMMIT', (err) => {
            if (err) {
                console.error('Failed to commit', err);
            } else {
                console.log('Successfully inserted courses!');
            }
            db.close();
        });
    });
});
