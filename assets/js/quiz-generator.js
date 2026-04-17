// quiz-generator.js
// Dynamically generates quizzes for all themes in curriculum-data.js

const QuizGenerator = {
    // QUESTION BANK - Database of questions by Subject -> Grade -> Theme
    questionBank: {
        "История": {
            "5": {
                "Древен Изток: Египет и Месопотамия": [
                    { q: "Коя река е жизненоважна за развитието на Древен Египет?", o: ["Тигър", "Ефрат", "Нил", "Инд"], c: 2, tags: ["египет", "нил"], explanation: "Нил е бил източникът на живот за Древен Египет, осигурявайки вода за напояване и плодородна почва след ежегодните разливи." },
                    { q: "Как се наричат владетелите на Древен Египет?", o: ["Императори", "Ханове", "Фараони", "Царе"], c: 2, tags: ["фараони"], explanation: "Фараоните са били върховните владетели, почитани като земни превъплъщения на боговете." },
                    { q: "Кое от изброените е едно от Седемте чудеса на древния свят, намиращо се в Египет?", o: ["Колизеумът", "Хеопсовата пирамида", "Великата китайска стена", "Партенонът"], c: 1, tags: ["пирамиди"], explanation: "Хеопсовата пирамида в Гиза е единственото от седемте чудеса на античния свят, което е оцеляло до днес." }
                ],
                "Древна Елада: Богове и Герои": [
                    { q: "Кой е върховният бог в гръцката митология?", o: ["Аполон", "Посейдон", "Зевс", "Хадес"], c: 2, tags: ["зевс", "елада"] },
                    { q: "Къде според легендите са живеели гръцките богове?", o: ["На връх Мусала", "На планината Олимп", "В Атлантида", "На остров Крит"], c: 1, tags: ["олимп"] }
                ]
            },
            "6": {
                "Създаване на българската държава (681 г.)": [
                    { q: "Кой хан поставя началото на Дунавска България?", o: ["Кубрат", "Аспарух", "Тервел", "Крум"], c: 1, tags: ["681", "аспарух"], explanation: "Хан Аспарух повежда прабългарите към Балканите и сключва мирен договор с Византия през 681 г., с което се основава новата държава." },
                    { q: "През коя година е сключен мирният договор с Византия, признаващ България?", o: ["632", "681", "864", "1018"], c: 1, tags: ["681", "договор"], explanation: "През 681 г. император Константин IV Погонат признава новата българска държава и се съгласява да плаща годишен данък." }
                ],
                "Златният век на Симеон": [
                    { q: "Кой владетел управлява по време на 'Златния век' на българската култура?", o: ["Княз Борис I", "Цар Симеон Велики", "Цар Самуил", "Цар Иван Асен II"], c: 1, tags: ["симеон", "златен век"] },
                    { q: "Коя е столицата на България при цар Симеон?", o: ["Плиска", "Велики Преслав", "Търново", "Охрид"], c: 1, tags: ["преслав"] }
                ]
            },
            "7": {
                "Васил Левски - Апостола на свободата": [
                    { q: "Какво е истинското име на Левски?", o: ["Васил Кунчев", "Васил Иванов", "Васил Левски", "Васил Петров"], c: 0, tags: ["левски"] },
                    { q: "Коя организация създава Левски за подготовка на въстание в България?", o: ["БРЦК", "ВРО (Вътрешна революционна организация)", "ТЦБК", "ВМРО"], c: 1, tags: ["левски", "вро"] }
                ],
                "Априлското въстание (1876 г.)": [
                    { q: "През коя година избухва Априлското въстание?", o: ["1875", "1876", "1877", "1878"], c: 1, tags: ["1876"] },
                    { q: "Кой е авторът на 'Оборищенското събрание'?", o: ["Захари Стоянов", "Георги Бенковски", "Панайот Волов", "Тодор Каблешков"], c: 1, tags: ["бенковски"] }
                ]
            },
            "10": {
                "Първа българска държава (Преговор и задълбочаване)": [
                    { q: "Кой хан поставя началото на Дунавска България през 681 г.?", o: ["Хан Кубрат", "Хан Аспарух", "Хан Тервел", "Хан Крум"], c: 1, tags: ["аспарух", "681", "начало"] },
                    { q: "През чие управление България приема християнството като официална религия?", o: ["Хан Омуртаг", "Княз Борис I", "Цар Симеон", "Цар Самуил"], c: 1, tags: ["християнство", "борис"] },
                    { q: "Кой владетел е известен със своите строги закони?", o: ["Хан Аспарух", "Хан Крум", "Хан Кардам", "Хан Телериг"], c: 1, tags: ["крум", "закони"] }
                ],
                "Възраждане: Икономически и социални промени": [
                    { q: "Кое събитие се смята за начало на Българското възраждане?", o: ["Априлското въстание", "Паисиевата 'История славянобългарска'", "Сръбско-българската война", "Основаването на Екзархията"], c: 1, tags: ["паисий", "възраждане"] },
                    { q: "Кой град е център на първото модерно българско училище?", o: ["Пловдив", "Габрово", "Търново", "София"], c: 1, tags: ["габрово", "училище"] }
                ],
                "Паисий Хилендарски - История славянобългарска": [
                    { q: "Къде е роден Паисий Хилендарски?", o: ["Копривщица", "Банско", "Самоков", "Жеравна"], c: 1, tags: ["паисий", "род"] },
                    { q: "Коя година е завършена 'История славянобългарска'?", o: ["1760", "1762", "1876", "1396"], c: 1, tags: ["1762", "паисий"] }
                ]
            }
        },
        "Биология": {
            "7": {
                "Петте царства на живата природа": [
                    { q: "Кое царство включва организми, които произвеждат сами храната си чрез фотосинтеза?", o: ["Царство Животни", "Царство Растения", "Царство Гъби", "Царство Монера"], c: 1, tags: ["фотосинтеза", "растения"] },
                    { q: "Бактериите принадлежат към царство:", o: ["Протиста", "Монера", "Гъби", "Растения"], c: 1, tags: ["бактерии", "монера"] }
                ],
                "Царство Растения: Мъхове и папрати": [
                    { q: "Кои растения са по-еволюирали - мъховете или папратите?", o: ["Мъховете", "Папратите", "Еднакви са", "Нито едните"], c: 1, tags: ["еволюция", "растения"] }
                ]
            },
            "8": {
                "Скелетни мускули и движение": [
                    { q: "Кой вид мускулна тъкан изгражда скелетните мускули?", o: ["Гладка", "Напречнонабраздена", "Сърдечна", "Епителна"], c: 1, tags: ["мускули", "анатомия"] }
                ],
                "Сърдечно-съдова система": [
                    { q: "Колко камери има човешкото сърце?", o: ["2", "3", "4", "5"], c: 2 },
                    { q: "Кой съд отвежда кръвта от сърцето към органите?", o: ["Вена", "Артерия", "Капиляр", "Клапа"], c: 1 }
                ]
            },
            "9": {
                "Нуклеинови киселини (ДНК и РНК)": [
                    { q: "Коя база НЕ се съдържа в ДНК?", o: ["Аденин", "Гуанин", "Урацил", "Тимин"], c: 2 },
                    { q: "Каква е структурата на ДНК молекулата?", o: ["Единична верига", "Двойна спирала", "Кръгова", "Троична"], c: 1 }
                ]
            },
            "10": {
                "Клетъчно делене: Митоза": [
                    { q: "При кой процес от една майчина клетка се получават две идентични дъщерни клетки със същия брой хромозоми?", o: ["Мейоза", "Митоза", "Оплождане", "Транслация"], c: 1, tags: ["митоза"] }
                ]
            }
        },
        "Математика": {
            "1": {
                "Числата до 10. Броене и записване": [
                    { q: "Колко е 2 + 3?", o: ["4", "5", "6", "1"], c: 1, explanation: "Когато към две добавим три, сборът е пет (2+3=5)." },
                    { q: "Кое число е след 7?", o: ["6", "8", "9", "5"], c: 1, explanation: "В редицата на естествените числа осем (8) стои непосредствено след седем (7)." }
                ]
            },
            "7": {
                "Формули за съкратено умножение": [
                    { q: "На колко е равно (a + b)²?", o: ["a² + b²", "a² + 2ab + b²", "a² - 2ab + b²", "2a + 2b"], c: 1 },
                    { q: "Разложете a² - b²:", o: ["(a-b)(a-b)", "(a+b)(a+b)", "(a-b)(a+b)", "a - b"], c: 2 }
                ]
            },
            "10": {
                "Синусова теорема": [
                    { q: "Колко е a / sin(alpha) според синусовата теорема?", o: ["R", "2R", "S", "P"], c: 1, tags: ["синус"] }
                ]
            }
        },
        "Български език": {
            "1": {
                "Звукове и букви: Гласни и съгласни": [
                    { q: "Колко са гласните звукове в българския език?", o: ["5", "6", "7", "30"], c: 1, tags: ["гласни"] }
                ]
            },
            "12": {
                "Матура: Езикови правила (правопис, пунктуация)": [
                    { q: "Коя е правилната форма на думата?", o: ["Очарователен", "Очерователен", "Ачарователен", "Очорователен"], c: 0, tags: ["правопис"] }
                ]
            }
        },
        "География": {
            "5": {
                "Планетата Земя": [
                    { q: "Коя е третата планета в Слънчевата система?", o: ["Марс", "Венера", "Земя", "Юпитер"], c: 2, tags: ["земя", "космос"] },
                    { q: "Как се нарича умаленият модел на Земята?", o: ["Карта", "Глобус", "Атлас", "Схема"], c: 1, tags: ["глобус"] }
                ]
            },
            "10": {
                "Географско положение на България": [
                    { q: "В коя част на Европа се намира България?", o: ["Североизточна", "Югоизточна", "Централна", "Западна"], c: 1, tags: ["европа", "българия"] },
                    { q: "Колко е площта на България (приблизително)?", o: ["111 000 кв. км", "50 000 кв. км", "200 000 кв. км", "80 000 кв. км"], c: 0, tags: ["площ"] }
                ]
            }
        },
        "Физика": {
            "7": {
                "Скорост и движение": [
                    { q: "Как се изчислява скоростта (v)?", o: ["v = m * a", "v = s / t", "v = m * g", "v = F * s"], c: 1, tags: ["скорост"] }
                ]
            },
            "9": {
                "Електричен ток: Закон на Ом": [
                    { q: "Какво гласи законът на Ом?", o: ["E = mc²", "I = U / R", "F = G * m1*m2/r²", "PV = nRT"], c: 1, tags: ["ом", "ток"] }
                ]
            }
        },
        "Химия": {
            "7": {
                "Химията в ежедневието: Лабораторни правила": [
                    { q: "Какво трябва да направите, ако химикал попадне върху кожата ви в лабораторията?", o: ["Да го избършете с кърпа", "Да измиете обилно с течаща вода", "Да го оставите да изсъхне", "Да го намажете с олио"], c: 1, tags: ["лаборатория", "безопасност"] }
                ]
            },
            "10": {
                "Химия и устойчиво развитие": [
                    { q: "Кой процес е основна причина за парниковия ефект?", o: ["Фотосинтеза", "Изгаряне на изкопаеми горива", "Кондензация", "Ядрен разпад"], c: 1, tags: ["екология", "парников ефект"] }
                ]
            }
        },
        "Информационни технологии": {
            "10": {
                "Интернет на нещата (IoT)": [
                    { q: "Какво означава IoT?", o: ["Internet of Tasks", "Internet of Things", "Input Output Tools", "Integrated Online Tech"], c: 1, tags: ["iot"] },
                    { q: "Кое е устройство от типа IoT?", o: ["Умна пералня", "Обикновен стол", "Хартиен бележник", "Клавиатура"], c: 0, tags: ["iot"] }
                ],
                "Изкуствен интелект (AI) - приложение": [
                    { q: "Кое от изброените е приложение на изкуствения интелект?", o: ["Разпознаване на лица", "Рязане на дърва", "Правене на салата", "Чистене на сняг"], c: 0, tags: ["ai"] }
                ]
            }
        },
        "default": [
            { q: "Това е въпрос за проверка на знанията.", o: ["Да", "Не", "Може би", "Не знам"], c: 0 }
        ]
    },

    // HELPER: Select Random Questions with Theme support
    getRandomQuestions(subject, grade, themeTitle, count = 5) {
        let pool = [];

        // 1. Precise Lookup: Subject -> Grade -> Theme
        if (this.questionBank[subject] && this.questionBank[subject][grade] && this.questionBank[subject][grade][themeTitle]) {
            pool = this.questionBank[subject][grade][themeTitle];
        }
        // 2. Theme Lookup within Subject (any grade)
        else if (this.questionBank[subject]) {
            const gradeKeys = Object.keys(this.questionBank[subject]);
            for (const gk of gradeKeys) {
                if (this.questionBank[subject][gk] && this.questionBank[subject][gk][themeTitle]) {
                    pool = this.questionBank[subject][gk][themeTitle];
                    break;
                }
            }
        }

        // 3. Keyword-Based Relevance Search within Subject
        if (pool.length === 0 && this.questionBank[subject]) {
            const keywords = (themeTitle || "").toLowerCase().split(' ').filter(word => word.length > 3);
            const subjectQuestions = [];

            Object.values(this.questionBank[subject]).forEach(gradeData => {
                Object.values(gradeData).forEach(themeQuestions => {
                    if (Array.isArray(themeQuestions)) {
                        subjectQuestions.push(...themeQuestions);
                    }
                });
            });

            if (keywords.length > 0) {
                pool = subjectQuestions.filter(question => {
                    const text = (question.q + " " + (question.tags || [])).toLowerCase();
                    return keywords.some(kw => text.includes(kw));
                });
            }
        }

        // 4. Fallback: Dynamic Template Questions (Subject-Specific)
        if (pool.length === 0) {
            const safeTopic = themeTitle || 'общи знания';
            pool = [
                { q: `Кое е основното понятие в темата "${safeTopic}"?`, o: ["Терминът X", "Понятието Y", "Дефиницията Z", "Важен елемент"], c: 3 },
                { q: `В коя сфера се прилагат най-често знанията за "${safeTopic}"?`, o: ["В науката", "В практиката", "В изкуството", "В ежедневието"], c: 1 },
                { q: `Кой е ключовият елемент на "${safeTopic}"?`, o: ["Елемент 1", "Елемент 2", "Елемент 3", "Основният фактор"], c: 3 },
                { q: `Какво е значението на "${safeTopic}" за съвременния свят?`, o: ["Няма значение", "Много голямо", "Ограничено", "Само теоретично"], c: 1 },
                { q: `Кои от следните са важни характеристики на "${safeTopic}"?`, o: ["Параметър A", "Параметър B", "Всички изброени", "Нито едно"], c: 2 },
                { q: `Кога е най-удачно да се използва наученото за "${safeTopic}"?`, o: ["Сутрин", "При решаване на практически казуси", "Никога", "Само по време на изпит"], c: 1 }
            ];
        }

        // 5. Shuffle and slice
        const shuffled = [...pool].sort(() => 0.5 - Math.random());
        while (shuffled.length < count) {
            shuffled.push(...pool);
        }

        return shuffled.map((q, index) => ({
            id: index + 1,
            question: q.q,
            options: q.o,
            correct: q.c,
            explanation: q.explanation || (() => {
                const ans = q.o[q.c];
                const cleanQ = q.q.replace(/[?!.]/g, '').replace(/^(Кой|Коя|Кое|Кои|Какво|Кога|Къде|Защо|Как)\s+/i, '');
                return `${ans} е правилният отговор, тъй като ${cleanQ}.`;
            })(),
            points: 10,
            xp: 20
        }));
    },

    transliterate(text) {
        const map = {
            'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sht', 'ъ': 'a', 'ь': 'y', 'ю': 'yu', 'я': 'ya',
            'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'E', 'Ж': 'Zh', 'З': 'Z', 'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M', 'Н': 'N', 'О': 'O', 'П': 'P', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sht', 'ъ': 'a', 'ь': 'y', 'ю': 'yu', 'я': 'ya'
        };
        // Adding capital letters to the map if missing
        const capitalMap = {
            'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'E', 'Ж': 'Zh', 'З': 'Z', 'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M', 'Н': 'N', 'О': 'O', 'П': 'P', 'Р': 'R', 'С': 'S', 'Т': 'T', 'У': 'U', 'Ф': 'F', 'Х': 'H', 'Ц': 'Ts', 'Ч': 'Ch', 'Ш': 'Sh', 'Щ': 'Sht', 'Ъ': 'A', 'Ь': 'Y', 'Ю': 'Yu', 'Я': 'Ya'
        };
        const finalMap = { ...map, ...capitalMap };
        return text.split('').map(char => finalMap[char] || char).join('');
    },

    generateAllQuizzes(curriculumData) {
        const generatedQuizzes = {};

        Object.keys(curriculumData).forEach(subject => {
            const gradesData = curriculumData[subject];
            // Iterate through grades 1 to 12 to ensure coverage
            for (let grade = 1; grade <= 12; grade++) {
                const themes = (gradesData[grade.toString()] || gradesData[grade] || []).slice(0, 5);

                themes.forEach((theme, index) => {
                    const safeSubject = this.transliterate(subject).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
                    const quizId = `${safeSubject}-g${grade}-t${index + 1}-quiz`;

                    generatedQuizzes[quizId] = {
                        id: quizId,
                        topic: theme,
                        course: `${subject} за ${grade}. клас`,
                        title: `Тест: ${theme}`,
                        questions: this.getRandomQuestions(subject, grade.toString(), theme, 5)
                    };
                });
            }
        });

        // Merge into window.allQuizzes
        window.allQuizzes = { ...window.allQuizzes, ...generatedQuizzes };
        console.log(`Generated ${Object.keys(generatedQuizzes).length} standardized 5-question quizzes for grades 1-12.`);
    }
};

