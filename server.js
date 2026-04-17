const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const compression = require('compression');
const fs = require('fs');

const app = express();
const PORT = 3001;

// Middleware
app.use(compression()); // gzip — ~70% по-малък трансфер
app.use(cors());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    if (Object.keys(req.body).length > 0) {
        console.log('Body:', JSON.stringify(req.body, null, 2));
    }
    next();
});

// Admin Check Middleware
const checkAdmin = (req, res, next) => {
    const userId = req.headers['x-user-id'] || req.query.user_id || req.body.user_id;
    if (!userId) return res.status(401).json({ error: 'User ID required' });

    db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ error: 'Административни права са необходими' });
        }
        req.isAdmin = true;
        next();
    });
};

// Teacher or Admin Check Middleware
const checkTeacherOrAdmin = (req, res, next) => {
    const userId = req.headers['x-user-id'] || req.query.user_id || req.body.user_id;
    if (!userId) return res.status(401).json({ error: 'User ID required' });

    db.get('SELECT role FROM users WHERE id = ?', [userId], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user || (user.role !== 'admin' && user.role !== 'teacher')) {
            return res.status(403).json({ error: 'Преподавателски или административни права са необходими' });
        }
        req.userId = userId; // Attach User ID for ownership checks
        req.isAdmin = (user.role === 'admin');
        req.isTeacher = (user.role === 'teacher');
        next();
    });
};

// Статични файлове (assets) с кеш headers
app.use('/assets', express.static(path.join(__dirname, 'assets'), {
    maxAge: '1d',
    setHeaders: (res, filePath) => {
        if (/\.(png|jpg|jpeg|svg|webp|ico)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=604800');
        }
        if (/\.(js|css)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=86400, must-revalidate');
        }
    }
}));

// Обслужване на основните HTML страници
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/index.html', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/auth.html', (req, res) => res.sendFile(path.join(__dirname, 'auth.html')));

// Logging Middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Ping endpoint for connectivity check
app.get('/api/ping', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});


