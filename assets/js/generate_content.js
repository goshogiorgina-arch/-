
const grades = Array.from({ length: 12 }, (_, i) => i + 1);
const subjects = [
    { name: 'Математика', themes: ['Основи', 'Аритметика', 'Геометрия', 'Текстови задачи', 'Логика', 'Измервания', 'Дроби', 'Уравнения', 'Функции', 'Статистика'] },
    { name: 'Български език', themes: ['Азбука', 'Граматика', 'Правопис', 'Пунктоация', 'Литература', 'Четене', 'Писане', 'Анализ', 'Стилистика', 'Лексикология'] },
    { name: 'Английски език', themes: ['Alphabet', 'Numbers', 'Colors', 'Grammar', 'Vocabulary', 'Greetings', 'Daily Routine', 'Tenses', 'Prepositions', 'Articles'] },
];

const courseTopicsMap = {};

subjects.forEach(sub => {
    grades.forEach(g => {
        const courseName = `${sub.name} за ${g}. клас`;
        courseTopicsMap[courseName] = sub.themes.map((t, i) => ({
            title: `${t} - Част ${i + 1}`,
            hasQuiz: true,
            quizId: `${sub.name.toLowerCase().replace(/ /g, '-')}-g${g}-t${i + 1}-quiz`
        }));
    });
});

// Non-graded subjects
const staticSubjects = ['Химия', 'Биология', 'История', 'География', 'Философия', 'Психология', 'Изкуства и творчество', 'Физическо възпитание и спорт'];
staticSubjects.forEach(sub => {
    courseTopicsMap[sub] = [
        { title: "Основи и въведение", hasQuiz: true, quizId: `${sub.toLowerCase().replace(/ /g, '-')}-intro-quiz` },
        { title: "Основни понятия", hasQuiz: true, quizId: `${sub.toLowerCase().replace(/ /g, '-')}-concepts-quiz` },
        { title: "Практически задачи", hasQuiz: true, quizId: `${sub.toLowerCase().replace(/ /g, '-')}-pract-quiz` },
        { title: "Теория и история", hasQuiz: false },
        { title: "Приложения", hasQuiz: false },
        { title: "Упражнение 1", hasQuiz: true, quizId: `${sub.toLowerCase().replace(/ /g, '-')}-ex1-quiz` },
        { title: "Упражнение 2", hasQuiz: true, quizId: `${sub.toLowerCase().replace(/ /g, '-')}-ex2-quiz` },
        { title: "Годишен преговор", hasQuiz: true, quizId: `${sub.toLowerCase().replace(/ /g, '-')}-final-quiz` }
    ];
});

console.log('const courseTopicsMap = ' + JSON.stringify(courseTopicsMap, null, 4) + ';');
