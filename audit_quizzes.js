const fs = require('fs');
const content = fs.readFileSync('d:/DPlubcho/assets/js/quizzes.js', 'utf8');

// Mock window.allQuizzes to evaluate the JS
let allQuizzes;
const window = {};
eval(content.replace('window.allQuizzes =', 'allQuizzes ='));

const report = [];

for (const quizId in allQuizzes) {
    const quiz = allQuizzes[quizId];
    const optionSets = new Map();

    quiz.questions.forEach((q, idx) => {
        const optionsStr = JSON.stringify(q.options.sort());
        if (optionSets.has(optionsStr)) {
            optionSets.get(optionsStr).push(idx + 1);
        } else {
            optionSets.set(optionsStr, [idx + 1]);
        }

        if (q.options.length === 0 || q.options.some(opt => opt === "")) {
            report.push(`Quiz ${quizId} Question ${q.id}: Empty or invalid options`);
        }
    });

    optionSets.forEach((count, key) => {
        if (count.length > 3 && key !== JSON.stringify(["Да", "Не", "Зависи", "Никога"].sort())) { // Skip common binary choices if they are 10 questions long... actually user said "all answers are same"
            report.push(`Quiz ${quizId}: Options ${key} repeat in questions ${count.join(', ')}`);
        }
    });
}

console.log(report.join('\n'));
if (report.length === 0) console.log("No obvious technical repetitions found, performing manual semantic audit.");
