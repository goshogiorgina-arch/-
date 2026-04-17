const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Path to the SQLite database
const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

/**
 * MOCK ENVIRONMENT to extract data from hardcoded JS files
 */
function getHardcodedData() {
    const curriculumPath = path.resolve(__dirname, 'assets/js/curriculum-data.js');
    const quizzesPath = path.resolve(__dirname, 'assets/js/quizzes.js');

    let curriculumData = {};
    let allQuizzes = {};

    // Mock window for scripts that use it
    global.window = {};

    try {
        const currContent = fs.readFileSync(curriculumPath, 'utf8');
        // Extract the content after "const curriculumData =" until the last ";"
        const currStart = currContent.indexOf('{');
        const currEnd = currContent.lastIndexOf('}');
        if (currStart !== -1 && currEnd !== -1) {
            const jsonStr = currContent.substring(currStart, currEnd + 1);
            eval(`curriculumData = ${jsonStr}`);
        }

        const quizContent = fs.readFileSync(quizzesPath, 'utf8');
        const quizStart = quizContent.indexOf('{');
        const quizEnd = quizContent.lastIndexOf('}');
        if (quizStart !== -1 && quizEnd !== -1) {
            const jsonStr = quizContent.substring(quizStart, quizEnd + 1);
            eval(`allQuizzes = ${jsonStr}`);
        }
    } catch (e) {
        console.error("Error parsing JS files:", e);
    }

    return { curriculumData, allQuizzes };
}

async function seed() {
    console.log("Starting database seeding...");
    const { curriculumData, allQuizzes } = getHardcodedData();

    const quizKeys = Object.keys(allQuizzes);
    console.log(`Found ${Object.keys(curriculumData).length} subjects in curriculum.`);
    console.log(`Found ${quizKeys.length} quizzes in hardcoded data.`);

    const normalize = (str) => str ? str.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").replace(/\s+/g, " ") : "";

    db.serialize(() => {
        console.log("Setting up tables...");
        db.run("CREATE TABLE IF NOT EXISTS course_topics (id INTEGER PRIMARY KEY AUTOINCREMENT, course_id INTEGER, title TEXT, has_quiz INTEGER, quiz_id TEXT)");

        console.log("Cleaning old data to ensure fresh start...");
        db.run("DELETE FROM questions");
        db.run("DELETE FROM quizzes");
        db.run("DELETE FROM courses");
        db.run("DELETE FROM course_topics");

        const subjects = Object.keys(curriculumData);
        let matchedQuizKeys = new Set();

        subjects.forEach(subject => {
            const grades = Object.keys(curriculumData[subject]);

            grades.forEach(grade => {
                const courseTitle = `${subject} за ${grade}. клас`;
                const themes = curriculumData[subject][grade];

                // Insert Course
                db.run(`INSERT INTO courses (title, subject, grade, is_published) 
                        VALUES (?, ?, ?, 1)`, [courseTitle, subject, grade], function (err) {
                    if (err) return;
                    const courseId = this.lastID;

                    themes.forEach(themeTitle => {
                        const normTheme = normalize(themeTitle);

                        // Find matching quiz
                        const quizKey = quizKeys.find(key => {
                            if (matchedQuizKeys.has(key)) return false;
                            const q = allQuizzes[key];
                            const isMatch = normalize(q.topic) === normTheme || normalize(q.title).includes(normTheme);
                            if (q.course) {
                                return isMatch && (q.course.includes(subject) || courseTitle.includes(q.course));
                            }
                            return isMatch;
                        });

                        let quizId = null;
                        if (quizKey) {
                            const quizData = allQuizzes[quizKey];
                            quizId = quizData.id;
                            matchedQuizKeys.add(quizKey);
                            console.log(`  Matched Quiz: "${quizData.title}" -> Theme: "${themeTitle}"`);

                            db.run(`INSERT OR IGNORE INTO quizzes (id, course_id, title, topic) 
                                    VALUES (?, ?, ?, ?)`,
                                [quizId, courseId, quizData.title, quizData.topic]);

                            quizData.questions.forEach(q => {
                                db.run(`INSERT INTO questions (quiz_id, question_text, options, correct_index, explanation, points, xp)
                                        VALUES (?, ?, ?, ?, ?, ?, ?)`,
                                    [quizId, q.question, JSON.stringify(q.options), q.correct, q.explanation, q.points || 2, q.xp || 5]);
                            });
                        }

                        db.run(`INSERT INTO course_topics (course_id, title, has_quiz, quiz_id) 
                                VALUES (?, ?, ?, ?)`, [courseId, themeTitle, quizId ? 1 : 0, quizId]);
                    });
                });
            });
        });

        // Add remaining quizzes that didn't match a specific theme
        setTimeout(() => {
            const subjectMapping = {
                "Въведение в JavaScript": "Информационни технологии",
                "English": "Английски език",
                "Mathematics": "Математика",
                "Physics": "Физика",
                "Biology": "Биология",
                "Chemistry": "Химия",
                "History": "История",
                "Geography": "География"
            };

            quizKeys.forEach(key => {
                if (!matchedQuizKeys.has(key)) {
                    const quizData = allQuizzes[key];
                    let searchCourse = quizData.course || "";

                    // Map subject names
                    for (const [key, val] of Object.entries(subjectMapping)) {
                        if (searchCourse.includes(key)) {
                            searchCourse = searchCourse.replace(key, val);
                        }
                    }

                    // Try to find correct course by fuzzy name matching
                    const sql = `SELECT id, title FROM courses 
                                 WHERE title LIKE ? OR ? LIKE '%' || subject || '%'
                                 ORDER BY CASE WHEN title = ? THEN 0 ELSE 1 END LIMIT 1`;

                    db.get(sql, [`%${searchCourse}%`, searchCourse, searchCourse], (err, row) => {
                        const courseId = row ? row.id : null;
                        if (courseId) {
                            console.log(`  Adding Unmatched Quiz: "${quizData.title}" to Course: "${row.title}"`);
                            db.run(`INSERT OR IGNORE INTO quizzes (id, course_id, title, topic) 
                                    VALUES (?, ?, ?, ?)`, [quizData.id, courseId, quizData.title, quizData.topic]);

                            db.run(`INSERT INTO course_topics (course_id, title, has_quiz, quiz_id) 
                                    VALUES (?, ?, 1, ?)`, [courseId, quizData.topic, quizData.id], (err) => {
                                // If theme already exists from curriculum, this might need an update instead
                                if (err && err.message.includes('UNIQUE')) {
                                    db.run(`UPDATE course_topics SET has_quiz = 1, quiz_id = ? WHERE course_id = ? AND title = ?`,
                                        [quizData.id, courseId, quizData.topic]);
                                }
                            });

                            quizData.questions.forEach(q => {
                                db.run(`INSERT INTO questions (quiz_id, question_text, options, correct_index, explanation, points, xp)
                                        VALUES (?, ?, ?, ?, ?, ?, ?)`,
                                    [quizData.id, q.question, JSON.stringify(q.options), q.correct, q.explanation, q.points || 2, q.xp || 5]);
                            });
                        } else {
                            console.log(`  Could NOT find course for Quiz: "${quizData.title}" (Course: "${quizData.course}")`);
                        }
                    });
                }
            });
        }, 2000);
    });

    console.log("Seeding process initiated.");
}

seed();
