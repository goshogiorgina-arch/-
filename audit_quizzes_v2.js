const fs = require('fs');
const content = fs.readFileSync('d:/DPlubcho/assets/js/quizzes.js', 'utf8');

// Mock window.allQuizzes
let allQuizzes;
const window = {};
try {
    eval(content.replace('window.allQuizzes =', 'allQuizzes ='));
} catch (e) {
    console.error("Eval failed: ", e.message);
    process.exit(1);
}

const report = [];

for (const quizId in allQuizzes) {
    const quiz = allQuizzes[quizId];
    const optionSets = new Map();

    quiz.questions.forEach((q, idx) => {
        // Check for "open" questions (no options or wrong format)
        if (!q.options || !Array.isArray(q.options) || q.options.length < 2) {
            report.push(`[OPEN] Quiz: ${quizId}, Question ID: ${q.id} ("${q.question}") has no or too few options.`);
        }

        // Check for repetitive options within the same quiz
        const sortedOptions = [...(q.options || [])].sort().join('|');
        if (sortedOptions) {
            if (!optionSets.has(sortedOptions)) {
                optionSets.set(sortedOptions, []);
            }
            optionSets.get(sortedOptions).push(idx + 1);
        }
    });

    optionSets.forEach((indices, key) => {
        if (indices.length > 2) { // Any set of options used more than twice in a 10-question quiz is suspect
            report.push(`[REPETITIVE] Quiz: ${quizId}, Options: [${key.replace(/\|/g, ', ')}] used in questions: ${indices.join(', ')}`);
        }
    });
}

console.log(report.length ? report.join('\n') : "All good!");