// Database connection
const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        // Ensure tables exist
        db.serialize(() => {
            db.run(`CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT,
                full_name TEXT,
                role TEXT DEFAULT 'student',
                xp INTEGER DEFAULT 0,
                level INTEGER DEFAULT 1,
                avatar_url TEXT,
                school TEXT,
                class_level INTEGER,
                class_section TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_sign_in_at DATETIME
            )`);

            db.run(`CREATE TABLE IF NOT EXISTS quiz_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT,
                quiz_id TEXT,
                score TEXT NOT NULL,
                grade REAL NOT NULL,
                xp_earned INTEGER DEFAULT 0,
                manual_topic TEXT,
                manual_course TEXT,
                completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )`);

            db.run(`CREATE TABLE IF NOT EXISTS student_grades (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT,
                teacher_id TEXT,
                grade REAL NOT NULL,
                subject TEXT,
                comment TEXT,
                term_type INTEGER, -- 1: 1st Term, 2: 2nd Term, 3: Annual, NULL: Regular
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE SET NULL
            )`);

            // Core App Tables
            db.run(`CREATE TABLE IF NOT EXISTS courses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                subject TEXT NOT NULL,
                grade INTEGER,
                difficulty_level INTEGER DEFAULT 1,
                is_published INTEGER DEFAULT 1,
                image_url TEXT,
                created_by TEXT,
                lesson_content TEXT,
                video_url TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);

            db.run(`CREATE TABLE IF NOT EXISTS course_topics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                course_id INTEGER,
                title TEXT,
                topic TEXT,
                has_quiz INTEGER DEFAULT 0,
                quiz_id TEXT
            )`);

            db.run(`CREATE TABLE IF NOT EXISTS quizzes (
                id TEXT PRIMARY KEY,
                course_id INTEGER,
                title TEXT NOT NULL,
                topic TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);

            db.run(`CREATE TABLE IF NOT EXISTS questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                quiz_id TEXT,
                question_text TEXT NOT NULL,
                type TEXT DEFAULT 'multiple_choice',
                options TEXT,
                correct_index TEXT,
                keywords TEXT,
                explanation TEXT,
                points INTEGER DEFAULT 2,
                xp INTEGER DEFAULT 5,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);

            db.run(`CREATE TABLE IF NOT EXISTS achievements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                description TEXT,
                icon_url TEXT,
                badge_type TEXT
            )`);

            db.run(`CREATE TABLE IF NOT EXISTS user_achievements (
                user_id TEXT,
                achievement_id INTEGER,
                awarded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, achievement_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE
            )`);

            db.get('SELECT COUNT(*) as count FROM achievements', (err, row) => {
                if (!err && row.count === 0) {
                    const defaultBadges = [
                        ['Първи стъпки', 'Завърши своя първи тест.', '⭐', 'first_test'],
                        ['Безгрешен', 'Изкарай пълно 6.00 на тест.', '🏆', 'perfect_score'],
                        ['Упорит ученик', 'Направи 5 теста.', '🔥', 'five_tests']
                    ];
                    const stmt = db.prepare('INSERT INTO achievements (name, description, icon_url, badge_type) VALUES (?, ?, ?, ?)');
                    defaultBadges.forEach(badge => stmt.run(badge));
                    stmt.finalize();
                }
            });

            // Ensure new columns exist (Migration)
            db.run("ALTER TABLE users ADD COLUMN last_sign_in_at DATETIME", (err) => { });
            db.run("ALTER TABLE users ADD COLUMN school TEXT", (err) => { });
            db.run("ALTER TABLE users ADD COLUMN class_level INTEGER", (err) => { });
            db.run("ALTER TABLE users ADD COLUMN class_section TEXT", (err) => { });
            db.run("ALTER TABLE quiz_history ADD COLUMN manual_topic TEXT", (err) => { });
            db.run("ALTER TABLE quiz_history ADD COLUMN manual_course TEXT", (err) => { });
            db.run("ALTER TABLE courses ADD COLUMN created_by TEXT", (err) => { });
            db.run("ALTER TABLE courses ADD COLUMN lesson_content TEXT", (err) => { });
            db.run("ALTER TABLE courses ADD COLUMN video_url TEXT", (err) => { });
            db.run("ALTER TABLE courses ADD COLUMN is_published INTEGER DEFAULT 1", (err) => { });
            db.run("ALTER TABLE courses ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP", (err) => { });
            db.run("ALTER TABLE courses ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP", (err) => { });
            db.run("ALTER TABLE student_grades ADD COLUMN term_type INTEGER", (err) => { });
            db.run("ALTER TABLE course_topics ADD COLUMN topic TEXT", (err) => { });
            db.run("ALTER TABLE questions ADD COLUMN difficulty INTEGER DEFAULT 1", (err) => { });
            console.log('Schema sync check completed.');
        });
    }
});

// API Endpoints

// 1. Get all courses
// 2.3 Get all courses (Admin only, includes unpublished)
app.get('/api/admin/courses', checkTeacherOrAdmin, (req, res) => {
    const sql = `
        SELECT c.*, COUNT(q.id) as topic_count 
        FROM courses c 
        LEFT JOIN course_topics q ON c.id = q.course_id 
        GROUP BY c.id
        ORDER BY c.grade ASC, c.subject ASC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/courses', (req, res) => {
    console.log('GET /api/courses - Fetching all courses');
    const sql = `
        SELECT c.*, COUNT(t.id) as topic_count 
        FROM courses c
        LEFT JOIN course_topics t ON c.id = t.course_id
        WHERE c.is_published = 1
        GROUP BY c.id
        ORDER BY c.grade, c.title
    `;
    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error('Error:', err.message);
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// 1.2 Find course by title
app.get('/api/courses/search', (req, res) => {
    const title = req.query.title?.trim();
    if (!title) return res.status(400).json({ error: 'Title required' });

    console.log(`[SEARCH] Query: "${title}"`);

    function normalize(str) {
        if (!str) return '';
        const map = {
            '\u0430': 'a', '\u0431': 'b', '\u0432': 'v', '\u0433': 'g', '\u0434': 'd',
            '\u0435': 'e', '\u0436': 'zh', '\u0437': 'z', '\u0438': 'i', '\u0439': 'y',
            '\u043a': 'k', '\u043b': 'l', '\u043c': 'm', '\u043d': 'n', '\u043e': 'o',
            '\u043f': 'p', '\u0440': 'r', '\u0441': 's', '\u0442': 't', '\u0443': 'u',
            '\u0444': 'f', '\u0445': 'h', '\u0446': 'ts', '\u0447': 'ch', '\u0448': 'sh',
            '\u0449': 'sht', '\u044a': 'u', '\u044c': 'y', '\u044e': 'yu', '\u044f': 'ya'
        };
        let n = str.toLowerCase().replace(/[\s\.\-\,]/g, '');
        let result = '';
        for (let char of n) { result += map[char] || char; }
        return result;
    }

    const searchTitle = normalize(title);

    db.all('SELECT * FROM courses WHERE is_published = 1', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        const match = rows.find(r => {
            const dbTitle = normalize(r.title);
            return dbTitle === searchTitle || dbTitle.includes(searchTitle) || searchTitle.includes(dbTitle);
        });

        if (match) {
            console.log(`[SEARCH] Matched: ${match.title} (ID: ${match.id})`);
            res.json(match);
        } else {
            console.log(`[SEARCH] No match for: "${title}" (Translit: "${searchTitle}")`);
            res.json({ error: 'Course not found' });
        }
    });
});

// 1.05 Get single course by ID
app.get('/api/courses/:id', (req, res) => {
    const courseId = req.params.id;
    const sql = 'SELECT * FROM courses WHERE id = ?';
    db.get(sql, [courseId], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(row || { error: 'Course not found' });
    });
});

