const fs = require('fs');
const content = fs.readFileSync('d:/DPlubcho/assets/js/quizzes.js', 'utf8');

let allQuizzes;
const window = {};
eval(content.replace('window.allQuizzes =', 'allQuizzes ='));

const report = [];

for (const quizId in allQuizzes) {
    const quiz = allQuizzes[quizId];
    quiz.questions.forEach((q, idx) => {
        // Enforce 4 options
        if (!q.options || q.options.length !== 4) {
            report.push(`[OVERSIGHT] Quiz: ${quizId}, Q${q.id}: Has ${q.options ? q.options.length : 0} options (Expected: 4).`);
        }

        // Check for placeholder-like options
        const placeholders = ["Да", "Не", "Зависи", "Никога"]; // Binary/Generic
        const isPlaceholderSet = q.options.every(opt => placeholders.includes(opt));
        if (isPlaceholderSet) {
            report.push(`[GENERIC] Quiz: ${quizId}, Q${q.id}: Uses generic [Yes/No/Depends/Never] options.`);
        }
    });
}

console.log(report.join('\n'));
if (report.length === 0) console.log("All questions have 4 options and no obvious generic placeholders.");
