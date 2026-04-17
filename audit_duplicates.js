const fs = require('fs');
const content = fs.readFileSync('d:/DPlubcho/assets/js/quizzes.js', 'utf8');

let allQuizzes;
const window = {};
eval(content.replace('window.allQuizzes =', 'allQuizzes ='));

const report = [];

for (const quizId in allQuizzes) {
    const quiz = allQuizzes[quizId];
    const seen = new Map();

    quiz.questions.forEach((q, idx) => {
        const key = q.options.join('|');
        if (seen.has(key)) {
            seen.get(key).push(idx + 1);
        } else {
            seen.set(key, [idx + 1]);
        }
    });

    seen.forEach((indices, key) => {
        if (indices.length > 1) {
            report.push(`[DUPLICATE OPTIONS] Quiz: ${quizId}, Questions: ${indices.join(', ')} -> [${key.replace(/\|/g, ', ')}]`);
        }
    });
}

console.log(report.join('\n'));
if (report.length === 0) console.log("No duplicates found.");