// 1.1 Get topics for a specific course
app.get('/api/courses/:id/topics', (req, res) => {
    const courseId = req.params.id;
    console.log(`GET /api/courses/${courseId}/topics - Fetching topics`);
    const sql = 'SELECT * FROM course_topics WHERE course_id = ? ORDER BY id ASC';
    db.all(sql, [courseId], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// 1.15 Get quizzes for a specific course
app.get('/api/courses/:id/quizzes', (req, res) => {
    const courseId = req.params.id;
    console.log(`GET /api/courses/${courseId}/quizzes - Fetching quizzes`);
    const sql = 'SELECT * FROM quizzes WHERE course_id = ?';
    db.all(sql, [courseId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// 2. Get quiz metadata
app.get('/api/quizzes/:id', (req, res) => {
    const quizId = req.params.id;
    console.log(`GET /api/quizzes/${quizId} - Fetching quiz metadata`);
    const sql = `
        SELECT q.*, c.title as course_title 
        FROM quizzes q
        LEFT JOIN courses c ON q.course_id = c.id
        WHERE q.id = ?
    `;
    db.get(sql, [quizId], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(row || { error: 'Quiz not found' });
    });
});

// 2.1 Get questions for a specific quiz
app.get('/api/quizzes/:id/questions', (req, res) => {
    const quizId = req.params.id;
    console.log(`GET /api/quizzes/${quizId}/questions - Fetching questions`);
    const sql = 'SELECT * FROM questions WHERE quiz_id = ? ORDER BY RANDOM() LIMIT 10';
    db.all(sql, [quizId], (err, rows) => {
        if (err) {
            console.error('Error:', err.message);
            res.status(500).json({ error: err.message });
            return;
        }
        // In SQLite, options are stored as JSON string. Map database fields to code names.
        const questions = rows.map(q => {
            let parsedOptions = [];
            try {
                parsedOptions = q.options ? JSON.parse(q.options) : [];
            } catch (e) {
                console.error(`Грешка при четене на отговорите за въпрос ID ${q.id}:`, e.message);
                parsedOptions = ["(Грешка в изписването на отговорите в базата)"];
            }
            return {
                ...q,
                question: q.question_text, // Map question_text to question
                options: parsedOptions,
                correct: q.correct_index,  // Map correct_index to correct
                keywords: q.keywords ? q.keywords.split(',') : []
            };
        });
        res.json(questions);
    });
});

// 3. Save quiz progress
app.post('/api/progress', (req, res) => {
    const { user_id, quiz_id, score, grade, xp_earned, topic, course } = req.body;
    console.log(`POST /api/progress - Saving result for user ${user_id}: ${score} (Grade: ${grade})`);

    // Track last active as last_sign_in_at
    db.run("UPDATE users SET last_sign_in_at = CURRENT_TIMESTAMP WHERE id = ?", [user_id], (err) => {
        if (err) console.error('Error updating last_sign_in_at:', err.message);
    });

    const sql = `INSERT INTO quiz_history (user_id, quiz_id, score, grade, xp_earned, manual_topic, manual_course) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const params = [user_id, quiz_id || null, score, grade, xp_earned || 0, topic || null, course || null];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }

        const historyId = this.lastID;
        const target_user_id = user_id;
        const newBadgesAwarded = [];

        // Helper to check and award badge, returns promise with badge info if newly awarded
        const checkAndAwardBadge = (type) => {
            return new Promise((resolve) => {
                db.get('SELECT * FROM achievements WHERE badge_type = ?', [type], (err, badge) => {
                    if (err || !badge) return resolve(null);
                    
                    // Check if user already has it
                    db.get('SELECT 1 FROM user_achievements WHERE user_id = ? AND achievement_id = ?', [target_user_id, badge.id], (err2, exists) => {
                        if (err2 || exists) return resolve(null); // Already has it or error

                        db.run('INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)', [target_user_id, badge.id], (err3) => {
                            if (err3) return resolve(null);
                            resolve(badge);
                        });
                    });
                });
            });
        };

        const badgePromises = [];
        if (parseFloat(grade) >= 6.00) {
            badgePromises.push(checkAndAwardBadge('perfect_score'));
        }

        db.get('SELECT COUNT(*) as test_count FROM quiz_history WHERE user_id = ?', [target_user_id], async (err, row) => {
            if (!err) {
                if (row.test_count === 1) badgePromises.push(checkAndAwardBadge('first_test'));
                if (row.test_count === 5) badgePromises.push(checkAndAwardBadge('five_tests'));
            }

            const results = await Promise.all(badgePromises);
            const awardedBadges = results.filter(b => b !== null);
            
            res.json({ 
                message: 'Progress saved', 
                id: historyId,
                newBadges: awardedBadges
            });
        });
    });
});

// 5. Get quiz history for a specific user
const getQuizHistory = (req, res) => {
    const userId = req.params.id;
    console.log(`GET /api/history/${userId} - Fetching quiz history`);
    const sql = `
        SELECT h.*, 
               COALESCE(h.manual_topic, q.title) as quiz_title, 
               COALESCE(h.manual_course, c.title) as course_title,
               c.id as course_id,
               strftime('%Y-%m-%dT%H:%M:%SZ', h.completed_at) as timestamp
        FROM quiz_history h
        LEFT JOIN quizzes q ON h.quiz_id = q.id
        LEFT JOIN courses c ON q.course_id = c.id
        WHERE h.user_id = ?
        ORDER BY h.completed_at DESC
    `;
    db.all(sql, [userId], (err, rows) => {
        if (err) {
            console.error('Error fetching history:', err.message);
            res.status(500).json({ error: err.message });
            return;
        }

        // Resolve manual course titles to IDs for reliable navigation
        db.all('SELECT id, title FROM courses', [], (err2, courses) => {
            function normalize(str) {
                if (!str) return '';
                const map = {
                    '\u0430': 'a', '\u0431': 'b', '\u0432': 'v', '\u0433': 'g', '\u0434': 'd',
                    '\u0435': 'e', '\u0436': 'zh', '\u0437': 'z', '\u0438': 'i', '\u0439': 'y',
                    '\u043a': 'k', '\u043b': 'l', '\u043c': 'm', '\u043d': 'n', '\u043e': 'o',
                    '\u043f': 'p', '\u0440': 'r', '\u0441': 's', '\u0442': 't', '\u0443': 'u',
                    '\u0444': 'f', '\u0445': 'h', '\u0446': 'ts', '\u0447': 'ch', '\u0448': 'sh',
                    '\u0449': 'sht', '\u044a': 'u', '\u044c': 'y', '\u044e': 'yu', '\u044f': 'ya'
                };
                let n = str.toLowerCase().replace(/[\s\.\-\,]/g, '');
                let result = '';
                for (let char of n) { result += map[char] || char; }
                return result;
            }

            const processed = rows.map(h => {
                let topic = h.quiz_title;
                let course = h.course_title;
                let courseId = h.course_id;

                if (!topic && h.quiz_id && h.quiz_id.startsWith('gen:')) {
                    const parts = h.quiz_id.split(':');
                    if (parts.length >= 3) {
                        topic = parts[1];
                        course = parts[2];
                    }
                }

                if (!courseId && course && courses) {
                    const searchTitle = normalize(course);
                    const match = courses.find(c => normalize(c.title) === searchTitle);
                    if (match) courseId = match.id;
                }

                return {
                    ...h,
                    course_id: courseId,
                    quiz_title: topic || h.manual_topic || 'Тест',
                    course_title: course || h.manual_course || 'Курс'
                };
            });
            res.json(processed);
        });
    });
};

app.get('/api/history/:id', getQuizHistory);
app.get('/api/quiz-results/:id', getQuizHistory);

// 5.1 Get user metadata (Frontend compatibility)
app.get('/api/user-metadata/:id', (req, res) => {
    const userId = req.params.id;
    db.get('SELECT * FROM users WHERE id = ?', [userId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'User not found' });
        res.json(row);
    });
});

// 5.2 Get user badges
app.get('/api/users/:id/badges', (req, res) => {
    const userId = req.params.id;
    const sql = `
        SELECT a.name, a.description, a.icon_url, a.badge_type, ua.awarded_at 
        FROM user_achievements ua 
        JOIN achievements a ON ua.achievement_id = a.id 
        WHERE ua.user_id = ?
        ORDER BY ua.awarded_at DESC
    `;
    db.all(sql, [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// --- ADMIN ENDPOINTS ---

// 15. Save Curriculum and Quiz data to files (Admin)
app.post('/api/admin/save-content', (req, res) => {
    const { curriculumData, allQuizzes } = req.body;

    if (!curriculumData || !allQuizzes) {
        return res.status(400).json({ error: 'Missing curriculumData or allQuizzes' });
    }

    try {
        // Paths to the JS files
        const curriculumPath = path.join(__dirname, 'assets', 'js', 'curriculum-data.js');
        const quizzesPath = path.join(__dirname, 'assets', 'js', 'quizzes.js');

        // Prepare file content
        const curriculumContent = `// Auto-generated curriculum data\nwindow.curriculumData = ${JSON.stringify(curriculumData, null, 4)};`;
        const quizzesContent = `// Auto-generated quiz data\nwindow.allQuizzes = ${JSON.stringify(allQuizzes, null, 4)};`;

        // Write files
        fs.writeFileSync(curriculumPath, curriculumContent, 'utf8');
        fs.writeFileSync(quizzesPath, quizzesContent, 'utf8');

        console.log(`[ADMIN] Content saved successfully to files.`);
        res.json({ message: 'Content saved successfully' });
    } catch (err) {
        console.error('[ADMIN] Error saving content:', err.message);
        res.status(500).json({ error: 'Failed to save content to disk: ' + err.message });
    }
});

// 6. Get all users (Admin)
app.get('/api/users', checkAdmin, (req, res) => {
    console.log('GET /api/users - Fetching all users');
    const sql = 'SELECT * FROM users ORDER BY created_at DESC';
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// 6.1 Get all achievements (Admin)
app.get('/api/admin/achievements', checkAdmin, (req, res) => {
    db.all('SELECT * FROM achievements ORDER BY id DESC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// 6.2 Create new achievement (Admin)
app.post('/api/admin/achievements', checkAdmin, (req, res) => {
    const { name, description, icon_url, badge_type } = req.body;
    if (!name || !badge_type) return res.status(400).json({ error: 'Name and Badge Type are required' });

    const sql = 'INSERT INTO achievements (name, description, icon_url, badge_type) VALUES (?, ?, ?, ?)';
    db.run(sql, [name, description, icon_url, badge_type], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: 'Achievement created' });
    });
});

// 6.3 Update achievement (Admin)
app.put('/api/admin/achievements/:id', checkAdmin, (req, res) => {
    const id = req.params.id;
    const { name, description, icon_url, badge_type } = req.body;

    const sql = 'UPDATE achievements SET name = ?, description = ?, icon_url = ?, badge_type = ? WHERE id = ?';
    db.run(sql, [name, description, icon_url, badge_type, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Achievement updated' });
    });
});

// 6.4 Delete achievement (Admin)
app.delete('/api/admin/achievements/:id', checkAdmin, (req, res) => {
    const id = req.params.id;
    db.run('DELETE FROM achievements WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Achievement deleted' });
    });
});

// 6.4 Get students by school
app.get('/api/school-students', (req, res) => {
    const { school, class_level, class_section } = req.query;
    if (!school) return res.status(400).json({ error: 'School parameter required' });

    console.log(`GET /api/school-students - Fetching students for: ${school} (Class: ${class_level}, Section: ${class_section})`);

    let sql = `
        SELECT id, email, full_name, role, school, class_level, class_section, xp, level, avatar_url, created_at
        FROM users 
        WHERE LOWER(TRIM(school)) = LOWER(TRIM(?)) AND role IN ('student', 'teacher')
    `;
    const params = [school];

    if (class_level) {
        sql += ` AND class_level = ?`;
        params.push(class_level);
    }
    if (class_section) {
        sql += ` AND class_section = ?`;
        params.push(class_section);
    }

    sql += ` ORDER BY xp DESC`;

    db.all(sql, params, (err, rows) => {
        if (err) {
            console.error('Error fetching school students:', err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// 6.5 Sync User from Supabase
app.post('/api/sync-user', (req, res) => {
    const { id, email, full_name, role, school, class_level, class_section, xp, level, avatar_url } = req.body;
    if (!id) return res.status(400).json({ error: 'User ID is required' });

    console.log(`[SYNC] User: ${email} | Role: ${role} | School: "${school}" | XP: ${xp}`);

    // SQLite upsert
    const sql = `
        INSERT INTO users (id, email, full_name, role, school, class_level, class_section, xp, level, avatar_url, updated_at, last_sign_in_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT(id) DO UPDATE SET 
            email = excluded.email,
            full_name = excluded.full_name,
            role = excluded.role,
            school = excluded.school,
            class_level = excluded.class_level,
            class_section = excluded.class_section,
            xp = MAX(users.xp, excluded.xp),
            level = MAX(users.level, excluded.level),
            avatar_url = excluded.avatar_url,
            updated_at = CURRENT_TIMESTAMP,
            last_sign_in_at = CURRENT_TIMESTAMP
    `;
    db.run(sql, [id, email, full_name, role || 'student', school || null, class_level || null, class_section || null, xp || 0, level || 1, avatar_url || null], function (err) {
        if (err) {
            console.error('[SYNC] Error:', err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'User synced successfully' });
    });
});

// 7. Update user profile (Admin)
app.put('/api/users/:id', checkAdmin, (req, res) => {
    const userId = req.params.id;
    const { email, full_name, role } = req.body;
    console.log(`PUT /api/users/${userId} - Updating user`);
    const sql = `UPDATE users SET email = ?, full_name = ?, role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    db.run(sql, [email, full_name, role, userId], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'User updated successfully' });
    });
});

// 7.1 Delete user (Admin)
app.delete('/api/users/:id', checkAdmin, (req, res) => {
    const userId = req.params.id;
    console.log(`DELETE /api/users/${userId} - Deleting user`);
    const sql = 'DELETE FROM users WHERE id = ?';
    db.run(sql, [userId], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'User deleted' });
    });
});

// 8. Delete history entry (Admin)
app.delete('/api/history/:id', checkAdmin, (req, res) => {
    const historyId = req.params.id;
    console.log(`DELETE /api/history/${historyId} - Deleting history entry`);
    const sql = 'DELETE FROM quiz_history WHERE id = ?';
    db.run(sql, [historyId], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Entry deleted' });
    });
});

// 9. Update grade (Admin)
app.put('/api/history/:id', checkAdmin, (req, res) => {
    const historyId = req.params.id;
    const { grade, score } = req.body;
    console.log(`PUT /api/history/${historyId} - Updating grade`);
    const sql = 'UPDATE quiz_history SET grade = ?, score = ? WHERE id = ?';
    db.run(sql, [grade, score, historyId], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Grade updated' });
    });
});

// 10. Add new quiz
app.post('/api/quizzes', checkTeacherOrAdmin, (req, res) => {
    const { id, course_id, title, topic } = req.body;
    console.log(`POST /api/quizzes - Creating quiz: ${title}`);
    const sql = `INSERT INTO quizzes (id, course_id, title, topic) VALUES (?, ?, ?, ?)`;
    db.run(sql, [id, course_id, title, topic], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Quiz created', id });
    });
});

// 11. Add new question
app.post('/api/questions', checkTeacherOrAdmin, (req, res) => {
    const { quiz_id, question_text, options, correct_index, explanation, points, xp, difficulty } = req.body;
    console.log(`POST /api/questions - Adding question to quiz: ${quiz_id}`);
    const sql = `INSERT INTO questions (quiz_id, question_text, options, correct_index, explanation, points, xp, difficulty) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, [quiz_id, question_text, JSON.stringify(options), correct_index, explanation, points || 10, xp || 20, difficulty || 1], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Question added', id: this.lastID });
    });
});

// 12.1 Get courses created by a specific teacher
app.get('/api/my-courses', (req, res) => {
    const { user_id } = req.query;
    if (!user_id) return res.status(400).json({ error: 'user_id required' });
    console.log(`GET /api/my-courses - Fetching courses for teacher: ${user_id}`);
    const sql = `
        SELECT c.*, COUNT(q.id) as quiz_count
        FROM courses c
        LEFT JOIN quizzes q ON q.course_id = c.id
        WHERE c.created_by = ?
        GROUP BY c.id
        ORDER BY c.created_at DESC
    `;
    db.all(sql, [user_id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// --- ADMIN DB MANAGEMENT ENDPOINTS ---

app.get('/api/course-topics/:courseId', (req, res) => {
    db.all('SELECT * FROM course_topics WHERE course_id = ? ORDER BY id ASC', [req.params.courseId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/course-topics', checkTeacherOrAdmin, (req, res) => {
    const { course_id, title, topic } = req.body;
    db.run('INSERT INTO course_topics (course_id, title, topic) VALUES (?, ?, ?)', [course_id, title, topic], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

app.put('/api/course-topics/:id', checkTeacherOrAdmin, (req, res) => {
    const { title, topic } = req.body;
    db.run('UPDATE course_topics SET title = ?, topic = ? WHERE id = ?', [title, topic, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.delete('/api/course-topics/:id', checkTeacherOrAdmin, (req, res) => {
    db.run('DELETE FROM course_topics WHERE id = ?', [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.get('/api/quizzes/course/:courseId', (req, res) => {
    db.all('SELECT * FROM quizzes WHERE course_id = ?', [req.params.courseId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/questions-by-quiz/:quizId', (req, res) => {
    db.all('SELECT * FROM questions WHERE quiz_id = ?', [req.params.quizId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const questions = rows.map(q => {
            let parsedOptions = [];
            try { parsedOptions = q.options ? JSON.parse(q.options) : []; } catch (e) { }
            return { ...q, options: parsedOptions };
        });
        res.json(questions);
    });
});

app.put('/api/questions/:id', checkTeacherOrAdmin, (req, res) => {
    const { question_text, options, correct_index, explanation, points, xp, difficulty } = req.body;
    const sql = `UPDATE questions SET question_text = ?, options = ?, correct_index = ?, explanation = ?, points = ?, xp = ?, difficulty = ? WHERE id = ?`;
    db.run(sql, [question_text, JSON.stringify(options), correct_index, explanation, points || 10, xp || 20, difficulty || 1, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.delete('/api/questions/:id', checkTeacherOrAdmin, (req, res) => {
    db.run('DELETE FROM questions WHERE id = ?', [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// --- GRADING ENDPOINTS ---

// 11.2 Get all quiz results for a school (Teacher)
app.get('/api/quiz-results/all', (req, res) => {
    const { school } = req.query;
    if (!school) return res.status(400).json({ error: 'School parameter required' });

    console.log(`[QUIZ-RESULTS] Fetching all for school: ${school}`);
    const sql = `
        SELECT h.*, u.full_name as student_name
        FROM quiz_history h
        JOIN users u ON h.user_id = u.id
        WHERE LOWER(TRIM(u.school)) = LOWER(TRIM(?))
        ORDER BY h.completed_at DESC
    `;
    db.all(sql, [school], (err, rows) => {
        if (err) {
            console.error(`[QUIZ-RESULTS] Error: ${err.message}`);
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// 12. Get grades for a specific student (Alias included)
const getStudentManualGrades = (req, res) => {
    const studentId = req.params.studentId;

    if (studentId === 'all') {
        const { school } = req.query;
        if (!school) return res.status(400).json({ error: 'School required' });

        console.log(`[GRADES] Fetching all grades for school: ${school}`);
        const sql = `
            SELECT g.*, u.full_name as teacher_name, s.full_name as student_name
            FROM student_grades g
            LEFT JOIN users u ON g.teacher_id = u.id
            LEFT JOIN users s ON g.student_id = s.id
            WHERE LOWER(TRIM(s.school)) = LOWER(TRIM(?))
            ORDER BY g.created_at DESC
        `;
        db.all(sql, [school], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
        return;
    }

    console.log(`[GRADES] Fetching for student: ${studentId}`);
    const sql = `
        SELECT g.*, u.full_name as teacher_name, s.full_name as student_name
        FROM student_grades g
        LEFT JOIN users u ON g.teacher_id = u.id
        LEFT JOIN users s ON g.student_id = s.id
        WHERE g.student_id = ?
        ORDER BY g.created_at DESC
    `;
    db.all(sql, [studentId], (err, rows) => {
        if (err) {
            console.error(`[GRADES] Error: ${err.message}`);
            return res.status(500).json({ error: err.message });
        }
        console.log(`[GRADES] Found ${rows.length} grades for ${studentId}`);
        res.json(rows);
    });
};

app.get('/api/grades/:studentId', getStudentManualGrades);
app.get('/api/manual-grades/:studentId', getStudentManualGrades);

// 13. Add a manual grade
app.post('/api/grades', (req, res) => {
    const { student_id, teacher_id, grade, subject, comment, term_type } = req.body;
    console.log(`POST /api/grades - Adding grade for student: ${student_id}, Term: ${term_type}`);
    const sql = `INSERT INTO student_grades (student_id, teacher_id, grade, subject, comment, term_type) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(sql, [student_id, teacher_id, grade, subject, comment, term_type || null], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Grade added', id: this.lastID });
    });
});

// 14. Delete a manual grade
app.delete('/api/grades/:id', (req, res) => {
    const gradeId = req.params.id;
    const { teacher_id } = req.query; // Security: only the teacher (or admin) should delete
    console.log(`DELETE /api/grades/${gradeId} - Deleting grade`);

    // For now simple delete, later add permission check
    const sql = 'DELETE FROM student_grades WHERE id = ?';
    db.run(sql, [gradeId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Grade deleted' });
    });
});

// 12. Add new course (Admin only)
app.post('/api/courses', checkTeacherOrAdmin, (req, res) => {
    const { title, description, subject, grade, difficulty_level, image_url, created_by, lesson_content, video_url } = req.body;
    console.log(`POST /api/courses - Creating new course: ${title}`);
    const sql = `INSERT INTO courses (title, description, subject, grade, difficulty_level, image_url, is_published, created_by, lesson_content, video_url) 
                 VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`;
    db.run(sql, [title, description, subject, grade, difficulty_level, image_url, created_by || null, lesson_content || null, video_url || null], function (err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Course created', id: this.lastID });
    });
});

app.delete('/api/courses/:id', checkTeacherOrAdmin, (req, res) => {
    const courseId = req.params.id;
    const userId = req.userId;
    const isAdmin = req.isAdmin;

    console.log(`DELETE /api/courses/${courseId} - Access check for User ${userId}`);

    db.get('SELECT * FROM courses WHERE id = ?', [courseId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'Курсът не е намерен' });

        // OWNERSHIP CHECK: Only admins or the creator can delete
        if (!isAdmin && row.created_by !== userId) {
            console.log(`DELETE /api/courses/${courseId} - REJECTED (Creator: ${row.created_by}, Requester: ${userId})`);
            return res.status(403).json({ error: 'Само администратор или създателят на курса могат да го изтриват' });
        }

        console.log(`DELETE /api/courses/${courseId} - DELETION APPROVED`);

        // Delete related questions first
        db.all('SELECT id FROM quizzes WHERE course_id = ?', [courseId], (err, quizzes) => {
            if (err) return res.status(500).json({ error: err.message });

            if (quizzes.length > 0) {
                const quizIds = quizzes.map(q => q.id);
                const placeholders = quizIds.map(() => '?').join(',');
                db.run(`DELETE FROM questions WHERE quiz_id IN (${placeholders})`, quizIds, (err) => {
                    if (err) console.error("Error deleting questions:", err);
                    deleteCourseAndQuizzes();
                });
            } else {
                deleteCourseAndQuizzes();
            }
        });

        function deleteCourseAndQuizzes() {
            db.run('DELETE FROM quizzes WHERE course_id = ?', [courseId], (err) => {
                if (err) console.error("Error deleting quizzes:", err);

                db.run('DELETE FROM course_topics WHERE course_id = ?', [courseId], (err) => {
                    if (err) console.error("Error deleting course topics:", err);

                    db.run('DELETE FROM courses WHERE id = ?', [courseId], (err) => {
                        if (err) return res.status(500).json({ error: err.message });
                        res.json({ message: 'Курсът е изтрит успешно' });
                    });
                });
            });
        }
    });
});

// 12.5 Update course (Admin/Teacher)
app.put('/api/courses/:id', checkTeacherOrAdmin, (req, res) => {
    const courseId = req.params.id;
    const { title, description, subject, grade, difficulty_level, image_url, lesson_content, video_url, is_published } = req.body;

    console.log(`PUT /api/courses/${courseId} - Updating course: ${title}`);

    const sql = `UPDATE courses SET 
                    title = ?, 
                    description = ?, 
                    subject = ?, 
                    grade = ?, 
                    difficulty_level = ?, 
                    image_url = ?, 
                    lesson_content = ?, 
                    video_url = ?,
                    is_published = ?
                 WHERE id = ?`;

    const params = [
        title,
        description || null,
        subject,
        grade,
        difficulty_level || 1,
        image_url || null,
        lesson_content || null,
        video_url || null,
        (is_published === 0 || is_published === false || is_published === '0') ? 0 : 1,
        courseId
    ];

    db.run(sql, params, function (err) {
        if (err) {
            console.error('Error updating course:', err.message);
            res.status(500).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'Course not found' });
            return;
        }
        res.json({ message: 'Course updated successfully' });
    });
});

// 14. Course Topics CRUD
app.get('/api/course-topics/:courseId', (req, res) => {
    const { courseId } = req.params;
    db.all('SELECT * FROM course_topics WHERE course_id = ? ORDER BY id ASC', [courseId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/course-topics', checkTeacherOrAdmin, (req, res) => {
    const { course_id, title, topic } = req.body;
    const sql = `INSERT INTO course_topics (course_id, title, topic) VALUES (?, ?, ?)`;
    db.run(sql, [course_id, title, topic], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Topic added', id: this.lastID });
    });
});

app.put('/api/course-topics/:id', checkTeacherOrAdmin, (req, res) => {
    const { id } = req.params;
    const { title, topic } = req.body;
    const sql = `UPDATE course_topics SET title = ?, topic = ? WHERE id = ?`;
    db.run(sql, [title, topic, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Topic updated' });
    });
});

app.delete('/api/course-topics/:id', checkTeacherOrAdmin, (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM course_topics WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Topic deleted' });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log('Press Ctrl+C to stop the server.');
});

