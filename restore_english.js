const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'assets', 'js', 'curriculum-data.js');
let content = fs.readFileSync(filePath, 'utf8');

const englishData = {
    "Английски език": {
        1: [
            "The Alphabet: A-Z",
            "Numbers 1-10",
            "Colors: Red, Blue, Green, Yellow",
            "Greetings: Hello, Hi, Goodbye",
            "My Family: Mom, Dad, Brother, Sister",
            "My Toys: Ball, Doll, Car, Teddy",
            "Animals: Cat, Dog, Bird, Fish",
            "Body Parts: Head, Shoulders, Knees, Toes",
            "Action Verbs: Jump, Run, Sleep",
            "Food: Apple, Banana, Pizza, Cake",
            "School Objects: Pen, Pencil, Book",
            "Feelings: Happy, Sad, Angry",
            "My House: Door, Window, Bed",
            "Nature: Sun, Moon, Star, Tree",
            "Festivals: Christmas, Easter (simple words)"
        ],
        2: [
            "The Alphabet: Review and Sounds",
            "Numbers 11-20",
            "Clothes: T-shirt, Jeans, Shoes",
            "My Room: Desk, Chair, Lamp",
            "Farm Animals: Cow, Pig, Sheep",
            "Wild Animals: Lion, Tiger, Monkey",
            "Fruit and Vegetables",
            "I like / I don't like",
            "Can / Can't (Ability)",
            "Prepositions: In, On, Under",
            "Days of the Week",
            "Adjectives: Big, Small, Tall, Short",
            "Action Verbs: Swim, Dance, Sing",
            "Shapes: Circle, Square, Triangle",
            "Storytelling: Little Red Riding Hood"
        ],
        3: [
            "Numbers 20-100",
            "Telling Time (O'clock)",
            "Daily Routine: Get up, Have breakfast",
            "Present Simple (I do)",
            "Present Simple (He/She does)",
            "Do you like...? Yes/No questions",
            "There is / There are",
            "Possessives: My, Your, His, Her",
            "Places in Town: School, Park, Shop",
            "Transport: Bus, Car, Train, Bike",
            "Months of the Year",
            "Seasons and Weather",
            "Comparatives: Bigger, Smaller",
            "Question Words: What, Where, Who",
            "Reading Comprehension: Short texts"
        ],
        4: [
            "Present Continuous: I am playing",
            "Present Continuous: He is reading",
            "Present Simple vs Present Continuous",
            "Must / Mustn't (Rules)",
            "Countable and Uncountable Nouns",
            "Some / Any",
            "How much / How many",
            "Food and Containers (bottle, packet)",
            "Past Simple: To Be (Was/Were)",
            "Subject and Object Pronouns",
            "School Subjects and Timetable",
            "Sports and Hobbies",
            "Directions: Left, Right, Straight",
            "Ordinal Numbers: 1st, 2nd, 3rd",
            "Writing a Postcard"
        ],
        5: [
            "Past Simple: Regular Verbs (-ed)",
            "Past Simple: Irregular Verbs (basic list)",
            "Past Simple: Questions and Negatives",
            "Jobs and Professions",
            "Comparatives and Superlatives (Long adjectives)",
            "Adverbs of Frequency (always, never)",
            "Going to (Future plans)",
            "Prepositions of Place (between, behind, opposite)",
            "Prepositions of Time (at, on, in)",
            "Countries and Nationalities",
            "Health problems (headache, cold)",
            "Giving Advice (Should/Shouldn't)",
            "Shopping dialogues",
            "Describing People (appearance)",
            "Reading: Famous People"
        ],
        6: [
            "Past Simple: Irregular Verbs (extended)",
            "Past Continuous Tense",
            "Past Simple vs Past Continuous",
            "Future Simple (Will / Won't)",
            "First Conditional (If + Present + Will)",
            "Modal Verbs: Can, Could, Must, Have to",
            "Travel and Holidays",
            "Environment: Recycling, Pollution",
            "Reflexive Pronouns (myself, yourself)",
            "Indefinite Pronouns (someone, anyone)",
            "Possessive Pronouns (mine, yours)",
            "Question Tags (isn't it?)",
            "Technology and Gadgets",
            "Writing an Email to a friend",
            "Project: My Dream Holiday"
        ],
        7: [
            "Present Perfect Simple",
            "Present Perfect vs Past Simple",
            "Already, Yet, Just, Ever, Never",
            "For and Since",
            "Passive Voice (Present Simple)",
            "Passive Voice (Past Simple)",
            "Relative Clauses (Who, Which, Where)",
            "Used to (Past habits)",
            "Zero Conditional",
            "So / Such / Too / Enough",
            "Verbs followed by Gerund or Infinitive",
            "Phrasal Verbs (basics)",
            "Animals and Habitats",
            "Natural Disasters",
            "Music and Cinema genres"
        ],
        8: [
            "Past Perfect Simple",
            "Past Perfect vs Past Simple",
            "Present Perfect Continuous",
            "Future Forms: Will, Going to, Present Continuous",
            "Second Conditional",
            "Indirect Questions",
            "Reported Speech (Statements)",
            "Reported Speech (Questions)",
            "Reported Speech (Commands)",
            "Passive Voice (Future & Modals)",
            "Modals of Deduction (Must be, Can't be)",
            "Articles (Definite, Indefinite, Zero)",
            "Crime and Punishment vocabulary",
            "Science and Innovation",
            "Writing an Essay (Opinion)"
        ],
        9: [
            "Third Conditional",
            "Mixed Conditionals",
            "Wish / If only",
            "Causative (Have something done)",
            "Participle Clauses",
            "Future Continuous",
            "Future Perfect",
            "Inversion (Rarely, Never...)",
            "Advanced Phrasal Verbs",
            "Idioms and Fixed Expressions",
            "Word Formation (Prefixes/Suffixes)",
            "Linkers and Connectors",
            "Global Issues: Poverty, Climate Change",
            "Media and Fake News",
            "Writing a Formal Letter"
        ],
        10: [
            "Revision of Tenses",
            "Advanced Passive Structures",
            "Subjunctive Mood",
            "Cleft Sentences",
            "Emphatic Structures",
            "Collocations (Make vs Do, etc.)",
            "Prepositional Phrases",
            "Dependent Prepositions",
            "Spoken English: Slang and colloquialisms",
            "Business English: Meetings vocabulary",
            "Job Interview Skills",
            "Writing a CV and Cover Letter",
            "Review Writing (Film/Book)",
            "Debating skills",
            "Exam Preparation (B2 level)"
        ],
        11: [
            "Academic Reading Strategies",
            "Analyzing Complex Texts",
            "Nuances in Meaning",
            "Style and Register",
            "Cohesion and Coherence",
            "Advanced Vocabulary: Environment",
            "Advanced Vocabulary: Technology",
            "Advanced Vocabulary: Society",
            "Advanced Vocabulary: Education",
            "Speaking: Comparing and Contrasting",
            "Speaking: Speculating",
            "Writing: Discursive Essay",
            "Writing: Report",
            "Writing: Proposal",
            "Exam Practice (C1 level)"
        ],
        12: [
            "Literature: Shakespeare (Intro)",
            "Literature: Modern Classics",
            "Poetry Analysis",
            "Effective Presentation Skills",
            "Research Skills",
            "Critical Thinking",
            "Cultural Awareness",
            "History of English Language",
            "Varieties of English (US, UK, Aus)",
            "Translation Skills",
            "Creative Writing",
            "University Application Essay",
            "Final Exam Grammar Review",
            "Final Exam Vocabulary Review",
            "Mock Exam"
        ]
    }
};

const insertKey = 'Български език';
const searchStr = `    "${insertKey}": {`;
const insertPos = content.indexOf(searchStr);

if (insertPos === -1) {
    console.error('Target key not found');
    process.exit(1);
}

// Prettify the inserted block
const englishStr = JSON.stringify(englishData, null, 4).substring(1, JSON.stringify(englishData, null, 4).length - 1);
const formattedEnglish = `    "Английски език": ${JSON.stringify(englishData["Английски език"], null, 8).replace(/\n/g, '\n    ')},\n`;

const newContent = content.substring(0, insertPos) + formattedEnglish + content.substring(insertPos);

fs.writeFileSync(filePath, newContent, 'utf8');
console.log('Successfully restored English language data');
