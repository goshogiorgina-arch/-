const fs = require('fs');
const content = fs.readFileSync('d:/DPlubcho/assets/js/quizzes.js', 'utf8');

let allQuizzes;
const window = {};
eval(content.replace('window.allQuizzes =', 'allQuizzes ='));

const report = [];

for (const quizId in allQuizzes) {
    const quiz = allQuizzes[quizId];
    const distractorCounts = {};
    const exactSets = new Map();

    quiz.questions.forEach((q, qIdx) => {
        // Find distractors
        const distractors = q.options.filter((_, i) => i !== q.correct);
        distractors.forEach(d => {
            distractorCounts[d] = (distractorCounts[d] || 0) + 1;
        });

        const setKey = q.options.join('|');
        if (!exactSets.has(setKey)) exactSets.set(setKey, []);
        exactSets.get(setKey).push(qIdx + 1);
    });

    const highFreqDistractors = Object.entries(distractorCounts)
        .filter(([d, count]) => count > 2)
        .map(([d, count]) => `"${d}" (${count}x)`);

    const duplicateSets = Array.from(exactSets.entries())
        .filter(([key, indices]) => indices.length > 1)
        .map(([key, indices]) => `Set [${key.replace(/\|/g, ', ')}] in Q: ${indices.join(', ')}`);

    if (highFreqDistractors.length > 0 || duplicateSets.length > 0) {
        report.push(`Quiz: ${quizId}\n  Frequent Distractors: ${highFreqDistractors.join(', ')}\n  Duplicate Sets: ${duplicateSets.join('\n    ')}`);
    }
}

console.log(report.join('\n\n'));
if (report.length === 0) console.log("CLEAN: No high-frequency distractors or duplicate option sets found.");
