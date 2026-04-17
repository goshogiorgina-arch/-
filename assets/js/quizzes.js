// Comprehensive Quiz Database for Antigravity E-Learning
// This file contains all quiz definitions for various subjects and topics.

window.allQuizzes = {
    // === JAVASCRIPT COURSE ===
    'intro-quiz': {
        id: 'intro-quiz',
        title: "Тест: Какво е JavaScript",
        topic: "Какво е JavaScript и къде се използва",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Какво е JavaScript?", options: ["Език за стилизиране", "Програмен език", "База данни", "Операционна система"], correct: 1, explanation: "JavaScript е мощен програмен език за уеб.", points: 2, xp: 5 },
            { id: 2, question: "Къде се изпълнява JavaScript кодът най-често?", options: ["В браузъра", "На видео картата", "В текстовия редактор", "Само на сървъра"], correct: 0, explanation: "Браузърите имат вградени двигатели за изпълнение на JS.", points: 2, xp: 5 },
            { id: 3, question: "Кой от изброените е JS двигател (Engine)?", options: ["V8", "Diesel", "Turbo", "V12"], correct: 0, explanation: "V8 е двигателят на Google Chrome.", points: 2, xp: 5 },
            { id: 4, question: "Може ли JavaScript да се използва за програмиране на роботи?", options: ["Да", "Не", "Само в NASA", "Само в Китай"], correct: 0, explanation: "JS се използва в роботиката чрез Node.js.", points: 2, xp: 5 },
            { id: 5, question: "JavaScript е същият език като Java?", options: ["Да", "Не", "Зависи от версията", "Само в миналото"], correct: 1, explanation: "Това са два коренно различни езика.", points: 2, xp: 5 },
            { id: 6, question: "Кой е основният стандарт на JavaScript?", options: ["HTML5", "ECMAScript", "JSON", "XML"], correct: 1, explanation: "ECMAScript дефинира стандарта на езика.", points: 2, xp: 5 },
            { id: 7, question: "В кой раздел на уеб разработката JS е доминиращ?", options: ["Frontend", "Дизайн", "Хардуер", "Мрежи"], correct: 0, explanation: "JS е езикът на Frontend разработката.", points: 2, xp: 5 },
            { id: 8, question: "Какво е Node.js?", options: ["Браузър", "Среда за изпълнение на JS извън браузъра", "Библиотека за CSS", "Текстов редактор"], correct: 1, explanation: "Node.js позволява JS да се ползва на сървъра.", points: 2, xp: 5 },
            { id: 9, question: "Коя година е създаден JavaScript?", options: ["1990", "1995", "2000", "2005"], correct: 1, explanation: "Брендън Айх го създава през 1995 г.", points: 2, xp: 5 },
            { id: 10, question: "Коя компания създава JavaScript?", options: ["Microsoft", "Oracle", "Netscape", "Google"], correct: 2, explanation: "Netscape Navigator е първият браузър с JS.", points: 2, xp: 10 }
        ]
    },
    'html-js-quiz': {
        id: 'html-js-quiz',
        title: "Тест: Включване на JavaScript",
        topic: "Включване на JavaScript в HTML",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Кой таг се използва за включване на JavaScript?", options: ["<style>", "<javascript>", "<script>", "<link>"], correct: 2, explanation: "Използваме <script> за JS код.", points: 2, xp: 5 },
            { id: 2, question: "Къде е най-добре да поставим външния JS файл за бързина?", options: ["В началото на <head>", "След </html>", "Преди затварящия </body>", "Вътре в <img>"], correct: 2, explanation: "Това позволява на HTML да се зареди първи.", points: 2, xp: 5 },
            { id: 3, question: "Какъв атрибут се ползва за външен JS файл?", options: ["href", "src", "link", "source"], correct: 1, explanation: "Използва се src (source).", points: 2, xp: 5 },
            { id: 4, question: "Какъв е правилният синтаксис за външен скрипт?", options: ["<script name='js'>", "<script src='script.js'>", "<script href='script.js'>", "<script file='script.js'>"], correct: 1, explanation: "Тагът script с атрибут src.", points: 2, xp: 5 },
            { id: 5, question: "Атрибутът 'async' прави какво?", options: ["Спира скрипта", "Зарежда скрипта асинхронно", "Прави го по-бавен", "Крие го"], correct: 1, explanation: "Атрибутът async позволява паралелно зареждане.", points: 2, xp: 5 },
            { id: 6, question: "Атрибутът 'defer' гарантира:", options: ["Че скриптът няма да се зареди", "Ред на изпълнение след зареждане на HTML", "По-малко памет", "Цветен код"], correct: 1, explanation: "defer изпълнява скриптовете след DOM зареждането.", points: 2, xp: 5 },
            { id: 7, question: "Можем ли да имаме JS директно в HTML?", options: ["Да, чрез inline събития", "Не, само във външен файл", "Само ако е HTML5", "Само за картинки"], correct: 0, explanation: "Може през атрибути като onclick.", points: 2, xp: 5 },
            { id: 8, question: "Как се коментира на един ред в JS?", options: ["<!-- comment -->", "// comment", "/* comment */", "# comment"], correct: 1, explanation: "// се ползва за едноредов коментар.", points: 2, xp: 5 },
            { id: 9, question: "Как се прави многоредов коментар?", options: ["// comment //", "/* comment */", "** comment **", "comment section"], correct: 1, explanation: "/* ... */ за много редове.", points: 2, xp: 5 },
            { id: 10, question: "Правилно ли е <script type='text/javascript'>?", options: ["Задължително е", "Не е нужно в HTML5", "Грешно е", "Само за стари браузъри"], correct: 1, explanation: "В HTML5 това е подразбиращият се тип.", points: 2, xp: 10 }
        ]
    },
    'variables-quiz': {
        id: 'variables-quiz',
        title: "Тест: Променливи и типове данни",
        topic: "Променливи и типове данни",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Коя ключова дума НЕ се използва за деклариране на променлива?", options: ["var", "let", "const", "define"], correct: 3, explanation: "В JS се използват var, let и const.", points: 2, xp: 5 },
            { id: 2, question: "Какъв тип данни е стойността 'Hello'?", options: ["number", "string", "boolean", "undefined"], correct: 1, explanation: "Текстът в кавички е string.", points: 2, xp: 5 },
            { id: 3, question: "Каква стойност има дефинирана, но неинициализирана променлива?", options: ["null", "undefined", "0", "NaN"], correct: 1, explanation: "Стойността по подразбиране е undefined.", points: 2, xp: 5 },
            { id: 4, question: "Кой от изброените е примитивен тип данни?", options: ["Object", "Array", "Boolean", "Function"], correct: 2, explanation: "Boolean е примитивен тип.", points: 2, xp: 5 },
            { id: 5, question: "Коя ключова дума създава променлива, която не може да се променя?", options: ["var", "let", "const", "fixed"], correct: 2, explanation: "const създава константа.", points: 2, xp: 5 },
            { id: 6, question: "Може ли име на променлива да започва с цифра?", options: ["Да", "Не", "Само ако е число", "В някои версии"], correct: 1, explanation: "Имената трябва да почват с буква, $ или _.", points: 2, xp: 5 },
            { id: 7, question: "Какъв е типът на true?", options: ["string", "number", "boolean", "object"], correct: 2, explanation: "Това е булева стойност.", points: 2, xp: 5 },
            { id: 8, question: "Коя команда показва типа на променлива?", options: ["typeof", "type", "kindof", "class"], correct: 0, explanation: "Операторът typeof връща типа.", points: 2, xp: 5 },
            { id: 9, question: "Какво е стойността на null?", options: ["Нищо", "0", "Undefined", "Грешка"], correct: 0, explanation: "null представлява липса на стойност.", points: 2, xp: 5 },
            { id: 10, question: "Кой тип е NaN (Not a Number)?", options: ["string", "number", "boolean", "undefined"], correct: 1, explanation: "NaN технически се води тип number.", points: 2, xp: 10 }
        ]
    },
    'operators-quiz': {
        id: 'operators-quiz',
        title: "Тест: Оператори в JavaScript",
        topic: "Оператори",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Какъв е резултатът от 10 % 3?", options: ["3", "1", "0.33", "7"], correct: 1, explanation: "% връща остатъка от деление.", points: 2, xp: 5 },
            { id: 2, question: "Кой оператор се използва за умножение?", options: ["x", "/", "*", "^"], correct: 2, explanation: "Звездичката (*) е за умножение.", points: 2, xp: 5 },
            { id: 3, question: "Какво прави операторът ++?", options: ["Намалява с 1", "Увеличава с 1", "Умножава по 2", "Проверява равенство"], correct: 1, explanation: "Инкрементира стойността.", points: 2, xp: 5 },
            { id: 4, question: "Какъв е резултатът от '5' + 5?", options: ["10", "55", "5.5", "NaN"], correct: 1, explanation: "JS долепя стрингове (конкатенация).", points: 2, xp: 5 },
            { id: 5, question: "Кой оператор проверява за точно равенство (тип и стойност)?", options: ["=", "==", "===", "=>"], correct: 2, explanation: "Строгото равенство е ===.", points: 2, xp: 5 },
            { id: 6, question: "Какво връща 10 > 5?", options: ["true", "false", "undefined", "105"], correct: 0, explanation: "Сравнението е вярно.", points: 2, xp: 5 },
            { id: 7, question: "Кой е логическият оператор 'И' (AND)?", options: ["||", "&&", "!", "|&"], correct: 1, explanation: "&& означава логическо 'И'.", points: 2, xp: 5 },
            { id: 8, question: "Кой е логическият оператор 'ИЛИ' (OR)?", options: ["||", "&|", "!", "??"], correct: 0, explanation: "Двете черти (||) са за 'ИЛИ'.", points: 2, xp: 5 },
            { id: 9, question: "Какъв е резултатът от 2 ** 3?", options: ["6", "8", "9", "32"], correct: 1, explanation: "** е степенуване (2 на 3-та).", points: 2, xp: 5 },
            { id: 10, question: "Операторът '!' прави какво?", options: ["Увеличава", "Отрицание (Inverse)", "Сравнява", "Долепва"], correct: 1, explanation: "Обръща булевата стойност.", points: 2, xp: 10 }
        ]
    },
    'conditions-quiz': {
        id: 'conditions-quiz',
        title: "Тест: Условни конструкции",
        topic: "Условни конструкции",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Коя конструкция проверява множество условия по-ефективно?", options: ["if...else", "switch", "while", "for"], correct: 1, explanation: "Switch е за множество конкретни случаи.", points: 2, xp: 5 },
            { id: 2, question: "Как се изписва правилно if условие?", options: ["if x > 5", "if (x > 5)", "if condition: x > 5", "if [x > 5]"], correct: 1, explanation: "Условието се поставя в скоби ().", points: 2, xp: 5 },
            { id: 3, question: "Кога се изпълнява else блока?", options: ["Винаги", "Само при вярно условие", "Само при грешно условие", "Никога"], correct: 2, explanation: "Else се изпълнява, когато if е false.", points: 2, xp: 5 },
            { id: 4, question: "Какво означава 'else if'?", options: ["Ново условие, ако предното е грешно", "Цикъл", "Край на програмата", "Грешка"], correct: 0, explanation: "Позволява верижна проверка.", points: 2, xp: 5 },
            { id: 5, question: "Коя дума прекъсва изпълнението в switch?", options: ["stop", "exit", "break", "return"], correct: 2, explanation: "break спира switch конструкцията.", points: 2, xp: 5 },
            { id: 6, question: "Какъв е резултатът от (true && false)?", options: ["true", "false", "undefined", "null"], correct: 1, explanation: "И двете трябва да са верни за true.", points: 2, xp: 5 },
            { id: 7, question: "Тернарният оператор се изписва с:", options: ["if/else", "? :", "switch/case", "while"], correct: 1, explanation: "? и : се ползват за тернарен оператор.", points: 2, xp: 5 },
            { id: 8, question: "Какво е default в switch?", options: ["Първото условие", "Последното, ако нищо друго не съвпада", "Грешка", "Коментар"], correct: 1, explanation: "Изпълнява се, ако никой case не е верен.", points: 2, xp: 5 },
            { id: 9, question: "Може ли да влагаме if в друг if?", options: ["Да", "Не", "Само ако е HTML", "Само заAdmin"], correct: 0, explanation: "Вложените условия са напълно позволени.", points: 2, xp: 5 },
            { id: 10, question: "Кой оператор проверява за неравенство?", options: ["=", "==", "!==", "++"], correct: 2, explanation: "!= или !== проверяват за различие.", points: 2, xp: 10 }
        ]
    },
    'loops-quiz': {
        id: 'loops-quiz',
        title: "Тест: Цикли в JavaScript",
        topic: "Цикли (for, while, do…while)",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Кой цикъл се изпълнява поне веднъж, дори условието да е грешно?", options: ["for", "while", "do...while", "никой"], correct: 2, explanation: "do...while първо изпълнява тялото, после проверява.", points: 2, xp: 5 },
            { id: 2, question: "Коя е правилната структура на for цикъл?", options: ["for (i=0; i<5)", "for (let i=0; i<5; i++)", "for i=1 to 5", "for (let i=0; i++)"], correct: 1, explanation: "Има инициализация, условие и инкрементация.", points: 2, xp: 5 },
            { id: 3, question: "Какво означава i++ в цикъл?", options: ["i = i + 1", "i = i - 1", "i = i * 2", "нищо"], correct: 0, explanation: "Увеличава i с единица.", points: 2, xp: 5 },
            { id: 4, question: "Кога спира while цикъл?", options: ["Винаги след 10 пъти", "Когато условието му стане false", "Когато браузерът спре", "Никога"], correct: 1, explanation: "Докато е true, той продължава.", points: 2, xp: 5 },
            { id: 5, question: "Какво прави ключовата дума 'break' в цикъл?", options: ["Започва цикъла отначало", "Прекъсва цикъла напълно", "Пропуска текущата стъпка", "Забавя цикъла"], correct: 1, explanation: "break излиза веднага от цикъла.", points: 2, xp: 5 },
            { id: 6, question: "Какво прави ключовата дума 'continue'?", options: ["Спира цикъла", "Пропуска текущата итерация", "Затваря браузъра", "Разбива кода"], correct: 1, explanation: "Отива директно на следващото завъртане.", points: 2, xp: 5 },
            { id: 7, question: "Какво е 'безкраен цикъл'?", options: ["Цикъл без условие", "Цикъл, чието условие е винаги true", "Цикъл, който не почва", "Много бърз цикъл"], correct: 1, explanation: "Той никога не спира и може да блокира системата.", points: 2, xp: 5 },
            { id: 8, question: "Може ли да ползваме for цикъл за обхождане на масив?", options: ["Да", "Не", "Само ако масивът е празен", "Само за числа"], correct: 0, explanation: "Това е най-честият начин.", points: 2, xp: 5 },
            { id: 9, question: "Кой цикъл е най-подходящ, ако не знаем броя на завъртанията?", options: ["for", "while", "for each", "никой"], correct: 1, explanation: "While е идеален за динамични условия.", points: 2, xp: 5 },
            { id: 10, question: "Какъв е индексът на 'i' след for (let i=0; i<3; i++)?", options: ["0", "2", "3", "Undefined (ако е с let)"], correct: 3, explanation: "let е с блокова област и i не съществува извън for.", points: 2, xp: 10 }
        ]
    },
    'functions-quiz': {
        id: 'functions-quiz',
        title: "Тест: Функции",
        topic: "Функции – създаване и използване",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Как се дефинира правилно функция?", options: ["func myFunction()", "function:myFunction()", "function myFunction()", "def myFunction()"], correct: 2, explanation: "Използва се ключовата дума function.", points: 2, xp: 5 },
            { id: 2, question: "Как се извиква функция в JS?", options: ["call myFunction()", "myFunction()", "execute myFunction", "function.start()"], correct: 1, explanation: "Използваме името и скоби ().", points: 2, xp: 5 },
            { id: 3, question: "Какво са параметри на функция?", options: ["Резултатите", "Променливи в скобите при дефиниция", "Цветовете на кода", "Коментари"], correct: 1, explanation: "Те приемат входни данни.", points: 2, xp: 5 },
            { id: 4, question: "Коя дума връща стойност от функция?", options: ["send", "get", "return", "output"], correct: 2, explanation: "return спира функцията и дава резултат.", points: 2, xp: 5 },
            { id: 5, question: "Какво е 'анонимна функция'?", options: ["Функция без име", "Счупена функция", "Скрита функция", "Системна функция"], correct: 0, explanation: "Тя няма име и често се ползва като променлива.", points: 2, xp: 5 },
            { id: 6, question: "Какво е Arrow Function (стрелкова функция)?", options: ["Функция със стрелки =>", "Функция за рисуване", "Стара функция", "Бърза функция"], correct: 0, explanation: "Съкратен синтаксис въведен в ES6.", points: 2, xp: 5 },
            { id: 7, question: "Може ли функция да не връща нищо (void)?", options: ["Да", "Не", "Само в PHP", "Само за грешки"], correct: 0, explanation: "Да, тя просто изпълнява код без return.", points: 2, xp: 5 },
            { id: 8, question: "Какво е 'Scope' (обхват) на променлива във функция?", options: ["Размерът й", "Къде е видима променливата", "Цветът й", "Типът й"], correct: 1, explanation: "Променливи в нея не се виждат отвън.", points: 2, xp: 5 },
            { id: 9, question: "Кога се изпълнява код след return?", options: ["Винаги", "Никога (функцията спира)", "Само ако е if", "След 1 сек"], correct: 1, explanation: "Return прекратява функцията веднага.", points: 2, xp: 5 },
            { id: 10, question: "Какво е Callback функция?", options: ["Функция, подадена като аргумент", "Телефонно обаждане", "Грешка в кода", "Главна функция"], correct: 0, explanation: "Тя се вика по-късно от друга функция.", points: 2, xp: 10 }
        ]
    },
    'arrays-quiz': {
        id: 'arrays-quiz',
        title: "Тест: Масиви",
        topic: "Масиви (Arrays)",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Какъв е индексът на първия елемент в масив?", options: ["1", "0", "-1", "any"], correct: 1, explanation: "Броенето в JS масиви почва от нула.", points: 2, xp: 5 },
            { id: 2, question: "Как се създава масив?", options: ["{}", "[]", "()", "<>"], correct: 1, explanation: "Използваме квадратни скоби [].", points: 2, xp: 5 },
            { id: 3, question: "Кое свойство дава броя елементи в масив?", options: ["count", "size", "length", "index"], correct: 2, explanation: "Свойството length връща дължината.", points: 2, xp: 5 },
            { id: 4, question: "Кой метод добавя елемент накрая?", options: ["pop()", "push()", "shift()", "add()"], correct: 1, explanation: "push() слага в края.", points: 2, xp: 5 },
            { id: 5, question: "Кой метод премахва последния елемент?", options: ["pop()", "push()", "unshift()", "delete"], correct: 0, explanation: "pop() вади от края.", points: 2, xp: 5 },
            { id: 6, question: "Как се достъпва вторият елемент на масив 'arr'?", options: ["arr(1)", "arr[1]", "arr[2]", "arr.index(1)"], correct: 1, explanation: "Индексът е 1 (второ място).", points: 2, xp: 5 },
            { id: 7, question: "Кой метод премахва ПЪРВИЯ елемент?", options: ["shift()", "unshift()", "slice()", "pop()"], correct: 0, explanation: "shift() вади от началото.", points: 2, xp: 5 },
            { id: 8, question: "Методът indexOf() връща:", options: ["Първи елемент", "Индекса на елемент", "Дължината", "ID"], correct: 1, explanation: "Намира позицията на стойност.", points: 2, xp: 5 },
            { id: 9, question: "Масивите в JS могат ли да съдържат различни типове (string и number)?", options: ["Да", "Не", "Само ако са 2 елемента", "Само в Node.js"], correct: 0, explanation: "JS масивите са хетерогенни.", points: 2, xp: 5 },
            { id: 10, question: "Методът reverse() прави какво?", options: ["Спира масива", "Обръща реда на елементите", "Трие масива", "Копира го"], correct: 1, explanation: "Първият става последен и т.н.", points: 2, xp: 10 }
        ]
    },
    'objects-quiz': {
        id: 'objects-quiz',
        title: "Тест: Обекти",
        topic: "Обекти (Objects)",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Как се дефинира обект?", options: ["{}", "[]", "()", "<>"], correct: 0, explanation: "Използваме фигурни скоби {}.", points: 2, xp: 5 },
            { id: 2, question: "Обектите съхраняват данни в двойки:", options: ["index:value", "key:value", "id:name", "x:y"], correct: 1, explanation: "Ключ и стойност (Key:Value).", points: 2, xp: 5 },
            { id: 3, question: "Как се достъпва свойство 'name' на обект 'user'?", options: ["user.name", "user(name)", "user->name", "user:name"], correct: 0, explanation: "Използваме точкова нотация.", points: 2, xp: 5 },
            { id: 4, question: "Как се дефинира метод в обект?", options: ["Като променлива", "Като функция в обекта", "Външно", "Не може"], correct: 1, explanation: "Методите са свойства функции.", points: 2, xp: 5 },
            { id: 5, question: "Какво означава ключовата дума 'this' в метод?", options: ["Текущия прозорец", "Текущия обект", "Следващия обект", "Нищо"], correct: 1, explanation: "this сочи към обекта, в който е метода.", points: 2, xp: 5 },
            { id: 6, question: "Може ли да добавим ново свойство на вече създаден обект?", options: ["Да", "Не", "Само с const", "Само с var"], correct: 0, explanation: "Обектите в JS са динамични.", points: 2, xp: 5 },
            { id: 7, question: "Как се трие свойство от обект?", options: ["remove", "delete obj.prop", "clear", "unset"], correct: 1, explanation: "Ключовата дума 'delete' премахва ключа.", points: 2, xp: 5 },
            { id: 8, question: "Какво връща typeof {}?", options: ["array", "object", "null", "struct"], correct: 1, explanation: "Връща 'object'.", points: 2, xp: 5 },
            { id: 9, question: "Как се достъпва свойство, ако името му е в променлива?", options: ["obj.var", "obj[var]", "obj(var)", "obj->var"], correct: 1, explanation: "Скобите [] позволяват динамичен достъп.", points: 2, xp: 5 },
            { id: 10, question: "JSON е акроним за:", options: ["Java String Object notation", "JavaScript Object Notation", "Just Simple Object Next", "Jquery System Object"], correct: 1, explanation: "Популярен формат за данни базиран на JS обекти.", points: 2, xp: 10 }
        ]
    },
    'console-quiz': {
        id: 'console-quiz',
        title: "Тест: Конзола",
        topic: "Работа с конзолата (console.log)",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Как се извежда съобщение в конзолата?", options: ["print()", "echo()", "console.log()", "log()"], correct: 2, explanation: "Използва се console.log().", points: 2, xp: 5 },
            { id: 2, question: "Кой обект съдържа метода log()?", options: ["window", "document", "console", "browser"], correct: 2, explanation: "console е вграден обект за дебъгване.", points: 2, xp: 5 },
            { id: 3, question: "Как се извежда предупреждение (warning)?", options: ["console.warn()", "console.error()", "console.alert()", "console.log()"], correct: 0, explanation: "warn() показва жълта икона в конзолата.", points: 2, xp: 5 },
            { id: 4, question: "Как се извежда грешка в конзолата?", options: ["console.fail()", "console.error()", "console.stop()", "console.bug()"], correct: 1, explanation: "error() показва червено съобщение.", points: 2, xp: 5 },
            { id: 5, question: "Може ли да извеждаме обекти в конзолата?", options: ["Да", "Не", "Само стрингове", "Само числа"], correct: 0, explanation: "console.log приема всякакви типове данни.", points: 2, xp: 5 },
            { id: 6, question: "Как се изчиства конзолата чрез код?", options: ["console.delete()", "console.clear()", "console.empty()", "console.reset()"], correct: 1, explanation: "clear() изтрива историята в таба.", points: 2, xp: 5 },
            { id: 7, question: "Кой метод показва данни под формата на таблица?", options: ["console.list()", "console.table()", "console.grid()", "console.view()"], correct: 1, explanation: "table() е много удобен за масиви от обекти.", points: 2, xp: 5 },
            { id: 8, question: "Какво прави console.count()?", options: ["Брои думите", "Брои колко пъти е извикан даден етикет", "Брои грешките", "Брои линиите код"], correct: 1, explanation: "Полезен е за следене на итерации.", points: 2, xp: 5 },
            { id: 9, question: "Можем ли да стилизираме конзолните съобщения с CSS?", options: ["Да, чрез %c", "Не", "Само цветове", "Само в Safari"], correct: 0, explanation: "С %c и втори параметър стринг със стилове.", points: 2, xp: 5 },
            { id: 10, question: "console.time() и console.timeEnd() служат за:", options: ["Показване на текущ час", "Измерване на време за изпълнение", "Таймер за чай", "Планиране на задачи"], correct: 1, explanation: "Използват се за профилиране на скоростта.", points: 2, xp: 10 }
        ]
    },
    'dom-quiz': {
        id: 'dom-quiz',
        title: "Тест: DOM",
        topic: "Основи на DOM",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Какво означава DOM?", options: ["Data Object Model", "Document Object Model", "Digital Object Mode", "Document Operation Model"], correct: 1, explanation: "Document Object Model е интерфейс за HTML.", points: 2, xp: 10 },
            { id: 2, question: "Кой обект представлява цялата уеб страница?", options: ["window", "page", "document", "html"], correct: 2, explanation: "document е входната точка към DOM.", points: 2, xp: 5 },
            { id: 3, question: "Как се избира елемент по ID?", options: ["getElementByClass", "getElementById", "selectId", "queryID"], correct: 1, explanation: "document.getElementById('id') е класически начин.", points: 2, xp: 5 },
            { id: 4, question: "Кой метод избира елементи чрез CSS селектор?", options: ["querySelector", "cssSelect", "findAll", "searchCSS"], correct: 0, explanation: "querySelector използва познатите CSS правила.", points: 2, xp: 5 },
            { id: 5, question: "Как се променя текстово съдържание на елемент?", options: ["textContent", "value", "src", "type"], correct: 0, explanation: "textContent или innerText променят текста.", points: 2, xp: 5 },
            { id: 6, question: "Как се добавя нов CSS клас на елемент?", options: ["element.addStyle", "element.classList.add", "element.style = ", "element.className++"], correct: 1, explanation: "classList.add е най-добрият начин.", points: 2, xp: 5 },
            { id: 7, question: "Какво прави метода createElement()?", options: ["Трие елемент", "Създава нов HTML възел", "Променя таг", "Копира елемент"], correct: 1, explanation: "Създава елемент в паметта, който трябва да се закачи.", points: 2, xp: 5 },
            { id: 8, question: "Методът appendChild() прави какво?", options: ["Добавя дете-елемент в края", "Слага в началото", "Трие дете", "Заменя дете"], correct: 0, explanation: "Слага новия възел като последно дете.", points: 2, xp: 5 },
            { id: 9, question: "Как се достъпва родителя на елемент?", options: ["childNode", "parentNode", "topNode", "root"], correct: 1, explanation: "parentNode сочи нагоре в дървото.", points: 2, xp: 5 },
            { id: 10, question: "innerHTML vs textContent:", options: ["Еднакви са", "innerHTML рендва HTML тагове", "textContent е по-бавен", "innerHTML е по-сигурен"], correct: 1, explanation: "innerHTML изпълнява HTML код, което може да е рисково.", points: 2, xp: 10 }
        ]
    },
    'events-quiz': {
        id: 'events-quiz',
        title: "Тест: Събития",
        topic: "Събития (Events)",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Кое събитие се активира при клик?", options: ["onhover", "onchange", "onclick", "onsubmit"], correct: 2, explanation: "onclick хваща клика.", points: 2, xp: 5 },
            { id: 2, question: "Как се закача слушател за събитие по модерен начин?", options: ["element.listen()", "element.addEventListener()", "element.attachEvent()", "element.on()"], correct: 1, explanation: "addEventListener е стандартът.", points: 2, xp: 5 },
            { id: 3, question: "Какво означава 'event.preventDefault()'?", options: ["Спира събитието", "Предотвратява действието по подразбиране", "Изпълнява го два пъти", "Трие елемента"], correct: 1, explanation: "Спира презареждане на форми или следване на линкове.", points: 2, xp: 5 },
            { id: 4, question: "Кое събитие се активира при промяна на инпут поле?", options: ["click", "focus", "change", "load"], correct: 2, explanation: "change се вика при завършена промяна.", points: 2, xp: 5 },
            { id: 5, question: "Събитието за натиснат клавиш е:", options: ["keydown", "mouseclick", "scroll", "focus"], correct: 0, explanation: "keydown хваща момента на натискане.", points: 2, xp: 5 },
            { id: 6, question: "Какво е Event Bubbling?", options: ["Събитието се предава нагоре към родителите", "Събитието се губи", "Елементът се надува", "Браузърът спира"], correct: 0, explanation: "Тръгва от таргета към документа.", points: 2, xp: 5 },
            { id: 7, question: "Как се премахва слушател на събитие?", options: ["removeEventListener", "stopListener", "delete event", "off()"], correct: 0, explanation: "removeEventListener премахва текущата функция.", points: 2, xp: 5 },
            { id: 8, question: "Кое събитие казва, че DOM е зареден?", options: ["load", "DOMContentLoaded", "ready", "finish"], correct: 1, explanation: "DOMContentLoaded е най-сигурният момент за JS.", points: 2, xp: 5 },
            { id: 9, question: "Какво съдържа обекта 'event'?", options: ["Нищо", "Информация за събитието", "Тайни кодове", "Браузърна парола"], correct: 1, explanation: "target, type, координаты и т.н.", points: 2, xp: 5 },
            { id: 10, question: "Събитието 'submit' се отнася за:", options: ["Снимки", "Линкове", "Форми", "Бутони"], correct: 2, explanation: "Активира се при изпращане на форма.", points: 2, xp: 10 }
        ]
    },
    'debug-quiz': {
        id: 'debug-quiz',
        title: "Тест: Дебъгване",
        topic: "Основни грешки и дебъгване",
        course: "Въведение в JavaScript",
        questions: [
            { id: 1, question: "Кой клавиш отваря DevTools в повечето браузъри?", options: ["F5", "F12", "F1", "F10"], correct: 1, explanation: "F12 е стандартът.", points: 2, xp: 5 },
            { id: 2, question: "Коя ключова дума спира кода за дебъгване?", options: ["stop", "halt", "debugger", "pause"], correct: 2, explanation: "debugger действа като автоматичен breakpoint.", points: 2, xp: 5 },
            { id: 3, question: "Какво е Syntax Error?", options: ["Логическа грешка", "Грешен правопис на кода", "Проблем с интернет", "Счупен компютър"], correct: 1, explanation: "Нарушени са правилата на езика.", points: 2, xp: 5 },
            { id: 4, question: "Какво е Reference Error?", options: ["Грешка в дизайна", "Опит за достъп до несъществуваща променлива", "Грешка в базата", "Проблем с мишката"], correct: 1, explanation: "Когато JS не знае какво е това име.", points: 2, xp: 5 },
            { id: 5, question: "В кой таб на DevTools виждаме грешките?", options: ["Elements", "Network", "Console", "Sources"], correct: 2, explanation: "Console е за логове и грешки.", points: 2, xp: 5 },
            { id: 6, question: "Какво прави табът 'Sources'?", options: ["Показва картинки", "Позволява слагане на breakpoints", "Мери скорост", "Трие файлове"], correct: 1, explanation: "Там се прави същинското дебъгване.", points: 2, xp: 5 },
            { id: 7, question: "Какво е 'Breakpoint'?", options: ["Място, където програмата се чупи", "Място, където кода спира за проверка", "Почивка за програмиста", "Край на файла"], correct: 1, explanation: "Точка на нарочно спиране.", points: 2, xp: 5 },
            { id: 8, question: "Какво означава Step Over?", options: ["Пропускане на ред", "Изпълнение на следващ ред без влизане във функции", "Спиране", "Рестарт"], correct: 1, explanation: "Минаваме на следваща линия в текущия обхват.", points: 2, xp: 5 },
            { id: 9, question: "Какво е Logical Error?", options: ["Кодът работи, но дава грешен резултат", "Кодът не се стартира", "Компютърът прегрява", "Браузърът се затваря"], correct: 0, explanation: "Грешка в логиката на програмиста.", points: 2, xp: 5 },
            { id: 10, question: "Кой инструмент помага за откриване на течове на памет?", options: ["Performance", "Memory", "Lighthouse", "Security"], correct: 1, explanation: "Memory табът прави snapshots на паметта.", points: 2, xp: 10 }
        ]
    },

    // === MATHEMATICS ===
    'algebra-quiz': {
        id: 'algebra-quiz',
        title: "Тест: Алгебра",
        topic: "Алгебра - основи",
        course: "Математика за 10. клас",
        questions: [
            { id: 1, question: "Колко е x, ако x + 5 = 12?", options: ["5", "7", "4", "17"], correct: 1, explanation: "Изчисляваме x = 12 - 5 = 7.", points: 2, xp: 5 },
            { id: 2, question: "Намерете x в уравнението 2x = 20:", options: ["10", "18", "22", "8"], correct: 0, explanation: "Делим на 2: x = 10.", points: 2, xp: 5 },
            { id: 3, question: "Колко е 3 на втора степен?", options: ["9", "6", "27", "81"], correct: 0, explanation: "3 * 3 = 9.", points: 2, xp: 5 },
            { id: 4, question: "На колко е равен корен квадратен от 64?", options: ["12", "16", "8", "32"], correct: 2, explanation: "8 * 8 = 64.", points: 2, xp: 5 },
            { id: 5, question: "Как се нарича уравнение от вида ax + b = 0?", options: ["Линейно", "Квадратно", "Вторична степен", "Тригонометрично"], correct: 0, explanation: "Това е уравнение от първа степен.", points: 2, xp: 5 },
            { id: 6, question: "Колко е 5! (пет факториел)?", options: ["15", "25", "120", "60"], correct: 2, explanation: "1*2*3*4*5 = 120.", points: 2, xp: 5 },
            { id: 7, question: "Кое е просто число?", options: ["14", "4", "9", "13"], correct: 3, explanation: "13 се дели само на 1 и на себе си.", points: 2, xp: 5 },
            { id: 8, question: "Какъв е резултатът от -10 + (-5)?", options: ["-5", "-15", "15", "-50"], correct: 1, explanation: "Два отрицателни знака се събират.", points: 2, xp: 5 },
            { id: 9, question: "Какво е модул от -7?", options: ["-7", "0", "7", "49"], correct: 2, explanation: "Разстоянието до 0 е винаги положително.", points: 2, xp: 5 },
            { id: 10, question: "Ако y = 3x - 2, колко е y при x = 4?", options: ["10", "14", "11", "12"], correct: 0, explanation: "3*4 - 2 = 10.", points: 2, xp: 10 }
        ]
    },
    'geometry-quiz': {
        id: 'geometry-quiz',
        title: "Тест: Геометрия",
        topic: "Геометрия - фигури",
        course: "Математика за 10. клас",
        questions: [
            { id: 1, question: "Сумата от ъглите в триъгълник е:", options: ["90°", "180°", "270°", "360°"], correct: 1, explanation: "Сборът на вътрешните ъгли е 180 градуса.", points: 2, xp: 5 },
            { id: 2, question: "Колко страни има шестоъгълникът?", options: ["4", "5", "6", "8"], correct: 2, explanation: "Шест страни.", points: 2, xp: 5 },
            { id: 3, question: "Какъв е триъгълник с два равни ъгъла?", options: ["Равностранен", "Равнобедрен", "Разностранен", "Правоъгълен"], correct: 1, explanation: "Две страни/ъгъла са равни.", points: 2, xp: 5 },
            { id: 4, question: "Формулата за лице на правоъгълник е:", options: ["a + b", "a * b", "2(a+b)", "a/b"], correct: 1, explanation: "Произведението на двете страни.", points: 2, xp: 5 },
            { id: 5, question: "Най-дългата страна в правоъгълен триъгълник се нарича:", options: ["Катет", "Хипотенуза", "Диагонал", "Радиус"], correct: 1, explanation: "Разположена е срещу правия ъгъл.", points: 2, xp: 5 },
            { id: 6, question: "Сумата от ъглите в четириъгълник е:", options: ["180°", "360°", "540°", "720°"], correct: 1, explanation: "Винаги е 360 градуса.", points: 2, xp: 5 },
            { id: 7, question: "Какво е Пи (π) приближено?", options: ["3.14", "2.14", "4.14", "1.14"], correct: 0, explanation: "Математическа константа.", points: 2, xp: 5 },
            { id: 8, question: "Колко е радиусът, ако диаметърът е 10?", options: ["20", "15", "5", "8"], correct: 2, explanation: "Радиусът е половината от диаметъра.", points: 2, xp: 5 },
            { id: 9, question: "Как се нарича отсечка, свързваща две точки от окръжност?", options: ["Диаметър", "Хорда", "Радиус", "Тангента"], correct: 1, explanation: "Хорда е общото понятие.", points: 2, xp: 5 },
            { id: 10, question: "Теоремата на Питагор е валидна за:", options: ["Всички фигури", "Само правоъгълни триъгълници", "Само квадрати", "Само кръгове"], correct: 1, explanation: "a² + b² = c².", points: 2, xp: 10 }
        ]
    },
    'trig-quiz': {
        id: 'trig-quiz',
        title: "Тест: Тригонометрия",
        topic: "Тригонометрия",
        course: "Математика за 10. клас",
        questions: [
            { id: 1, question: "Колко е sin(90°)?", options: ["0", "0.5", "1", "√2/2"], correct: 2, explanation: "Sin(90) е 1.", points: 2, xp: 5 },
            { id: 2, question: "Колко е cos(0°)?", options: ["-1", "1", "0.8", "√3/2"], correct: 1, explanation: "Cos(0) е точно 1.", points: 2, xp: 5 },
            { id: 3, question: "Какво е tg(x)?", options: ["sin/cos", "cos/sin", "sin+cos", "1/sin"], correct: 0, explanation: "Тангенс е отношението на синус към косинус.", points: 2, xp: 5 },
            { id: 4, question: "Основното тригонометрично тъждество е sin²x + cos²x = ?", options: ["2", "1", "-1", "sin x"], correct: 1, explanation: "Сборът от квадратите им е винаги 1.", points: 2, xp: 5 },
            { id: 5, question: "В кой квадрант sin и cos са положителни?", options: ["Първи", "Втори", "Трети", "Четвърти"], correct: 0, explanation: "В първи квадрант (0-90 градуса) всички са положителни.", points: 2, xp: 5 },
            { id: 6, question: "Колко градуса са π (пи) радиана?", options: ["90°", "180°", "270°", "360°"], correct: 1, explanation: "180 градуса е равно на π радиана.", points: 2, xp: 5 },
            { id: 7, question: "Каква е стойността на sin(30°)?", options: ["0.5", "0.86", "0.707", "1"], correct: 0, explanation: "Sin(30) е точно 1/2.", points: 2, xp: 5 },
            { id: 8, question: "Какво е ctg(x)?", options: ["1/tg(x)", "sin-cos", "sin*cos", "tg*2"], correct: 0, explanation: "Котангенс е реципрочната стойност на тангенс.", points: 2, xp: 5 },
            { id: 9, question: "Колко е cos(90°)?", options: ["1", "0", "-0.5", "0.2"], correct: 1, explanation: "Косинусът на прав ъгъл е нула.", points: 2, xp: 5 },
            { id: 10, question: "Периодът на функцията sin(x) е:", options: ["π", "2π", "1.5π", "4π"], correct: 1, explanation: "Синус се повтаря на всеки 360 градуса (2π).", points: 2, xp: 10 }
        ]
    },
    'quadratic-quiz': {
        id: 'quadratic-quiz',
        title: "Тест: Квадратни уравнения",
        topic: "Квадратно уравнение",
        course: "Математика за 10. клас",
        questions: [
            { id: 1, question: "Каква е дискриминантата на x² - 5x + 6 = 0?", options: ["1", "4", "25", "7"], correct: 0, explanation: "D = b² - 4ac = 25 - 4*1*6 = 25 - 24 = 1.", points: 2, xp: 10 },
            { id: 2, question: "Колко корена има при D < 0?", options: ["1", "2", "0", "Три"], correct: 2, explanation: "Няма реални корени.", points: 2, xp: 5 },
            { id: 3, question: "Колко корена има при D = 0?", options: ["4", "1", "2", "3"], correct: 1, explanation: "Има един двоен корен.", points: 2, xp: 5 },
            { id: 4, question: "Формулата за корените е x = (-b ± √D) / ?", options: ["a", "2a", "b", "2b"], correct: 1, explanation: "Дели се на два пъти коефициента 'a'.", points: 2, xp: 5 },
            { id: 5, question: "Общият вид на квадратното уравнение е:", options: ["ax + b = 0", "ax² + bx + c = 0", "ax³ + b = 0", "y = x + c"], correct: 1, explanation: "Втора степен е водеща.", points: 2, xp: 5 },
            { id: 6, question: "Какво гласят формулите на Виет за x1 + x2?", options: ["c/a", "-b/a", "b/2a", "-c/2a"], correct: 1, explanation: "Сборът на корените е -b/a.", points: 2, xp: 5 },
            { id: 7, question: "Какво гласят формулите на Виет за x1 * x2?", options: ["c/a", "b/a", "-b/a", "a/c"], correct: 0, explanation: "Произведението на корените е c/a.", points: 2, xp: 5 },
            { id: 8, question: "Ако x² = 9, кои са корените?", options: ["3", "-3", "3 и -3", "9 и -9"], correct: 2, explanation: "И двете числа на квадрат дават 9.", points: 2, xp: 5 },
            { id: 9, question: "Графиката на квадратно уравнение се нарича:", options: ["Парабола", "Хипербола", "Права", "Диаметър"], correct: 0, explanation: "Това е U-образна крива.", points: 2, xp: 5 },
            { id: 10, question: "Ако а > 0, параболата е обърната:", options: ["Нагоре", "Надолу", "Наляво", "По диагонал"], correct: 0, explanation: "При положително 'а', параболата е 'усмихната' (нагоре).", points: 2, xp: 10 }
        ]
    },
    'math-functions-quiz': {
        id: 'math-functions-quiz',
        title: "Тест: Функции",
        topic: "Функции и графики",
        course: "Математика за 10. клас",
        questions: [
            { id: 1, question: "Графиката на y = ax + b е:", options: ["Парабола", "Права линия", "Окръжност", "Хипербола"], correct: 1, explanation: "Линейна функция.", points: 2, xp: 5 },
            { id: 2, question: "Кой коефициент определя наклона на правата y = kx + b?", options: ["b", "k", "x", "y"], correct: 1, explanation: "k е ъгловият коефициент.", points: 2, xp: 5 },
            { id: 3, question: "Къде правата пресича оста y?", options: ["В точка b", "В точка k", "В началото", "В точка x"], correct: 0, explanation: "При x=0, y=b.", points: 2, xp: 5 },
            { id: 4, question: "Функцията y = 1/x се нарича:", options: ["Линейна", "Параболична", "Обратна пропорционалност", "Константна"], correct: 2, explanation: "Графиката е хипербола.", points: 2, xp: 5 },
            { id: 5, question: "Какво е дефиниционна област (D)?", options: ["Множеството от възможни стойности на y", "Множеството от възможни стойности на x", "Цветът на графиката", "Края на функцията"], correct: 1, explanation: "Всички x, за които функцията е дефинирана.", points: 2, xp: 5 },
            { id: 6, question: "Ако k > 0, линейната функция е:", options: ["Растяща", "Намаляваща", "Постоянна", "Вертикална"], correct: 0, explanation: "С увеличение на x се увеличава и y.", points: 2, xp: 5 },
            { id: 7, question: "Колко е y(2) ако y = x² - 1?", options: ["1", "3", "5", "0"], correct: 1, explanation: "2*2 - 1 = 3.", points: 2, xp: 5 },
            { id: 8, question: "Тестът на вертикалната права проверява:", options: ["Дали е права", "Дали е функция", "Цвета", "Дължината"], correct: 1, explanation: "Ако вертикала пресича в повече от една точка, не е функция.", points: 2, xp: 5 },
            { id: 9, question: "Как се нарича y в y = f(x)?", options: ["Аргумент", "Стойност (Зависима променлива)", "Параметър", "Случайно число"], correct: 1, explanation: "x е аргумент, y е функцията.", points: 2, xp: 5 },
            { id: 10, question: "Четна функция е симетрична спрямо:", options: ["Оста x", "Оста y", "Началото на координатите", "Нищо"], correct: 1, explanation: "f(-x) = f(x).", points: 2, xp: 10 }
        ]
    },
    'systems-quiz': {
        id: 'systems-quiz',
        title: "Тест: Системи уравнения",
        topic: "Системи уравнения",
        course: "Математика за 10. клас",
        questions: [
            { id: 1, question: "Колко решения има система от успоредни прави?", options: ["1", "2", "0", "Безброй"], correct: 2, explanation: "Няма пресечна точка, значи няма решение.", points: 2, xp: 10 },
            { id: 2, question: "Кой метод се използва за решаване на системи?", options: ["Заместване", "Графичен", "Събиране", "Всички изброени"], correct: 3, explanation: "Има много методи за решаване.", points: 2, xp: 5 },
            { id: 3, question: "Ако правите съвпадат, системата има:", options: ["0 решения", "1 решение", "Безброй решения", "2 решения"], correct: 2, explanation: "Всяка точка от едната е точка и от другата.", points: 2, xp: 5 },
            { id: 4, question: "Колко е x в системата: x+y=5, x-y=1?", options: ["2", "3", "4", "5"], correct: 1, explanation: "Събираме ги: 2x = 6, x = 3.", points: 2, xp: 5 },
            { id: 5, question: "Колко е y в предишната система?", options: ["1", "2", "3", "4"], correct: 1, explanation: "3 + y = 5, y = 2.", points: 2, xp: 5 },
            { id: 6, question: "Система от две линейни уравнения може да има:", options: ["Точно 1, 0 или безброй решения", "Винаги 1", "Винаги 2", "Само безброй"], correct: 0, explanation: "Зависи от разположението на правите.", points: 2, xp: 5 },
            { id: 7, question: "Методът чрез заместване изисква:", options: ["Чертане", "Изразяване на едната променлива чрез другата", "Умножение с 0", "Триене на уравнения"], correct: 1, explanation: "Заместваме израза в другото уравнение.", points: 2, xp: 5 },
            { id: 8, question: "Графичното решение е:", options: ["Произволна точка", "Пресечната точка на правите", "Най-горната точка", "Най-долната точка"], correct: 1, explanation: "Там, където графиците се пресичат.", points: 2, xp: 5 },
            { id: 9, question: "Ако уравненията са пропорционални (напр. x+y=2 и 2x+2y=4), те:", options: ["Са успоредни", "Се пресичат", "Съвпадат", "Са перпендикулярни"], correct: 2, explanation: "Това са едни и същи прави.", points: 2, xp: 5 },
            { id: 10, question: "Детерминантата помага за решаване чрез:", options: ["Метод на Гаус", "Правило на Крамер", "Метод на заместване", "Метод на изключване"], correct: 1, explanation: "Крамер ползва детерминанти за системи.", points: 2, xp: 10 }
        ]
    },
    'analytical-geom-quiz': {
        id: 'analytical-geom-quiz',
        title: "Тест: Аналитична Геометрия",
        topic: "Аналитична Геометрия",
        course: "Математика",
        questions: [
            { id: 1, question: "Какво описва уравнението (x-a)² + (y-b)² = r²?", options: ["Права", "Окръжност", "Парабола", "Хипербола"], correct: 1, explanation: "Това е уравнение на окръжност с център (a,b) и радиус r.", points: 2, xp: 10 },
            { id: 2, question: "Координатите на центъра на окръжността x² + y² = 25 са:", options: ["(5,5)", "(0,0)", "(25,25)", "(1,1)"], correct: 1, explanation: "Тук a=0 и b=0.", points: 2, xp: 5 },
            { id: 3, question: "Колко е радиусът на окръжността x² + y² = 25?", options: ["25", "5", "10", "50"], correct: 1, explanation: "√25 = 5.", points: 2, xp: 5 },
            { id: 4, question: "Ако две прави имат еднакви наклони, те са:", options: ["Перпендикулярни", "Успоредни", "Пресичащи се", "Еднакви"], correct: 1, explanation: "Успоредните прави имат равен k.", points: 2, xp: 5 },
            { id: 5, question: "Формулата за разстояние между две точки A(x1,y1) и B(x2,y2) включва:", options: ["Корен квадратен", "Логаритъм", "Синус", "Нищо"], correct: 0, explanation: "d = √((x2-x1)² + (y2-y1)²).", points: 2, xp: 5 },
            { id: 6, question: "Точка M(x,y) е среда на отсечката AB. Как се намира x?", options: ["x1 * x2", "(x1 + x2) / 2", "x1 - x2", "x1²"], correct: 1, explanation: "Средно аритметично от координатите на краищата.", points: 2, xp: 5 },
            { id: 7, question: "Наклонът (k) на права през (1,2) и (3,6) е:", options: ["1", "2", "3", "4"], correct: 1, explanation: "(6-2) / (3-1) = 4 / 2 = 2.", points: 2, xp: 5 },
            { id: 8, question: "Уравнението y = 5 е:", options: ["Вертикална права", "Хоризонтална права", "Точка", "Кръг"], correct: 1, explanation: "Успоредна е на оста x.", points: 2, xp: 5 },
            { id: 9, question: "Уравнението x = -2 е:", options: ["Хоризонтална права", "Вертикална права", "Наклонена права", "Парабола"], correct: 1, explanation: "Успоредна е на оста y.", points: 2, xp: 5 },
            { id: 10, question: "При кои коефициенти правите са перпендикулярни?", options: ["k1 = k2", "k1 * k2 = -1", "k1 + k2 = 0", "k1 / k2 = 1"], correct: 1, explanation: "Произведението на наклоните им трябва да е -1.", points: 2, xp: 10 }
        ]
    },
    'prob-quiz': {
        id: 'prob-quiz',
        title: "Тест: Вероятности",
        topic: "Комбинаторика и вероятности",
        course: "Математика",
        questions: [
            { id: 1, question: "Шансът да се падне 6 на зар е:", options: ["1/2", "1/6", "1/12", "0.5"], correct: 1, explanation: "Зарът има шест страни, една е 6.", points: 2, xp: 5 },
            { id: 2, question: "Сумата от вероятностите на всички събития е:", options: ["0", "0.5", "1", "100"], correct: 2, explanation: "Винаги сборът им е 1 (100%).", points: 2, xp: 5 },
            { id: 3, question: "Каква е вероятността за падане на ези при хвърляне на монета?", options: ["0.2", "0.5", "1.0", "0.25"], correct: 1, explanation: "Две възможности, една е ези.", points: 2, xp: 5 },
            { id: 4, question: "Какво е невъзможно събитие?", options: ["Вероятност 1", "Вероятност 0.5", "Вероятност 0", "Вероятност 0.1"], correct: 2, explanation: "Това, което никога няма да се случи.", points: 2, xp: 5 },
            { id: 5, question: "Какво събитие има вероятност 1?", options: ["Невъзможно", "Случайно", "Достоверно (Сигурно)", "Рядко"], correct: 2, explanation: "Сигурно събитие, което винаги се случва.", points: 2, xp: 5 },
            { id: 6, question: "Колко комбинации от две букви (A, B) са възможни без повторение?", options: ["1", "2", "3", "4"], correct: 1, explanation: "AB и BA (ако редът е важен) или само 1 (ако не е). Предполагаме пермутация.", points: 2, xp: 5 },
            { id: 7, question: "Шансът да изтеглите асо от колода с 52 карти е:", options: ["1/13", "1/52", "4/13", "1/4"], correct: 0, explanation: "4 аса / 52 карти = 1/13.", points: 2, xp: 5 },
            { id: 8, question: "Как се нарича учението за шанса?", options: ["Геометрия", "Вероятности", "Алгебра", "Анализ"], correct: 1, explanation: "Теория на вероятностите.", points: 2, xp: 5 },
            { id: 9, question: "Ако хвърляме два зара, колко са общо възможностите?", options: ["12", "36", "64", "24"], correct: 1, explanation: "6 * 6 = 36.", points: 2, xp: 5 },
            { id: 10, question: "Вероятност от 0.75 е равна на:", options: ["25%", "50%", "75%", "100%"], correct: 2, explanation: "Умножаваме по 100 за проценти.", points: 2, xp: 10 }
        ]
    },

    // === BULGARIAN LANGUAGE ===
    'bg-grammar-quiz': {
        id: 'bg-grammar-quiz',
        title: "Тест: Граматика",
        topic: "Български език (граматика)",
        course: "Български език за 7. клас",
        questions: [
            { id: 1, question: "Коя от думите е глагол?", options: ["Бял", "Бягам", "Бързо", "Бягство"], correct: 1, explanation: "Бягам изразява действие.", points: 2, xp: 5 },
            { id: 2, question: "Коя дума е съществително име?", options: ["Пея", "Песен", "Пеещ", "Красиво"], correct: 1, explanation: "Песен е име на предмет/явление.", points: 2, xp: 5 },
            { id: 3, question: "Коя дума е прилагателно име?", options: ["Зелен", "Зеленина", "Зеленея", "Бързо"], correct: 0, explanation: "Зелен описва признак.", points: 2, xp: 5 },
            { id: 4, question: "Коя е подлога в изречението 'Котката спи'?", options: ["Котката", "спи", "е", "никоя"], correct: 0, explanation: "Котката е вършителят на действието.", points: 2, xp: 5 },
            { id: 5, question: "Какво е сказуемото?", options: ["Кой върши действие", "Самото действие", "Признак", "Място"], correct: 1, explanation: "Сказуемото изразява действие или състояние.", points: 2, xp: 5 },
            { id: 6, question: "Кое изречение е просто?", options: ["Той дойде и седна.", "Слънцето грее.", "Когато завали, ще спрем.", "Аз уча, а тя пее."], correct: 1, explanation: "Има само едно сказуемо.", points: 2, xp: 5 },
            { id: 7, question: "Коя дума е наречие?", options: ["Бързо", "Бърз", "Бързина", "Бързам"], correct: 0, explanation: "Бързо описва начина на действие.", points: 2, xp: 5 },
            { id: 8, question: "Какво е местоимението 'аз'?", options: ["Лично", "Притежателно", "Показателно", "Въпросително"], correct: 0, explanation: "Аз, ти, той са лични местоимения.", points: 2, xp: 5 },
            { id: 9, question: "Кое е правилното членуване на подлога (м.р. ед.ч.)?", options: ["Краткия член", "Пълния член", "Без член", "С 'то'"], correct: 1, explanation: "Подлогът в м.р. ед.ч. се членува с пълен член (-ът/-ят).", points: 2, xp: 5 },
            { id: 10, question: "Коя дума е числително име?", options: ["Пет", "Петица", "Пети", "Всички изброени"], correct: 3, explanation: "Всички те изразяват брой или ред.", points: 2, xp: 10 }
        ]
    },
    'bg-lit-quiz': {
        id: 'bg-lit-quiz',
        title: "Тест: Литература",
        topic: "Литература",
        course: "Български език за 7. клас",
        questions: [
            { id: 1, question: "Кой написа 'История славянобългарска'?", options: ["Ботев", "Вазов", "Паисий", "Каравелов"], correct: 2, explanation: "Паисий Хилендарски, 1762 г.", points: 2, xp: 5 },
            { id: 2, question: "Какъв жанр е 'Немили-недраги'?", options: ["Повест", "Роман", "Разказ", "Стихотворение"], correct: 0, explanation: "Това е повест от Иван Вазов.", points: 2, xp: 5 },
            { id: 3, question: "Кой е авторът на 'На прощаване'?", options: ["Иван Вазов", "Христо Ботев", "Любен Каравелов", "Елин Пелин"], correct: 1, explanation: "Ботев пише това за своята майка.", points: 2, xp: 5 },
            { id: 4, question: "Кое произведение е написано от Алеко Константинов?", options: ["Бай Ганьо", "Под игото", "Гераците", "Една българка"], correct: 0, explanation: "Алеко е създателят на образа на Бай Ганьо.", points: 2, xp: 5 },
            { id: 5, question: "Кой е героят в 'Една българка'?", options: ["Баба Илийца", "Рада Госпожина", "Бойчо Огнянов", "Македонски"], correct: 0, explanation: "Баба Илийца помага на бунтовника.", points: 2, xp: 5 },
            { id: 6, question: "Къде се развива действието в 'По жътва'?", options: ["На бойното поле", "На нивата", "В училище", "В града"], correct: 1, explanation: "Елин Пелин описва труда на селяните на нивата.", points: 2, xp: 5 },
            { id: 7, question: "Кой е 'Патриархът на българската литература'?", options: ["Христо Ботев", "Иван Вазов", "Йордан Йовков", "Пейо Яворов"], correct: 1, explanation: "Вазов е наречен така заради огромното си творчество.", points: 2, xp: 5 },
            { id: 8, question: "Кой е авторът на 'По жицата'?", options: ["Йордан Йовков", "Елин Пелин", "Никола Вапцаров", "Димчо Дебелянов"], correct: 0, explanation: "Йовков е майстор на късия разказ.", points: 2, xp: 5 },
            { id: 9, question: "Какво е метафора?", options: ["Пряко сравнение", "Преносно значение", "Повторение", "Противопоставяне"], correct: 1, explanation: "Пренасяне на признак от един предмет на друг.", points: 2, xp: 5 },
            { id: 10, question: "Кое е основното чувство в 'Опълченците на Шипка'?", options: ["Тъга", "Възторг и преклонение", "Страх", "Омраза"], correct: 1, explanation: "Вазов възпява подвига на героите.", points: 2, xp: 10 }
        ]
    },
    'bg-ortho-quiz': {
        id: 'bg-ortho-quiz',
        title: "Тест: Правопис",
        topic: "Правопис и пунктоация",
        course: "Български език за 7. клас",
        questions: [
            { id: 1, question: "Кое е правилното изписване?", options: ["Очудване", "Учудване", "Учудвам", "Очудвам се"], correct: 1, explanation: "Правилно е 'Учудване'.", points: 2, xp: 5 },
            { id: 2, question: "Коя дума е написана грешно?", options: ["Сграда", "Зграда", "Спирка", "Сбор"], correct: 1, explanation: "Пише се 'Сграда', въпреки че се чува 'з'.", points: 2, xp: 5 },
            { id: 3, question: "Къде трябва да има запетая?", options: ["Той дойде и заспа.", "Той дойде, но не заспа.", "Яж и пий.", "Бързо и лесно."], correct: 1, explanation: "Пред съюза 'но' винаги се пише запетая.", points: 2, xp: 5 },
            { id: 4, question: "Кое е правилно?", options: ["Полицейски", "Полицейскии", "Полицейският", "Полицеиски"], correct: 0, explanation: "Прилагателните на -ски в м.р. завършват на 'и'.", points: 2, xp: 5 },
            { id: 5, question: "Къде се пише 'ъ'?", options: ["Със", "Във", "Ъгъл", "Всички"], correct: 2, explanation: "Ъгъл започва с ъ.", points: 2, xp: 5 },
            { id: 6, question: "Коя дума е правилна?", options: ["Празник", "Праздник", "Празникът", "Празничен"], correct: 0, explanation: "В съвременния български език 'д' е отпаднало.", points: 2, xp: 5 },
            { id: 7, question: "Кое е правилното изписване на сложна дума?", options: ["Кандидат-студент", "Кандидат студент", "Кандидатстудент", "Кандидат_студент"], correct: 0, explanation: "Пише се с дефис (малко тире).", points: 2, xp: 5 },
            { id: 8, question: "Къде се пишат големи букви?", options: ["Начало на изречение", "Собствени имена", "Географски обекти", "Всички изброени"], correct: 3, explanation: "Това са основни правила за главна буква.", points: 2, xp: 5 },
            { id: 9, question: "Коя е правилната форма?", options: ["Вкъщи", "В къщи", "В-къщи", "Фкъщи"], correct: 0, explanation: "Пише се слято като наречие.", points: 2, xp: 5 },
            { id: 10, question: "Как се пише 'не' пред глаголи?", options: ["Слято", "Разделно", "С тире", "Зависи"], correct: 1, explanation: "Винаги се пише разделно, напр. 'не мога'.", points: 2, xp: 10 }
        ]
    },
    'bg-analysis-quiz': {
        id: 'bg-analysis-quiz',
        title: "Тест: Анализ на произведения",
        topic: "Анализ на лит.произведения",
        course: "Български език",
        questions: [
            { id: 1, question: "Къде се развива действието в 'Ела се виж'?", options: ["В селото", "В града", "В чужбина", "На планината"], correct: 0, explanation: "Действието е в типична селска среда.", points: 2, xp: 5 },
            { id: 2, question: "Каква е основната тема в 'На прощаване'?", options: ["Любовта към децата", "Изборът на пътя и саможертвата", "Красотата на природата", "Зимната вечер"], correct: 1, explanation: "Героят се прощава с майка си преди битката.", points: 2, xp: 5 },
            { id: 3, question: "Кого олицетворява Бай Ганьо?", options: ["Идеалния българин", "Критичен образ на част от обществото", "Светец", "Войник"], correct: 1, explanation: "Алеко критикува негативните черти чрез този образ.", points: 2, xp: 5 },
            { id: 4, question: "Какво символизира 'бялата лястовица' у Йовков?", options: ["Зимата", "Надеждата", "Смъртта", "Глада"], correct: 1, explanation: "Тя е символ на чудото и надеждата за изцеление.", points: 2, xp: 5 },
            { id: 5, question: "Кой е конфликтът в 'Неразделни'?", options: ["Човек - природа", "Любов - обществени норми", "Война - мир", "Богати - бедни"], correct: 1, explanation: "Любовта на младите се сблъсква с волята на родителите.", points: 2, xp: 5 },
            { id: 6, question: "Каква е ролята на природата в 'По жътва'?", options: ["Само фон", "Жив участник, който съпреживява трагедията", "Няма природа", "Красив декор"], correct: 1, explanation: "Природата онемява пред смъртта на Пенка.", points: 2, xp: 5 },
            { id: 7, question: "Какъв е тонът в 'Опълченците на Шипка'?", options: ["Ироничен", "Оптимистичен и патетичен", "Песимистичен", "Скучен"], correct: 1, explanation: "Внушава гордост и национално достойнство.", points: 2, xp: 5 },
            { id: 8, question: "Каква е идеята на 'История славянобългарска'?", options: ["Научно изследване", "Национално пробуждане", "Забавление", "Пътеводител"], correct: 1, explanation: "Паисий иска да вдъхне самочувствие на българите.", points: 2, xp: 5 },
            { id: 9, question: "Кой е централния образ в 'Една българка'?", options: ["Бунтовникът", "Баба Илийца", "Игуменът", "Калугерът"], correct: 1, explanation: "Тя е въплъщение на християнското милосърдие.", points: 2, xp: 5 },
            { id: 10, question: "Как завършва стихотворението 'На прощаване'?", options: ["С пълна победа", "Алтернативни финали - героична смърт или победно завръщане", "С бягство", "Сватба"], correct: 1, explanation: "Ботев разглежда и двете възможности за юнака.", points: 2, xp: 10 }
        ]
    },
    'reading-comp-quiz': {
        id: 'reading-comp-quiz',
        title: "Тест: Четивна грамотност",
        topic: "Четивна грамотност",
        course: "Български език",
        questions: [
            { id: 1, question: "Какво е основното в научно-популярния текст?", options: ["Емоции", "Факти и информация", "Рими", "Диалог"], correct: 1, explanation: "Текстовете целят информиране чрез факти.", points: 2, xp: 5 },
            { id: 2, question: "Как се нарича краткото резюме на книга?", options: ["Заглавие", "Анотация", "Глава", "Епилог"], correct: 1, explanation: "Анотацията ни запознава накратко със съдържанието.", points: 2, xp: 5 },
            { id: 3, question: "Коя част от вестника съдържа мнение на редактора?", options: ["Реклама", "Уводна статия (едиториал)", "Програма", "Кръстословица"], correct: 1, explanation: "Там се изразява официалната позиция.", points: 2, xp: 5 },
            { id: 4, question: "Какво трябва да направим първо при четене с разбиране?", options: ["Да пишем", "Да прочетем внимателно целия текст", "Да гледаме картинките", "Да си тръгнем"], correct: 1, explanation: "Цялостният прочит е основа за разбирането.", points: 2, xp: 5 },
            { id: 5, question: "Кое от изброените е източник на информация?", options: ["Енциклопедия", "Речник", "Интернет", "Всички изброени"], correct: 3, explanation: "Всички те ни дават знания.", points: 2, xp: 5 },
            { id: 6, question: "Какво е контекст?", options: ["Текстът около дадена дума/фраза", "Вид шрифт", "Заглавна страница", "Хартията за печат"], correct: 0, explanation: "Контекстът ни помага да разберем точното значение.", points: 2, xp: 5 },
            { id: 7, question: "Какво означава 'критично мислене' при четене?", options: ["Да критикуваме автора", "Да анализираме и оценяваме информацията", "Да четем бързо", "Да помним всичко"], correct: 1, explanation: "Не трябва да приемаме всичко без проверка.", points: 2, xp: 5 },
            { id: 8, question: "Какво е хиперлинк в онлайн текст?", options: ["Голям шрифт", "Връзка към друга страница", "Реклама", "Картинка"], correct: 1, explanation: "Позволява ни да навигираме между документи.", points: 2, xp: 5 },
            { id: 9, question: "За какво служат подзаглавията?", options: ["За украса", "За разделяне на текста на логически части", "За повече страници", "За объркване"], correct: 1, explanation: "Улесняват намирането на информация.", points: 2, xp: 5 },
            { id: 10, question: "Какво е основна идея на текста?", options: ["Първото изречение", "Най-дългата дума", "Това, което авторът иска да ни каже най-важно", "Името на автора"], correct: 2, explanation: "Централното послание на текста.", points: 2, xp: 10 }
        ]
    },

    // === FOREIGN LANGUAGES ===
    'en-grammar-quiz': {
        id: 'en-grammar-quiz',
        title: "English: Tenses",
        topic: "Present Simple vs Continuous",
        course: "Английски език (A2)",
        questions: [
            { id: 1, question: "She ____ to music every day.", options: ["listens", "is listening", "listen", "listened"], correct: 0, explanation: "Habitual action uses Present Simple.", points: 2, xp: 5 },
            { id: 2, question: "They ____ a movie right now.", options: ["watch", "are watching", "watches", "is watching"], correct: 1, explanation: "Action happening now uses Present Continuous.", points: 2, xp: 5 },
            { id: 3, question: "____ you like pizza?", options: ["Do", "Does", "Has", "Is"], correct: 0, explanation: "We use 'do' for questions with 'you' in Present Simple.", points: 2, xp: 5 },
            { id: 4, question: "He ____ not like cold weather.", options: ["do", "does", "cannot", "are"], correct: 1, explanation: "Negative for 'he' uses 'does not'.", points: 2, xp: 5 },
            { id: 5, question: "Look! It ____.", options: ["rains", "is raining", "was rain", "raining"], correct: 1, explanation: "Something happening at the moment of speaking.", points: 2, xp: 5 },
            { id: 6, question: "How often ____ you go to the gym?", options: ["do", "will", "does", "have"], correct: 0, explanation: "Asking about frequency.", points: 2, xp: 5 },
            { id: 7, question: "I ____ always happy to see you.", options: ["is", "am", "are", "be"], correct: 1, explanation: "'I' takes 'am'.", points: 2, xp: 5 },
            { id: 8, question: "My mother ____ in a hospital.", options: ["work", "works", "working", "is work"], correct: 1, explanation: "Third person singular adds -s.", points: 2, xp: 5 },
            { id: 9, question: "We ____ at the party tonight.", options: ["sing", "are singing", "sings", "is singing"], correct: 1, explanation: "Future arrangement.", points: 2, xp: 5 },
            { id: 10, question: "Water ____ at 100 degrees.", options: ["boil", "boils", "is boiling", "boiling"], correct: 1, explanation: "Scientific fact uses Present Simple.", points: 2, xp: 10 }
        ]
    },
    'en-present-cont-quiz': {
        id: 'en-present-cont-quiz',
        title: "English: Present Continuous",
        topic: "Present Continuous",
        course: "Английски език (A2)",
        questions: [
            { id: 1, question: "What ____ you doing right now?", options: ["be", "did", "are", "have"], correct: 2, explanation: "Present Continuous for 'you' uses 'are'.", points: 2, xp: 5 },
            { id: 2, question: "I ____ study for my test at the moment.", options: ["am", "being", "do", "will"], correct: 0, explanation: "'I' uses 'am' in continuous form.", points: 2, xp: 5 },
            { id: 3, question: "Why ____ she crying?", options: ["was", "is", "were", "does"], correct: 1, explanation: "'She' uses 'is'.", points: 2, xp: 5 },
            { id: 4, question: "They ____ reading a book.", options: ["isn't", "aren't", "doesn't", "don't"], correct: 1, explanation: "Negative for 'they' is 'are not' (aren't).", points: 2, xp: 5 },
            { id: 5, question: "Listen! The birds ____.", options: ["sings", "are singing", "is singing", "sing"], correct: 1, explanation: "Action in progress.", points: 2, xp: 5 },
            { id: 6, question: "____ it raining outside?", options: ["Is", "Am", "Are", "Do"], correct: 0, explanation: "Question form for 'it'.", points: 2, xp: 5 },
            { id: 7, question: "We ____ dinner together.", options: ["having", "are having", "is having", "have"], correct: 1, explanation: "Current activity.", points: 2, xp: 5 },
            { id: 8, question: "He ____ coming to the party.", options: ["is not", "am not", "are not", "does not"], correct: 0, explanation: "Negative continuous for 'he'.", points: 2, xp: 5 },
            { id: 9, question: "What ____ they talking about?", options: ["was", "were", "are", "be"], correct: 2, explanation: "Question with 'they' in present continuous.", points: 2, xp: 5 },
            { id: 10, question: "I ____ not feeling well.", options: ["am", "is", "being", "done"], correct: 0, explanation: "Personal state at the moment.", points: 2, xp: 10 }
        ]
    },
    'en-vocab-quiz': {
        id: 'en-vocab-quiz',
        title: "English: Vocabulary",
        topic: "Vocabulary - Common Verbs",
        course: "Английски език (A2)",
        questions: [
            { id: 1, question: "Opposite of 'win'?", options: ["jump", "lose", "fly", "play"], correct: 1, explanation: "Lose is the opposite of winning.", points: 2, xp: 5 },
            { id: 2, question: "Smallest room in the house where you sleep?", options: ["Kitchen", "Bathroom", "Bedroom", "Garden"], correct: 2, explanation: "You sleep in the bedroom.", points: 2, xp: 5 },
            { id: 3, question: "A person who teaches is a ____.", options: ["Student", "Doctor", "Teacher", "Nurse"], correct: 2, explanation: "A teacher provides education.", points: 2, xp: 5 },
            { id: 4, question: "Which animal says 'woof'?", options: ["Cat", "Dog", "Bird", "Fish"], correct: 1, explanation: "Dogs bark (woof).", points: 2, xp: 5 },
            { id: 5, question: "Color of the grass is usually ____.", options: ["Red", "Blue", "Green", "Yellow"], correct: 2, explanation: "Grass is green.", points: 2, xp: 5 },
            { id: 6, question: "Opposite of 'big'?", options: ["Fast", "High", "Small", "Long"], correct: 2, explanation: "Small is the opposite of big.", points: 2, xp: 5 },
            { id: 7, question: "Which fruit is yellow?", options: ["Apple", "Orange", "Banana", "Grape"], correct: 2, explanation: "Bananas are yellow when ripe.", points: 2, xp: 5 },
            { id: 8, question: "Where do you buy bread?", options: ["Library", "Bakery", "Cinema", "Park"], correct: 1, explanation: "Bread is made in a bakery.", points: 2, xp: 5 },
            { id: 9, question: "The day after Monday is ____.", options: ["Wednesday", "Tuesday", "Sunday", "Friday"], correct: 1, explanation: "Tuesday follows Monday.", points: 2, xp: 5 },
            { id: 10, question: "Vehicle with four wheels for people?", options: ["Bicycle", "Car", "Boat", "Plane"], correct: 1, explanation: "A car is a common 4-wheeled vehicle.", points: 2, xp: 10 }
        ]
    },


    // === HISTORY ===
    'hist-ancient-quiz': {
        id: 'hist-ancient-quiz',
        title: "Тест: Античност",
        topic: "Древна Гърция и Рим",
        course: "История за 8. клас",
        questions: [
            { id: 1, question: "Богът на гръмотевиците в Гърция е:", options: ["Аполон", "Посейдон", "Зевс", "Хадес"], correct: 2, explanation: "Зевс е върховният бог и господар на небето.", points: 2, xp: 5 },
            { id: 2, question: "Кой град-държава е известен с военната си дисциплина?", options: ["Атина", "Спарта", "Коринт", "Тива"], correct: 1, explanation: "Спарта е символ на войнственост.", points: 2, xp: 5 },
            { id: 3, question: "Кой е първият император на Рим?", options: ["Юлий Цезар", "Октавиан Август", "Нерон", "Траян"], correct: 1, explanation: "Август поставя началото на империята.", points: 2, xp: 5 },
            { id: 4, question: "Къде се появява първата демокрация?", options: ["Рим", "Египет", "Атина", "Вавилон"], correct: 2, explanation: "Атина е родното място на демокрацията.", points: 2, xp: 5 },
            { id: 5, question: "Кой е Александър Македонски?", options: ["Римски папа", "Завладял Персийската империя", "Гръцки философ", "Египетски фараон"], correct: 1, explanation: "Александър Велики създава една от най-големите империи.", points: 2, xp: 5 },
            { id: 6, question: "Езикът на древен Рим е:", options: ["Гръцки", "Латински", "Италиански", "Арабски"], correct: 1, explanation: "Латинският е езикът на империята.", points: 2, xp: 5 },
            { id: 7, question: "Кой е авторът на 'Илиада' и 'Одисея'?", options: ["Платон", "Аристотел", "Омир", "Перикъл"], correct: 2, explanation: "Омир е легендарният поет.", points: 2, xp: 5 },
            { id: 8, question: "Кое чудо на света се намира в Египет?", options: ["Висящите градини", "Пирамидите в Гиза", "Колосът от Родос", "Фарът в Александрия"], correct: 1, explanation: "Пирамидите са единственото запазено чудо.", points: 2, xp: 5 },
            { id: 9, question: "Какво означава 'Pax Romana'?", options: ["Римска баня", "Римски мир", "Римска войска", "Римски път"], correct: 1, explanation: "Дълъг период на относителна стабилност.", points: 2, xp: 5 },
            { id: 10, question: "Кой философ е учител на Александър Македонски?", options: ["Сократ", "Платон", "Аристотел", "Диоген"], correct: 2, explanation: "Аристотел е обучавал младия Александър.", points: 2, xp: 10 }
        ]
    },
    'hist-bg-1-quiz': {
        id: 'hist-bg-1-quiz',
        title: "Тест: Първа Българска Държава",
        topic: "Първата българска държава",
        course: "История за 8. клас",
        questions: [
            { id: 1, question: "Основаване на България:", options: ["681", "864", "1018", "1185"], correct: 0, explanation: "681 г. е официалното признаване от Византия.", points: 2, xp: 5 },
            { id: 2, question: "Кой хан поставя началото на държавата?", options: ["Кубрат", "Аспарух", "Тервел", "Крум"], correct: 1, explanation: "Хан Аспарух повежда българите към Балканите.", points: 2, xp: 5 },
            { id: 3, question: "Кой хан е наречен 'Спасителят на Европа'?", options: ["Аспарух", "Тервел", "Омуртаг", "Борис I"], correct: 1, explanation: "Хан Тервел спира арабите пред Константинопол през 718 г.", points: 2, xp: 5 },
            { id: 4, question: "При кой владетел България приема християнството?", options: ["Крум", "Борис I", "Симеон Велики", "Петър I"], correct: 1, explanation: "Княз Борис I покръства българите през 864 г.", points: 2, xp: 5 },
            { id: 5, question: "Кой период е 'Златният век'?", options: ["Хан Крум", "Цар Симеон I", "Цар Калоян", "Цар Иван Асен II"], correct: 1, explanation: "Симеон Велики развива културата и книжовността.", points: 2, xp: 5 },
            { id: 6, question: "Кои са създателите на славянската азбука?", options: ["Кирил и Методий", "Климент и Наум", "Паисий и Софроний", "Ботев и Левски"], correct: 0, explanation: "Братята от Солун създават глаголицата.", points: 2, xp: 5 },
            { id: 7, question: "Къде е била първата столица?", options: ["Преслав", "Плиска", "Търново", "Охрид"], correct: 1, explanation: "Плиска е центърът на държавата в началото.", points: 2, xp: 5 },
            { id: 8, question: "Какво означава титлата 'Кесар' на Тервел?", options: ["Най-висока византийска титла след императора", "Областен управител", "Военачалник", "Прост рицар"], correct: 0, explanation: "Изключително признание за заслугите му.", points: 2, xp: 5 },
            { id: 9, question: "Кой хан е известен със строгите си закони?", options: ["Телериг", "Крум", "Кардам", "Маламир"], correct: 1, explanation: "Крумовите закони са първото българско законодателство.", points: 2, xp: 5 },
            { id: 10, question: "При кой цар пада България под византийска власт през 1018 г.?", options: ["Самуил", "Иван Владислав", "Гаврил Радомир", "Петър I"], correct: 1, explanation: "След дълги борби държавата губи независимостта си.", points: 2, xp: 10 }
        ]
    },
    'hist-medieval-bg-quiz': {
        id: 'hist-medieval-bg-quiz',
        title: "Тест: Втора Българска Държава",
        topic: "Втора българска държава",
        course: "История за 8. клас",
        questions: [
            { id: 1, question: "Владетел на три морета:", options: ["Иван Асен II", "Калоян", "Константин Тих", "Михаил Шишман"], correct: 0, explanation: "Иван Асен II разширява България до Адриатическо, Егейско и Черно море.", points: 2, xp: 10 },
            { id: 2, question: "Кога е въстанието на Асен и Петър?", options: ["1018", "1185", "1396", "1876"], correct: 1, explanation: "Освобождение от византийска власт.", points: 2, xp: 5 },
            { id: 3, question: "Кой е столица на Втората българска държава?", options: ["Плиска", "Преслав", "Търновград (Велико Търново)", "Видин"], correct: 2, explanation: "Търново е културният и политически център.", points: 2, xp: 5 },
            { id: 4, question: "Кой цар разбива рицарите при Одрин?", options: ["Асен I", "Калоян", "Борил", "Ивайло"], correct: 1, explanation: "Победа над Латинската империя през 1205 г.", points: 2, xp: 5 },
            { id: 5, question: "Какъв е произходът на цар Ивайло?", options: ["Болярин", "Свинар (народен водач)", "Византийски принц", "Кумански вожд"], correct: 1, explanation: "Той е първият селянин в Европа, станал цар.", points: 2, xp: 5 },
            { id: 6, question: "Битката при Клокотница е спечелена от:", options: ["Иван Асен I", "Иван Асен II", "Михаил Шишман", "Иван Александър"], correct: 1, explanation: "Победа над Епирското деспотство без много кръв.", points: 2, xp: 5 },
            { id: 7, question: "Патриарх Евтимий е свързан с:", options: ["Търновската книжовна школа", "Основаване на държавата", "Война с монголите", "Строеж на кораби"], correct: 0, explanation: "Виден духовен лидер и книжовник.", points: 2, xp: 5 },
            { id: 8, question: "Коя година се счита за край на Втората държава?", options: ["1393", "1396", "1444", "1878"], correct: 1, explanation: "Падането на Видинското царство.", points: 2, xp: 5 },
            { id: 9, question: "Кой е последният цар в Търново?", options: ["Иван Александър", "Иван Шишман", "Иван Срацимир", "Михаил II Асен"], correct: 1, explanation: "Цар Иван Шишман загива в битка с османците.", points: 2, xp: 5 },
            { id: 10, question: "Къде са коронясани повечето царе на Второто царство?", options: ["В църквата Св. 40 мъченици", "В църквата Св. Димитър", "На Царевец", "Всички изброени"], correct: 3, explanation: "Различни места в престолния град Търново.", points: 2, xp: 10 }
        ]
    },
    'hist-modern-bg-quiz': {
        id: 'hist-modern-bg-quiz',
        title: "Тест: Възраждане и Независимост",
        topic: "Българско възраждане",
        course: "История за 8. клас",
        questions: [
            { id: 1, question: "Кога е обявена Независимостта на България?", options: ["1878", "1885", "1908", "1912"], correct: 2, explanation: "22 септември 1908 г. в Търново.", points: 2, xp: 10 },
            { id: 2, question: "На коя дата празнуваме Съединението?", options: ["3 март", "6 септември", "22 септември", "24 май"], correct: 1, explanation: "Съединението на Княжество България и Източна Румелия през 1885 г.", points: 2, xp: 5 },
            { id: 3, question: "Кой е идеологът на българската национална революция?", options: ["Г. С. Раковски", "Васил Левски", "Христо Ботев", "Любен Каравелов"], correct: 0, explanation: "Раковски създава плановете за освобождение.", points: 2, xp: 5 },
            { id: 4, question: "Кой е Апостолът на свободата?", options: ["Васил Левски", "Стефан Стамболов", "Тодор Каблешков", "Бенковски"], correct: 0, explanation: "Левски създава Вътрешната революционна организация.", points: 2, xp: 5 },
            { id: 5, question: "Кога избухва Априлското въстание?", options: ["1875", "1876", "1877", "1878"], correct: 1, explanation: "Връхна точка на освободителното движение.", points: 2, xp: 5 },
            { id: 6, question: "Санстефанският мирен договор е подписан на:", options: ["3 март 1878", "20 април 1876", "10 юни 1880", "1 януари 1900"], correct: 0, explanation: "Това е нашият национален празник.", points: 2, xp: 5 },
            { id: 7, question: "Кой е първият български княз след Освобождението?", options: ["Фердинанд I", "Александър Батенберг", "Борис III", "Симеон Сакскобургготски"], correct: 1, explanation: "Княз Александър I Батенберг.", points: 2, xp: 5 },
            { id: 8, question: "Кой е авторът на 'Рибен буквар'?", options: ["Петър Берон", "Паисий Хилендарски", "Неофит Рилски", "Ицо Ботев"], correct: 0, explanation: "Първият съвременен български буквар.", points: 2, xp: 5 },
            { id: 9, question: "Къде започва Априлското въстание?", options: ["Панагюрище", "Копривщица", "Клисура", "Батак"], correct: 1, explanation: "Тихомир го обявява с 'Кървавото писмо'.", points: 2, xp: 5 },
            { id: 10, question: "Кой български политик е наречен 'Българският Бисмарк'?", options: ["Васил Радославов", "Стефан Стамболов", "Петко Каравелов", "Драган Цанков"], correct: 1, explanation: "Заради твърдата му политика за модернизация.", points: 2, xp: 10 }
        ]
    },
};
