-- Antigravity E-Learning SQLite Schema
-- Optimized for SQLite 3

-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, -- Can be a UUID or simple ID
    email TEXT,
    full_name TEXT,
    role TEXT DEFAULT 'student',
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    avatar_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Courses Table
CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    subject TEXT NOT NULL,
    grade INTEGER,
    difficulty_level INTEGER DEFAULT 1,
    is_published INTEGER DEFAULT 1, -- 1 for true, 0 for false
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Quizzes Table
CREATE TABLE IF NOT EXISTS quizzes (
    id TEXT PRIMARY KEY, -- Slug ID like 'intro-quiz'
    course_id INTEGER,
    title TEXT NOT NULL,
    topic TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- 4. Questions Table
CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quiz_id TEXT,
    question_text TEXT NOT NULL,
    type TEXT DEFAULT 'multiple_choice', -- 'multiple_choice' or 'open'
    options TEXT, -- JSON string in SQLite
    correct_index INTEGER, -- For multiple choice
    keywords TEXT, -- Comma-separated or JSON string for open questions
    explanation TEXT,
    points INTEGER DEFAULT 2,
    xp INTEGER DEFAULT 5,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

-- 5. Quiz History Table
CREATE TABLE IF NOT EXISTS quiz_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    quiz_id TEXT,
    score TEXT NOT NULL, -- e.g., '12/15'
    grade REAL NOT NULL, -- e.g., 5.50
    xp_earned INTEGER DEFAULT 0,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

-- Example Initial Data
INSERT INTO courses (title, subject, grade, difficulty_level) 
VALUES ('Въведение в JavaScript', 'Информационни технологии', 10, 1);

INSERT INTO quizzes (id, course_id, title, topic) 
VALUES ('intro-quiz', 1, 'Тест: Какво е JavaScript', 'Какво е JavaScript и къде се използва');

INSERT INTO questions (quiz_id, question_text, options, correct_index, explanation)
VALUES ('intro-quiz', 'Какво е JavaScript?', '["Език за стилизиране", "Програмен език", "База данни", "Операционна система"]', 1, 'JavaScript е програмен език за уеб.');