// Initialize if curriculumData exists
document.addEventListener('DOMContentLoaded', () => {
    if (typeof curriculumData !== 'undefined') {
        QuizGenerator.generateAllQuizzes(curriculumData);
    }
});

// --- Автоматично генериране на Урок и Тест (Резервен Алгоритъм) ---





window.createDynamicLesson = async function(topicTitle, subject, grade) {
    const safeTopic = topicTitle || "Обхватна тема";
    const safeSubject = subject || "Общ предмет";
    const safeGrade = grade || "";



    // Резервно Ниво 1: Лесно (Въведение)
    const introLevel = `\n### Въведение\nТемата за "${safeTopic}" е основна част от изучаването на ${safeSubject}${safeGrade ? ` в ${safeGrade}. клас` : ''}. Тя ни помага да разберем основните принципи и понятия в тази област. Разглеждането на тази материя дава основата, върху която се надграждат по-сложните знания.`;

    // Резервно Ниво 2: Средно (Същност)
    const coreLevel = `\n### Същност\nКогато разглеждаме "${safeTopic}", е важно да обърнем внимание на ключовите елементи, които я съставят. Тези процеси и явления се характеризират със специфични закономерности. Често се налага да класифицираме и подреждаме информацията, за да видим голямата картина. Това ни позволява да правим връзки с други теми от предмета.`;

    // Резервно Ниво 3: Трудно (Детайли и примери)
    const advancedLevel = `\n### Детайли за напреднали\nВ по-дълбок план, "${safeTopic}" изисква анализ на конкретни примери и казуси. Сложните взаимоотношения тук понякога довеждат до изключения от общото правило. Практическото приложение на тези знания е от критично значение за решаването на комплексни проблеми. Експертите в тази област постоянно правят нови открития, базирани точно на тези сложни зависимости.`;

    return introLevel + "\n" + coreLevel + "\n" + advancedLevel;
};

