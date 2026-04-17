const fs = require('fs');
const content = fs.readFileSync('d:/DPlubcho/assets/js/quizzes.js', 'utf8');

let allQuizzes;
const window = {};
eval(content.replace('window.allQuizzes =', 'allQuizzes ='));

const report = [];

for (const quizId in allQuizzes) {
    const quiz = allQuizzes[quizId];
    const optionCounts = {};

    quiz.questions.forEach(q => {
        q.options.forEach(opt => {
            optionCounts[opt] = (optionCounts[opt] || 0) + 1;
        });
    });

    const repetitive = Object.entries(optionCounts)
        .filter(([opt, count]) => count > 3)
        .map(([opt, count]) => `${opt} (${count} times)`);

    if (repetitive.length > 0) {
        report.push(`Quiz: ${quizId}\n  Repetitive Options: ${repetitive.join(', ')}`);
    }
}

console.log(report.join('\n\n'));
if (report.length === 0) console.log("No option appears more than 3 times in any quiz.");
