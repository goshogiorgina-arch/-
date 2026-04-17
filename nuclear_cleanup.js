const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'antigravity.db');
const db = new sqlite3.Database(dbPath);

console.log('Starting cleanup process...');

db.serialize(() => {
    // 1. Fetch all courses and filter in JS to avoid encoding/LIKE issues
    const findSql = "SELECT id, title FROM courses";
    
    db.all(findSql, [], (err, allCourses) => {
        if (err) {
            console.error('Error finding courses:', err.message);
            db.close();
            return;
        }

        const keywords = ['гражданско', 'природни'];
        const courses = allCourses.filter(c => {
            const title = c.title || '';
            return keywords.some(k => title.toLowerCase().includes(k.toLowerCase()));
        });

        if (err) {
            console.error('Error finding courses:', err.message);
            db.close();
            return;
        }

        if (courses.length === 0) {
            console.log('No matching courses found in database.');
            proceedToFileCleanup();
            return;
        }

        const courseIds = courses.map(c => c.id);
        console.log(`Found ${courses.length} courses to remove:`, courses.map(c => c.title).join(', '));
        console.log('Course IDs:', courseIds.join(', '));

        // 2. Find Quizzes
        db.all(`SELECT id FROM quizzes WHERE course_id IN (${courseIds.join(',')})`, [], (err, quizzes) => {
            if (err) {
                console.error('Error finding quizzes:', err.message);
                db.close();
                return;
            }

            const quizIds = quizzes.map(q => `'${q.id}'`);
            
            db.serialize(() => {
                db.run('BEGIN TRANSACTION');

                // Delete Questions
                if (quizIds.length > 0) {
                    db.run(`DELETE FROM questions WHERE quiz_id IN (${quizIds.join(',')})`, (err) => {
                        if (err) console.error('Error deleting questions:', err.message);
                        else console.log('Questions deleted.');
                    });
                    
                    db.run(`DELETE FROM quizzes WHERE id IN (${quizIds.join(',')})`, (err) => {
                        if (err) console.error('Error deleting quizzes:', err.message);
                        else console.log('Quizzes deleted.');
                    });
                }

                // Delete Topics
                db.run(`DELETE FROM course_topics WHERE course_id IN (${courseIds.join(',')})`, (err) => {
                    if (err) console.error('Error deleting topics:', err.message);
                    else console.log('Topics deleted.');
                });

                // Delete Courses
                db.run(`DELETE FROM courses WHERE id IN (${courseIds.join(',')})`, (err) => {
                    if (err) console.error('Error deleting courses:', err.message);
                    else console.log('Courses deleted.');
                });

                db.run('COMMIT', (err) => {
                    if (err) {
                        console.error('Failed to commit transaction:', err.message);
                    } else {
                        console.log('Database cleanup successful!');
                    }
                    db.close();
                    proceedToFileCleanup();
                });
            });
        });
    });
});

function proceedToFileCleanup() {
    console.log('\nStarting file cleanup...');

    // Cleanup insert_courses.js
    const insertCoursesPath = path.resolve(__dirname, 'insert_courses.js');
    if (fs.existsSync(insertCoursesPath)) {
        let content = fs.readFileSync(insertCoursesPath, 'utf8');
        const originalLength = content.length;
        
        // Remove lines matching the courses from the array of objects
        // We look for objects containing the keywords
        const lines = content.split('\n');
        const filteredLines = lines.filter(line => {
            const isMatch = (line.includes('Гражданско образование') || line.includes('Природни науки')) && 
                            (line.includes('subject:') || line.includes('title:'));
            return !isMatch;
        });

        if (lines.length !== filteredLines.length) {
            fs.writeFileSync(insertCoursesPath, filteredLines.join('\n'), 'utf8');
            console.log('Cleaned insert_courses.js');
        } else {
            console.log('No matches found in insert_courses.js');
        }
    }

    // Cleanup courses_data.json
    const coursesDataPath = path.resolve(__dirname, 'courses_data.json');
    if (fs.existsSync(coursesDataPath)) {
        try {
            let data = JSON.parse(fs.readFileSync(coursesDataPath, 'utf8'));
            const originalLength = data.length;
            data = data.filter(item => {
                const title = item.data?.title || '';
                return !(title.includes('Природни науки') || title.includes('Гражданско образование'));
            });

            if (data.length !== originalLength) {
                fs.writeFileSync(coursesDataPath, JSON.stringify(data, null, 4), 'utf8');
                console.log('Cleaned courses_data.json');
            } else {
                console.log('No matches found in courses_data.json');
            }
        } catch (e) {
            console.error('Error processing courses_data.json:', e.message);
        }
    }

    console.log('\nCleanup complete!');
}