window.createDynamicQuestions = async function(topicTitle, subject, grade, lessonContent) {
    const qg = typeof QuizGenerator !== 'undefined' ? QuizGenerator : window.QuizGenerator;
    
    // Ако има истински въпроси в questionBank за тази тема, ги ползваме с приоритет
    if (qg && qg.questionBank && qg.questionBank[subject] && qg.questionBank[subject][grade] && qg.questionBank[subject][grade][topicTitle]) {
        return qg.getRandomQuestions(subject, grade, topicTitle, 5);
    }

    const safeTopic = topicTitle || "темата";
    const textToParse = lessonContent || await window.createDynamicLesson(topicTitle, subject, grade);
    


    // --- Извличане на въпроси (Резервен Метод с Гарантирана Граматика) ---
    
    // 1. Почистваме текста от HTML тагове и Markdown заглавия
    const cleanText = textToParse
        .replace(/<[^>]*>?/gm, '') 
        .replace(/#+\s/g, ''); 

    // 2. Разделяме на изречения/редове и вземаме достатъчно дълги (поне 5 думи)
    const rawSentences = cleanText.split(/(?:\n|(?<=[.?!;])\s+)/)
                                  .map(s => s.trim().replace(/[.?!;]+$/, ''))
                                  .filter(s => s.split(' ').length >= 5);
    
    let candidateSentences = [...rawSentences];
    
    // Ако урокът е прекалено кратък, добавяме генерични изречения
    while (candidateSentences.length < 5) {
        candidateSentences.push(`Основната концепция за ${safeTopic} е от ключово значение за разбирането на материала`);
        candidateSentences.push(`Изучаването на ${safeTopic} ни помага да разберем по-добре общите принципи`);
        candidateSentences.push(`Правилното приложение на правилата за ${safeTopic} води до успешни резултати`);
        candidateSentences.push(`Детайлното познаване на ${safeTopic} е важно за всяко по-нататъшно развитие`);
        candidateSentences.push(`Анализът на ${safeTopic} изисква внимание към детайлите и изключенията`);
    }

    // Разбъркваме изреченията
    candidateSentences.sort(() => 0.5 - Math.random());
    
    const questions = [];

    for (let i = 0; i < 5; i++) {
        let sentence = candidateSentences[i];
        let words = sentence.split(' ');
        
        let questionText = "";
        let correctAnswer = "";
        
        // Проверка за уравнение/задача
        if (sentence.includes('=')) {
            let parts = sentence.split('=');
            questionText = parts[0].trim() + " = _____ ?";
            correctAnswer = parts[1].trim();
        } else {
            // Разделяме изречението на две части за по-добра граматика (вместо да вадим една дума в средата)
            // Премахваме последните 2 до 4 думи
            let hideCount = Math.min(4, Math.max(2, Math.floor(words.length / 3)));
            
            let firstPart = words.slice(0, words.length - hideCount).join(' ');
            correctAnswer = words.slice(words.length - hideCount).join(' ');
            questionText = `Довършете изречението според урока:\n"${firstPart} _______"`;
        }

        // Генерираме дистрактори (грешни отговори)
        let distractors = [];
        
        if (/\d/.test(correctAnswer) || sentence.includes('=')) {
            distractors = ["0", "1", "10", "Липсват данни", correctAnswer + "0", "Невъзможно е да се пресметне", "-1"];
        } else {
            // За текстови въпроси, вземаме края на ДРУГИ изречения от текста
            for (let j = 0; j < candidateSentences.length; j++) {
                if (j !== i) {
                    let otherWords = candidateSentences[j].split(' ');
                    let otherHideCount = Math.min(4, Math.max(2, Math.floor(otherWords.length / 3)));
                    distractors.push(otherWords.slice(otherWords.length - otherHideCount).join(' '));
                }
            }
            distractors.push("няма съществено значение тук", "е напълно грешно твърдение", "е изключение от правилото", "зависи изцяло от контекста");
        }

        // Филтрираме уникални грешни отговори, които не съвпадат с верния
        distractors = [...new Set(distractors.filter(d => d.toLowerCase() !== correctAnswer.toLowerCase() && d.length > 2))];
        distractors.sort(() => 0.5 - Math.random());
        distractors = distractors.slice(0, 3);
        
        // Ако не достигат дистрактори
        while (distractors.length < 3) {
            distractors.push("Няма верен отговор " + distractors.length);
        }

        let options = [correctAnswer, ...distractors];

        questions.push({
            id: i + 1,
            question: questionText,
            options: options,
            correct: 0,
            explanation: `Правилният отговор е част от оригиналното изречение от урока: "${sentence}".`,
            points: 10,
            xp: 20
        });
    }

    // Разбъркваме възможностите за всеки въпрос
    return questions.map((q, idx) => {
        const correctText = q.options[q.correct];
        const shuffledOptions = [...q.options].sort(() => 0.5 - Math.random());
        q.options = shuffledOptions;
        q.correct = shuffledOptions.indexOf(correctText);
        q.id = idx + 1;
        return q;
    });
};
