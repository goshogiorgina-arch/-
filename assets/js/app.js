let lastViewId = null;
let isAppInitialized = false;
let isQuizActive = false;
let currentQuizData = null;
let userAnswers = [];
// Main Application Logic
const API_URL = 'http://127.0.0.1:3001/api';
window.userRole = 'guest'; // Default to guest for reliable SPA checks
// ——— Lazy-loading на тежки скриптове ———————————————————————————————————————
// curriculum-data.js (97KB) и quiz-generator.js (23KB) вече НЕ се зареждат
// при старта. Ще се заредят само при нужда, за светкавично начално зареждане.
const _scriptCache = {};
function loadScript(src) {
    if (_scriptCache[src]) return _scriptCache[src]; // вече зареден/зарежда се
    _scriptCache[src] = new Promise((resolve, reject) => {
        // Проверявай дали скриптът вече е добавен в DOM
        if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
    });
    return _scriptCache[src];
}
// Удобни promise-и за конкретните тежки файлове
function ensureCurriculumData() {
    return loadScript('assets/js/curriculum-data.js');
}
function ensureQuizGenerator() {
    return Promise.all([
        loadScript('assets/js/curriculum-data.js'),
        loadScript('assets/js/quiz-generator.js')
    ]);
}
// ——— Робастно общуване със сървъра (Resilient Fetch) —————————————————————————
async function secureFetch(url, options = {}) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), options.timeout || 3000);
    try {
        const response = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(id);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (err) {
        clearTimeout(id);
        throw err; // Propagate to be handled by specific fallbacks
    }
}
//  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  =  = 
// Categories are now derived from the database subjects
const courseCategoryData = { main: { title: 'Курсове', items: [] } };
function showView(viewId) {
    if (lastViewId === viewId) return;

    // Auto-scroll to top when view changes (only if it's a real change)
    if (lastViewId !== null) {
        window.scrollTo(0, 0);
    }

    const views = ['guest-view', 'dashboard-view', 'courses-view', 'grades-view', 'admin-view', 'create-view'];
    views.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            if (id === viewId) {
                el.classList.remove('hidden');
                el.style.display = 'block'; // Force display
            } else {
                el.classList.add('hidden');
            }
        }
    });

    if (lastViewId !== viewId) {
        console.log(`[View] ${lastViewId || 'null'} -> ${viewId}`);
        lastViewId = viewId;
    }
}
function getYoutubeEmbedUrl(url) {
    if (!url) return null;
    let videoId = '';
    const patterns = [
        /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?v=([^&]+)/,
        /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([^?&]+)/,
        /(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([^?&]+)/
    ];
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
            videoId = match[1];
            break;
        }
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
}
async function renderDashboardView() {
    if (window.userRole === 'admin') {
        renderProgressView(); // Admins see the management panel as their dashboard
        return;
    }
    showView('dashboard-view');
    fetchCourses();
}
/**
 * Smart navigation from landing page
 */
async function startLearning() {
    const sb = window.supabase;
    if (sb && !window.supabaseOffline) {
        try {
            const { data: { session } } = await sb.auth.getSession();
            if (session) {
                navigate('index.html?view=courses');
            } else {
                window.location.href = 'auth.html?mode=login';
            }
        } catch (err) {
            window.location.href = 'auth.html?mode=login';
        }
    } else {
        window.location.href = 'auth.html?mode=login';
    }
}
async function fetchCourses() {
    const courseList = document.getElementById('course-list');
    if (!courseList) return;

    // Show a small loader while fetching the first few dashboard courses
    courseList.innerHTML = '<div style="grid-column: 1/-1; text-align: center;"><div class="spinner" style="width: 30px; height: 30px; border-width: 3px; display: inline-block;"></div></div>';

    try {
        const courses = await safeGetCourses();
        courseList.innerHTML = '';

        if (!courses || courses.length === 0) {
            courseList.innerHTML = '<p style="grid-column: 1/-1; color: var(--text-muted); text-align: center;">Все още нямате започнати курсове.</p>';
            return;
        }

        // Show up to 4 recent/recommended courses on the dashboard
        courses.slice(0, 4).forEach(c => {
            const adminButtons = window.userRole === 'admin' ? `
                <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
                    <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); editDBCourse('${c.id}', '${c.title.replace(/'/g, "\\'")}')">📝</button>
                    <button class="btn btn-sm btn-outline" style="color: #ef4444; border-color: #fee2e2;" onclick="event.stopPropagation(); deleteDBCourse('${c.id}', '${c.title.replace(/'/g, "\\'")}')">🗑️</button>
                </div>
            ` : '';
            courseList.innerHTML += `
               <div class="glass-card course-card" onclick="navigate('index.html?view=course&id=${c.id}')" style="display: flex; flex-direction: column;">
                   <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem;">${c.title}</h3>
                   <p style="color: #64748b; font-size: 0.85rem; margin-bottom: 1.5rem; flex-grow: 1;">${c.grade}. клас • ${c.subject}</p>
                   <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto;">
                       <span class="btn btn-outline" style="padding: 0.4rem 1rem; font-size: 0.9rem;">Продължи</span>
                       ${adminButtons}
                   </div>
               </div>
            `;
        });

    } catch (err) {
        console.error('Failed to load courses for dashboard:', err);
        courseList.innerHTML = '<p style="grid-column: 1/-1; color: #ef4444; font-size: 0.9rem;">Възникна грешка при зареждане на вашите курсове.</p>';
    }
}

// SAFE MOCK API HELPERS
async function safeGetCourses() {
    let result = [];
    try {
        const isOnline = await checkServerStatus();
        if (isOnline) {
            const data = await secureFetch(`${API_URL}/courses`);
            localStorage.setItem('ls_cache_fallback_courses', JSON.stringify(data));
            result = data;
        } else {
            throw new Error('Server offline');
        }
    } catch (err) {
        console.warn('API is offline or slow. Generating courses from fallback curriculumData.', err.message);
        const fb = [];
        if (typeof curriculumData !== 'undefined') {
            let id = 1;
            for (const subj in curriculumData) {
                for (const gr in curriculumData[subj]) {
                    fb.push({ id: id++, title: `${subj} за ${gr}. клас`, subject: subj, grade: parseInt(gr), difficulty_level: 2 });
                }
            }
        }
        // Cache the generated fallback too
        if (fb.length > 0) {
            localStorage.setItem('ls_cache_fallback_courses', JSON.stringify(fb));
        }
        result = fb;
    }

    if (Array.isArray(result)) {
        const excluded = [
            'Психология',
            'Изкуства и творчество',
            'Чужди езици',
            'Физическо възпитание и спорт'
        ];
        return result.filter(c => {
            if (!c.subject || typeof c.subject !== 'string' || c.subject.trim() === '' || c.subject === 'null') return false;
            if (!c.title || typeof c.title !== 'string' || c.title.trim() === '' || c.title === 'null') return false;
            return !excluded.includes(c.subject);
        });
    }
    return result;
}
async function safeGetCourseDetails(identifier) {
    if (identifier && identifier.startsWith('virtual:')) {
        const parts = identifier.split(':');
        const subj = decodeURIComponent(parts[1]);
        const gr = parseInt(parts[2], 10);
        return {
            id: identifier,
            title: `${subj} за ${gr}. клас`,
            subject: subj,
            grade: gr,
            is_virtual: true
        };
    }
    const isOnline = await checkServerStatus();
    if (isOnline) {
        try {
            const isId = !isNaN(identifier) && !isNaN(parseFloat(identifier));
            const url = isId ? `${API_URL}/courses/${identifier}` : `${API_URL}/courses/search?title=${encodeURIComponent(identifier)}`;
            return await secureFetch(url);
        } catch (err) {
            console.warn('API fetch failed, using fallback.');
        }
    }

    console.warn('API is offline or request failed. Extracting course detail from fallback.');
    const all = await safeGetCourses();
    const isId = !isNaN(identifier) && !isNaN(parseFloat(identifier));
    if (isId) {
        return all.find(c => c.id == identifier) || null;
    } else {
        return all.find(c => c.title.toLowerCase() === decodeURIComponent(identifier).toLowerCase()) || null;
    }
}
async function renderCoursesView(subject = 'main', grade = null, isObsolete = () => false) {
    if (typeof isObsolete !== 'function') isObsolete = () => false;
    if (isObsolete()) return;

    // Гарантиране, че данните са заредени при офлайн режим
    await ensureCurriculumData();

    showView('courses-view');

    // Recovery: Ensure required elements exist inside courses-content
    let coursesContainer = document.getElementById('subject-selection');
    let listContainer = document.getElementById('courses-list');
    const contentWrapper = document.getElementById('courses-content');

    if (contentWrapper && (!coursesContainer || !listContainer)) {
        contentWrapper.innerHTML = `
            <div id="subject-selection"></div>
            <div id="courses-list" class="hidden"></div>
        `;
        coursesContainer = document.getElementById('subject-selection');
        listContainer = document.getElementById('courses-list');
    }

    if (!coursesContainer || !listContainer) return;

    if (subject === 'main') {
        coursesContainer.classList.remove('hidden');
        listContainer.classList.add('hidden');
        coursesContainer.innerHTML = '<div class="spinner-container"><div class="spinner"></div></div>';

        const allCourses = await safeGetCourses();
        const dbSubjects = [...new Set(allCourses.map(c => c.subject))];

        const subjectIcons = {
            'Математика': '📐',
            'Български език': '📖',
            'Биология': '🧬',
            'История': '🏛️',
            'География': '🌍',
            'Физика': '⚛️',
            'Химия': '🧪',
            'Информационни технологии': '💻',
            'Английски език': '🇬🇧',
            'Философия': '⚖️'
        };

        const priority = [
            'Български език',
            'Математика',
            'Английски език',
            'История',
            'География',
            'Биология',
            'Физика',
            'Химия',
            'Информационни технологии',
            'Философия'
        ];

        const subjects = dbSubjects.map(s => ({
            title: s,
            icon: subjectIcons[s] || '📚'
        })).sort((a, b) => {
            const idxA = priority.indexOf(a.title);
            const idxB = priority.indexOf(b.title);
            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
            if (idxA !== -1) return -1;
            if (idxB !== -1) return 1;
            return a.title.localeCompare(b.title);
        });

        coursesContainer.innerHTML = `
            <div class="courses-header" style="text-align: center; margin-bottom: 3rem;">
                <h1 style="font-size: 3rem; margin-bottom: 1rem; background: linear-gradient(135deg, var(--primary), var(--secondary)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">Избери предмет</h1>
                <p style="font-size: 1.25rem; color: var(--text-muted); max-width: 600px; margin: 0 auto;">Открий интерактивни уроци и тестове за твоя клас.</p>
            </div>
            <div class="card-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem;">
                ${subjects.map(item => `
                    <div class="glass-card feature-card" onclick="navigate('index.html?view=courses&subject=${encodeURIComponent(item.title)}')" style="cursor: pointer; transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); padding: 2.5rem 2rem; position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,0.3);">
                        <div class="feature-icon" style="font-size: 3.5rem; margin-bottom: 1.5rem; background: rgba(59, 130, 246, 0.1); width: 100px; height: 100px; display: flex; align-items: center; justify-content: center; border-radius: 24px; margin-left: auto; margin-right: auto; box-shadow: inset 0 0 20px rgba(59, 130, 246, 0.05);">${item.icon}</div>
                        <h3 style="font-size: 1.75rem; font-weight: 800; margin-bottom: 0.75rem; color: var(--text-main);">${item.title}</h3>
                        <p style="color: var(--text-muted); font-size: 1.05rem;">Разгледай всички теми и тестове</p>
                        <div style="margin-top: 1.5rem; color: var(--primary); font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
                            Влез в курса <span style="font-size: 1.2rem;">→</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } else if (!grade) {
        coursesContainer.classList.remove('hidden');
        listContainer.classList.add('hidden');

        try {
            const courses = await safeGetCourses();
            const availableGrades = [...new Set(courses.filter(c => c.subject === subject).map(c => c.grade))].sort((a, b) => a - b);

            coursesContainer.innerHTML = `
                <div class="courses-navigation" style="margin-bottom: 2rem;">
                    <div class="back-btn" onclick="navigate('index.html?view=courses')" style="width: fit-content; margin: 0;">← Назад към предметите</div>
                </div>
                <div class="courses-header" style="text-align: center; margin-bottom: 3rem;">
                    <h1 style="font-size: 2.75rem; margin-bottom: 1rem; color: var(--text-main); font-weight: 800;">${subject}: Избери клас</h1>
                    <p style="font-size: 1.15rem; color: var(--text-muted);">Избери своя клас, за да видиш подходящите уроци и тестове.</p>
                </div>
                
                <div class="card-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1.5rem; max-width: 900px; margin: 0 auto 5rem;">
                    ${availableGrades.length > 0 ? availableGrades.map(g => `
                        <div class="glass-card grade-card" onclick="navigate('index.html?view=course&id=virtual:${encodeURIComponent(subject)}:${g}')" 
                             style="cursor: pointer; padding: 2rem 1rem; text-align: center; border-radius: 20px; transition: all 0.3s ease; border: 1px solid rgba(59, 130, 246, 0.15); background: white;">
                            <span style="font-size: 2.25rem; font-weight: 800; color: var(--primary); display: block; margin-bottom: 0.25rem;">${g}</span>
                            <span style="font-size: 0.95rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">клас</span>
                        </div>
                    `).join('') : '<p style="text-align:center; grid-column: 1/-1; color: var(--text-muted);">Няма налични класове за този предмет.</p>'}
                </div>
            `;
        } catch (err) {
            coursesContainer.innerHTML = '<div style="text-align:center; padding: 3rem;">Грешка при зареждане на класовете.</div>';
        }
    } else {
        // STEP 3: Course Listing for Subject & Grade
        coursesContainer.classList.add('hidden');
        listContainer.classList.remove('hidden');
        listContainer.innerHTML = '<div class="spinner-container"><div class="spinner"></div></div>';

        try {
            const courses = await safeGetCourses();
            const filteredCourses = courses.filter(c =>
                c.subject === subject && c.grade === parseInt(grade, 10)
            );

            listContainer.innerHTML = `
                <div class="courses-navigation" style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem;">
                    <div class="back-btn" onclick="navigate('index.html?view=courses&subject=${encodeURIComponent(subject)}')" style="width: fit-content; margin: 0;">← Назад към избора на клас</div>
                </div>

                <div class="courses-header-section" style="margin-bottom: 2rem;">
                    <h1 style="font-size: 2.5rem; font-weight: 800;">Курсове по ${subject} за ${grade}. клас</h1>
                    <p style="color: var(--text-muted);">${filteredCourses.length} намерени курса</p>
                </div>

                ${filteredCourses.length === 0 ? `
                    <div class="empty-state" style="text-align: center; padding: 4rem 2rem; background: #f8fafc; border-radius: 24px; border: 2px dashed #e2e8f0;">
                         <div style="font-size: 4rem; margin-bottom: 1.5rem;">🔍</div>
                         <h3 style="font-size: 1.5rem; color: var(--text-main); margin-bottom: 0.5rem;">Все още няма курсове</h3>
                         <p style="color: var(--text-muted);">Работим усилено за добавяне на съдържание за тази категория.</p>
                         <button class="btn btn-outline" onclick="navigate('index.html?view=courses&subject=${encodeURIComponent(subject)}')" style="margin-top: 2rem;">Избери друг клас</button>
                    </div>
                ` : `
                        ${filteredCourses.map(c => {
                const adminButtons = window.userRole === 'admin' ? `
                                <div style="display: flex; gap: 0.5rem;">
                                    <button class="btn btn-sm btn-outline" onclick="event.stopPropagation(); editDBCourse('${c.id}', '${c.title.replace(/'/g, "\\'")}')">📝</button>
                                    <button class="btn btn-sm btn-outline" style="color: #ef4444; border-color: #fee2e2;" onclick="event.stopPropagation(); deleteDBCourse('${c.id}', '${c.title.replace(/'/g, "\\'")}')">🗑️</button>
                                </div>
                            ` : '';
                return `
                            <div class="glass-card course-card" onclick="navigate('index.html?view=course&id=${c.id}')" 
                                 style="display: flex; flex-direction: column; padding: 1.5rem 2rem; cursor: pointer; border: 1px solid rgba(255,255,255,0.4); border-radius: 16px; min-height: 140px; transition: transform 0.2s;">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                                    <span class="badge" style="background: rgba(59, 130, 246, 0.1); color: var(--primary); font-size: 0.8rem; padding: 0.25rem 0.6rem;">${c.grade}. клас</span>
                                    ${adminButtons}
                                </div>
                                <h3 style="margin: 0; font-size: 1.35rem; font-weight: 800; color: var(--text-main); line-height: 1.25;">${c.title}</h3>
                                <div style="margin-top: auto; display: flex; align-items: center; gap: 0.5rem; color: var(--primary); font-weight: 700; font-size: 0.95rem; padding-top: 1rem;">
                                    Започни <span style="font-size: 1.1rem;">→</span>
                                </div>
                            </div>
                        `;
            }).join('')}
                `}
            `;
        } catch (err) {
            console.error('Грешка при зареждане на курсове:', err);
            listContainer.innerHTML = '<p class="error">Проблем при зареждане на данните. Моля, опитайте по-късно.</p>';
        }
    }
}

async function renderCourseDetailsView(identifier, isObsolete = () => false) {
    const content = document.getElementById('courses-content');
    if (!content) return;
    showView('courses-view');
    try {
        await ensureCurriculumData();
        await ensureQuizGenerator(); // Гарантираме, че window.createDynamicLesson е зареден
        if (isObsolete()) return;
        const course = await safeGetCourseDetails(identifier);
        if (isObsolete()) return;
        if (!course) {
            content.innerHTML = '<p class="error-msg">Курсът не е намерен.</p><button class="btn btn-outline" onclick="navigate(\'index.html?view=courses\')">← Назад към курсовете</button>';
            return;
        }

        const courseTitle = course.title || 'Курс';
        let topics = [];

        // Разпознаване на реалния ID на курса, ако заявката идва от виртуален линк
        let actualCourseId = course.id;
        if (course.is_virtual) {
            const allCourses = await safeGetCourses();
            const realCourse = allCourses.find(c => c.subject === course.subject && c.grade === course.grade);
            if (realCourse) actualCourseId = realCourse.id;
        }

        // Вземане на темите директно от базата данни по истинския ID
        try {
            const isOnline = await checkServerStatus();
            if (isOnline) {
                const fetchedTopics = await secureFetch(`${API_URL}/courses/${actualCourseId}/topics`);
                if (fetchedTopics && Array.isArray(fetchedTopics)) {
                    course.topics = fetchedTopics;
                    window.currentCourseTopics = fetchedTopics; // Запазваме глобално за ползване в showLesson
                }
            }
        } catch (e) {
            console.warn('Failed to fetch topics from backend:', e.message);
        }

        if (course.quizzes && course.quizzes.length > 0) {
            topics = course.quizzes.map(q => ({ ...q, has_quiz: true }));
        } else if (course.topics && course.topics.length > 0) {
            topics = course.topics.map(t => ({ ...t }));
        }

        let completedQuizzes = [];
        try {
            const isOnline = await checkServerStatus();
            if (isOnline) {
                const sb = window.supabase;
                if (sb) {
                    const { data: { session } } = await sb.auth.getSession();
                    if (session && session.user) {
                        const hist = await secureFetch(`${API_URL}/history/${session.user.id}`);
                        if (hist && Array.isArray(hist)) {
                            completedQuizzes = hist.map(h => h.quiz_id);
                        }
                    }
                }
            }
        } catch (e) {
            console.warn('Could not fetch quiz history for course view', e.message);
        }

        let topicsHtml = topics.map((topic, index) => {
            // Ако е тема от curriculumData, винаги има тест (вече добавихме has_quiz: true горе)
            const hasQuiz = !!topic.quiz_id || (topic.has_quiz === 1) || (topic.has_quiz === true);
            const qId = topic.quiz_id;
            const isDone = topic.quiz_id && completedQuizzes.includes(topic.quiz_id);
            const action = `showLesson('${topic.id}', '${String(course.id).replace(/'/g, "\\'")}', '${qId || ''}')`;
            return `
                        <div class="topic-item-v2" style="background: white; border-radius: 16px; border: 1px solid #f1f5f9; padding: 1.25rem 2rem; display: flex; align-items: center; gap: 1.5rem; box-shadow: 0 4px 15px rgba(0,0,0,0.02); transition: all 0.2s ease;">
                            <div class="topic-number-circle" style="width: 40px; height: 40px; border-radius: 50%; background: #eff6ff; color: #3b82f6; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.95rem; flex-shrink: 0;">
                                ${index + 1}
                            </div>
                            <div class="topic-info" style="flex-grow: 1;">
                                <h3 style="font-size: 1.15rem; margin-bottom: 0.4rem; color: #1e293b;">${topic.title}</h3>
                                <div class="topic-badge" style="background: #fffbeb; color: #d97706; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.75rem; font-weight: 700; width: fit-content;">
                                    ${hasQuiz ? 'Включва урок и тест (+XP и точки)' : 'Урок (теста преди урока)'}
                                </div>
                            </div>
                            <div class="topic-actions" style="flex-shrink: 0;">
                                <button class="btn btn-primary" onclick="${action}" style="padding: 0.6rem 1.5rem; font-size: 0.9rem; border-radius: 8px; white-space: nowrap;">
                                    Към урока
                                </button>
                            </div>
                        </div>
                    `;
        }).join('') || '<p class="no-content">Няма намерени теми за този курс.</p>';

        content.innerHTML = `
            <div class="back-btn" onclick="navigate('index.html?view=courses&subject=${encodeURIComponent(course.subject || 'main')}')">← Назад към класовете</div>
            <div style="display: flex; justify-content: center; margin-bottom: 3rem; margin-top: 2rem;">
                <div style="background: white; border: 2px solid #3b82f6; border-radius: 12px; padding: 1.25rem 4rem; box-shadow: 0 4px 15px rgba(59, 130, 246, 0.08); width: fit-content; text-align: center;">
                    <h1 style="margin: 0; font-size: 2.25rem; color: #1e293b; font-weight: 800; letter-spacing: -0.5px;">Курсове</h1>
                    <p style="margin-top: 0.75rem; color: #64748b; font-size: 1.1rem;">Пълен списък с теми за този курс.</p>
                </div>
            </div>
            <div style="max-width: 900px; margin: 0 auto 3rem;">
                ${course.video_url ? `
                <div style="margin-bottom: 2rem; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.1); background: black; aspect-ratio: 16/9;">
                    ${getYoutubeEmbedUrl(course.video_url) ? `
                    <iframe width="100%" height="100%" src="${getYoutubeEmbedUrl(course.video_url)}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                    ` : `<div style="color: white; display: flex; align-items: center; justify-content: center; height: 100%;">Невалиден видео линк</div>`}
                </div>` : ''}
                ${course.lesson_content ? `
                <div style="background: #f8fafc; border-left: 5px solid #3b82f6; border-radius: 12px; padding: 2rem; margin-bottom: 2rem;">
                    <h2 style="margin: 0 0 1rem; font-size: 1.4rem; color: #1e293b;">🔒 Урок / План</h2>
                    <div style="white-space: pre-wrap; line-height: 1.8; color: #334155; font-size: 1.05rem;">${course.lesson_content}</div>
                </div>` : ''}
            </div>
            <div class="topics-list-v2" style="max-width: 900px; margin: 0 auto; display: flex; flex-direction: column; gap: 1rem; padding-bottom: 4rem;">
                ${topicsHtml}
            </div>
        `;
    } catch (err) {
        console.error('Error showing course details:', err);
        content.innerHTML = '<p class="error-msg">Моля, влезте в профила си, за да видите прогреса си.</p>';
    }
}
function showGuestPrompt(message) {
    // Check if we already have a prompt to avoid duplicates
    if (document.getElementById('guest-auth-prompt')) return;
    const overlay = document.createElement('div');
    overlay.id = 'guest-auth-prompt';
    overlay.style.position = 'fixed';
    overlay.style.inset = '0';
    overlay.style.background = 'rgba(15, 23, 42, 0.6)';
    overlay.style.backdropFilter = 'blur(4px)';
    overlay.style.zIndex = '10000';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    overlay.style.padding = '1.5rem';
    overlay.innerHTML = `
        <div style="background: white; padding: 2.5rem; border-radius: 20px; max-width: 450px; width: 100%; text-align: center; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🔒</div>
            <h2 style="margin-bottom: 1rem; color: #1e293b; font-weight: 800;"> Започнете да учите сега!</h2>
            <p style="color: #64748b; margin-bottom: 2rem; line-height: 1.6;">${message || ' За да получите достъп до урока и теста, моля направете си акаунт. Това отнема само няколко секунди!'}</p>
            <div style="display: flex; flex-direction: column; gap: 1rem;">
                <button onclick="window.location.href='auth.html?mode=register'" class="btn btn-primary" style="width: 100%; padding: 0.8rem; font-size: 1rem;">Създай безплатен акаунт</button>
                <button onclick="document.getElementById('guest-auth-prompt').remove()" class="btn btn-outline" style="width: 100%; padding: 0.8rem; font-size: 1rem;"> Може би по-късно</button>
            </div>
            <p style="margin-top: 1.5rem; font-size: 0.85rem; color: #94a3b8;"> Вече имате акаунт? <a href="auth.html?mode=login" style="color: #3b82f6; font-weight: 600; text-decoration: none;"> Влезте сега</a></p>
        </div>
    `;
    document.body.appendChild(overlay);
}
async function showLesson(topicId, courseId, quizId) {
    // Намиране на пълната тема от глобалния кеш
    const topic = (window.currentCourseTopics || []).find(t => t.id == topicId) || {};
    const topicTitle = topic.title || 'Урок';
    const lessonContent = topic.lesson_content;

    const isGuest = !window.userRole || window.userRole === 'guest';
    if (isGuest) {
        showGuestPrompt(` За да посетите урока <strong>"${topicTitle}"</strong> и да направите теста след него, моля първо си направете акаунт.`);
        return;
    }
    const content = document.getElementById('courses-content');
    if (!content) return;

    let dynamicLessonText = lessonContent;
    if (!dynamicLessonText && window.createDynamicLesson) {
        let subject = "Общ предмет";
        let grade = "";
        if (typeof courseId === 'string' && courseId.startsWith('virtual:')) {
            const parts = courseId.split(':');
            subject = decodeURIComponent(parts[1]);
            grade = parseInt(parts[2], 10);
        }
        // Показваме spinner докато се зарежда урокът
        content.innerHTML = '<div class="loader-container"><div class="premium-loader"></div></div>';
        dynamicLessonText = await window.createDynamicLesson(topicTitle, subject, grade);
        topic.lesson_content = dynamicLessonText; // Запазваме го временно
    }

    // Оказване на съдържание (ако има такова в базата - иначе резервен текст)
    const renderContent = dynamicLessonText
        ? `<div style="white-space: pre-wrap; font-size: 1.1rem; line-height: 1.8; color: #334155; margin-bottom: 2rem;">${dynamicLessonText}</div>`
        : `<p>Този урок е в процес на подготовка. Тук ще намерите детайлна информация, примери и практически упражнения за темата.</p>`;

    content.innerHTML = `
        <div class="back-btn" onclick="navigate('index.html?view=course&id=${encodeURIComponent(courseId)}')">  ← Обратно към темите</div>
        <div class="lesson-container">
            <header class="lesson-header">
                <h2>${topicTitle}</h2>
                <div class="lesson-meta"> Време за четене: 5 мин. | Ниво: Начинаещи</div>
            </header>
            <article class="lesson-body">
                ${renderContent}
                <div class="info-box" style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 1rem; margin: 1.5rem 0; border-radius: 8px;">
                    <h3 style="font-size: 1rem; font-weight: 700; color: #1e40af; margin-bottom: 0.5rem;">📝 Тест към урока</h3>
                    <p style="margin: 0; font-size: 0.95rem; color: #1e3a8a;">Всеки тест съдържа точно <strong>5 въпроса</strong> и има ограничение от <strong>5 минути</strong>.</p>
                </div>
            </article>
            <div class="lesson-footer">
                ${quizId ? `
                    <button class="btn btn-primary" onclick="startQuiz('${quizId}')">Към теста</button>
                ` : `
                    <button class="btn btn-primary" onclick="navigate('index.html?view=course&id=${encodeURIComponent(courseTitle)}')">Разбрахме се, към списъка с теми</button>
                `}
            </div>
        </div>
    `;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
function startQuiz(quizId) {
    const isGuest = !window.userRole || window.userRole === 'guest';
    if (isGuest) {
        showGuestPrompt('За да направите този тест и да спечелите XP, моля първо си направете акаунт.');
        return;
    }
    navigate(`index.html?view=quiz&id=${quizId}`);
}
async function renderQuizView(quizId, isForced = false) {
    // Lazy-load quiz generator (23KB) и curriculum data (97KB) само при нужда
    await ensureQuizGenerator();
    const sb = window.supabase;
    // 1. Auth Check - Ensure user is logged in
    const { data: { session } } = await sb.auth.getSession();
    if (!session) {
        alert("Моля, влезте в профила си, за да направите теста!");
        const currentUrl = encodeURIComponent(window.location.href);
        window.location.href = `auth.html?mode=login&redirectTo=${currentUrl}`;
        return;
    }
    const content = document.getElementById('courses-content');
    if (!content) return;
    if (isQuizActive && !isForced) {
        if (!confirm("Имате започнат тест. Започване на нов ще изтрие прогреса. Продължаване?")) return;
    }
    content.innerHTML = '<div class="loader-container"><div class="premium-loader"></div></div>';
    showView('courses-view');
    try {
        console.log(`Loading quiz: ${quizId}`);
        let quiz = null;
        let questions = [];

        // 1) ПРИОРИТЕТ: Търсене в SQLite базата данни чрез бекенда
        let foundInDB = false;
        try {
            const isOnline = await checkServerStatus();
            if (isOnline) {
                quiz = await secureFetch(`${API_URL}/quizzes/${quizId}`);
                if (quiz && !quiz.error) {
                    foundInDB = true;
                    const dbQuestions = await secureFetch(`${API_URL}/quizzes/${quizId}/questions`);
                    if (Array.isArray(dbQuestions) && dbQuestions.length > 0) {
                        questions = dbQuestions;
                        console.log(`Loaded ${questions.length} questions from DB.`);
                    }
                }
            }
        } catch (e) {
            console.warn('Backend fetch failed, checking local fallbacks:', e.message);
        }

        // 2) ВТОРИ ОПИТ: Търсене в локалните твърдо кодирани тестове (само ако няма в DB)
        if (!foundInDB && (!quiz || questions.length === 0)) {
            if (window.allQuizzes && window.allQuizzes[quizId]) {
                quiz = window.allQuizzes[quizId];
                questions = Array.isArray(quiz.questions) ? quiz.questions : [];
                console.log('Using hardcoded local quiz data.');
            }
        }

        // 3) ТРЕТИ ОПИТ: Динамично генериране от урок (само ако няма в DB)
        if (!foundInDB && (!questions || questions.length === 0) && window.createDynamicQuestions) {
            try {
                const cId = quiz ? (quiz.course_id || quiz.courseId) : null;
                let lessonForQuiz = null;
                if (cId) {
                    const cachedTopic = (window.currentCourseTopics || []).find(t => t.quiz_id == quizId || t.quizId == quizId);
                    lessonForQuiz = cachedTopic ? cachedTopic.lesson_content : null;
                    if (!lessonForQuiz) {
                        const isOnline = await checkServerStatus();
                        if (isOnline) {
                            const cInfo = await secureFetch(`${API_URL}/courses/${cId}`);
                            if (cInfo && cInfo.lesson_content) lessonForQuiz = cInfo.lesson_content;
                        }
                    }
                }
                if (lessonForQuiz) {
                    const dynQs = await window.createDynamicQuestions(quiz ? (quiz.title || quiz.topic) : "Тест", quiz ? quiz.subject : "Общ", quiz ? quiz.grade : "", lessonForQuiz);
                    if (dynQs && dynQs.length > 0) {
                        questions = dynQs;
                        console.log('Generated dynamic questions from lesson.');
                    }
                }
            } catch (e) {
                console.warn("Dynamic generation failed:", e);
            }
        }

        // 4) Крайна Проверка
        if (!questions || questions.length === 0) {
            console.log('No questions found for this quiz.');
            content.innerHTML = '<div style="text-align:center; padding: 4rem 2rem;"><h2 style="color:var(--text-main); margin-bottom:1rem;">Липсват въпроси</h2><p style="color:var(--text-muted); margin-bottom:2rem;">Този тест все още няма въведени въпроси в базата данни.</p><button class="btn btn-primary" onclick="navigate(\'index.html?view=courses\')">Назад</button></div>';
            return;
        }

        // 5) РОБУСТНО РАЗБЪРКВАНЕ (Въпроси + Отговори)
        questions = Array.isArray(questions) ? [...questions] : [];

        // а) Разбъркване на въпросите и ограничаване до точно 5
        questions.sort(() => Math.random() - 0.5);
        questions = questions.slice(0, 5);

        // б) Разбъркване на ОТГОВОРИТЕ вътре във всеки въпрос
        questions = questions.map(q => {
            if (!q.options || !Array.isArray(q.options)) return q;

            const correctText = q.options[q.correct];
            const shuffledOptions = [...q.options].sort(() => Math.random() - 0.5);

            return {
                ...q,
                options: shuffledOptions,
                correct: shuffledOptions.indexOf(correctText)
            };
        });

        if (!quiz) quiz = { title: 'Динамичен Тест', subject: 'Общ', grade: '' };
        quiz.questions = questions;
        quiz.course_title = quiz.course_title || quiz.course || 'Общ курс';

        currentQuizData = quiz;
        isQuizActive = true;
        userAnswers = [];
        const backTargetUrl = quiz.course_id
            ? `index.html?view=course&id=${encodeURIComponent(quiz.course_id)}`
            : 'index.html?view=courses';
        content.innerHTML = `
            <div class="back-btn" onclick="handleQuizExit(() => navigate('${backTargetUrl}'))">  ← Обратно към темите</div>
            <div class="quiz-container">
                <div class="quiz-header">
                    <h2>${quiz.title}</h2>
                    <div class="quiz-progress-bar"><div id="quiz-progress" style="width: 0%;"></div></div>
                    <div id="quiz-timer" style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; margin-top: 0.75rem; font-size: 1rem; font-weight: 700; color: #3b82f6; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 999px; padding: 0.35rem 1.2rem; width: fit-content; margin-left: auto; margin-right: auto;">⏱ <span id="quiz-timer-display">05:00</span></div>
                </div>
                <div id="quiz-body">
                    ${quiz.questions.map((q, qIndex) => `
                        <div class="quiz-question-card" id="q-${qIndex}" style="${qIndex === 0 ? '' : 'display: none;'}">
                            <h3> Въпрос ${qIndex + 1} от ${quiz.questions.length}</h3>
                            <p class="question-text">${q.question.replace(/\n/g, '<br>')}</p>
                            
                            ${q.type === 'open' ? `
                                <div class="open-question-container">
                                    <textarea class="open-question-input" id="open-ans-${qIndex}" placeholder="Напишете вашия отговор тук..."></textarea>
                                    <p style="font-size: 0.85rem; color: #64748b; margin-top: 0.5rem;">Този въпрос изисква свободен отговор. (+${q.xp || 5} XP)</p>
                                </div>
                            ` : `
                                <div class="options-list">
                                    ${q.type === 'multiple' ? `
                                        <p style="font-size: 0.85rem; color: var(--primary); margin-bottom: 0.5rem; font-weight: 600;">(Изберете всички верни отговори)</p>
                                    ` : ''}
                                    ${q.options.map((opt, oIndex) => `
                                        <label class="option-item">
                                            <input type="${q.type === 'multiple' ? 'checkbox' : 'radio'}" name="question-${qIndex}" value="${oIndex}">
                                            <span class="option-text">${opt}</span>
                                        </label>
                                    `).join('')}
                                </div>
                            `}
                            
                            <div class="quiz-navigation" style="margin-top: 2rem; display: flex; gap: 1rem;">
                                <button class="btn btn-primary" onclick="submitAnswer(${qIndex})">
                                    ${qIndex === quiz.questions.length - 1 ? 'Завърши теста' : 'Следващ въпрос'}
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        // Start 5-minute countdown timer (Strict 5 minutes)
        startQuizTimer(5 * 60);
    } catch (err) {
        console.error('Error rendering quiz view:', err);
        content.innerHTML = '<p class="error-msg">Моля, влезте в профила си, за да видите прогреса си.</p>';
    }
}
window._quizTimerInterval = null;
function startQuizTimer(totalSeconds) {
    clearInterval(window._quizTimerInterval);
    let remaining = totalSeconds;
    const display = document.getElementById('quiz-timer-display');
    if (display) display.textContent = '05:00';
    window._quizTimerInterval = setInterval(() => {
        remaining--;
        const mins = Math.floor(remaining / 60);
        const secs = remaining % 60;
        const timerEl = document.getElementById('quiz-timer-display');
        const timerBox = document.getElementById('quiz-timer');
        if (timerEl) timerEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        // Turn red when under 1 minute
        if (timerBox) {
            if (remaining <= 60) {
                timerBox.style.color = '#ef4444';
                timerBox.style.background = '#fef2f2';
                timerBox.style.borderColor = '#fecaca';
            } else {
                timerBox.style.color = '#3b82f6';
            }
        }
        if (remaining <= 0) {
            clearInterval(window._quizTimerInterval);
            // Fill unanswered questions with -1 (wrong) then finish
            if (currentQuizData && currentQuizData.questions) {
                for (let i = 0; i < currentQuizData.questions.length; i++) {
                    if (userAnswers[i] === undefined) userAnswers[i] = -1;
                }
            }
            alert('⏰ Времето изтече! Тестът ще бъде предаден автоматично.');
            finishQuiz();
        }
    }, 1000);
}
function stopQuizTimer() {
    clearInterval(window._quizTimerInterval);
}
window.submitAnswer = function (qIndex) {
    const q = currentQuizData.questions[qIndex];
    let answer;
    if (q.type === 'open') {
        const textarea = document.getElementById(`open-ans-${qIndex}`);
        answer = textarea.value.trim();
        if (!answer) {
            alert('Моля, напишете отговор!');
            return;
        }
    } else if (q.type === 'multiple') {
        const selectedElements = document.querySelectorAll(`input[name="question-${qIndex}"]:checked`);
        if (selectedElements.length === 0) {
            alert('Моля, изберете поне един отговор!');
            return;
        }
        answer = Array.from(selectedElements).map(el => parseInt(el.value));
    } else {
        const selected = document.querySelector(`input[name="question-${qIndex}"]:checked`);
        if (!selected) {
            alert('Моля, изберете отговор!');
            return;
        }
        answer = parseInt(selected.value);
    }
    userAnswers[qIndex] = answer;
    if (qIndex < currentQuizData.questions.length - 1) {
        // Show next question
        document.getElementById(`q-${qIndex}`).style.display = 'none';
        document.getElementById(`q-${qIndex + 1}`).style.display = 'block';
        const progress = ((qIndex + 1) / currentQuizData.questions.length) * 100;
        document.getElementById('quiz-progress').style.width = `${progress}%`;
    } else {
        // Show results
        finishQuiz();
    }
};
// Helper to calculate grade (2.00 - 6.00)
function calculateGrade(score, total) {
    if (total === 0) return "2.00";
    // Formula: (Correct / Total) * 4 + 2
    let grade = (score / total) * 4 + 2;
    return grade.toFixed(2);
}
function getGradeText(grade) {
    const g = parseFloat(grade);
    if (g >= 5.50) return "Отличен";
    if (g >= 4.50) return "Много добър";
    if (g >= 3.50) return "Добър";
    if (g >= 3.00) return "Среден";
    return "Слаб";
}
function getGradeColor(grade) {
    const g = parseFloat(grade);
    if (g >= 5.50) return "#22c55e"; // 6 -> Green
    if (g >= 4.50) return "#84cc16"; // 5 -> Green-Yellow
    if (g >= 2.50) return "#eab308"; // 3-4 -> Yellow
    return "#ef4444"; // 2 -> Red
}
async function finishQuiz() {
    stopQuizTimer();
    window.isViewingResults = true;
    let totalScore = 0;
    let maxScore = 0;
    let earnedXp = 0;
    const results = currentQuizData.questions.map((q, i) => {
        let questionPoints = 0;
        let questionXp = 0;
        const userAnswer = userAnswers[i];
        const maxQPoints = q.points || 2;
        const maxQXp = q.xp || 5;
        maxScore += maxQPoints;
        if (q.type === 'open') {
            const lowAns = userAnswer.toLowerCase();
            const keywords = q.keywords ? (Array.isArray(q.keywords) ? q.keywords : q.keywords.split(',')) : [];
            const matchedKeywords = keywords.filter(kw => lowAns.trim().includes(kw.toLowerCase().trim()));
            const isMatched = matchedKeywords.length > 0;
            questionPoints = isMatched ? maxQPoints : 0;
            questionXp = isMatched ? maxQXp : 0;
        } else if (q.type === 'multiple') {
            let correctArr = [];
            const correctRaw = (q.correct !== undefined) ? q.correct : q.correct_index;
            if (Array.isArray(correctRaw)) {
                correctArr = correctRaw;
            } else if (typeof correctRaw === 'string') {
                try {
                    correctArr = JSON.parse(correctRaw);
                    if (!Array.isArray(correctArr)) correctArr = correctRaw.split(',').map(n => parseInt(n.trim()));
                } catch (e) {
                    correctArr = correctRaw.split(',').map(n => parseInt(n.trim()));
                }
            } else {
                correctArr = [parseInt(correctRaw)];
            }

            const userArr = Array.isArray(userAnswer) ? userAnswer : [parseInt(userAnswer)];
            const isMatch = userArr.length === correctArr.length && userArr.every(v => correctArr.includes(v));

            if (isMatch) {
                questionPoints = maxQPoints;
                questionXp = maxQXp;
            }
        } else {
            const correctPos = (q.correct !== undefined) ? q.correct : q.correct_index;
            if (parseInt(userAnswer) === parseInt(correctPos)) {
                questionPoints = maxQPoints;
                questionXp = maxQXp;
            }
        }
        totalScore += questionPoints;
        earnedXp += questionXp;
        const isFullyCorrect = questionPoints === maxQPoints;
        const isPartiallyCorrect = questionPoints > 0 && questionPoints < maxQPoints;
        return {
            ...q,
            userAnswer,
            earnedPoints: questionPoints,
            earnedXp: questionXp,
            isFullyCorrect,
            isPartiallyCorrect,
            isCorrect: isFullyCorrect || isPartiallyCorrect
        };
    });
    const scorePercent = (totalScore / maxScore) * 100;
    const grade = calculateGrade(totalScore, maxScore);
    const gradeText = getGradeText(grade);
    const content = document.getElementById('courses-content');
    const backTargetUrl = 'index.html?view=courses';
    const resultsData = { totalScore, maxScore, earnedXp, grade, gradeText, results, backTargetUrl };
    window.lastQuizResults = resultsData;
    sessionStorage.setItem('last_quiz_results', JSON.stringify(resultsData));
    // Update Progress
    isQuizActive = false;
    const progressResponse = await updateUserProgress({
        xpAmount: earnedXp,
        quizId: currentQuizData.id,
        topic: currentQuizData.topic,
        course: currentQuizData.course_title,
        score: `${totalScore}/${maxScore}`,
        grade: grade
    });

    // Check for new badges
    if (progressResponse && progressResponse.newBadges && progressResponse.newBadges.length > 0) {
        showBadgePopup(progressResponse.newBadges);
        updateProfileBadgeFrame(); // Update frame immediately
    }

    navigate('index.html?view=results');
}
async function renderQuizResultsView() {
    let data = window.lastQuizResults;
    if (!data) {
        const cached = sessionStorage.getItem('last_quiz_results');
        if (cached) {
            try { data = JSON.parse(cached); } catch (e) { }
        }
    }
    if (!data) {
        navigate('index.html?view=courses');
        return;
    }
    const content = document.getElementById('courses-content');
    if (!content) return;
    showView('courses-view');
    const scorePercent = (data.totalScore / data.maxScore) * 100;
    content.innerHTML = `
        <div class="back-btn" onclick="navigate('${data.backTargetUrl}')">← Назад</div>
        <div class="quiz-results">
            <div class="result-header">
                <h2>Резултати от теста</h2>
                <div class="score-circle" style="--score-percent: ${scorePercent}">
                    <span class="score-value">${data.totalScore}/${data.maxScore}</span>
                    <span class="xp-value">+${data.earnedXp} XP</span>
                </div>
                <div class="result-grade">

                    <span>Оценка:</span>
                    <span class="grade-val" style="color: ${getGradeColor(data.grade)}">${data.grade} (${data.gradeText})</span>
                </div>
            </div>
            
            <div class="review-section">
                <h3>Преглед на отговорите:</h3>
                ${data.results.map((res, i) => {
        let statusClass = 'incorrect';
        let statusText = 'Грешно';
        if (res.isFullyCorrect) {
            statusClass = 'correct';
            statusText = 'Вярно';
        } else if (res.isPartiallyCorrect) {
            statusClass = 'partially-correct';
            statusText = 'Частично вярно';
        }
        return `
                    <div class="result-card ${statusClass}">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <h4>Въпрос ${i + 1} <span style="font-size: 0.8rem; font-weight: normal; margin-left: 0.5rem; opacity: 0.8;">(${statusText})</span></h4>
                            <span class="points-badge">${res.earnedPoints} / ${res.points || 2} точки</span>
                        </div>
                        <p>${res.question.replace(/\n/g, '<br>')}</p>
                        <div class="answer-check ${res.type === 'open' ? 'open-answer' : ''}">
                            <p><strong>Твоят отговор:</strong> <span class="user-ans-text">${res.type === 'open' ? (res.userAnswer || '*(празно)*') : (Array.isArray(res.userAnswer) ? res.userAnswer.map(idx => res.options[idx]).join(', ') : res.options[res.userAnswer])}</span></p>
                            ${!res.isFullyCorrect && res.type !== 'open' ? `
                                <div class="correct-answer-reveal" style="margin-top: 0.5rem; padding: 0.5rem; background: #f0fdf4; border-radius: 6px; border-left: 4px solid #22c55e;">
                                    <p style="margin: 0; color: #166534;"><strong>Правилен отговор:</strong> ${(() => {
                    const corr = (res.correct !== undefined ? res.correct : res.correct_index);
                    if (Array.isArray(corr)) return corr.map(idx => res.options[idx]).join(', ');
                    if (typeof corr === 'string' && (corr.startsWith('[') || corr.includes(','))) {
                        try {
                            const parsed = JSON.parse(corr);
                            if (Array.isArray(parsed)) return parsed.map(idx => res.options[idx]).join(', ');
                        } catch (e) { }
                        return corr.split(',').map(idx => res.options[parseInt(idx.trim())]).join(', ');
                    }
                    return res.options[corr];
                })()}</p>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `}).join('')}
            </div>
        </div>
    `;
}
window.renderProgressView = async function renderProgressView(isObsolete = () => false, targetStudentId = null, targetStudentMeta = null) {

    // Helper for adaptive recommendations
    window.getAdaptiveRecommendations = function (history, avgGrade) {
        const topicStats = {};
        history.forEach(entry => {
            const topic = entry.quiz_title || entry.topic || entry.quizId || 'Други';
            if (!topicStats[topic]) topicStats[topic] = { sum: 0, count: 0 };
            topicStats[topic].sum += parseFloat(entry.grade || 2);
            topicStats[topic].count += 1;
        });

        const weakTopics = [];
        for (const topic in topicStats) {
            const avg = topicStats[topic].sum / topicStats[topic].count;
            if (avg < 3.49) {
                weakTopics.push({ topic, avg: avg.toFixed(2) });
            }
        }

        const currentAvg = parseFloat(avgGrade);
        let difficultyAdvice = "";
        let nextStep = "";
        let color = "#3b82f6";

        if (currentAvg >= 5.5) {
            difficultyAdvice = "Отлично справяне! Темите са ти лесни.";
            nextStep = "Препоръчваме да увеличиш трудността или да преминеш към следващ клас.";
            color = "#10b981";
        } else if (currentAvg < 3.5) {
            difficultyAdvice = "Имаш нужда от повече преговор на основите.";
            nextStep = "Препоръчваме да повториш упражненията за слабите теми.";
            color = "#ef4444";
        } else {
            difficultyAdvice = "Стабилен напредък! Продължавай напред.";
            nextStep = "Следвай текущата програма и наблегни на пропуските.";
            color = "#f59e0b";
        }

        return { weakTopics, difficultyAdvice, nextStep, color };
    };

    const content = document.getElementById('grades-content');
    if (!content) return;
    // 1. Instant Cache Render (Only if we're NOT viewing a specific student)
    if (!targetStudentId) {
        const cachedData = localStorage.getItem('ls_cache_progress_data');
        if (cachedData) {
            try {
                const data = JSON.parse(cachedData);
                await renderProgressContent(content, data.metadata, data.history);
            } catch (e) { console.error('Cache parse error', e); }
        } else {
            content.innerHTML = '<div class="loader-container"><div class="premium-loader"></div></div>';
        }
    } else {
        content.innerHTML = '<div class="loader-container"><div class="premium-loader"></div></div>';
    }
    showView('grades-view');
    try {
        const isOnline = await checkServerStatus();
        if (!isOnline && !targetStudentId) {
            const cachedData = localStorage.getItem('ls_cache_progress_data');
            if (!cachedData) {
                content.innerHTML = `
                    <div style="padding: 4rem 2rem; text-align: center; background: #fff1f2; border: 2px dashed #fecaca; border-radius: 20px; margin: 2rem auto; max-width: 600px;">
                        <div style="font-size: 3rem; margin-bottom: 1rem;">📡</div>
                        <h2 style="color: #991b1b; margin: 0 0 0.5rem;">Сървърът е офлайн</h2>
                        <p style="color: #b91c1c; margin: 0 0 1.5rem;">Не можем да заредим прогреса ви, защото API сървърът не е стартиран.</p>
                        <button onclick="renderProgressView()" style="padding: 0.75rem 1.5rem; background: #ef4444; color: white; border: none; border-radius: 10px; font-weight: 700; cursor: pointer;">Опитай пак</button>
                    </div>
                `;
                return;
            }
        }

        const sb = window.supabase;
        if (!sb) throw new Error('Supabase client not initialized.');
        if (isObsolete()) return;
        const { data: { session } } = await sb.auth.getSession();
        if (!session && !targetStudentId) {
            content.innerHTML = '<p class="error-msg">Моля, влезте в профила си, за да видите прогреса си.</p>';
            return;
        }
        if (isObsolete()) return;
        // These variables are now handled within the new renderProgressContent
        // let metadata = targetStudentMeta || {};
        // if (!targetStudentId && !targetStudentMeta) {
        //     metadata = { ...session?.user?.user_metadata, id: session?.user?.id } || {};
        // }
        // const userIdForHistory = targetStudentId || session?.user?.id;
        // const userEmailForHeader = targetStudentMeta?.email || session?.user?.email;

        // let history = [];
        // if (isOnline) {
        //     const controller = new AbortController();
        //     const timeoutId = setTimeout(() => controller.abort(), 1500);
        //     try {
        //         const response = await fetch(`${API_URL}/history/${userIdForHistory}?t=${Date.now()}`, { signal: controller.signal });
        //         clearTimeout(timeoutId);
        //         if (!response.ok) throw new Error('API history fetch failed');
        //         history = await response.json();
        //         if (!targetStudentId) {
        //             localStorage.setItem('ls_cache_progress_data', JSON.stringify({ metadata, history }));
        //         }
        //     } catch (err) {
        //         clearTimeout(timeoutId);
        //         console.warn('History fetch failed:', err.message);
        //         history = metadata.quiz_history || [];
        //     }
        // } else {
        //     console.warn('Server offline, using metadata history.');
        //     history = metadata.quiz_history || [];
        // }
        // let manualGrades = [];
        // try {
        //     if (isOnline) {
        //         const mgResp = await fetch(`${API_URL}/grades/${userIdForHistory}`);
        //         if (mgResp.ok) manualGrades = await mgResp.json();
        //     }
        // } catch (e) {
        //     console.warn('Manual grades fetch failed:', e);
        // }
        if (isObsolete()) return;
        // Set global flag only if caller passed an explicit student ID
        if (targetStudentId !== null) {
            window._isViewingStudentId = targetStudentId;
        }
        await window.renderProgressContent();

    } catch (err) {
        console.error('Error rendering progress view:', err);
        if (isObsolete()) return;
        if (!content.innerHTML || content.innerHTML.includes('loader')) {
            content.innerHTML = `
                <div style="text-align: center; padding: 3rem; background: #fff1f2; border: 1px dashed #fda4af; border-radius: 12px; color: #9f1239;">
                    <p><strong>Грешка при зареждане на прогреса.</strong></p>
                    <p style="font-size: 0.9rem; margin-top: 0.5rem;">${err.message}</p>
                    <button class="btn btn-outline" onclick="renderProgressView()" style="margin-top: 1rem;">Опитай отново</button>
                </div>
            `;
        }
    }
}
window.renderProgressContent = async function () {
    const container = document.getElementById('grades-content');
    if (!container) return;

    let history = [];
    let metadata = {};
    let manualGrades = [];
    const isViewingStudent = !!window._isViewingStudentId;

    try {
        const session = (await window.supabase.auth.getSession()).data.session;
        const currentUserId = session?.user?.id;
        const targetUserId = isViewingStudent ? window._isViewingStudentId : currentUserId;

        if (!targetUserId) {
            container.innerHTML = '<p class="error-msg">Моля, влезте в профила си, за да видите прогреса си.</p>';
            return;
        }

        const headers = { 'x-user-id': currentUserId || '' };

        const [hResp, mResp, gResp] = await Promise.all([
            fetch(`${API_URL}/quiz-results/${targetUserId}`, { headers }),
            fetch(`${API_URL}/user-metadata/${targetUserId}`, { headers }),
            fetch(`${API_URL}/manual-grades/${targetUserId}`, { headers })
        ]);
        if (hResp.ok) history = await hResp.json();
        if (mResp.ok) metadata = await mResp.json();
        if (gResp.ok) manualGrades = await gResp.json();
    } catch (err) {
        console.error('Error fetching progress content:', err);
    }

    const allGradeValues = [
        ...(history || []).map(item => parseFloat(item.grade || 0)),
        ...(manualGrades || []).map(g => parseFloat(g.grade || 0))
    ].filter(g => !isNaN(g) && g > 0);

    const totalTests = (history || []).length;
    const totalGradesCount = allGradeValues.length;
    const avgGrade = totalGradesCount > 0 ? (allGradeValues.reduce((sum, g) => sum + g, 0) / totalGradesCount).toFixed(2) : "0.00";
    const totalXP = metadata.xp || 0;
    const level = Math.floor(Math.sqrt(totalXP / 250)) + 1;
    const nextLevelXP = 250 * Math.pow(level, 2);
    const historyData = history || [];
    const uniqueCourses = [...new Set(historyData.map(item => (item.course_title || item.course || '').trim()))].filter(c => c && c !== 'undefined' && c !== '');

    let studentNotice = '';
    if (isViewingStudent) {
        studentNotice = `
            <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 1rem; margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <span style="font-size: 0.9rem; color: #1e40af; font-weight: 500;">Преглеждате прогреса на:</span>
                    <h2 style="font-size: 1.25rem; font-weight: 800; color: #1e3a8a; margin: 0;">${metadata.full_name || 'Ученик'}</h2>
                </div>
                <button class="btn btn-outline" onclick="window._isViewingStudentId = null; renderProgressView()" style="background: white; border-color: #3b82f6; color: #3b82f6; font-size: 0.85rem; padding: 0.5rem 1rem;">
                     Обратно към управлението
                </button>
            </div>
        `;
    }

    const isAdmin = window.userRole === 'admin';
    const isTeacher = window.userRole === 'teacher';

    const statsHTML = (isAdmin && !isViewingStudent) ? '' : `
        <div class="progress-header-container">
            ${studentNotice}
            <div class="course-header" style="margin: 0;">
                <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem;">${isViewingStudent ? 'Прогрес на ученика' : 'Моят Прогрес'}</h1>
                <p style="font-size: 1.1rem; color: var(--text-muted);">${isViewingStudent ? 'Преглед на постиженията на' : 'Добре дошли обратно,'} <strong>${metadata.full_name || 'потребител'}</strong>!</p>
            </div>
            <div class="nav-student-stats" style="display: flex; padding: 0.75rem 2rem; font-size: 1.1rem; border-radius: 999px; background: white; box-shadow: 0 4px 15px rgba(3, 105, 161, 0.08); border: 1px solid #e0f2fe;">
                <span class="stat-item">Ниво <strong style="color: var(--primary);">${level}</strong></span>
                <span class="stat-divider" style="margin: 0 1rem; color: #bae6fd;">|</span>
                <span class="stat-item">XP: <strong style="color: var(--primary);">${totalXP}</strong> / ${nextLevelXP}</span>
            </div>
        </div>
        <div class="stats-grid">
            <div class="stat-card"> <span class="stat-value">${totalTests}</span> <span class="stat-label">Направени теста</span> </div>
            <div class="stat-card"> 
                <span class="stat-value" style="color: ${getGradeColor(avgGrade)}">${avgGrade}</span> 
                <span class="stat-label">Общ успех ${totalGradesCount > 0 ? `(${totalGradesCount} оценки)` : ''}</span> 
            </div>
            <div class="stat-card"> <span class="stat-value">${totalXP}</span> <span class="stat-label">Общо XP</span> </div>
            <div class="stat-card"> <span class="stat-value">${uniqueCourses.length}</span> <span class="stat-label">Курсове в процес</span> </div>
        </div>
        ${window.getAdaptiveRecommendations ? window.getAdaptiveRecommendations(historyData, avgGrade).recoHtml || '' : ''}
    `;

    let schoolSection = '';
    if ((isTeacher || isAdmin) && !isViewingStudent) {
        const mySchool = metadata.school || 'Вашето училище';
        if (!window.currentTeacherFilter) window.currentTeacherFilter = { level: '', section: '', role: '', school: '', name: '' };

        if (!window._showAdminBadgesInPanel) {
            schoolSection = `
                <div style="margin-top: 3rem; background: #f8fafc; border-radius: 16px; padding: 2rem; border: 1px solid #e2e8f0;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
                        <div>
                            <h2 style="font-size: 1.5rem; font-weight: 800; color: #1e293b; margin-bottom: 0.25rem;">👥 Управление на потребители</h2>
                            <p style="color: #64748b; font-size: 0.9rem;">${isAdmin ? 'Преглед и управление на всички потребители в системата' : `Списък на учениците от ${mySchool}`}</p>
                        </div>
                        ${isAdmin ? `
                        <div style="display: flex; gap: 0.75rem;">
                            <button class="btn btn-primary" onclick="showAdminCourseManager()">📚 Управление на курсове</button>
                            <button class="btn btn-outline" onclick="window._showAdminBadgesInPanel = true; renderProgressView();" style="border-color: #3b82f6; color: #3b82f6; background: white;">🏆 Значки</button>
                        </div>
                        ` : ''}
                    </div>
                    <div style="background: white; border-radius: 12px; padding: 1rem; margin-bottom: 1.5rem; border: 1px solid #e2e8f0; display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
                        <span style="font-weight: 600; color: #475569; font-size: 0.9rem;">Филтър:</span>
                        <input id="filter-name" type="text" placeholder="🔍 Търси по име..." oninput="updateTeacherFilter()" value="${window.currentTeacherFilter.name || ''}" style="padding: 0.4rem 0.6rem; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 0.85rem; width: 170px;">
                        <select id="filter-class-level" onchange="updateTeacherFilter()" style="padding: 0.4rem; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 0.85rem;">
                            <option value="">Всички класове</option>
                            ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(l => `<option value="${l}" ${window.currentTeacherFilter.level == l ? 'selected' : ''}>${l}. клас</option>`).join('')}
                        </select>
                        <select id="filter-class-section" onchange="updateTeacherFilter()" style="padding: 0.4rem; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 0.85rem;">
                            <option value="">Всички паралелки</option>
                            ${['А', 'Б', 'В', 'Г'].map(s => `<option value="${s}" ${window.currentTeacherFilter.section == s ? 'selected' : ''}>${s}</option>`).join('')}
                        </select>
                        <select id="filter-role" onchange="updateTeacherFilter()" style="padding: 0.4rem; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 0.85rem;">
                            <option value="">Всички роли</option>
                            <option value="student" ${window.currentTeacherFilter.role === 'student' ? 'selected' : ''}>Ученици</option>
                            <option value="teacher" ${window.currentTeacherFilter.role === 'teacher' ? 'selected' : ''}>Учители</option>
                            <option value="admin" ${window.currentTeacherFilter.role === 'admin' ? 'selected' : ''}>Админи</option>
                        </select>

                        <button onclick="clearTeacherFilter()" style="background: none; border: none; color: #ef4444; font-size: 0.85rem; cursor: pointer; text-decoration: underline;">Изчисти</button>
                    </div>
                    <div id="school-students-list">
                        <div class="loader-small" style="text-align: center; padding: 2rem;">Зареждане...</div>
                    </div>
                </div>`;

            setTimeout(async () => {
                const listEl = document.getElementById('school-students-list');
                if (!listEl) return;
                try {
                    const f = window.currentTeacherFilter || {};
                    let url = isAdmin ? `${API_URL}/users` : `${API_URL}/school-students?school=${encodeURIComponent(mySchool)}`;
                    if (!isAdmin) {
                        if (f.level) url += `&class_level=${f.level}`;
                        if (f.section) url += `&class_section=${encodeURIComponent(f.section)}`;
                    }
                    const session = (await window.supabase.auth.getSession()).data.session;
                    const currentUserId = session?.user?.id;
                    const headers = { 'x-user-id': currentUserId || '' };

                    const resp = await fetch(url, { headers });
                    let students = await resp.json();
                    if (currentUserId) students = students.filter(s => s.id !== currentUserId);

                    if (isAdmin) {
                        if (f.level) students = students.filter(s => s.class_level == f.level);
                        if (f.section) students = students.filter(s => s.class_section == f.section);
                        if (f.role) students = students.filter(s => s.role === f.role);
                        if (f.school) students = students.filter(s => s.school && s.school.toLowerCase().includes(f.school.toLowerCase()));
                        if (f.name) {
                            const q = f.name.toLowerCase();
                            students = students.filter(s => (s.full_name || '').toLowerCase().includes(q) || (s.email || '').toLowerCase().includes(q));
                        }
                    } else {
                        if (f.name) {
                            const q = f.name.toLowerCase();
                            students = students.filter(s => (s.full_name || '').toLowerCase().includes(q) || (s.email || '').toLowerCase().includes(q));
                        }
                    }

                    listEl.innerHTML = students.map(s => `
                        <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1rem; margin-bottom: 0.75rem; display: flex; justify-content: space-between; align-items: center;">
                            <div onclick="viewUserProfile('${s.id}')" style="cursor: pointer; display: flex; align-items: center; gap: 1rem; flex: 1;">
                                <img src="assets/img/Component 2.svg" style="width: 40px; height: 40px; border-radius: 50%;">
                                <div>
                                    <div style="font-weight: 700; color: #1e293b;">${s.full_name || s.email} ${s.role === 'teacher' ? '<span style="font-size: 0.7rem; background: #ede9fe; color: #6d28d9; padding: 2px 6px; border-radius: 12px; margin-left: 5px;">Учител</span>' : s.role === 'admin' ? '<span style="font-size: 0.7rem; background: #fef3c7; color: #b45309; padding: 2px 6px; border-radius: 12px; margin-left: 5px;">Админ</span>' : ''}</div>
                                    <div style="font-size: 0.8rem; color: #64748b;">${s.email} | ${s.school || 'Няма училище'}</div>
                                </div>
                            </div>
                            ${isAdmin ? `<button class="btn btn-sm" style="color: #ef4444;" onclick="deleteUserAccount('${s.id}', '${(s.full_name || s.email).replace(/'/g, "\\'")}')">Изтрий</button>` : ''}
                        </div>
                    `).join('') || '<p style="text-align: center; color: #64748b; padding: 1rem;">Няма намерени потребители.</p>';

                } catch (e) {
                    listEl.innerHTML = '<p style="color: #ef4444;">Грешка при зареждане на списъка.</p>';
                }
            }, 100);
        } else {
            // Badge Management Mode
            schoolSection = `
                <div style="margin-top: 3rem; background: #f8fafc; border-radius: 16px; padding: 2rem; border: 1px solid #e2e8f0;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
                        <div>
                            <h2 style="font-size: 1.5rem; font-weight: 800; color: #1e293b; margin-bottom: 0.25rem;">🏆 Управление на значки</h2>
                            <p style="color: #64748b; font-size: 0.9rem;">Дефиниране и редактиране на постиженията в системата</p>
                        </div>
                        <button class="btn btn-outline" onclick="window._showAdminBadgesInPanel = false; renderProgressView();" style="border-color: #64748b; color: #64748b; background: white;">← Обратно към потребители</button>
                    </div>
                    <div id="admin-main-section" style="min-height: 200px;">
                        <div class="loader-small" style="text-align: center; padding: 2rem;">Зареждане...</div>
                    </div>
                </div>`;

            setTimeout(() => {
                if (typeof renderAdminAchievements === 'function') {
                    renderAdminAchievements();
                } else {
                    const el = document.getElementById('admin-main-section');
                    if (el) el.innerHTML = '<p>Възникна грешка при зареждане на модула за значки.</p>';
                }
            }, 100);
        }
    }

    const historyHTML = (isAdmin && !isViewingStudent) ? '' : `
        <div style="margin-top: 3rem;">
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #1e293b; margin-bottom: 1.5rem;">📜 История на тестовете</h2>
            <div id="test-history-list" class="test-history-container">
                ${historyData.map(item => `
                    <div style="background: white; border: 1px solid #e0f2fe; border-radius: 12px; padding: 1.25rem; margin-bottom: 1rem; display: flex; justify-content: space-between; align-items: center; border-left: 4px solid ${getGradeColor(item.grade)};">
                        <div>
                            <h4 style="margin: 0; font-size: 1.1rem; color: #1e293b;">${item.quiz_title || 'Тест'}</h4>
                            <p style="margin: 0; font-size: 0.8rem; color: #64748b;">${new Date(item.created_at).toLocaleDateString('bg-BG')}</p>
                        </div>
                        <div style="font-size: 1.5rem; font-weight: 800; color: ${getGradeColor(item.grade)};">${item.grade}</div>
                    </div>
                `).join('') || '<p style="text-align: center; color: #64748b; padding: 2rem;">Няма направени тестове.</p>'}
            </div>
        </div>
        ${(isAdmin && isViewingStudent) ? `
        <div style="margin-top: 3rem;">
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #1e293b; margin-bottom: 1.5rem;">📚 Създадени курсове</h2>
            <div id="student-courses-admin"><div style="text-align:center;padding:2rem;color:#64748b;">Зареждане...</div></div>
        </div>` : ''}
    `;


    container.innerHTML = `
        <div style="max-width: 1000px; margin: 0 auto; padding-bottom: 5rem;">
            ${statsHTML}
            ${schoolSection}
            ${historyHTML}
        </div>
    `;

    // If admin is viewing a student, load their courses
    if (isAdmin && isViewingStudent) {
        const viewedUserId = window._isViewingStudentId;
        setTimeout(async () => {
            const coursesContainer = document.getElementById('student-courses-admin');
            if (!coursesContainer) return;
            try {
                const resp = await fetch(`${API_URL}/my-courses?user_id=${viewedUserId}`);
                const courses = resp.ok ? await resp.json() : [];
                if (courses.length === 0) {
                    coursesContainer.innerHTML = '<p style="text-align:center;color:#64748b;padding:1rem;">Няма създадени курсове.</p>';
                    return;
                }
                const session = (await window.supabase.auth.getSession()).data.session;
                const adminId = session?.user?.id || '';
                coursesContainer.innerHTML = courses.map(c => `
                    <div style="background:white;border:1px solid #e2e8f0;border-radius:12px;padding:1rem;margin-bottom:0.75rem;display:flex;justify-content:space-between;align-items:center;">
                        <div>
                            <div style="font-weight:700;color:#1e293b;">${c.title}</div>
                            <div style="font-size:0.8rem;color:#64748b;">${c.subject || ''} | ${c.quiz_count || 0} теста</div>
                        </div>
                        <button onclick="deleteStudentCourse(${c.id}, '${adminId}')" style="background:none;border:1px solid #ef4444;color:#ef4444;border-radius:8px;padding:0.35rem 0.9rem;cursor:pointer;font-size:0.85rem;">Изтрий</button>
                    </div>
                `).join('');
            } catch (e) {
                coursesContainer.innerHTML = '<p style="color:#ef4444;">Грешка при зареждане на курсовете.</p>';
            }
        }, 150);
    }


    window.fullHistoryData = history || [];
    window.uniqueCoursesData = uniqueCourses;
}
window.deleteStudentCourse = async function (courseId, adminId) {
    if (!confirm('Сигурни ли сте, че искате да изтриете този курс?')) return;
    try {
        const resp = await fetch(`${API_URL}/courses/${courseId}?user_id=${adminId}`, { method: 'DELETE' });
        if (resp.ok) {
            renderProgressView(); // Refresh to reflect deletion
        } else {
            const err = await resp.json();
            alert('Грешка: ' + (err.error || 'Неизвестна грешка'));
        }
    } catch (e) {
        alert('Неуспешно изтриване на курса.');
    }
};
window.viewUserProfile = function (userId) {
    window._isViewingStudentId = userId;
    window.renderProgressView();
};
window.renderHistoryItems = function (history, limit) {


    if (history.length === 0) return '<p style="text-align: center; padding: 2rem; color: #64748b;">Няма записани резултати.</p>';
    const itemsToShow = limit ? history.slice(0, limit) : history;
    return itemsToShow.map(item => {
        const title = item.quiz_title || item.topic || 'Тест';
        const course = item.course_title || item.course || 'Общ курс';
        const dateStr = item.timestamp ? item.timestamp.replace(' ', 'T') : null;
        const formattedDate = dateStr ? new Date(dateStr).toLocaleDateString('bg-BG') : '---';
        const isPassed = parseFloat(item.grade) >= 3.00;
        return `
        <div class="history-item">
            <div style="display: flex; align-items: center;">
                <div class="checkmark-circle ${isPassed ? '' : 'failed'}" style="margin-right: 1rem;">${isPassed ? '✓' : '✕'}</div>
                <div class="history-info">
                    <h3>${title}</h3>
                    <span>${course}</span>
                </div>
            </div>
            <div class="history-stats">
                <span class="history-score">${item.score} B.</span>
                <span class="history-grade" style="color: ${getGradeColor(item.grade)}">${item.grade}</span>
                <span class="history-date">${formattedDate}</span>
            </div>
        </div>
    `}).join('');
}
window.viewStudentProgress = async function (studentId, metadataJson) {
    try {
        const metadata = JSON.parse(metadataJson);
        await renderProgressView(() => false, studentId, metadata);
    } catch (e) {
        console.error("Error viewing student progress:", e);
    }
}
window.viewStudentProgressById = async function (studentId) {
    try {
        const metadata = (window._studentMetaMap && window._studentMetaMap[studentId]) || { id: studentId };
        await renderProgressView(() => false, studentId, metadata);
    } catch (e) {
        console.error("Error viewing student progress by ID:", e);
    }
}
window.updateTeacherFilter = function () {
    const level = document.getElementById('filter-class-level')?.value || '';
    const section = document.getElementById('filter-class-section')?.value || '';
    const roleEl = document.getElementById('filter-role');
    const schoolEl = document.getElementById('filter-school');
    const nameEl = document.getElementById('filter-name');
    const role = roleEl ? roleEl.value : (window.currentTeacherFilter.role || '');
    const school = schoolEl ? schoolEl.value : (window.currentTeacherFilter.school || '');
    const name = nameEl ? nameEl.value : (window.currentTeacherFilter.name || '');
    window.currentTeacherFilter = { level, section, role, school, name };
    // Smooth reload of the progress view to apply filters
    renderProgressView();
};
window.clearTeacherFilter = function () {
    window.currentTeacherFilter = { level: '', section: '', role: '', school: '', name: '' };
    renderProgressView();
};
// --- GRADING HELPERS ---
window.renderManualGradesList = function (grades, studentName = '') {
    if (!grades || !Array.isArray(grades) || grades.length === 0) {
        return '<p style="text-align: center; color: #64748b; padding: 2rem; font-size: 0.9rem;">Няма записани официални оценки.</p>';
    }
    // Calculate Average (Total Success)
    const sum = grades.reduce((s, g) => s + parseFloat(g.grade || 0), 0);
    const count = grades.length;
    const avg = (sum / count).toFixed(2);
    return `
        <div style="background: #f1f5f9; border-radius: 12px; padding: 1rem; margin-bottom: 1rem; border: 1px solid #e2e8f0;">
            ${studentName ? `<p style="font-size: 0.85rem; color: #64748b; margin-bottom: 0.25rem;">Ученик: <strong style="color: #1e293b;">${studentName}</strong></p>` : ''}
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-weight: 700; color: #475569; font-size: 0.9rem;">Общ успех:</span>
                <span style="font-size: 1.25rem; font-weight: 900; color: ${getGradeColor(avg)}">${avg}</span>
            </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${grades.map(g => {
        const gradeVal = g.grade || '---';
        const subjectVal = g.subject || 'Обща';
        const teacherVal = g.teacher_name || 'Преподавател';
        let dateVal = '---';
        try {
            if (g.created_at) {
                dateVal = new Date(g.created_at.replace(' ', 'T')).toLocaleDateString('bg-BG');
            }
        } catch (e) { console.warn('Date parse error:', e); }
        return `
                <div style="background: #f8fafc; border: 1px solid #f1f5f9; border-radius: 10px; padding: 0.75rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 1.5rem; font-weight: 900; color: ${getGradeColor(gradeVal)}">${gradeVal}</span>
                        <div style="text-align: right;">
                            <span style="font-weight: 700; color: #1e293b; font-size: 0.95rem; display: block;">${subjectVal}</span>
                            ${g.term_type ? `<span style="font-size: 0.75rem; background: #eff6ff; color: #3b82f6; padding: 0.1rem 0.4rem; border-radius: 4px; font-weight: 600;">${g.term_type === 1 ? '1-ви срок' : g.term_type === 2 ? '2-ри срок' : 'Годишна'}</span>` : ''}
                        </div>
                    </div>
                    ${g.comment ? `<p style="font-size: 0.85rem; color: #475569; margin-top: 0.4rem; font-style: italic;">"${g.comment}"</p>` : ''}
                    <div style="margin-top: 0.5rem; padding-top: 0.5rem; border-top: 1px solid #e2e8f0; font-size: 0.75rem; color: #94a3b8; display: flex; justify-content: space-between;">
                        <span>${teacherVal}</span>
                        <span>${dateVal}</span>
                    </div>
                </div>
            `;
    }).join('')}
        </div>
    `;
};
window.showAddGradeModal = function (studentId, termType = null) {
    let typeText = "";
    if (termType === 1) typeText = "за 1-ви срок";
    if (termType === 2) typeText = "за 2-ри срок";
    if (termType === 3) typeText = "за годината";
    const modal = document.createElement('div');
    modal.id = 'add-grade-modal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="premium-modal" style="max-width: 400px; padding: 2rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                <h2 style="margin: 0; font-size: 1.5rem; font-weight: 800; color: #1e293b;">Добави оценка${typeText}</h2>
                <button onclick="document.getElementById('add-grade-modal').remove()" style="background: none; border: none; font-size: 1.5rem; color: #64748b; cursor: pointer;"></button>
            </div>
            
            <form id="grade-form" onsubmit="submitGrade(event, '${studentId}', ${termType || 'null'})">
                <div class="input-group" style="margin-bottom: 1.5rem;">
                    <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: #475569;">Предмет</label>
                    <input type="text" name="subject" required placeholder="напр. Математика" style="width: 100%; padding: 0.75rem; border-radius: 10px; border: 1px solid #e2e8f0;">
                </div>
                
                <div class="input-group" style="margin-bottom: 1.5rem;">
                    <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: #475569;">Оценка (2-6)</label>
                    <input type="number" step="0.1" min="2" max="6" name="grade" required placeholder="6.0" style="width: 100%; padding: 0.75rem; border-radius: 10px; border: 1px solid #e2e8f0;">
                </div>
                
                <div class="input-group" style="margin-bottom: 2rem;">
                    <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: #475569;">Коментар (по желание)</label>
                    <textarea name="comment" placeholder="Браво за старанието!" style="width: 100%; padding: 0.75rem; border-radius: 10px; border: 1px solid #e2e8f0; height: 100px;"></textarea>
                </div>
                
                <button type="submit" class="btn btn-primary" style="width: 100%; padding: 1rem; border-radius: 12px; font-weight: 700; font-size: 1rem; box-shadow: 0 10px 15px -3px rgba(3, 105, 161, 0.3);">
                    Потвърди
                </button>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
};
async function saveManualGrade(studentId, grade, subject, comment, termType = null) {
    try {
        const localUser = JSON.parse(localStorage.getItem('ls_local_user') || '{}');
        const teacherId = localUser.id;
        const isOnline = await checkServerStatus();
        if (!isOnline) {
            throw new Error('Сървърът е офлайн. Оценката не може да бъде записана в момента.');
        }

        const resp = await fetch(`${API_URL}/grades`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                student_id: studentId,
                teacher_id: teacherId,
                grade: parseFloat(grade),
                subject,
                comment,
                term_type: termType
            })
        });
        if (resp.ok) {
            alert('Оценката е добавена успешно!');
            // Re-render the view
            const isViewingStudent = document.querySelector('.back-link-v2') || document.querySelector('[onclick="renderProgressView()"]');
            renderProgressView();
        } else {
            throw new Error('Грешка при записване на оценка');
        }
    } catch (err) {
        alert(err.message);
    }
}
window.renderCourseItems = function (uniqueCourses, history, limit) {
    if (uniqueCourses.length === 0) return '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);"> Все още не сте започнали курс.</p>';
    const itemsToShow = limit ? uniqueCourses.slice(0, limit) : uniqueCourses;
    return itemsToShow.map(courseName => {
        // Handle potential undefined course name
        if (!courseName || courseName === 'undefined') return '';
        const courseHistory = history.filter(h => (h.course_title || h.course) === courseName);
        const latest = courseHistory[0];
        const isPassed = latest && parseFloat(latest.grade) >= 3.00;
        const latestTitle = latest?.quiz_title || latest?.topic || 'Тест';
        const courseId = latest?.course_id || courseName;
        return `
            <div class="progress-course-card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;">
                    <p class="course-title">${courseName}</p>
                    <div class="checkmark-circle ${isPassed ? '' : 'failed'}">${isPassed ? '✓' : '✕'}</div>
                </div>
                <p class="course-meta">Последен тест: ${latestTitle} (${latest?.grade || '---'})</p>
                <button class="btn btn-outline" style="margin-top: 0.5rem;" onclick="navigate('index.html?view=course&id=${encodeURIComponent(courseId)}')">Продължи</button>
            </div>
            `;
    }).join('');
}
window.toggleFullCourses = function () {
    const container = document.getElementById('my-courses-list-container');
    const btn = document.getElementById('toggle-courses');
    if (!container || !btn) return;
    if (window.isCoursesExpanded) {
        container.innerHTML = renderCourseItems(window.uniqueCoursesData, window.fullHistoryData, 3);
        btn.innerText = 'Виж всички';
    } else {
        container.innerHTML = renderCourseItems(window.uniqueCoursesData, window.fullHistoryData);
        btn.innerText = 'Скрий';
    }
    window.isCoursesExpanded = !window.isCoursesExpanded;
}
window.toggleFullHistory = function () {
    const container = document.getElementById('history-list-container');
    const btn = document.getElementById('toggle-history');
    if (!container || !btn) return;
    if (window.isHistoryExpanded) {
        container.innerHTML = renderHistoryItems(window.fullHistoryData, 3);
        btn.innerText = 'Виж всички';
    } else {
        container.innerHTML = renderHistoryItems(window.fullHistoryData);
        btn.innerText = 'Скрий';
    }
    window.isHistoryExpanded = !window.isHistoryExpanded;
    // Ensure the container is visible (reusing grades-view)
    showView('grades-view');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
async function renderCreateView() {
    const content = document.getElementById('create-content');
    if (!content) return;
    showView('create-view');
    // Ensure data is ready
    await ensureCurriculumData();
    const hasCurriculum = typeof curriculumData !== 'undefined';
    const subjects = hasCurriculum ? Object.keys(curriculumData) : [];
    const subjectOptions = hasCurriculum && subjects.length
        ? subjects.map(s => `<option value="${s}">${s}</option>`).join('')
        : `<option value="Математика">Математика</option>`;
    const gradeCheckboxes = Array.from({ length: 12 }, (_, i) => {
        const g = i + 1;
        return `
            <label style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.9rem;">
                <input type="checkbox" value="${g}">
                ${g}. класс
            </label>
        `;
    }).join('');
    content.innerHTML = `
        <div style="padding: 2rem;">
            <div class="admin-form-container" style="max-width: 820px; margin: 0 auto; background: white; padding: 2.5rem; border-radius: 20px; box-shadow: 0 20px 50px rgba(0,0,0,0.06); border: 1px solid #f1f5f9;">
                <div style="margin-bottom: 2rem; border-bottom: 1px solid #f1f5f9; padding-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                        <h1 style="margin: 0; font-size: 2rem; color: #1e293b; font-weight: 800;">Създаване на курс</h1>
                        <p style="margin: 0.5rem 0 0; color: #64748b; font-size: 1.05rem;">
                            Автоматизирано генериране на учебна програма за конкретен клас.
                        </p>
                    </div>
                    <button onclick="navigate('index.html?view=my-courses')" style="display: flex; align-items: center; gap: 0.5rem; padding: 0.65rem 1.2rem; border-radius: 10px; border: 1.5px solid #e2e8f0; background: #f8fafc; color: #475569; font-weight: 600; font-size: 0.9rem; cursor: pointer; white-space: nowrap; transition: background 0.2s;" onmouseover="this.style.background='#e2e8f0'" onmouseout="this.style.background='#f8fafc'">
                       📋 Моите курсове
                    </button>
                </div>
                <div class="form-group" style="margin-bottom: 1.5rem;">
                    <label style="font-weight: 600; display: block; margin-bottom: 0.5rem; color: #475569;">Предмет</label>
                    <select id="teacher-course-subject" style="width: 100%; padding: 0.9rem; border-radius: 12px; border: 1.5px solid #e2e8f0; font-family: inherit; font-size: 1rem; transition: border-color 0.2s;">
                        ${subjectOptions}
                    </select>
                </div>
                <div class="form-group" style="margin-bottom: 1.5rem;">
                    <label style="font-weight: 600; display: block; margin-bottom: 0.5rem; color: #475569;">Класове</label>
                    <div id="teacher-grade-list" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 1rem; background: #f8fafc; padding: 1.5rem; border-radius: 16px; border: 1.5px solid #f1f5f9;">
                        ${gradeCheckboxes}
                    </div>
                </div>
                <div class="form-group" style="margin-bottom: 1.5rem;">
                    <label style="font-weight: 600; display: block; margin-bottom: 0.5rem; color: #475569;">Трудност (1-5)</label>
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <input type="range" id="teacher-course-diff" min="1" max="5" value="1"
                            style="flex: 1; accent-color: #3b82f6;"
                            oninput="this.nextElementSibling.value  = this.value">
                        <output style="font-weight: 800; color: #3b82f6; font-size: 1.25rem; min-width: 1.5rem; text-align: center;">1</output>
                    </div>
                </div>
                <div class="form-group" style="margin-bottom: 2rem;">
                    <label style="font-weight: 600; display: block; margin-bottom: 0.5rem; color: #475569;">📚 Урок / Учебен план</label>
                    <p style="font-size: 0.85rem; color: #94a3b8; margin: -0.25rem 0 0.6rem;">Поставете тук съдържанието, което учениците ще виждат преди теста.</p>
                    <textarea id="teacher-course-lesson" rows="8" placeholder=" Въведете плана на урока, обяснения, примери..."
                        style="width: 100%; padding: 1rem; border-radius: 12px; border: 1.5px solid #e2e8f0; font-family: inherit; font-size: 1rem; resize: vertical; line-height: 1.6;"></textarea>
                </div>
                <div class="form-group" style="margin-bottom: 2rem;">
                    <label style="font-weight: 600; display: block; margin-bottom: 0.5rem; color: #475569;">🎬 Видео линк</label>
                    <p style="font-size: 0.85rem; color: #94a3b8; margin: -0.25rem 0 0.6rem;">Поставете линк към видео, което искате да вмъкнете в урока.</p>
                    <input type="text" id="teacher-course-video" placeholder="Поставете линк тук..."
                        style="width: 100%; padding: 0.9rem; border-radius: 12px; border: 1.5px solid #e2e8f0; font-family: inherit; font-size: 1rem;">
                </div>
                <div class="form-group" style="margin-bottom: 2rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <label style="font-weight: 600; color: #475569;">Тестове към курса</label>
                        <button class="btn btn-outline" id="add-test-btn" style="padding: 0.5rem 1rem; font-size: 0.85rem; border-radius: 8px;">+ Добави тест</button>
                    </div>
                    <div id="teacher-tests-container" style="display: flex; flex-direction: column; gap: 1rem;">
                        <!-- Тестовете ще се добавят тук -->
                    </div>
                </div>
                <div style="display: flex; gap: 1rem;">
                    <button class="btn btn-primary" id="teacher-create-course-btn"
                        style="flex: 2; padding: 1.1rem 2rem; font-weight: 700; border-radius: 14px; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.25);">
                        🚀 Генерирай курса
                    </button>
                    <button class="btn btn-outline" onclick="navigate('index.html?view=courses')"
                        style="flex: 1; padding: 1.1rem; border-radius: 14px; font-weight: 600;">
                        Откажи
                    </button>
                </div>
            </div>
        </div>
    `;
    const testsContainer = content.querySelector('#teacher-tests-container');
    const addTestBtn = content.querySelector('#add-test-btn');
    const createTestUI = () => {
        const testId = 'test-' + Date.now();
        const testDiv = document.createElement('div');
        testDiv.className = 'test-item-editor';
        testDiv.dataset.testId = testId;
        testDiv.style = "background: #f8fafc; padding: 1.5rem; border-radius: 16px; border: 1.5px solid #e2e8f0; position: relative;";
        testDiv.innerHTML = `
            <button onclick="this.parentElement.remove()" style="position: absolute; top: 1rem; right: 1rem; background: none; border: none; color: #ef4444; font-weight: bold; cursor: pointer;">Изтрий теста</button>
            <div class="form-group" style="margin-bottom: 1rem;">
                <label style="display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.3rem;"> Заглавие на теста</label>
                <input type="text" class="test-title" placeholder="напр. Тест върху Глаголи" style="width: 100%; padding: 0.7rem; border-radius: 8px; border: 1px solid #cbd5e1;">
            </div>
            <div class="form-group" style="margin-bottom: 1rem; border-top: 1px solid #e2e8f0; padding-top: 1rem;">
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div style="flex: 1;">
                        <label style="display: block; font-size: 0.85rem; font-weight: 600; margin-bottom: 0.3rem;">Брой въпроси за този тест</label>
                        <input type="number" class="test-q-count" value="1" min="1" max="50" style="width: 100%; padding: 0.7rem; border-radius: 8px; border: 1px solid #cbd5e1;">
                    </div>
                </div>
            </div>
            <div class="questions-container" style="display: flex; flex-direction: column; gap: 0.8rem; margin-top: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 0.85rem; font-weight: 600; color: #64748b;"> Въпроси</span>
                    <button class="btn btn-outline add-question-btn" style="padding: 0.3rem 0.7rem; font-size: 0.75rem; border-radius: 6px;">+ Добави въпрос</button>
                </div>
                <div class="questions-list" style="display: flex; flex-direction: column; gap: 1rem;"></div>
            </div>
        `;
        const questionsList = testDiv.querySelector('.questions-list');
        const addQuestionBtn = testDiv.querySelector('.add-question-btn');
        const qCountInput = testDiv.querySelector('.test-q-count');
        const createQuestionUI = () => {
            const qDiv = document.createElement('div');
            qDiv.className = 'question-item';
            qDiv.style = "background: white; padding: 1rem; border-radius: 12px; border: 1px solid #e2e8f0; position: relative;";
            qDiv.innerHTML = `
                <button onclick="this.parentElement.remove()" style="position: absolute; top: 0.5rem; right: 0.5rem; background: none; border: none; color: #94a3b8; font-size: 0.8rem; cursor: pointer;">✕</button>
                <input type="text" class="q-text" placeholder=" Задайте въпроса..." style="width: 100%; padding: 0.6rem; border-radius: 6px; border: 1px solid #e2e8f0; margin-bottom: 0.5rem; font-size: 0.9rem;">
                <div class="options-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
                    <input type="text" class="opt-0" placeholder="Опция 1" style="padding: 0.5rem; border-radius: 6px; border: 1px solid #f1f5f9; font-size: 0.85rem;">
                    <input type="text" class="opt-1" placeholder="Опция 2" style="padding: 0.5rem; border-radius: 6px; border: 1px solid #f1f5f9; font-size: 0.85rem;">
                    <input type="text" class="opt-2" placeholder="Опция 3" style="padding: 0.5rem; border-radius: 6px; border: 1px solid #f1f5f9; font-size: 0.85rem;">
                    <input type="text" class="opt-3" placeholder="Опция 4" style="padding: 0.5rem; border-radius: 6px; border: 1px solid #f1f5f9; font-size: 0.85rem;">
                </div>
                <div style="margin-top: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                    <span style="font-size: 0.75rem; color: #64748b;">Правилен отговор (1-4):</span>
                    <input type="number" class="q-correct" min="1" max="4" value="1" style="width: 50px; padding: 0.3rem; border-radius:6px; border:1px solid #e2e8f0;">
                </div>
            `;
            questionsList.appendChild(qDiv);
        };
        addQuestionBtn.addEventListener('click', () => {
            createQuestionUI();
            qCountInput.value = questionsList.children.length;
        });
        const syncQuestionSlots = () => {
            const count = parseInt(qCountInput.value, 10) || 1;
            const current = questionsList.children.length;
            if (count > current) {
                for (let i = current; i < count; i++) createQuestionUI();
            } else if (count < current) {
                const diff = current - count;
                for (let i = 0; i < diff; i++) {
                    if (questionsList.lastElementChild) questionsList.lastElementChild.remove();
                }
            }
        };
        qCountInput.addEventListener('change', syncQuestionSlots);
        qCountInput.addEventListener('input', syncQuestionSlots);
        createQuestionUI(); // Add first question by default
        testsContainer.appendChild(testDiv);
    };
    if (addTestBtn) addTestBtn.addEventListener('click', createTestUI);
    const saveBtn = content.querySelector('#teacher-create-course-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveTeacherCoursesFromForm);
    }
}
async function renderMyCoursesView() {
    const isOnline = await checkServerStatus();
    const content = document.getElementById('create-content');
    if (!content) return;
    showView('create-view');

    if (!isOnline) {
        content.innerHTML = `
            <div style="padding: 4rem 2rem; text-align: center; background: #fff1f2; border: 2px dashed #fecaca; border-radius: 20px; margin: 2rem auto; max-width: 600px;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📡</div>
                <h2 style="color: #991b1b; margin: 0 0 0.5rem;">Сървърът е офлайн</h2>
                <p style="color: #b91c1c; margin: 0 0 1.5rem;">Не можем да свържем с базата данни. Моля, проверете дали API сървърът е стартиран.</p>
                <button onclick="renderMyCoursesView()" style="padding: 0.75rem 1.5rem; background: #ef4444; color: white; border: none; border-radius: 10px; font-weight: 700; cursor: pointer;">Опитай пак</button>
            </div>
        `;
        return;
    }
    const localUser = JSON.parse(localStorage.getItem('ls_local_user') || 'null');
    const userId = localUser ? (localUser.id || localUser.sub || '') : '';
    content.innerHTML = `
        <div style="padding: 2rem;">
            <div style="max-width: 820px; margin: 0 auto;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <div>
                        <h1 style="margin: 0; font-size: 2rem; font-weight: 800; color: #1e293b;">Моите курсове</h1>
                        <p style="margin: 0.4rem 0 0; color: #64748b;">Курсовете, които сте създали</p>
                    </div>
                    <button onclick="navigate('index.html?view=create')" style="padding: 0.65rem 1.2rem; border-radius: 10px; border: 1.5px solid #3b82f6; background: #3b82f6; color: white; font-weight: 600; font-size: 0.9rem; cursor: pointer;">
                        + Създай нов курс
                    </button>
                </div>
                <div id="my-courses-list" style="display: flex; flex-direction: column; gap: 1rem;">
                    <p style="color: #94a3b8; text-align: center; padding: 3rem 0;">Зареждане...</p>
                </div>
            </div>
        </div>
    `;
    if (!userId) {
        const listEl = document.getElementById('my-courses-list');
        if (listEl) {
            listEl.innerHTML = `<p style="color:#ef4444;text-align:center;padding:2rem">Не можа да идентифицира потребителя. Моля, влезте отново.</p>`;
        }
        return;
    }
    try {
        const resp = await fetch(`${API_URL}/my-courses?user_id=${encodeURIComponent(userId)}`);
        const courses = await resp.json();
        const list = document.getElementById('my-courses-list');
        if (!courses.length) {
            list.innerHTML = `
                <div style="text-align: center; padding: 4rem 2rem; background: #f8fafc; border-radius: 16px; border: 2px dashed #e2e8f0;">
                    <p style="font-size: 1.1rem; color: #94a3b8; margin: 0 0 1.5rem;">Нямате създадени курсове още.</p>
                    <button onclick="navigate('index.html?view=create')" style="padding: 0.75rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 10px; font-weight: 700; cursor: pointer;">Създай първия си курс</button>
                </div>`;
            return;
        }
        list.innerHTML = '';
        courses.forEach(c => {
            const card = document.createElement('div');
            card.style.cssText = "background: white; padding: 1.5rem; border-radius: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); border: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; gap: 1rem;";
            card.innerHTML = `
                <div style="flex: 1;">
                    <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.35rem;">
                        <span style="font-weight: 700; font-size: 1.05rem; color: #1e293b;">${c.title}</span>
                        <span style="background: #eff6ff; color: #3b82f6; font-size: 0.75rem; font-weight: 600; padding: 0.2rem 0.6rem; border-radius: 20px;">${c.quiz_count || 0} теста</span>
                    </div>
                    <div style="font-size: 0.85rem; color: #64748b;">${c.subject} &bull; ${c.grade}. клас</div><div style="display: flex; gap: 0.5rem;">
                    <button class="btn-preview" style="padding: 0.5rem 1rem; border-radius: 8px; background: #3b82f6; color: white; border: none; font-weight: 600; font-size: 0.85rem; cursor: pointer; white-space: nowrap;">Преглед</button>
                    <button class="btn-delete" style="padding: 0.5rem 1rem; border-radius: 8px; background: #fee2e2; color: #ef4444; border: none; font-weight: 600; font-size: 0.85rem; cursor: pointer; white-space: nowrap;">Изтрий</button>
                </div>
            `;
            card.querySelector('.btn-preview').addEventListener('click', () => {
                renderTeacherCoursePreview(c.id);
            });
            card.querySelector('.btn-delete').addEventListener('click', async () => {
                if (!confirm(`Сигурни ли сте, че искате да изтриете курса "${c.title}" и всички негови тестове? Изтриването е необратимо.`)) return;
                try {
                    card.style.opacity = '0.5';
                    card.style.pointerEvents = 'none';
                    const delResp = await fetch(`${API_URL}/courses/${c.id}?user_id=${encodeURIComponent(userId)}`, { method: 'DELETE' });
                    if (!delResp.ok) {
                        const errData = await delResp.json().catch(() => ({}));
                        throw new Error(errData.error || 'Възникна грешка при изтриването.');
                    }
                    card.remove();
                    if (list.children.length === 0) {
                        renderMyCoursesView(); // Re-render to show empty state
                    }
                } catch (err) {
                    alert(err.message);
                    card.style.opacity = '1';
                    card.style.pointerEvents = 'auto';
                }
            });
            list.appendChild(card);
        });
    } catch (err) {
        const listEl = document.getElementById('my-courses-list');
        if (listEl) {
            listEl.innerHTML = `<p style="color:#ef4444;text-align:center;">Грешка при зареждане на курсовете.</p>`;
        }
    }
}
async function syncAllSchoolStudents(school) {
    if (!school || !window.supabase) return;
    console.log('[Sync] Starting student sync for school:', school);
    try {
        // 1. Fetch from Supabase
        const { data: students, error } = await window.supabase
            .from('users')
            .select('*')
            .eq('school', school)
            .eq('role', 'student');

        if (error) throw error;
        if (!students || students.length === 0) return true;

        // 2. Sync to local API
        const isOnline = await checkServerStatus();
        if (!isOnline) {
            console.warn('[Sync] Server is offline. Sync skipped.');
            return false;
        }

        for (const s of students) {
            try {
                await fetch(`${API_URL}/sync-user`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id: s.id,
                        email: s.email,
                        full_name: s.full_name,
                        role: s.role,
                        school: s.school,
                        class_level: s.class_level,
                        class_section: s.class_section,
                        xp: s.xp,
                        level: s.level,
                        avatar_url: s.avatar_url
                    })
                });
            } catch (e) {
                console.warn(`[Sync] Failed to sync user ${s.email}:`, e.message);
            }
        }
        console.log(`[Sync] Successfully synced ${students.length} students.`);
        return true;
    } catch (err) {
        console.error('[Sync] General error:', err.message);
        return false;
    }
}
async function checkServerStatus() {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        const resp = await fetch(`${API_URL}/ping`, { signal: controller.signal });
        clearTimeout(timeoutId);
        return resp.ok;
    } catch (e) {
        return false;
    }
}
async function renderTeacherCoursePreview(courseId) {
    const content = document.getElementById('create-content');
    if (!content) return;
    showView('create-view');

    // Premium loading state
    content.innerHTML = `
        <div style="padding: 5rem; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5rem;">
            <div class="premium-loader"></div>
            <p style="color: #64748b; font-weight: 500; animation: pulse 2s infinite;">Генериране на преглед...</p>
        </div>
        <style>
            @keyframes pulse { 0% { opacity: 0.5; } 50% { opacity: 1; } 100% { opacity: 0.5; } }
        </style>
    `;

    try {
        const isOnline = await checkServerStatus();
        if (!isOnline) throw new Error('Сървърът е офлайн. Не може да се зареди преглед на курса.');

        const [courseResp, quizzesResp] = await Promise.all([
            fetch(`${API_URL}/courses/${courseId}`),
            fetch(`${API_URL}/courses/${courseId}/quizzes`)
        ]);

        if (!courseResp.ok) throw new Error('Курсът не е намерен');
        const course = await courseResp.json();
        const quizzes = quizzesResp.ok ? await quizzesResp.json() : [];

        const quizzesWithQs = await Promise.all((Array.isArray(quizzes) ? quizzes : []).map(async q => {
            const qResp = await fetch(`${API_URL}/quizzes/${q.id}/questions`);
            const questions = qResp.ok ? await qResp.json() : [];
            return { ...q, questions };
        }));

        content.innerHTML = `
            <style>
                .course-preview-container {
                    max-width: 900px;
                    margin: 0 auto;
                    padding: 2.5rem 1.5rem;
                    font-family: 'Inter', system-ui, -apple-system, sans-serif;
                }
                .back-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #64748b;
                    text-decoration: none;
                    font-weight: 600;
                    font-size: 0.95rem;
                    margin-bottom: 2rem;
                    padding: 0.6rem 1rem;
                    border-radius: 12px;
                    background: rgba(241, 245, 249, 0.5);
                    transition: all 0.3s ease;
                    cursor: pointer;
                    border: 1px solid transparent;
                }
                .back-link:hover {
                    background: #f1f5f9;
                    color: #1e293b;
                    transform: translateX(-5px);
                    border-color: #e2e8f0;
                }
                .course-header {
                    margin-bottom: 3rem;
                }
                .course-badge {
                    display: inline-flex;
                    align-items: center;
                    padding: 0.4rem 1rem;
                    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
                    color: #1d4ed8;
                    border-radius: 99px;
                    font-size: 0.85rem;
                    font-weight: 700;
                    margin-bottom: 1rem;
                    border: 1px solid rgba(191, 219, 254, 0.5);
                }
                .course-title {
                    font-size: 2.75rem;
                    font-weight: 900;
                    color: #0f172a;
                    letter-spacing: -0.025em;
                    line-height: 1.1;
                    margin-bottom: 1rem;
                }
                .course-meta {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                    color: #64748b;
                    font-size: 1rem;
                    align-items: flex-start;
                }
                .meta-item {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                .glass-card {
                    background: rgba(255, 255, 255, 0.7);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(226, 232, 240, 0.8);
                    border-radius: 24px;
                    padding: 2rem;
                    margin-bottom: 2.5rem;
                    box-shadow: 0 10px 40px -10px rgba(0,0,0,0.04);
                }
                .section-label {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-size: 1.25rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 1.5rem;
                }
                .video-wrapper {
                    border-radius: 24px;
                    overflow: hidden;
                    box-shadow: 0 25px 50px -12px rgba(0,0,0,0.15);
                    background: #000;
                    aspect-ratio: 16/9;
                    margin-bottom: 3rem;
                }
                .lesson-body {
                    line-height: 1.8;
                    color: #334155;
                    font-size: 1.05rem;
                    white-space: pre-wrap;
                }
                .quiz-card {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 20px;
                    padding: 1.75rem;
                    margin-bottom: 1.5rem;
                    transition: transform 0.3s ease;
                }
                .quiz-card:hover {
                    transform: translateY(-4px);
                    border-color: #3b82f6;
                }
                .quiz-title {
                    font-size: 1.2rem;
                    font-weight: 700;
                    color: #0f172a;
                    margin-bottom: 1.5rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                .question-box {
                    background: #f8fafc;
                    border-radius: 16px;
                    padding: 1.25rem;
                    margin-bottom: 1rem;
                }
                .question-text {
                    font-weight: 700;
                    color: #1e293b;
                    margin-bottom: 1rem;
                    font-size: 1rem;
                }
                .option-item {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 0.6rem 0.75rem;
                    border-radius: 10px;
                    font-size: 0.95rem;
                    margin-bottom: 0.4rem;
                    transition: all 0.2s ease;
                }
                .option-item.correct {
                    background: #f0fdf4;
                    color: #166534;
                    font-weight: 600;
                    border-left: 4px solid #22c55e;
                }
                .option-item.incorrect {
                    color: #64748b;
                    background: transparent;
                }
                .empty-state {
                    text-align: center;
                    padding: 4rem 2rem;
                    color: #94a3b8;
                    font-weight: 500;
                }
            </style>

            <div class="course-preview-container">
                <a onclick="renderMyCoursesView()" class="back-link">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                    Назад към списъка
                </a>

                <header class="course-header" style="margin-bottom: 2rem;">
                    <h1 class="course-title" style="margin-bottom: 0.5rem;">${course.title}</h1>
                    <div class="course-meta">
                        <div class="meta-item">
                            <span style="font-size: 1.2rem;">🎓</span>
                            <span>${course.grade}. клас</span>
                        </div>
                        <div class="meta-item">
                            <span style="font-size: 1.2rem;">⚡</span>
                            <span>Трудност: ${course.difficulty_level}/10</span>
                        </div>
                    </div>
                </header>

                ${course.video_url ? `
                <div class="video-wrapper">
                    ${getYoutubeEmbedUrl(course.video_url) ? `
                    <iframe width="100%" height="100%" src="${getYoutubeEmbedUrl(course.video_url)}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                    ` : `<div style="color: white; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; gap: 1rem;">
                            <span style="font-size: 3rem;">⚠️</span>
                            <span>Невалиден линк към видео</span>
                         </div>`}
                </div>` : ''}

                <section class="glass-card">
                    <div class="section-label">
                        <span style="font-size: 1.5rem;">📝</span>
                        Урок / План
                    </div>
                    ${course.lesson_content ? `
                        <div class="lesson-body">${course.lesson_content}</div>
                    ` : `
                        <div class="empty-state">Няма добавен урок за този курс.</div>
                    `}
                </section>

                <section style="margin-top: 4rem;">
                    <div class="section-label" style="font-size: 1.6rem;">
                        <span style="font-size: 1.8rem;">🎯</span>
                        Тестове и Въпроси
                    </div>
                    
                    ${quizzesWithQs.length ? quizzesWithQs.map((q, qi) => `
                        <div class="quiz-card">
                            <h3 class="quiz-title">
                                <span style="background: #f1f5f9; color: #475569; width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px; font-size: 0.9rem;">${qi + 1}</span>
                                ${q.title}
                            </h3>
                            <div style="display: flex; flex-direction: column; gap: 1.25rem;">
                                ${q.questions.map((qs, qsi) => {
            let opts = qs.options;
            try { if (typeof opts === 'string') opts = JSON.parse(opts); } catch { }
            return `
                                    <div class="question-box">
                                        <div class="question-text">${qsi + 1}. ${qs.question_text}</div>
                                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.5rem;">
                                            ${Array.isArray(opts) ? opts.map((o, oi) => `
                                                <div class="option-item ${oi === qs.correct_index ? 'correct' : 'incorrect'}">
                                                    <span style="opacity: 0.7;">${String.fromCharCode(65 + oi)})</span>
                                                    <span>${o}</span>
                                                    ${oi === qs.correct_index ? '<svg style="margin-left: auto;" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
                                                </div>`).join('') : ''}
                                        </div>
                                    </div>`;
        }).join('')}
                            </div>
                        </div>`).join('') : `
                        <div class="glass-card" style="text-align: center; color: #94a3b8; padding: 3rem;">
                            Няма добавени тестове за този курс.
                        </div>
                    `}
                </section>
            </div>
        `;
    } catch (err) {
        console.error('Error rendering teacher preview:', err);
        content.innerHTML = `
            <div style="padding: 4rem 2rem; text-align: center; max-width: 500px; margin: 0 auto;">
                <span style="font-size: 4rem;">❌</span>
                <h2 style="color: #1e293b; margin-top: 1.5rem;">Възникна грешка</h2>
                <p style="color: #64748b; margin-bottom: 2rem;">Не успяхме да заредим данните за този курс. Моля, опитайте отново.</p>
                <button onclick="renderMyCoursesView()" style="background: #3b82f6; color: white; border: none; padding: 0.75rem 2rem; border-radius: 12px; font-weight: 700; cursor: pointer;">Назад към курсовете</button>
            </div>
        `;
    }
}
async function saveTeacherCoursesFromForm() {
    const role = window.userRole || 'student';
    if (role !== 'teacher' && role !== 'admin') {
        alert('Само преподаватели и администратори могат да създават курсове.');
        return;
    }
    const subjectEl = document.getElementById('teacher-course-subject');
    const diffEl = document.getElementById('teacher-course-diff');
    const lessonEl = document.getElementById('teacher-course-lesson');
    const videoEl = document.getElementById('teacher-course-video');
    const gradeCheckboxes = document.querySelectorAll('#teacher-grade-list input[type="checkbox"]:checked');
    const saveBtn = document.getElementById('teacher-create-course-btn');
    const subject = subjectEl ? subjectEl.value.trim() : '';
    const difficulty_level = diffEl ? parseInt(diffEl.value, 10) || 1 : 1;
    const lessonContent = lessonEl ? lessonEl.value.trim() : '';
    const videoUrl = videoEl ? videoEl.value.trim() : '';
    const grades = Array.from(gradeCheckboxes).map(el => parseInt(el.value, 10));
    if (!subject) {
        alert('Моля, изберете предмет.');
        return;
    }
    if (!grades.length) {
        alert('Моля, изберете поне един клас.');
        return;
    }
    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = 'Създаване...';
    }
    let created = 0;
    try {
        // Check if server is running first
        try {
            await fetch(`${API_URL}/ping`, { method: 'GET', signal: AbortSignal.timeout(3000) });
        } catch {
            if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = '🚀 Генерирай курсовете'; }
            alert('Сървърът не работи. Моля, стартирайте сървъра командата:\n\nnode server.js\n\n\u0438ли npm start');
            return;
        }
        const testElements = document.querySelectorAll('.test-item-editor');
        const testsData = Array.from(testElements).map((el, i) => {
            let title = el.querySelector('.test-title').value.trim();
            if (!title) title = `Тест ${i + 1}`;

            const qElements = el.querySelectorAll('.question-item');
            const questions = Array.from(qElements).map((qEl, j) => {
                let text = qEl.querySelector('.q-text').value.trim();
                if (!text) text = `Въпрос ${j + 1}`;

                return {
                    text,
                    options: [
                        qEl.querySelector('.opt-0').value.trim() || 'Опция 1',
                        qEl.querySelector('.opt-1').value.trim() || 'Опция 2',
                        qEl.querySelector('.opt-2').value.trim() || 'Опция 3',
                        qEl.querySelector('.opt-3').value.trim() || 'Опция 4'
                    ],
                    correct: (parseInt(qEl.querySelector('.q-correct').value, 10) || 1) - 1
                };
            }).filter(q => q.text);
            return { title, questions };
        }).filter(t => t.questions.length > 0);
        const session = window.supabase ? (await window.supabase.auth.getSession()).data.session : null;
        const currentUserId = session?.user?.id || JSON.parse(localStorage.getItem('ls_local_user') || '{}').id || '';

        for (const grade of grades) {
            const title = `${subject} за ${grade}. клас`;

            const resp = await fetch(`${API_URL}/courses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-user-id': currentUserId },
                body: JSON.stringify({
                    title,
                    description: `Курс по ${subject} за ${grade}. клас.`,
                    subject,
                    grade,
                    difficulty_level,
                    lesson_content: lessonContent,
                    video_url: videoUrl,
                    created_by: currentUserId
                })
            });
            if (!resp.ok) {
                console.error(`Грешка при създаване на курс за ${grade}. клас:`, await resp.text());
                continue;
            }
            const courseResult = await resp.json();
            const courseId = courseResult.id;
            // Save Quizzes for this course
            for (const quizObj of testsData) {
                const quizId = `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
                const quizResp = await fetch(`${API_URL}/quizzes`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'x-user-id': currentUserId },
                    body: JSON.stringify({
                        id: quizId,
                        course_id: courseId,
                        title: quizObj.title,
                        topic: quizObj.title
                    })
                });
                if (quizResp.ok) {
                    // Save Questions
                    for (const qObj of quizObj.questions) {
                        await fetch(`${API_URL}/questions`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'x-user-id': currentUserId },
                            body: JSON.stringify({
                                quiz_id: quizId,
                                question_text: qObj.text,
                                options: qObj.options,
                                correct_index: qObj.correct,
                                explanation: 'Преподавателят не е предоставил обяснение.',
                                points: 10,
                                xp: 20
                            })
                        });
                    }
                }
            }
            created += 1;
        }
        if (created > 0) {
            alert(`Създадени са ${created} курса. Страницата с курсовете ще се презареди.`);
            // Презареждаме изгледа "курсове", като оставаме на view=courses
            navigate('index.html?view=courses');
        } else {
            alert('Не беше създаден нито един курс. Проверете дали сървърът работи.');
        }
    } catch (err) {
        console.error('Грешка при създаване на курсове:', err);
        if (err.name === 'TypeError' && String(err.message).includes('fetch')) {
            alert('Не може да се свърже с сървъра. Моля, стартирайте сървъра:\n\nnode server.js\n\nили npm start');
        } else {
            alert(`Грешка: ${err.message || 'Неизвестна грешка'}`);
        }
    } finally {
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = '🚀 Създай курсовете';
        }
    }
}
/** --- ADMIN DASHBOARD --- **/
/** --- VISUAL CONTENT EDITOR --- **/
async function renderAdminContentEditor() {
    const mainSection = document.getElementById('admin-main-section');
    if (!mainSection) return;

    await ensureCurriculumData();

    mainSection.innerHTML = `
        <div class="glass-card" style="padding: 2.5rem; border-radius: 24px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem;">
                <h2 style="margin: 0; font-size: 1.75rem; font-weight: 800; color: #1e293b;">Карта на учебното съдържание</h2>
                <div style="display: flex; gap: 1rem;">
                    <button class="btn btn-outline" onclick="visualSaveAll()" style="border-color: #10b981; color: #10b981;">💾 Запази всички промени</button>
                    <button class="btn btn-primary" onclick="visualAddSubject()">+ Нов Предмет</button>
                </div>
            </div>
            
            <div id="visual-editor-container" style="display: flex; flex-direction: column; gap: 1.5rem;">
                ${Object.keys(curriculumData).map(subj => `
                    <div class="subject-edit-group" style="padding: 1.5rem; border: 1px solid #e2e8f0; border-radius: 16px; background: #f8fafc;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                            <h3 style="margin: 0; font-size: 1.4rem; color: #334155;">📚 ${subj}</h3>
                            <div style="display: flex; gap: 0.5rem;">
                                <button class="btn btn-outline btn-sm" onclick="visualEditSubject('${subj.replace(/'/g, "\\'")}')">Редактирай име</button>
                                <button class="btn btn-outline btn-sm" style="color: #ef4444; border-color: #fecaca;" onclick="visualDeleteSubject('${subj.replace(/'/g, "\\'")}')">Изтрий предмет</button>
                            </div>
                        </div>
                        
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem;">
                            ${Object.keys(curriculumData[subj]).sort((a, b) => parseInt(a) - parseInt(b)).map(grade => `
                                <div class="grade-edit-box" style="background: white; padding: 1rem; border-radius: 12px; border: 1px solid #cbd5e1; text-align: center;">
                                    <div style="font-size: 1.25rem; font-weight: 800; color: #3b82f6; margin-bottom: 0.5rem;">${grade}. клас</div>
                                    <div style="font-size: 0.85rem; color: #64748b; margin-bottom: 1rem;">${curriculumData[subj][grade].length} теми</div>
                                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                                        <button class="btn btn-primary btn-sm" style="width: 100%; border-radius: 6px;" onclick="visualManageTopics('${subj.replace(/'/g, "\\'")}', '${grade}')">Управлявай теми</button>
                                        <button class="btn btn-outline btn-sm" style="width: 100%; border-radius: 6px; color: #ef4444; border-color: #fca5a5;" onclick="visualDeleteGrade('${subj.replace(/'/g, "\\'")}', '${grade}')">Изтрий</button>
                                    </div>
                                </div>
                            `).join('')}
                            <div onclick="visualAddGrade('${subj.replace(/'/g, "\\'")}')" style="background: rgba(59, 130, 246, 0.05); padding: 1rem; border-radius: 12px; border: 2px dashed #3b82f6; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #3b82f6; font-weight: 700; transition: all 0.2s;">
                                + Нов клас
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}
window.visualManageQuestions = function (subject, grade, topic) {
    const mainSection = document.getElementById('admin-main-section');

    // Find matching quiz
    let quizId = Object.keys(allQuizzes).find(id => allQuizzes[id].topic === topic);
    let questions = quizId ? (allQuizzes[quizId].questions || []) : [];

    mainSection.innerHTML = `
        <div class="back-btn" onclick="visualManageTopics('${subject.replace(/'/g, "\\'")}', '${grade}')">← Назад към темите</div>
        <div class="glass-card" style="padding: 2.5rem; border-radius: 24px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                <div>
                    <h2 style="margin: 0; font-size: 1.75rem;">Въпроси за "${topic}"</h2>
                    <p style="color: #64748b; margin: 0.5rem 0 0;">${subject} - ${grade}. клас</p>
                </div>
                <button class="btn btn-primary" onclick="visualAddQuestion('${topic.replace(/'/g, "\\'")}')">+ Нов Въпрос</button>
            </div>
            
            <div id="questions-list-container" style="display: grid; gap: 1.5rem;">
                ${questions.length === 0 ? `
                    <div style="text-align: center; padding: 3rem; background: #f8fafc; border-radius: 16px; border: 2px dashed #cbd5e1;">
                        <p style="color: #64748b; font-size: 1.1rem;">Няма въпроси за тази тема.</p>
                        <button class="btn btn-outline btn-sm" onclick="visualAddQuestion('${topic.replace(/'/g, "\\'")}')">Създай първия въпрос</button>
                    </div>
                ` : questions.map((q, idx) => `
                    <div class="question-edit-card" style="background: white; border: 1px solid #e2e8f0; border-radius: 16px; padding: 1.5rem; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                            <div style="font-weight: 800; color: #3b82f6;">Въпрос ${idx + 1}</div>
                            <div style="display: flex; gap: 0.5rem;">
                                <button class="btn btn-outline btn-sm" onclick="visualEditQuestion('${topic.replace(/'/g, "\\'")}', ${idx})">Редактирай</button>
                                <button class="btn btn-outline btn-sm" style="color: #ef4444; border-color: #fdbaba;" onclick="visualDeleteQuestion('${topic.replace(/'/g, "\\'")}', ${idx})">Изтрий</button>
                            </div>
                        </div>
                        <div style="font-size: 1.15rem; font-weight: 700; color: #1e293b; margin-bottom: 1rem;">${q.question}</div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
                            ${q.options.map((opt, oIdx) => `
                                <div style="padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.95rem; ${oIdx === q.correct ? 'background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; font-weight: 600;' : 'background: #f8fafc; border: 1px solid #e2e8f0; color: #64748b;'}">
                                    ${String.fromCharCode(65 + oIdx)}: ${opt}
                                    ${oIdx === q.correct ? ' ✓' : ''}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

window.visualAddQuestion = function (topic) {
    const questionText = prompt("Въведете въпроса:");
    if (!questionText) return;

    // For simplicity, we'll ask for options separated by comma
    const optionsRaw = prompt("Въведете 4 възможни отговора (разделени със запетая):");
    if (!optionsRaw) return;
    const options = optionsRaw.split(',').map(o => o.trim());

    const correctStr = prompt("Кой отговор е верен? (0, 1, 2 или 3):", "0");
    const correct = parseInt(correctStr) || 0;

    const explanation = prompt("Обяснение (опционално):");

    // Find or create quiz
    let quizId = Object.keys(allQuizzes).find(id => allQuizzes[id].topic === topic);
    if (!quizId) {
        quizId = topic.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-quiz';
        allQuizzes[quizId] = {
            id: quizId,
            title: `Тест: ${topic}`,
            topic: topic,
            questions: []
        };
    }

    allQuizzes[quizId].questions.push({
        id: Date.now(),
        question: questionText,
        options: options,
        correct: correct,
        explanation: explanation || "",
        points: 2,
        xp: 5
    });

    // We need subject and grade to go back, but for now just refresh same view
    // Better: pass them along or store globally
    alert("Въпросът е добавен успешно!");
    // Since we don't have subject/grade here easily, we'll just close and let user navigate back
    // Or we find them from curriculumData
    let foundSubj = null, foundGrade = null;
    for (const s in curriculumData) {
        for (const g in curriculumData[s]) {
            if (curriculumData[s][g].includes(topic)) {
                foundSubj = s; foundGrade = g; break;
            }
        }
    }
    if (foundSubj) visualManageQuestions(foundSubj, foundGrade, topic);
}

window.visualEditQuestion = function (topic, idx) {
    let quizId = Object.keys(allQuizzes).find(id => allQuizzes[id].topic === topic);
    if (!quizId) return;

    const q = allQuizzes[quizId].questions[idx];
    const newText = prompt("Редактирай въпроса:", q.question);
    if (newText) q.question = newText;

    const newOptionsRaw = prompt("Редактирай отговорите (разделени със запетая):", q.options.join(', '));
    if (newOptionsRaw) q.options = newOptionsRaw.split(',').map(o => o.trim());

    const newCorrect = prompt("Редактирай индекс на верен отговор (0-3):", q.correct);
    if (newCorrect !== null) q.correct = parseInt(newCorrect);

    let foundSubj = null, foundGrade = null;
    for (const s in curriculumData) {
        for (const g in curriculumData[s]) {
            if (curriculumData[s][g].includes(topic)) {
                foundSubj = s; foundGrade = g; break;
            }
        }
    }
    if (foundSubj) visualManageQuestions(foundSubj, foundGrade, topic);
}

window.visualDeleteQuestion = function (topic, idx) {
    if (confirm("Сигурни ли сте, че искате да изтриете този въпрос?")) {
        let quizId = Object.keys(allQuizzes).find(id => allQuizzes[id].topic === topic);
        if (quizId) {
            allQuizzes[quizId].questions.splice(idx, 1);
            let foundSubj = null, foundGrade = null;
            for (const s in curriculumData) {
                for (const g in curriculumData[s]) {
                    if (curriculumData[s][g].includes(topic)) {
                        foundSubj = s; foundGrade = g; break;
                    }
                }
            }
            if (foundSubj) visualManageQuestions(foundSubj, foundGrade, topic);
        }
    }
}

window.visualSaveAll = async function () {
    try {
        const resp = await fetch(`${API_URL}/admin/save-content`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                curriculumData: window.curriculumData,
                allQuizzes: window.allQuizzes
            })
        });
        const result = await resp.json();
        if (resp.ok) {
            alert("✅ Промените са запазени успешно на сървъра!");
        } else {
            throw new Error(result.error || "Грешка при запис");
        }
    } catch (err) {
        console.error("Save error:", err);
        alert("❌ Грешка при запазване: " + err.message);
    }
}

// Logic for visual management
window.visualManageTopics = function (subject, grade) {
    const mainSection = document.getElementById('admin-main-section');
    const topics = curriculumData[subject][grade] || [];

    mainSection.innerHTML = `
        <div class="back-btn" onclick="renderAdminContentEditor()">← Назад към предметите</div>
        <div class="glass-card" style="padding: 2.5rem; border-radius: 24px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                <div>
                    <h2 style="margin: 0; font-size: 1.75rem;">${subject} - ${grade}. клас</h2>
                    <p style="color: #64748b; margin: 0.5rem 0 0;">Управление на теми и въпроси</p>
                </div>
                <button class="btn btn-primary" onclick="visualAddTopic('${subject.replace(/'/g, "\\'")}', '${grade}')">+ Нова Тема</button>
            </div>
            
            <div style="display: grid; gap: 1rem;">
                ${topics.map((topic, idx) => `
                    <div class="topic-edit-row" style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 1.25rem 1.5rem; border-radius: 12px; display: flex; align-items: center; gap: 1.25rem;">
                        <div style="width: 32px; height: 32px; background: #3b82f6; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.9rem;">${idx + 1}</div>
                        <div style="flex-grow: 1;">
                            <h4 style="margin: 0; font-size: 1.1rem; color: #1e293b;">${topic}</h4>
                        </div>
                        <div style="display: flex; gap: 0.75rem;">
                            <button class="btn btn-outline btn-sm" onclick="visualManageQuestions('${subject.replace(/'/g, "\\'")}', '${grade}', '${topic.replace(/'/g, "\\'")}')">Въпроси</button>
                            <button class="btn btn-outline btn-sm" onclick="visualEditTopic('${subject.replace(/'/g, "\\'")}', '${grade}', ${idx})">Име</button>
                            <button class="btn btn-outline btn-sm" style="color: #ef4444; border-color: #fdbaba;" onclick="visualDeleteTopic('${subject.replace(/'/g, "\\'")}', '${grade}', ${idx})">Изтрий</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Stubs for real functionality - these will be expanded to interact with the DB
window.visualEditSubject = function (oldName) {
    const newName = prompt("Въведете ново име за предмета:", oldName);
    if (newName && newName !== oldName) {
        curriculumData[newName] = curriculumData[oldName];
        delete curriculumData[oldName];
        renderAdminContentEditor();
    }
}
window.visualAddGrade = function (subj) {
    const grade = prompt("Въведете номер на класа (1-12):");
    if (grade && !curriculumData[subj][grade]) {
        curriculumData[subj][grade] = [];
        renderAdminContentEditor();
    }
}
window.visualDeleteGrade = function (subj, grade) {
    if (confirm(`Сигурни ли сте, че искате да изтриете ${grade}. клас от предмет "${subj}"?`)) {
        delete curriculumData[subj][grade];
        renderAdminContentEditor();
    }
}
window.visualAddTopic = function (subj, grade) {
    const topic = prompt("Въведете име на новата тема:");
    if (topic) {
        if (!curriculumData[subj][grade]) curriculumData[subj][grade] = [];
        curriculumData[subj][grade].push(topic);
        visualManageTopics(subj, grade);
    }
}
window.visualEditTopic = function (subj, grade, idx) {
    const oldName = curriculumData[subj][grade][idx];
    const newName = prompt("Въведете ново име за темата:", oldName);
    if (newName && newName !== oldName) {
        curriculumData[subj][grade][idx] = newName;
        visualManageTopics(subj, grade);
    }
}
window.visualDeleteTopic = function (subj, grade, idx) {
    if (confirm(`Сигурни ли сте, че искате да изтриете тази тема?`)) {
        curriculumData[subj][grade].splice(idx, 1);
        visualManageTopics(subj, grade);
    }
}

// Stubs for real functionality - these will be expanded to interact with the DB
window.visualAddSubject = function () {
    const name = prompt("Въведете име на новия предмет:");
    if (name) {
        if (!curriculumData[name]) curriculumData[name] = {};
        renderAdminContentEditor();
    }
}
window.visualDeleteSubject = function (subj) {
    if (confirm(`Сигурни ли сте, че искате да изтриете целия предмет "${subj}" и всички негови теми?`)) {
        delete curriculumData[subj];
        renderAdminContentEditor();
    }
}

async function renderAdminDashboard() {
    if (window.userRole !== 'admin') {
        alert('Нямате достъп до тази страница.');
        navigate('index.html');
        return;
    }
    const urlParams = new URLSearchParams(window.location.search);
    const sub = urlParams.get('sub');
    const content = document.getElementById('admin-content');
    if (!content) return;
    showView('admin-view');
    // If sub-route is requested, skip the "welcome" screen
    if (sub === 'courses') {
        content.innerHTML = `
             <div class="admin-header-container" style="margin-bottom: 2rem;">
                <div class="course-header" style="margin: 0;">
                    <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem;">Управление на курсове</h1>
                    <p style="color: var(--text-muted);">Административен панел / База данни Курсове</p>
                </div>
            </div>
            <div class="stats-grid">
                <div class="stat-card" onclick="navigate('index.html?view=admin&sub=users')" style="cursor: pointer;"> <span class="stat-value">👥</span> <span class="stat-label">Потребители</span> </div>
                <div class="stat-card active" onclick="navigate('index.html?view=admin&sub=courses')" style="cursor: pointer;"> <span class="stat-value">📖</span> <span class="stat-label">Курсове</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=admin&sub=content')" style="cursor: pointer;"> <span class="stat-value">🛠️</span> <span class="stat-label">Съдържание</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=admin&sub=achievements')" style="cursor: pointer;"> <span class="stat-value">🏆</span> <span class="stat-label">Значки</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=admin')" style="cursor: pointer;"> <span class="stat-value">🏠</span> <span class="stat-label">Начало</span> </div>
            </div>
            <div id="admin-main-section" style="margin-top: 2rem;"></div>
        `;
        renderAdminCourses();
        return;
    }
    if (sub === 'users') {
        content.innerHTML = `
             <div class="admin-header-container" style="margin-bottom: 2rem;">
                <div class="course-header" style="margin: 0;">
                    <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem;">Управление на потребители</h1>
                    <p style="color: var(--text-muted);">Административен панел / Потребители</p>
                </div>
            </div>
            <div class="stats-grid">
                <div class="stat-card active" onclick="navigate('index.html?view=admin&sub=users')" style="cursor: pointer;"> <span class="stat-value">👥</span> <span class="stat-label">Потребители</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=admin&sub=courses')" style="cursor: pointer;"> <span class="stat-value">📖</span> <span class="stat-label">Курсове</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=admin&sub=achievements')" style="cursor: pointer;"> <span class="stat-value">🏆</span> <span class="stat-label">Значки</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=admin')" style="cursor: pointer;"> <span class="stat-value">🏠</span> <span class="stat-label">Начало</span> </div>
            </div>
            <div id="admin-main-section" style="margin-top: 2rem;"></div>
        `;
        renderAdminUsers();
        return;
    }
    if (sub === 'content') {
        content.innerHTML = `
             <div class="admin-header-container" style="margin-bottom: 2rem;">
                <div class="course-header" style="margin: 0;">
                    <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem;">Управление на съдържанието</h1>
                    <p style="color: var(--text-muted);">Административен панел / Съдържание (Предмети, Теми, Въпроси)</p>
                </div>
            </div>
            <div class="stats-grid">
                <div class="stat-card" onclick="navigate('index.html?view=admin&sub=users')" style="cursor: pointer;"> <span class="stat-value">👥</span> <span class="stat-label">Потребители</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=admin&sub=courses')" style="cursor: pointer;"> <span class="stat-value">📖</span> <span class="stat-label">Курсове</span> </div>
                <div class="stat-card active" onclick="navigate('index.html?view=admin&sub=content')" style="cursor: pointer;"> <span class="stat-value">🛠️</span> <span class="stat-label">Съдържание</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=admin&sub=achievements')" style="cursor: pointer;"> <span class="stat-value">🏆</span> <span class="stat-label">Значки</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=admin')" style="cursor: pointer;"> <span class="stat-value">🏠</span> <span class="stat-label">Начало</span> </div>
            </div>
            <div id="admin-main-section" style="margin-top: 2rem;"></div>
        `;
        renderAdminContentEditor();
        return;
    }
    if (sub === 'achievements') {
        content.innerHTML = `
             <div class="admin-header-container" style="margin-bottom: 2rem;">
                <div class="course-header" style="margin: 0;">
                    <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem;">Управление на значки</h1>
                    <p style="color: var(--text-muted);">Административен панел / Постижения и Значки</p>
                </div>
            </div>
            <div class="stats-grid">
                <div class="stat-card" onclick="navigate('index.html?view=admin&sub=users')" style="cursor: pointer;"> <span class="stat-value">👥</span> <span class="stat-label">Потребители</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=admin&sub=courses')" style="cursor: pointer;"> <span class="stat-value">📖</span> <span class="stat-label">Курсове</span> </div>
                <div class="stat-card active" onclick="navigate('index.html?view=admin&sub=achievements')" style="cursor: pointer;"> <span class="stat-value">🏆</span> <span class="stat-label">Значки</span> </div>
                <div class="stat-card" onclick="navigate('index.html?view=dashboard')" style="cursor: pointer;"> <span class="stat-value">🏠</span> <span class="stat-label">Начало</span> </div>
            </div>
            <div id="admin-main-section" style="margin-top: 2rem;"></div>
        `;
        renderAdminAchievements();
        return;
    }
    content.innerHTML = `
             <div class="admin-header-container" style="margin-bottom: 2rem;">
                <div class="course-header" style="margin: 0;">
                    <h1 style="font-size: 2.5rem; margin-bottom: 0.5rem;">Административен панел</h1>
                    <p style="font-size: 1.1rem; color: var(--text-muted);">Управление на потребители, оценки и курсове.</p>
                </div>
        </div>
        <div class="stats-grid">
            <div class="stat-card" onclick="navigate('index.html?view=admin&sub=users')" style="cursor: pointer;">
                <span class="stat-value">👥</span>
                <span class="stat-label">Потребители</span>
            </div>
            <div class="stat-card" onclick="navigate('index.html?view=admin&sub=courses')" style="cursor: pointer;">
                <span class="stat-value">📖</span>
                <span class="stat-label">Курсове</span>
            </div>
            <div class="stat-card" onclick="navigate('index.html?view=admin&sub=achievements')" style="cursor: pointer;">
                <span class="stat-value">🏆</span>
                <span class="stat-label">Значки</span>
            </div>
            <div class="stat-card active" onclick="navigate('index.html?view=dashboard')" style="cursor: pointer;">
                <span class="stat-value">🏠</span>
                <span class="stat-label">Начало</span>
            </div>
        </div>
        <div id="admin-main-section" style="margin-top: 2rem;">
            <div class="alert warning">
                <h3>Добре дошли, Администраторе!</h3>
                <p>Изберете секция от горната лента, за да започнете управлението.</p>
            </div>
        </div>
        `;
}

async function renderAdminAchievements() {
    const mainSection = document.getElementById('admin-main-section');
    if (!mainSection) return;

    mainSection.innerHTML = '<div class="loader-container"><div class="premium-loader"></div></div>';

    try {
        const session = window.supabase ? (await window.supabase.auth.getSession()).data.session : null;
        const currentUserId = session?.user?.id || JSON.parse(localStorage.getItem('ls_local_user') || '{}').id;
        const resp = await fetch(`${API_URL}/admin/achievements`, {
            headers: { 'x-user-id': currentUserId || '' }
        });
        const badges = await resp.json();

        mainSection.innerHTML = `
            <div class="admin-card-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <h2 style="margin: 0;">Управление на Значки</h2>
                <button class="btn btn-primary btn-sm" onclick="showAchievementForm()">+ Нова Значка</button>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem;">
                ${badges.length === 0 ? '<p>Няма дефинирани значки.</p>' : badges.map(b => `
                    <div class="glass-card" style="padding: 1.5rem; border-radius: 20px; border: 1px solid #e2e8f0; display: flex; gap: 1rem; align-items: center;">
                        <div style="font-size: 2.5rem;">${b.icon_url || '🏆'}</div>
                        <div style="flex: 1;">
                            <h4 style="margin: 0; font-size: 1.1rem;">${b.name}</h4>
                            <p style="margin: 0.25rem 0; font-size: 0.85rem; color: #64748b;">${b.description}</p>
                            <span class="badge" style="background: #f1f5f9; color: #475569; font-size: 0.7rem;">Тип: ${b.badge_type}</span>
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                            <button class="btn btn-outline btn-sm" onclick="showAchievementForm(${JSON.stringify(b).replace(/"/g, '&quot;')})">📝</button>
                            <button class="btn btn-outline btn-sm" style="color: #ef4444; border-color: #fecaca;" onclick="deleteAdminAchievement(${b.id})">🗑️</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (err) {
        mainSection.innerHTML = `<p>Грешка при зареждане: ${err.message}</p>`;
    }
}

window.showAchievementForm = function (badge = null) {
    const mainSection = document.getElementById('admin-main-section');
    mainSection.innerHTML = `
        <div class="back-btn" onclick="renderAdminAchievements()">← Назад към списъка</div>
        <div class="glass-card" style="max-width: 600px; margin: 0 auto; padding: 2.5rem; border-radius: 24px;">
            <h2 style="margin-bottom: 2rem; text-align: center;">${badge ? 'Редактиране на Значка' : 'Нова Значка'}</h2>
            <div style="display: flex; flex-direction: column; gap: 1.25rem;">
                <div>
                    <label style="display: block; font-weight: 700; margin-bottom: 0.5rem;">Име на значката</label>
                    <input type="text" id="badge-name" value="${badge ? badge.name : ''}" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 10px;">
                </div>
                <div>
                    <label style="display: block; font-weight: 700; margin-bottom: 0.5rem;">Описание</label>
                    <textarea id="badge-desc" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 10px; min-height: 80px;">${badge ? badge.description : ''}</textarea>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div>
                        <label style="display: block; font-weight: 700; margin-bottom: 0.5rem;">Икона (Emoji)</label>
                        <input type="text" id="badge-icon" value="${badge ? badge.icon_url : '🏆'}" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 10px;">
                    </div>
                    <div>
                        <label style="display: block; font-weight: 700; margin-bottom: 0.5rem;">Тип (Badge Type)</label>
                        <select id="badge-type" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 10px; background: white;">
                            <option value="perfect_score" ${badge && badge.badge_type === 'perfect_score' ? 'selected' : ''}>Златна (Perfect Score)</option>
                            <option value="first_test" ${badge && badge.badge_type === 'first_test' ? 'selected' : ''}>Синя (First Test)</option>
                            <option value="five_tests" ${badge && badge.badge_type === 'five_tests' ? 'selected' : ''}>Огнена (Five Tests)</option>
                        </select>
                    </div>
                </div>
                <button class="btn btn-primary" onclick="saveAdminAchievement(${badge ? badge.id : 'null'})" style="margin-top: 1rem;">💾 Запази</button>
            </div>
        </div>
    `;
}

window.saveAdminAchievement = async function (id = null) {
    const name = document.getElementById('badge-name').value;
    const description = document.getElementById('badge-desc').value;
    const icon_url = document.getElementById('badge-icon').value;
    const badge_type = document.getElementById('badge-type').value;

    if (!name) return alert('Името е задължително!');

    try {
        const localUser = JSON.parse(localStorage.getItem('ls_local_user') || '{}');
        const method = id ? 'PUT' : 'POST';
        const url = id ? `${API_URL}/admin/achievements/${id}` : `${API_URL}/admin/achievements`;

        const resp = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': localUser.id
            },
            body: JSON.stringify({ name, description, icon_url, badge_type })
        });

        if (resp.ok) {
            alert('Успешно запазено!');
            renderAdminAchievements();
        } else {
            const err = await resp.json();
            alert('Грешка: ' + err.error);
        }
    } catch (err) {
        alert('Грешка при връзка със сървъра.');
    }
}

window.deleteAdminAchievement = async function (id) {
    if (!confirm('Сигурни ли сте, че искате да изтриете тази значка?')) return;

    try {
        const localUser = JSON.parse(localStorage.getItem('ls_local_user') || '{}');
        const resp = await fetch(`${API_URL}/admin/achievements/${id}`, {
            method: 'DELETE',
            headers: { 'x-user-id': localUser.id }
        });

        if (resp.ok) {
            renderAdminAchievements();
        }
    } catch (err) {
        alert('Грешка при изтриване.');
    }
}
async function renderAdminUsers() {
    const mainSection = document.getElementById('admin-main-section');
    if (!mainSection) return;
    mainSection.innerHTML = '<div class="spinner-container"><div class="spinner"></div></div>';
    try {
        const isOnline = await checkServerStatus();
        if (!isOnline) throw new Error('Сървърът е офлайн. Не може да се заредят потребители.');

        const resp = await fetch(`${API_URL}/users`);
        const users = await resp.json();
        if (!Array.isArray(users)) {
            throw new Error(users.error || 'Server returned invalid user data');
        }
        mainSection.innerHTML = `
            <div class="admin-card-header">
                <h2>Всички Потребители</h2>
                <span class="badge" style="background: #eff6ff; color: var(--primary); border: 1px solid #dbeafe;">Общо: ${users.length}</span>
            </div>
            <div class="history-list">
                ${users.length === 0 ? '<p style="text-align: center; padding: 2rem;">Няма регистрирани потребители.</p>' : users.map(u => {
            // Actual status logic based on last_sign_in_at
            const lastActive = u.last_sign_in_at ? new Date(u.last_sign_in_at) : null;
            const isOnline = lastActive && (new Date() - lastActive) < (1000 * 60 * 5); // 5 mins for "Online"
            const statusClass = isOnline ? 'status-online' : 'status-offline';
            const statusText = isOnline ? 'Онлайн' : (lastActive && lastActive.getFullYear() > 1970 ? `Последно: ${lastActive.toLocaleDateString('bg-BG')}` : 'Никога');
            const safeName = (u.full_name || 'Няма име').replace(/'/g, "\\'");
            const safeEmail = u.email.replace(/'/g, "\\'");
            const displayName = u.full_name || u.email;
            return `
                        <div class="history-item" style="padding: 1.5rem; flex-wrap: wrap;">
                            <div class="history-info" style="flex: 1; min-width: 250px;">
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <h3 id="u-name-${u.id}" style="font-size: 1.25rem;">${displayName}</h3>
                                    <div class="user-status ${statusClass}">
                                        <div class="status-dot"></div> ${statusText}
                                    </div>
                                </div>
                                <span id ="u-email-${u.id}" style="color: var(--text-muted);">${u.email}</span>
                                <div style="margin-top: 0.75rem;">
                                    <span class="badge" style="background: #e0f2fe; color: #0369a1;">Роля: ${getRoleName(u.role)}</span>
                                    <span class="badge" style="background: #f0fdf4; color: #166534; margin-left: 0.5rem;">XP: ${u.xp || 0}</span>
                                </div>
                            </div>
                            <div class="admin-actions" style="margin-top: 1rem; width: 100%; justify-content: flex-end;">
                                <button class="btn btn-outline btn-sm" onclick="editAdminUser('${u.id}')">Промяна на данни</button>
                                <button class="btn btn-primary btn-sm" onclick="viewUserHistory('${u.id}', '${safeName}')">Управление на оценки</button>
                                <button class="btn btn-outline btn-sm" style="color: #6366f1; border-color: #6366f1;" onclick="resetAdminPassword('${safeEmail}')">Нулирай Паролата</button>
                                <button class="btn btn-danger btn-sm" onclick="deleteAdminUser('${u.id}', '${safeName}')">Изтрий</button>
                            </div>
                        </div>
                    `;
        }).join('')}
            </div>
        `;
    } catch (err) {
        console.error('Error fetching users:', err);
        mainSection.innerHTML = `
            <div class="alert danger">
                <h3>Грешка при зареждане</h3>
                <p>${err.message}</p>
                <button class="btn btn-outline btn-sm" onclick="renderAdminUsers()" style="margin-top: 1rem;">Опитай отново</button>
            </div>
        `;
    }
}
window.deleteAdminUser = async function (userId, name) {
    if (confirm(`Сигурни ли сте, че искате да ИЗТРИЕТЕ потребител ${name}? Тази операция е необратима!`)) {
        try {
            const resp = await fetch(`${API_URL}/users/${userId}`, { method: 'DELETE' });
            if (resp.ok) {
                alert('Потребителят е изтрит.');
                renderAdminUsers();
            }
        } catch (err) {
            console.error('Error deleting user:', err);
        }
    }
}
window.resetAdminPassword = async function (email) {
    if (confirm(`Изпращане на имейл за нулиране на паролата на ${email}?`)) {
        try {
            const { error } = await window.supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + '/auth.html?mode=recovery',
            });
            if (error) throw error;
            alert('Имейлът е изпратен успешно.');
        } catch (err) {
            alert('Грешка: ' + err.message);
        }
    }
}
window.editAdminUser = async function (userId) {
    const nameEl = document.getElementById(`u-name-${userId}`);
    const emailEl = document.getElementById(`u-email-${userId}`);
    const newName = prompt('Ново име:', nameEl.innerText);
    const newEmail = prompt('Нов имейл:', emailEl.innerText);
    const newRole = prompt('Нова роля (student, teacher, admin):');
    if (newName && newEmail && newRole) {
        try {
            const resp = await fetch(`${API_URL}/users/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ full_name: newName, email: newEmail, role: newRole })
            });
            if (resp.ok) {
                alert('Потребителят е обновен.');
                renderAdminUsers();
            }
        } catch (err) {
            console.error('Error updating user:', err);
        }
    }
}
window.viewUserHistory = async function (userId, name) {
    const mainSection = document.getElementById('admin-main-section');
    mainSection.innerHTML = `
        <div class="back-btn" onclick="renderAdminUsers()">← Назад към потребителите</div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; background: white; padding: 1.5rem; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
            <div>
                <p style="margin: 0; font-size: 0.9rem; color: #64748b;">Управление на оценки за:</p>
                <h2 style="margin:0; font-size: 1.75rem;">${name}</h2>
            </div>
            <div id="user-total-success" style="text-align: right;">
                <p style="margin: 0; font-size: 0.85rem; color: #64748b; font-weight: 600;">Общ Успех</p>
                <div style="font-size: 2.25rem; font-weight: 900; color: #3b82f6;">--</div>
            </div>
        </div>
        <div id="user-history-entries"></div>
    `;
    try {
        const [hResp, gResp] = await Promise.all([
            fetch(`${API_URL}/history/${userId}`),
            fetch(`${API_URL}/grades/${userId}`)
        ]);
        const history = await hResp.json();
        const manualGrades = gResp.ok ? await gResp.json() : [];

        const allGrades = [
            ...(Array.isArray(history) ? history.map(h => parseFloat(h.grade || 0)) : []),
            ...(Array.isArray(manualGrades) ? manualGrades.map(g => parseFloat(g.grade || 0)) : [])
        ];
        const sum = allGrades.reduce((s, g) => s + g, 0);
        const count = allGrades.length;
        const avg = count > 0 ? (sum / count).toFixed(2) : '0.00';
        const successEl = document.querySelector('#user-total-success div');
        if (successEl) {
            successEl.innerText = avg;
            successEl.style.color = getGradeColor(avg);
        }

        const historyContainer = document.getElementById('user-history-entries');
        if (historyContainer) {
            historyContainer.innerHTML = `
                <div style="margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center;">
                    <h3 style="margin:0;">Списък с оценки (${count})</h3>
                    <button class="btn btn-primary btn-sm" onclick="addAdminGrade('${userId}', '${name}')">+ Добави Ръчна Оценка</button>
                </div>
                <div class="history-list">
                    ${manualGrades.length > 0 ? `
                        <div style="margin-bottom: 1rem; padding: 0.5rem; background: #f1f5f9; border-radius: 8px; font-weight: 700; font-size: 0.9rem; color: #475569;">Официални оценки (ръчно вписани)</div>
                        ${manualGrades.map(g => `
                            <div class="history-item" style="border-left: 4px solid #3b82f6;">
                                <div class="history-info">
                                    <h3>${g.subject || 'Обща'}</h3>
                                    <span>Преподавател: ${g.teacher_name || 'Преподавател'}</span>
                                    <span style="font-size: 0.75rem;">ID: MG-${g.id} | ${new Date(g.created_at.replace(' ', 'T')).toLocaleString('bg-BG')}</span>
                                    ${g.comment ? `<p style="font-style: italic; color: #64748b; margin-top: 0.5rem; font-size: 0.85rem;">"${g.comment}"</p>` : ''}
                                </div>
                                <div class="history-stats">
                                    <span class="history-grade" style="color: ${getGradeColor(g.grade)}">${g.grade}</span>
                                </div>
                                <div class="admin-actions">
                                    <button class="btn btn-danger btn-sm" onclick="deleteManualGrade('${g.id}', '${userId}', '${name}')">Изтрий</button>
                                </div>
                            </div>
                        `).join('')}
                    ` : ''}
                    
                    ${history.length > 0 ? `
                        <div style="margin: 1.5rem 0 1rem; padding: 0.5rem; background: #f1f5f9; border-radius: 8px; font-weight: 700; font-size: 0.9rem; color: #475569;">Автоматични тестове</div>
                        ${history.map(h => `
                            <div class="history-item">
                                <div class="history-info">
                                    <h3>${h.quiz_title || 'Тест'}</h3>
                                    <span>Курс: ${h.course_title || '---'}</span>
                                    <span style="font-size: 0.75rem;">${new Date(h.created_at.replace(' ', 'T')).toLocaleString('bg-BG')}</span>
                                </div>
                                <div class="history-stats">
                                    <span class="history-grade" style="color: ${getGradeColor(h.grade)}">${h.grade}</span>
                                    <span class="history-score">${h.score}</span>
                                </div>
                                <div class="admin-actions">
                                    <button class="btn btn-outline btn-sm" onclick="editGrade('${h.id}', '${h.grade}', '${h.score}', '${userId}', '${name}')">Редактирай</button>
                                    <button class="btn btn-danger btn-sm" onclick="deleteGrade('${h.id}', '${userId}', '${name}')">Изтрий</button>
                                </div>
                            </div>
                        `).join('')}
                    ` : (manualGrades.length === 0 ? '<p style="text-align:center; padding: 2rem; color: #64748b;">Няма данни за история на този ученик.</p>' : '')}
                </div>
            `;
        }
    } catch (err) {
        console.error('Error fetching user history:', err);
    }
}
window.deleteManualGrade = async function (gradeId, userId, name) {
    if (confirm('Сигурни ли сте, че искате да изтриете тази официална оценка?')) {
        try {
            const resp = await fetch(`${API_URL}/grades/${gradeId}`, { method: 'DELETE' });
            if (resp.ok) {
                alert('Оценката е изтрита.');
                viewUserHistory(userId, name);
            }
        } catch (err) {
            console.error('Error deleting grade:', err);
        }
    }
}
window.editGrade = async function (historyId, currentGrade, currentScore, userId, name) {
    const newGrade = prompt('Нова оценка (напр. 5.50):', currentGrade);
    const newScore = prompt('Нов резултат (напр. 15/20):', currentScore);
    if (newGrade && newScore) {
        try {
            const resp = await fetch(`${API_URL}/history/${historyId} `, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ grade: newGrade, score: newScore })
            });
            if (resp.ok) {
                alert('Оценката е обновена.');
                viewUserHistory(userId, name);
            }
        } catch (err) {
            console.error('Error updating grade:', err);
        }
    }
}
window.addAdminGrade = async function (userId, name) {
    const topic = prompt('Тема (нап. Глагол):');
    const course = prompt('Курс (напр. Български език 5. клас):');
    const grade = prompt('Оценка (напр. 6.00):');
    const score = prompt('Точки (напр. 10/10):');
    if (topic && course && grade && score) {
        try {
            const resp = await fetch(`${API_URL}/progress`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: userId,
                    topic: topic,
                    course: course,
                    grade: grade,
                    score: score,
                    xp_earned: 0 // Manual entry doesn't reward XP by default
                })
            });
            if (resp.ok) {
                alert('Оценката е добавена.');
                viewUserHistory(userId, name);
            }
        } catch (err) {
            console.error('Error adding grade:', err);
        }
    }
}
window.deleteGrade = async function (historyId, userId, name) {
    if (confirm('Сигурни ли сте, че искате да изтриете тази оценка?')) {
        try {
            const resp = await fetch(`${API_URL}/history/${historyId}`, { method: 'DELETE' });
            if (resp.ok) {
                alert('Оценката е изтрита.');
                viewUserHistory(userId, name);
            }
        } catch (err) {
            console.error('Error deleting grade:', err);
        }
    }
}
window.showAdminCourseManager = function () {
    navigate('index.html?view=admin-courses');
};

async function renderAdminCourses(gradeFilter = null) {
    showView('grades-view');
    const mainSection = document.getElementById('grades-content');
    mainSection.innerHTML = `
        <div id="admin-main-section" style="max-width: 1200px; margin: 0 auto; padding-bottom: 5rem;">
            <div class="back-link-v2" onclick="navigate('index.html?view=dashboard')" style="margin-bottom: 2rem; cursor: pointer; color: var(--primary); font-weight: 700;">← Назад към управлението на потребители</div>
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 2.5rem;">
                <div>
                    <h2 style="margin: 0; font-size: 2.5rem; font-weight: 800;">Управление на Курсове</h2>
                    <p style="color: #64748b; margin: 0.5rem 0 0;">Добавяне, редакция и пълен контрол върху курсовете в сайта.</p>
                </div>
                <div style="display: flex; gap: 1rem; align-items: center;">
                    <select id="admin-grade-filter" onchange="renderAdminCourses(this.value)" style="padding: 0.6rem; border-radius: 10px; border: 1px solid #e2e8f0; font-weight: 600; background: white;">
                        <option value="">Всички класове</option>
                        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => `<option value="${g}" ${gradeFilter == g ? 'selected' : ''}>${g}. клас</option>`).join('')}
                    </select>
                    <button type="button" class="btn btn-primary" onclick="showAddCourseForm('', 8, event)">+ Нов Курс</button>
                </div>
            </div>
            <div id="course-admin-list" class="card-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 5rem;">
                <div class="loader-small" style="grid-column: 1/-1; text-align: center; padding: 3rem;">Зареждане...</div>
            </div>
        </div>
    `;

    try {
        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id;

        const response = await fetch(`${API_URL}/admin/courses?t=${new Date().getTime()}`, {
            headers: { 'x-user-id': currentUserId }
        });
        const dbCourses = await response.json();

        let allItems = [...dbCourses];

        if (typeof curriculumData !== 'undefined') {
            for (const subj in curriculumData) {
                for (const grStr in curriculumData[subj]) {
                    const gr = parseInt(grStr, 10);
                    const exists = dbCourses.find(c =>
                        c.subject.toLowerCase() === subj.toLowerCase() &&
                        c.grade === gr
                    );

                    if (!exists) {
                        allItems.push({
                            id: `curriculum:${subj}:${gr}`,
                            title: `${subj} за ${gr}. клас`,
                            subject: subj,
                            grade: gr,
                            is_placeholder: true,
                            is_published: 0,
                            topic_count: curriculumData[subj][gr].length
                        });
                    }
                }
            }
        }

        if (gradeFilter) {
            allItems = allItems.filter(c => c.grade === parseInt(gradeFilter, 10));
        }

        allItems.sort((a, b) => (a.grade - b.grade) || (courseCategoryData.main.items.indexOf(a.subject) - courseCategoryData.main.items.indexOf(b.subject)) || a.title.localeCompare(b.title));

        const list = document.getElementById('course-admin-list');
        if (!list) return;

        list.innerHTML = allItems.map(c => {
            const isPlaceholder = c.is_placeholder;
            const statusBadge = isPlaceholder ?
                '<span class="badge" style="background: #f1f5f9; color: #64748b; font-size: 0.7rem;">В ПЛАНА</span>' :
                (c.is_published ?
                    '<span class="badge" style="background: rgba(34, 197, 94, 0.1); color: #16a34a; font-size: 0.7rem;">ПУБЛИКУВАН</span>' :
                    '<span class="badge" style="background: rgba(239, 68, 68, 0.1); color: #dc2626; font-size: 0.7rem;">СКРИТ</span>');

            const adminButtons = `
                <div style="display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.4rem;">
                    ${!isPlaceholder ? `
                        <button type="button" class="btn btn-sm btn-outline" style="padding: 0.3rem 0.6rem; ${c.is_published ? 'color: #f59e0b; border-color: #fef3c7;' : 'color: #10b981; border-color: #d1fae5;'}" onclick="toggleCoursePublish('${c.id}', ${c.is_published ? 0 : 1}, event)" title="${c.is_published ? 'Скрий (Отпубликувай)' : 'Публикувай'}">${c.is_published ? '👁️‍🗨️' : '👁️'}</button>
                        <button type="button" class="btn btn-sm btn-outline" style="padding: 0.3rem 0.6rem;" onclick="visualManageDBTopics('${c.id}', '${c.title.replace(/'/g, "\\'")}', event)" title="Теми">📚</button>
                        <button type="button" class="btn btn-sm btn-outline" style="padding: 0.3rem 0.6rem;" onclick="showEditCourseForm('${c.id}', event)" title="Редактирай">📝</button>
                        <button type="button" class="btn btn-sm btn-outline" style="padding: 0.3rem 0.6rem; color: #ef4444; border-color: #fee2e2;" onclick="deleteAdminCourse('${c.id}', '${c.title.replace(/'/g, "\\'")}', event)" title="Изтрий">🗑️</button>
                    ` : `
                        <button type="button" class="btn btn-primary btn-sm" style="font-weight: 700; font-size: 0.75rem; padding: 0.4rem 0.8rem;" onclick="showAddCourseForm('${c.subject.replace(/'/g, "\\'")}', ${c.grade}, event)">⚡ Активирай</button>
                    `}
                </div>
            `;

            return `
                <div class="glass-card course-card" style="display: flex; flex-direction: column; padding: 1.5rem 2rem; border: 1px solid rgba(255,255,255,0.4); border-radius: 16px; min-height: 160px; transition: transform 0.2s;">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1.25rem;">
                        <div style="display: flex; flex-direction: column; gap: 0.25rem; flex: 1; min-width: 0; padding-right: 10px;">
                            <span class="badge" style="background: rgba(59, 130, 246, 0.1); color: var(--primary); font-size: 0.75rem; padding: 0.2rem 0.5rem; width: fit-content; max-width: 100%;">${c.grade}. клас</span>
                            <span style="color: #64748b; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; word-wrap: break-word;">${c.subject}</span>
                        </div>
                        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem; flex-shrink: 0; max-width: 60%;">
                            ${statusBadge}
                            ${adminButtons}
                        </div>
                    </div>
                    <h3 style="margin: 0.5rem 0 1rem; font-size: 1.25rem; font-weight: 800; color: var(--text-main); line-height: 1.25; flex-grow: 1;">${c.title}</h3>
                    <div style="margin-top: auto; display: flex; align-items: center; justify-content: space-between; padding-top: 1rem; border-top: 1px solid rgba(226, 232, 240, 0.5);">
                        <span style="color: #94a3b8; font-size: 0.8rem; font-weight: 600;">${c.topic_count || 0} теми/урока</span>
                        <div onclick="${!isPlaceholder ? `visualManageDBTopics('${c.id}', '${c.title.replace(/'/g, "\\'")}')` : `showAddCourseForm('${c.subject.replace(/'/g, "\\'")}', ${c.grade})`}" style="cursor: pointer; color: var(--primary); font-weight: 700; font-size: 0.9rem; display: flex; align-items: center; gap: 0.3rem;">
                            ${!isPlaceholder ? 'Управление' : 'Създай'} <span style="font-size: 1.1rem;">→</span>
                        </div>
                    </div>
                </div>`;
        }).join('');
    } catch (err) {
        console.error('Error fetching courses:', err);
        const list = document.getElementById('course-admin-list');
        if (list) list.innerHTML = `<p style="text-align: center; padding: 2rem; grid-column: 1/-1;">Грешка при зареждане: ${err.message}</p>`;
    }
}
window.showAddCourseForm = function (preSubject = '', preGrade = 8, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    const mainSection = document.getElementById('admin-main-section');
    mainSection.innerHTML = `
        <div class="back-btn" onclick="renderAdminCourses()">← Назад към списъка</div>
        <h2 style="text-align: center; margin-bottom: 2rem; font-weight: 800;">Добавяне на нов курс</h2>
        
        <div class="admin-form-container" style="background: white; padding: 2.5rem; border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); max-width: 800px; margin: 0 auto;">
            <div class="form-group" style="margin-bottom: 1.5rem;">
                <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Заглавие</label>
                <input type="text" id="course-title" value="${preSubject ? preSubject + ' за ' + preGrade + '. клас' : ''}" placeholder="напр. Геометрия за 8. клас" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;">
            </div>
            <div class="form-group" style="margin-bottom: 1.5rem;">
                <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Описание</label>
                <textarea id="course-desc" placeholder="Кратко описание на курса..." rows="3" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;"></textarea>
            </div>
            <div class="form-group" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                <div>
                    <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Предмет</label>
                    <input type="text" id="course-subject" value="${preSubject}" placeholder="напр. Математика" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;">
                </div>
                <div>
                    <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Клас</label>
                    <select id="course-grade" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px; background: white;">
                        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => `<option value="${g}" ${g === parseInt(preGrade) ? 'selected' : ''}>${g}. клас</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-group" style="margin-bottom: 1.5rem;">
                <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Линк към изображение (URL)</label>
                <input type="text" id="course-image" placeholder="https://example.com/image.jpg" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;">
            </div>
            <div class="form-group" style="margin-bottom: 1.5rem;">
                <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Линк към видео (YouTube)</label>
                <input type="text" id="course-video" placeholder="https://youtube.com/watch?v=..." style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;">
            </div>
            <div class="form-group" style="margin-bottom: 1.5rem;">
                <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Съдържание на урока (План)</label>
                <textarea id="course-content" rows="6" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px; font-family: inherit;"></textarea>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
                <div class="form-group">
                    <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Трудност (1-5)</label>
                    <input type="range" id="course-diff" min="1" max="5" value="1" oninput="this.nextElementSibling.value = this.value" style="width: 100%;">
                    <output style="font-weight: 800; color: var(--primary); margin-top: 0.5rem; display: block; text-align: center;">1</output>
                </div>
                <div class="form-group" style="display: flex; align-items: center; gap: 0.75rem; padding-top: 1.5rem;">
                    <input type="checkbox" id="course-published" checked style="width: 20px; height: 20px; cursor: pointer;">
                    <label for="course-published" style="font-weight: 700; color: #1e293b; cursor: pointer;">Публикуван</label>
                </div>
            </div>
            <button type="button" class="btn btn-primary w-full" style="padding: 1.25rem; font-size: 1.15rem; font-weight: 800; border-radius: 12px; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);" onclick="saveNewCourse(event)">💾 Запази Курса</button>
        </div>
    `;
}
window.saveNewCourse = async function (event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const title = document.getElementById('course-title').value;
    const description = document.getElementById('course-desc').value;
    const subject = document.getElementById('course-subject').value;
    const grade = parseInt(document.getElementById('course-grade').value);
    const difficulty_level = parseInt(document.getElementById('course-diff').value);
    const image_url = document.getElementById('course-image').value;
    const video_url = document.getElementById('course-video').value;
    const lesson_content = document.getElementById('course-content').value;
    const is_published = document.getElementById('course-published').checked;

    if (!title || !subject) {
        alert('Заглавие и Предмет са задължителни.');
        return;
    }

    try {
        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id;

        if (!currentUserId) {
            alert('Трябва да сте влезли в профила си като администратор.');
            return;
        }

        const resp = await fetch(`${API_URL}/courses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': currentUserId
            },
            body: JSON.stringify({
                title, description, subject, grade, difficulty_level,
                image_url, video_url, lesson_content, is_published,
                created_by: currentUserId
            })
        });
        if (resp.ok) {
            const resultData = await resp.json();
            const newCourseId = resultData.id;

            // Auto Generate Quiz based on lesson text
            if (lesson_content && lesson_content.trim().length > 10) {
                try {
                    await window.generateAutoQuizForCourse(newCourseId, title, subject, grade, lesson_content);
                } catch (e) {
                    console.error("Auto test generation failed:", e);
                }
            }

            alert('Курсът (и автоматичният тест към него) е добавен успешно.');
            renderAdminCourses();
        } else {
            const err = await resp.json();
            alert('Грешка: ' + (err.error || 'Неуспешно създаване'));
        }
    } catch (err) {
        console.error('Error saving course:', err);
    }
}

window.createDynamicQuestions = function (title, subject, grade, lessonContent) {
    let finalQuestions = [];

    if (!lessonContent || lessonContent.trim().length < 5) {
        lessonContent = `Това е урок по ${subject} за ${grade} клас на тема ${title}.`;
    }

    let plainText = lessonContent.replace(/<[^>]*>?/gm, '');
    let sentences = plainText.split(/(?<=[.!?\n])\s+/).map(s => s.trim()).filter(s => s.length > 5);
    if (sentences.length === 0) sentences = [plainText];

    // Extract vocabulary from text (INCLUDES NUMBERS and MATH SYMBOLS for Math)
    let contextWords = [...new Set(
        plainText.split(/\s+/)
            .map(w => w.replace(/[^а-яА-Яa-zA-Z0-9+\-=]/g, '')) // Allow letters, numbers, and basic math symbols
            .filter(w => w.length > 1 && !['които', 'който', 'както', 'защото', 'какъв', 'такава', 'тогава', 'понеже', 'когато'].includes(w.toLowerCase()))
    )];

    if (contextWords.length < 5) {
        contextWords.push(...["Решение", "Задача", "Правило", "Стойност", "Израз", "Процес", "Пример", "Резултат", "Метод", "Анализ"]);
    }

    const recentKey = 'ls_recent_generated_qs';
    let recentQs = [];
    try { recentQs = JSON.parse(localStorage.getItem(recentKey) || '[]'); } catch (e) { }

    let attempts = 0;
    while (finalQuestions.length < 5 && attempts < 100) {
        attempts++;
        const s = sentences[Math.floor(Math.random() * sentences.length)];
        const words = s.split(' ');

        const candidateWords = words.filter(w => {
            const clean = w.replace(/[^а-яА-Яa-zA-Z0-9+\-=]/g, '');
            // For math, even a single number/symbol like "5" or "x" could be a valid target if it's key, 
            // but let's stick to length > 1 for safety to avoid single letter blanks unless necessary.
            return clean.length > 1 && !['на', 'от', 'за', 'че', 'ще', 'се', 'до', 'по', 'са', 'да'].includes(clean.toLowerCase());
        });

        if (candidateWords.length > 0) {
            const targetWord = candidateWords[Math.floor(Math.random() * candidateWords.length)];
            const cleanTarget = targetWord.replace(/[^а-яА-Яa-zA-Z0-9+\-=]/g, '');
            if (!cleanTarget) continue;

            const qText = s.replace(new RegExp('\\b' + cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), '______');
            // If replace didn't work (due to boundary issues with math symbols), try simple replace
            const finalQText = qText === s ? s.replace(cleanTarget, '______') : qText;

            // Generate Distractors
            let distractors = contextWords.filter(w => w.toLowerCase() !== cleanTarget.toLowerCase());
            distractors = distractors.sort(() => 0.5 - Math.random()).slice(0, 3);

            while (distractors.length < 3) {
                // If we ran out of text distractors, add some random numbers if math, or generic words if not
                if (subject.toLowerCase().includes('мат')) {
                    distractors.push(Math.floor(Math.random() * 100).toString());
                } else {
                    distractors.push(["Елемент", "Обект", "Фактор", "Стойност"][Math.floor(Math.random() * 4)]);
                }
                distractors = [...new Set(distractors)]; // ensure unique
            }

            const options = [cleanTarget, ...distractors].sort(() => 0.5 - Math.random());
            const correctIdx = options.findIndex(opt => opt === cleanTarget);

            const potentialQ = {
                question: finalQText + " (Попълнете липсващата част от текста)",
                options: options,
                correct: correctIdx,
                explanation: `Оригинален текст от урока: "${s}"`,
                points: 10 + (finalQuestions.length * 2),
                xp: 20 + (finalQuestions.length * 5)
            };

            // Anti-repetition check
            const isDuplicateInCurrent = finalQuestions.some(q => q.question === potentialQ.question);
            const isRecent = recentQs.includes(potentialQ.question);

            // Allow recent if we are struggling, but never allow duplicates in the current set of 5
            if (!isDuplicateInCurrent && (!isRecent || attempts > 50)) {
                finalQuestions.push(potentialQ);
            }
        }
    }

    // Safety fallback if the while loop somehow couldn't generate 5 questions
    while (finalQuestions.length < 5) {
        const fallbacks = [
            `Данните от урока показват, че темата за "${title}" е свързана с:`,
            `Основен аспект от урока за ${grade} клас по ${subject} е:`,
            `Какво е най-важното заключение за "${title}"?`
        ];

        let correctOpt = contextWords[Math.floor(Math.random() * contextWords.length)];
        let wrongOpts = contextWords.filter(w => w !== correctOpt).sort(() => 0.5 - Math.random()).slice(0, 3);
        while (wrongOpts.length < 3) wrongOpts.push(`Вариант ${Math.floor(Math.random() * 100)}`);

        let options = [correctOpt, ...wrongOpts].sort(() => 0.5 - Math.random());
        let correctIdx = options.findIndex(o => o === correctOpt);

        finalQuestions.push({
            question: fallbacks[finalQuestions.length % fallbacks.length],
            options: options,
            correct: correctIdx,
            explanation: `Това е въпрос въз основа на предмета ${subject}.`,
            points: 10 + (finalQuestions.length * 2),
            xp: 20 + (finalQuestions.length * 5)
        });
    }

    recentQs = [...recentQs, ...finalQuestions.map(q => q.question)].slice(-100);
    try { localStorage.setItem(recentKey, JSON.stringify(recentQs)); } catch (e) { }

    return finalQuestions;
};

window.generateAutoQuizForCourse = async function (courseId, title, subject, grade, lessonContent) {
    const finalQuestions = window.createDynamicQuestions(title, subject, grade, lessonContent);

    if (!finalQuestions || finalQuestions.length === 0) return;

    const quizId = `auto-quiz-${Date.now()}`;
    const quizTitle = `Тест: ${title}`;

    try {
        const quizResp = await fetch(`${API_URL}/quizzes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: quizId,
                course_id: courseId,
                title: quizTitle,
                topic: title
            })
        });

        if (quizResp.ok) {
            for (const q of finalQuestions) {
                await fetch(`${API_URL}/questions`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        quiz_id: quizId,
                        question_text: q.question,
                        options: q.options,
                        correct_index: q.correct,
                        explanation: q.explanation || "Генерирано автоматично въз основа на урока.",
                        points: q.points,
                        xp: q.xp
                    })
                });
            }
        }
    } catch (err) {
        console.error("Грешка при записване на авто-теста:", err);
    }
};

window.showEditCourseForm = async function (courseId, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    const mainSection = document.getElementById('admin-main-section');
    mainSection.innerHTML = '<div class="loader-container"><div class="premium-loader"></div></div>';

    try {
        const resp = await fetch(`${API_URL}/courses/${courseId}`);
        const course = await resp.json();

        mainSection.innerHTML = `
            <div class="back-btn" onclick="renderAdminCourses()">← Назад към списъка</div>
            <h2 style="text-align: center; margin-bottom: 2rem; font-weight: 800;">Редактиране на курс: ${course.title}</h2>
            
            <div class="admin-form-container" style="background: white; padding: 2.5rem; border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); max-width: 800px; margin: 0 auto;">
                <div class="form-group" style="margin-bottom: 1.5rem;">
                    <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Заглавие</label>
                    <input type="text" id="edit-course-title" value="${course.title}" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;">
                </div>
                <div class="form-group" style="margin-bottom: 1.5rem;">
                    <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Описание</label>
                    <textarea id="edit-course-desc" rows="3" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;">${course.description || ''}</textarea>
                </div>
                <div class="form-group" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                    <div>
                        <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Предмет</label>
                        <input type="text" id="edit-course-subject" value="${course.subject}" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;">
                    </div>
                    <div>
                        <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Клас</label>
                        <select id="edit-course-grade" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px; background: white;">
                            ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(g => `<option value="${g}" ${g === course.grade ? 'selected' : ''}>${g}. клас</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="form-group" style="margin-bottom: 1.5rem;">
                    <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Линк към изображение (URL)</label>
                    <input type="text" id="edit-course-image" value="${course.image_url || ''}" placeholder="https://example.com/image.jpg" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;">
                </div>
                <div class="form-group" style="margin-bottom: 1.5rem;">
                    <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Линк към видео (YouTube)</label>
                    <input type="text" id="edit-course-video" value="${course.video_url || ''}" placeholder="https://youtube.com/watch?v=..." style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px;">
                </div>
                <div class="form-group" style="margin-bottom: 1.5rem;">
                    <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Съдържание на урока (План)</label>
                    <textarea id="edit-course-content" rows="6" style="width: 100%; padding: 0.75rem; border: 1px solid #e2e8f0; border-radius: 8px; font-family: inherit;">${course.lesson_content || ''}</textarea>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
                    <div class="form-group">
                        <label style="display: block; font-weight: 700; margin-bottom: 0.5rem; color: #1e293b;">Трудност (1-5)</label>
                        <input type="range" id="edit-course-diff" min="1" max="5" value="${course.difficulty_level || 1}" oninput="this.nextElementSibling.value = this.value" style="width: 100%;">
                        <output style="font-weight: 800; color: var(--primary); margin-top: 0.5rem; display: block; text-align: center;">${course.difficulty_level || 1}</output>
                    </div>
                    <div class="form-group" style="display: flex; align-items: center; gap: 0.75rem; padding-top: 1.5rem;">
                        <input type="checkbox" id="edit-course-published" ${course.is_published ? 'checked' : ''} style="width: 20px; height: 20px; cursor: pointer;">
                        <label for="edit-course-published" style="font-weight: 700; color: #1e293b; cursor: pointer;">Публикуван</label>
                    </div>
                </div>
                <button type="button" class="btn btn-primary w-full" style="padding: 1.25rem; font-size: 1.15rem; font-weight: 800; border-radius: 12px; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);" onclick="updateCourse('${courseId}', event)">💾 Запази Промените</button>
            </div>
        `;
    } catch (err) {
        console.error('Error loading course for edit:', err);
        renderAdminCourses();
    }
}

window.updateCourse = async function (courseId, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const title = document.getElementById('edit-course-title').value;
    const description = document.getElementById('edit-course-desc').value;
    const subject = document.getElementById('edit-course-subject').value;
    const grade = parseInt(document.getElementById('edit-course-grade').value);
    const difficulty_level = parseInt(document.getElementById('edit-course-diff').value);
    const image_url = document.getElementById('edit-course-image').value;
    const video_url = document.getElementById('edit-course-video').value;
    const lesson_content = document.getElementById('edit-course-content').value;
    const is_published = document.getElementById('edit-course-published').checked;

    try {
        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id;

        if (!currentUserId) {
            alert('Трябва да сте влезли в профила си като администратор.');
            return;
        }

        const resp = await fetch(`${API_URL}/courses/${courseId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': currentUserId
            },
            body: JSON.stringify({
                title, description, subject, grade, difficulty_level,
                image_url, video_url, lesson_content, is_published
            })
        });
        if (resp.ok) {
            alert('Курсът е обновен успешно.');
            renderAdminCourses();
        } else {
            const err = await resp.json();
            alert('Грешка: ' + (err.error || 'Неуспешна актуализация'));
        }
    } catch (err) {
        console.error('Error updating course:', err);
        alert('Възникна мрежова грешка при запазване на промените.');
    }
}

window.toggleCoursePublish = async function (courseId, newStatus, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    console.log(`[toggleCoursePublish] Called for courseId=${courseId}, newStatus=${newStatus}`);

    try {
        const list = document.getElementById('course-admin-list');
        // Only dim if we are doing a full re-render, but we'll try to do it instantly
        // if (list) list.style.opacity = '0.5';

        const sb = window.supabase;
        if (!sb) {
            console.error('[toggleCoursePublish] Supabase client is undefined');
            alert('Грешка: Липсва Supabase клиент.');
            return;
        }

        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id;

        if (!currentUserId) {
            console.warn('[toggleCoursePublish] No valid user session found');
            alert('Трябва да сте влезли в профила си като администратор.');
            return;
        }

        console.log(`[toggleCoursePublish] Fetching course ${courseId}...`);
        const getResp = await fetch(`${API_URL}/courses/${courseId}`);
        if (!getResp.ok) throw new Error(`Course not found, status: ${getResp.status}`);
        const course = await getResp.json();

        console.log(`[toggleCoursePublish] Updating course ${courseId} to is_published=${newStatus}`);
        course.is_published = newStatus;

        // Visual instant optimistic update
        if (event && event.currentTarget) {
            const btn = event.currentTarget;
            btn.setAttribute('onclick', `toggleCoursePublish('${courseId}', ${newStatus ? 0 : 1}, event)`);
            btn.title = newStatus ? 'Скрий (Отпубликувай)' : 'Публикувай';
            btn.innerHTML = newStatus ? '👁️‍🗨️' : '👁️';

            if (newStatus) {
                btn.style.color = '#f59e0b';
                btn.style.borderColor = '#fef3c7';
            } else {
                btn.style.color = '#10b981';
                btn.style.borderColor = '#d1fae5';
            }

            const card = btn.closest('.course-card');
            if (card) {
                // Find status badge (the one without 'var(--primary)')
                const badges = card.querySelectorAll('.badge');
                badges.forEach(badge => {
                    if (!badge.style.color.includes('var(--primary)')) {
                        if (newStatus) {
                            badge.style.background = 'rgba(34, 197, 94, 0.1)';
                            badge.style.color = '#16a34a';
                            badge.innerHTML = 'ПУБЛИКУВАН';
                        } else {
                            badge.style.background = 'rgba(239, 68, 68, 0.1)';
                            badge.style.color = '#dc2626';
                            badge.innerHTML = 'СКРИТ';
                        }
                    }
                });
            }
        }

        const updateResp = await fetch(`${API_URL}/courses/${courseId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': currentUserId
            },
            body: JSON.stringify(course)
        });

        if (updateResp.ok) {
            console.log(`[toggleCoursePublish] Successfully updated!`);
            // If we didn't have an event, do a fallback re-render preserving filter
            if (!event || !event.currentTarget) {
                const filter = document.getElementById('admin-grade-filter')?.value;
                renderAdminCourses(filter);
            }
        } else {
            const err = await updateResp.json();
            console.error('[toggleCoursePublish] Update failed:', err);
            alert('Грешка: ' + (err.error || 'Неуспешна актуализация'));
            // Revert on fail
            const filter = document.getElementById('admin-grade-filter')?.value;
            renderAdminCourses(filter);
        }
    } catch (err) {
        console.error('[toggleCoursePublish] Fatal Error:', err);
        alert(`Възникна мрежова грешка: ${err.message}`);
        const list = document.getElementById('course-admin-list');
        if (list) list.style.opacity = '1';
    }
}


window.deleteAdminCourse = async function (courseId, title, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    if (confirm(`Сигурни ли сте, че искате да изтриете целия курс "${title}" и всички свързани теми и въпроси? Това действие е необратимо.`)) {
        try {
            const list = document.getElementById('course-admin-list');
            if (list) list.style.opacity = '0.5';

            const sb = window.supabase;
            if (!sb) {
                alert('Грешка: Липсва Supabase клиент.');
                if (list) list.style.opacity = '1';
                return;
            }

            const { data: { session } } = await sb.auth.getSession();
            const currentUserId = session?.user?.id;

            if (!currentUserId) {
                alert('Трябва да сте влезли в профила си като администратор.');
                if (list) list.style.opacity = '1';
                return;
            }

            const resp = await fetch(`${API_URL}/courses/${courseId}`, {
                method: 'DELETE',
                headers: { 'x-user-id': currentUserId }
            });

            if (resp.ok) {
                alert('Курсът и цялото му съдържание бяха изтрити успешно.');
                renderAdminCourses();
            } else {
                const err = await resp.json();
                alert('Грешка при изтриване: ' + (err.error || 'Нямате необходимите права.'));
                if (list) list.style.opacity = '1';
            }
        } catch (err) {
            console.error('Error deleting course:', err);
            alert('Възникна грешка при комуникация със сървъра.');
            const list = document.getElementById('course-admin-list');
            if (list) list.style.opacity = '1';
        }
    }
}
async function updateUserProgress({ xpAmount, quizId, topic, course, score, grade }) {
    const sb = window.supabase;
    if (!sb) return;
    try {
        const { data: { session } } = await sb.auth.getSession();
        if (!session) return;
        const userId = session.user.id;
        const currentXP = session.user.user_metadata.xp || 0;
        const completedQuizzes = session.user.user_metadata.completed_quizzes || [];
        const quizHistory = session.user.user_metadata.quiz_history || [];
        const alreadyDone = completedQuizzes.includes(quizId);
        const finalXPGain = alreadyDone ? 0 : xpAmount;
        const newXP = currentXP + finalXPGain;
        const newCompleted = alreadyDone ? completedQuizzes : [...completedQuizzes, quizId];
        // Add to history
        const historyEntry = {
            quizId,
            topic,
            course,
            score,
            grade,
            timestamp: new Date().toISOString()
        };
        const newHistory = [historyEntry, ...quizHistory].slice(0, 20); // Keep last 20
        // 1. Update User Metadata (Supabase fallback)
        try {
            await sb.auth.updateUser({
                data: {
                    xp: newXP,
                    completed_quizzes: newCompleted,
                    quiz_history: newHistory
                }
            });
        } catch (e) {
            console.warn('Supabase local metadata update failed, proceeding to SQLite...', e);
        }
        // 2. Update 'quiz_history' in SQLite
        try {
            const isOnline = await checkServerStatus();
            if (isOnline) {
                console.log(`Sending progress to SQLite: ${API_URL}/progress`);
                const resp = await fetch(`${API_URL}/progress`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_id: userId,
                        quiz_id: quizId,
                        score: score,
                        grade: grade,
                        xp_earned: finalXPGain,
                        topic: topic,
                        course: course
                    })
                });

                const result = await resp.json();

                if (!resp.ok) {
                    console.error('Failed to save progress to SQLite:', result.error || result.message);
                } else {
                    console.log('Progress successfully saved to SQLite!', result);
                    // Refresh local UI
                    const displayName = session.user.user_metadata.full_name || session.user.email;
                    const role = session.user.user_metadata.role || 'student';
                    updateUIForRole(displayName, role, session.user.user_metadata.avatar_url, {
                        ...session.user.user_metadata,
                        xp: newXP,
                        completed_quizzes: newCompleted,
                        quiz_history: newHistory
                    });

                    return result; // Return result for badge checking
                }
            } else {
                console.warn('Server offline. Progress saved to Supabase but SQLite sync skipped.');
            }
        } catch (e) {
            console.error('SQLite progress update failed:', e.message);
        }

        // Refresh local UI even if SQLite fails
        const displayName = session.user.user_metadata.full_name || session.user.email;
        const role = session.user.user_metadata.role || 'student';
        updateUIForRole(displayName, role, session.user.user_metadata.avatar_url, {
            ...session.user.user_metadata,
            xp: newXP,
            completed_quizzes: newCompleted,
            quiz_history: newHistory
        });

        return null; // Fallback
    } catch (err) {
        console.error('Error updating progress:', err);
        return null;
    }
}
function updateUIForRole(name, role, avatarUrl = null, metadata = {}) {
    window.userRole = role;
    const authButtons = document.getElementById('auth-buttons');
    const userProfile = document.getElementById('user-profile');
    const userInfo = document.getElementById('userInfo');
    const profileBtnImg = document.querySelector('.profile-btn img');
    // 1. Auth Status UI (shared across all views)
    if (role === 'guest') {
        if (authButtons) authButtons.classList.remove('hidden');
        if (userProfile) userProfile.classList.add('hidden');
        if (userInfo) userInfo.innerHTML = '';
        if (profileBtnImg) profileBtnImg.src = 'assets/img/Component 2.svg';
    } else {
        if (authButtons) authButtons.classList.add('hidden');
        if (userProfile) userProfile.classList.remove('hidden');
        if (userInfo) userInfo.innerHTML = `${name} (${getRoleName(role)})`;
        if (profileBtnImg) profileBtnImg.src = avatarUrl || 'assets/img/Component 2.svg';
    }
    // 2. Navigation items visibility
    const navProgressLi = document.getElementById('nav-progress-li');
    if (navProgressLi) {
        // Show progress only for students, teachers and admins, hide only for guest
        if (role !== 'guest') navProgressLi.classList.remove('hidden');
        else navProgressLi.classList.add('hidden');
    }
    // UPDATE: Sync session activity for logging
    if (role !== 'guest' && metadata.id) {
        fetch(`${API_URL}/progress`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: metadata.id, score: 'ping', grade: 0 })
        }).catch(e => console.log('Session ping failed'));
    }
    const navCreate = document.getElementById('nav-create');
    const navTopics = document.getElementById('nav-topics');
    if (navCreate && navCreate.parentElement) {
        if (role === 'teacher' || role === 'admin') navCreate.parentElement.classList.remove('hidden');
        else navCreate.parentElement.classList.add('hidden');
    }
    // 3. Role-specific sections (admin/teacher panels)
    const adminSec = document.getElementById('admin-section');
    const teacherSec = document.getElementById('teacher-section');
    if (adminSec) adminSec.classList.add('hidden');
    if (teacherSec) teacherSec.classList.add('hidden');
    if (role === 'teacher') {
        if (teacherSec) teacherSec.classList.remove('hidden');
    } else if (role === 'admin') {
        if (adminSec) adminSec.classList.remove('hidden');
        if (teacherSec) teacherSec.classList.remove('hidden');
    }
}
function getRoleName(role) {
    const names = {
        'student': 'Ученик',
        'teacher': 'Преподавател',
        'admin': 'Администратор'
    };
    return names[role] || role;
}
function showPreloader() {
    const preloader = document.getElementById('app-preloader');
    if (preloader) {
        preloader.classList.remove('hidden');
    }
}
async function logout() {
    handleQuizExit(async () => {
        console.log('Logging out...');
        const sb = window.supabase;
        // Set a flag to prevent onAuthStateChange from redirecting us while we are logging out
        window.isLoggingOut = true;
        // 1. Immediately hide user UI to prevent flicker
        updateUIForRole(null, 'guest');
        // 2. Sign out from Supabase
        if (sb) {
            await sb.auth.signOut();
        }
        // 3. Clear all Local Storage keys including cache and avatar
        localStorage.removeItem('ls_avatar_cache');
        localStorage.removeItem('ls_local_user');
        // Clear all Supabase tokens explicitly
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const key = localStorage.key(i);
            if (key && (key.startsWith('sb-') || key.includes('supabase'))) {
                localStorage.removeItem(key);
            }
        }
        // Clear session storage as well just in case
        sessionStorage.clear();
        // 4. Redirect cleanly and FORCE reload to clear memory
        window.location.href = 'index.html';
    });
}
// Profile Dropdown Logic
function initProfileDropdown() {
    const profileBtn = document.getElementById('profile-btn');
    const dropdownMenu = document.getElementById('dropdown-menu');
    const btnChangePhoto = document.getElementById('btn-change-photo');
    const btnChangeName = document.getElementById('btn-change-name');

    const avatarInput = document.getElementById('avatar-input');
    if (profileBtn && dropdownMenu) {
        profileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownMenu.classList.toggle('show');
        });
        // Close when clicking outside
        window.addEventListener('click', () => {
            if (dropdownMenu.classList.contains('show')) {
                dropdownMenu.classList.remove('show');
            }
        });


        // Change Photo logic
        let cropper;
        const cropperModal = document.getElementById('cropper-modal');
        const cropperImage = document.getElementById('cropper-image');
        const cropCancel = document.getElementById('crop-cancel');
        const cropSave = document.getElementById("crop-save");
        if (btnChangePhoto && avatarInput && cropperModal) {
            btnChangePhoto.addEventListener("click", (e) => {
                e.preventDefault();
                avatarInput.click();
            });
            avatarInput.addEventListener("change", (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        cropperImage.src = event.target.result;
                        cropperModal.classList.remove("hidden");
                        if (cropper) cropper.destroy();
                        cropper = new Cropper(cropperImage, {
                            aspectRatio: 1,
                            viewMode: 1,
                            dragMode: "move",
                            guides: false,
                            center: true,
                            highlight: false,
                            cropBoxMovable: false,
                            cropBoxResizable: false,
                            toggleDragModeOnDblclick: false,
                            ready() {
                                // Add a rounded mask effect via CSS if needed, 
                                // though we already did that in style.css
                            }
                        });
                    };
                    reader.readAsDataURL(file);
                }
            });
            cropCancel.addEventListener('click', () => {
                cropperModal.classList.add('hidden');
                if (cropper) cropper.destroy();
            });
            cropSave.addEventListener('click', async () => {
                const canvas = cropper.getCroppedCanvas({
                    width: 300,
                    height: 300,
                    imageSmoothingEnabled: true,
                    imageSmoothingQuality: 'high',
                });
                const dataUrl = canvas.toDataURL('image/png');
                // 1. IMPROVED UX: Close modal and update UI IMMEDIATELY
                cropperModal.classList.add('hidden');
                if (cropper) cropper.destroy();
                avatarInput.value = '';
                const profileBtnImg = document.querySelector('.profile-btn img');
                if (profileBtnImg) {
                    profileBtnImg.src = dataUrl;
                }
                // Persist locally for instant feedback on next reload
                localStorage.setItem('ls_avatar_cache', dataUrl);
                // 2. Persist to Supabase in background
                try {
                    const sb = window.supabase;
                    if (!sb) return; // Exit silently if not ready
                    const { data: { session } } = await sb.auth.getSession();
                    if (!session) return;
                    const { error } = await sb.auth.updateUser({
                        data: { avatar_url: dataUrl }
                    });
                    if (error) {
                        console.warn('Background avatar sync failed:', error);
                    } else {
                        console.log('Avatar persisted successfully.');
                    }
                } catch (err) {
                    console.error('Background avatar sync error:', err);
                }
            });
        }
        // Change Name logic
        if (btnChangeName) {
            btnChangeName.addEventListener('click', async (e) => {
                e.preventDefault();
                const newName = prompt('Въведете вашето ново име:');
                if (newName && newName.trim()) {
                    const trimmedName = newName.trim();
                    const userInfo = document.getElementById('userInfo');
                    const oldText = userInfo ? userInfo.innerHTML : '';
                    // 1. IMPROVED UX: Update UI IMMEDIATELY
                    if (userInfo) {
                        // Estimate role for immediate feedback
                        const currentRole = oldText.includes('(') ? oldText.split('(')[1].split(')')[0] : '...';
                        userInfo.innerHTML = `${trimmedName} (${currentRole})`;
                    }
                    // 2. Persist to Supabase in background
                    try {
                        const sb = window.supabase;
                        if (!sb) return;
                        const { data: { session } } = await sb.auth.getSession();
                        if (!session) {
                            alert('Сесията е изтекла. Моля, влезте отново.');
                            return;
                        }
                        const { error } = await sb.auth.updateUser({
                            data: { full_name: trimmedName }
                        });
                        if (error) {
                            console.warn('Background name sync failed:', error);
                            // Revert UI if sync is critical or just log it
                        } else {
                            console.log('Name changed successfully in background.');
                        }
                    } catch (err) {
                        console.error('Background name sync error:', err);
                    }
                }
            });
        }
    }
}
/* --- RESTORED ROUTING AND INIT --- */
window.handleLogoClick = function (e) {
    if (e) e.preventDefault();
    if (window.userRole === 'admin') {
        navigate('index.html?view=courses');
    } else {
        navigate('index.html?view=home');
    }
};

window.navigate = function (url) {
    if (url.startsWith('index.html')) {
        const u = new URL(url, window.location.origin + window.location.pathname);
        history.pushState(null, '', url);
        handleRouting();
    } else {
        window.location.href = url;
    }
};

window.handleQuizExit = function (callback) {
    if (isQuizActive) {
        if (!confirm("Сигурни ли сте, че искате да напуснете теста? Прогресът ви ще бъде загубен.")) {
            return;
        }
    }
    if (window._quizTimerInterval) clearInterval(window._quizTimerInterval);
    if (window.activeTimerInterval) clearInterval(window.activeTimerInterval);
    if (typeof resetVariables === 'function') resetVariables();
    isQuizActive = false; // Reset state when exiting
    if (callback) callback();
};

window.logout = async function () {
    if (window.supabase) {
        try {
            await window.supabase.auth.signOut();
        } catch (e) { console.error('Signout failed', e) }
    }

    // Clear Supabase session from cache
    for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith('sb-')) {
            localStorage.removeItem(key);
        }
    }

    window.location.href = 'index.html';
};

window.initApp = async function () {
    if (isAppInitialized) return;
    isAppInitialized = true;

    const sb = window.supabase;
    if (sb && !window.supabaseOffline) {
        sb.auth.onAuthStateChange((event, session) => {
            updateNavbar(session);
        });
        try {
            const { data: { session } } = await sb.auth.getSession();
            updateNavbar(session);
        } catch (err) {
            console.error('Supabase session check failed:', err);
            updateNavbar(null);
        }
    } else {
        updateNavbar(null);
    }

    await handleRouting();

    // Initialize badge frame
    updateProfileBadgeFrame();

    const preloader = document.getElementById('app-preloader');
    if (preloader) {
        preloader.style.opacity = '0';
        setTimeout(() => preloader.style.display = 'none', 300);
    }
};

window.showBadgePopup = function (badges) {
    if (!badges || badges.length === 0) return;

    const badge = badges[0]; // Show first if multiple

    const overlay = document.createElement('div');
    overlay.className = 'badge-popup-overlay';

    overlay.innerHTML = `
        <div class="badge-popup-content">
            <div class="badge-popup-icon">${badge.icon_url || '🏆'}</div>
            <h2 class="badge-popup-title">Ново постижение!</h2>
            <h3 style="margin-top: 0; color: var(--primary); font-weight: 800;">${badge.name}</h3>
            <p class="badge-popup-desc">${badge.description}</p>
            <button class="badge-popup-btn">Чудесно!</button>
        </div>
    `;

    document.body.appendChild(overlay);

    // Fire confetti
    if (typeof confetti === 'function') {
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            zIndex: 10000
        });
    }

    const closePopup = () => {
        overlay.style.opacity = '0';
        overlay.style.transform = 'scale(1.1)';
        overlay.style.transition = 'all 0.3s ease';
        setTimeout(() => overlay.remove(), 300);
    };

    overlay.querySelector('.badge-popup-btn').addEventListener('click', closePopup);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closePopup();
    });
};

window.updateProfileBadgeFrame = async function () {
    const profileBtn = document.getElementById('profile-btn');
    if (!profileBtn) return;

    // Check global userRole
    if (window.userRole === 'admin') {
        profileBtn.removeAttribute('data-badge');
        return;
    }

    try {
        const sb = window.supabase;
        if (!sb) return;

        const { data: { session } } = await sb.auth.getSession();
        if (!session || !session.user) {
            profileBtn.removeAttribute('data-badge');
            return;
        }

        const userId = session.user.id;
        const resp = await fetch(`${API_URL}/users/${userId}/badges`);
        if (resp.ok) {
            const badges = await resp.json();
            if (badges && badges.length > 0) {
                // Latest badge (sorted by date)
                const latest = badges[0];
                profileBtn.setAttribute('data-badge', latest.badge_type);
            } else {
                profileBtn.removeAttribute('data-badge');
            }
        }
    } catch (e) {
        console.warn('Could not update badge frame:', e);
    }
};

window.handleRouting = async function () {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view') || 'home';
    const id = params.get('id');
    const subject = params.get('subject') || 'main';

    let session = null;
    if (window.supabase) {
        try {
            const { data } = await window.supabase.auth.getSession();
            session = data.session;
        } catch (e) { }
    }

    const grade = params.get('grade');

    if (view === 'courses') {
        typeof renderCoursesView === 'function' ? renderCoursesView(subject, grade) : showView('courses-view');
    } else if (view === 'course' && id) {
        typeof renderCourseDetailsView === 'function' ? renderCourseDetailsView(id) : showView('courses-view');
    } else if (view === 'quiz' && id) {
        if (!session) { navigate('auth.html?mode=login'); return; }
        typeof renderQuizView === 'function' ? renderQuizView(id) : showView('courses-view');
    } else if (view === 'results') {
        if (!session) { navigate('auth.html?mode=login'); return; }
        typeof renderQuizResultsView === 'function' ? renderQuizResultsView() : showView('courses-view');
    } else if (view === 'progress') {
        if (!session) { navigate('auth.html?mode=login'); return; }
        typeof renderProgressView === 'function' ? renderProgressView() : showView('progress-view');
    } else if (view === 'create') {
        if (!session) { navigate('auth.html?mode=login'); return; }
        typeof renderCreateView === 'function' ? renderCreateView() : showView('create-view');
    } else if (view === 'my-courses') {
        if (!session) { navigate('auth.html?mode=login'); return; }
        typeof renderMyCoursesView === 'function' ? renderMyCoursesView() : showView('create-view');
    } else if (view === 'dashboard') {
        if (!session) { navigate('auth.html?mode=login'); return; }
        typeof renderDashboardView === 'function' ? renderDashboardView() : showView('dashboard-view');
    } else if (view === 'admin-courses') {
        if (!session) { navigate('auth.html?mode=login'); return; }
        renderAdminCourses();
    } else if (view === 'admin') {
        if (!session) { navigate('auth.html?mode=login'); return; }
        renderAdminDashboard();
    } else {
        if (session) {
            typeof renderCoursesView === 'function' ? renderCoursesView('main') : showView('courses-view');
        } else {
            showView('guest-view');
        }
    }
};

window.updateNavbar = function (session) {
    const authBtn = document.getElementById('auth-buttons');
    const profileBtn = document.getElementById('user-profile');
    const progressNav = document.getElementById('nav-progress-li');
    const createNav = document.getElementById('nav-create');
    const info = document.getElementById('userInfo');

    if (session) {
        if (authBtn) authBtn.classList.add('hidden');
        if (profileBtn) profileBtn.classList.remove('hidden');

        // Custom Admin Link
        const adminLink = document.getElementById('nav-admin-li');

        let role = window.userRole || 'student';
        let name = "Потребител";

        if (session.user && session.user.user_metadata) {
            if (session.user.user_metadata.role) role = session.user.user_metadata.role;
            if (session.user.user_metadata.full_name) name = session.user.user_metadata.full_name;

            // Sync user to local API to ensure backend has up-to-date role/metadata
            try {
                fetch(`${API_URL}/sync-user`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id: session.user.id,
                        email: session.user.email,
                        full_name: session.user.user_metadata.full_name,
                        role: session.user.user_metadata.role,
                        school: session.user.user_metadata.school,
                        class_level: session.user.user_metadata.class_level,
                        class_section: session.user.user_metadata.class_section,
                        xp: session.user.user_metadata.xp || 0,
                        level: session.user.user_metadata.level || 1,
                        avatar_url: session.user.user_metadata.avatar_url
                    })
                }).catch(() => { });
            } catch (e) { }
        }
        window.userRole = role;

        if (progressNav) {
            if (role === 'admin') {
                progressNav.classList.add('hidden');
                if (adminLink) adminLink.classList.remove('hidden');
            } else {
                progressNav.classList.remove('hidden');
                if (adminLink) adminLink.classList.add('hidden');
            }
        }

        if (info) {
            const shortName = Math.min(name.length, 20) === name.length ? name : name.substring(0, 17) + '...';
            info.innerHTML = `${shortName} <span style="font-size:0.8em;color:#abc;">(${role === 'teacher' ? 'Учител' : (role === 'admin' ? 'Админ' : 'Ученик')})</span>`;
        }

        if (createNav && createNav.parentElement) {
            if (role === 'teacher' || role === 'admin') {
                createNav.parentElement.classList.remove('hidden');
            } else {
                createNav.parentElement.classList.add('hidden');
            }
        }
    } else {
        window.userRole = 'guest';
        if (authBtn) authBtn.classList.remove('hidden');
        if (profileBtn) profileBtn.classList.add('hidden');
        if (progressNav) progressNav.classList.add('hidden');
        if (createNav && createNav.parentElement) createNav.parentElement.classList.add('hidden');
    }
};

// Start
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    initProfileDropdown();
    // Define Navigation Elements
    const navCourses = document.getElementById('nav-courses');
    const navProgress = document.getElementById('nav-progress');
    const navAdmin = document.getElementById('nav-admin');
    const navCreate = document.getElementById('nav-create');
    const logoLink = document.querySelector('.logo');
    const navHome = document.querySelector('.nav-links a[href="index.html"]'); // If there is one
    // Navigation Listeners with Routing Integration
    if (navCourses) {
        navCourses.addEventListener('click', (e) => {
            e.preventDefault();
            handleQuizExit(() => navigate('index.html?view=courses'));
        });
    }
    if (navProgress) {
        navProgress.addEventListener('click', (e) => {
            e.preventDefault();
            handleQuizExit(() => navigate('index.html?view=progress'));
        });
    }
    if (navAdmin) {
        navAdmin.addEventListener('click', (e) => {
            e.preventDefault();
            handleQuizExit(() => navigate('index.html?view=dashboard'));
        });
    }
    if (navCreate) {
        navCreate.addEventListener('click', (e) => {
            e.preventDefault();
            handleQuizExit(() => navigate('index.html?view=create'));
        });
    }
    const handleHomeClick = (e) => {
        e.preventDefault();
        const targetView = (window.userRole === 'guest') ? 'index.html?view=home' : 'index.html?view=dashboard';
        handleQuizExit(() => navigate(targetView));
    };
    if (navHome) navHome.addEventListener('click', handleHomeClick);
    if (logoLink) logoLink.addEventListener('click', handleHomeClick);
});

/** --- DATABASE CONTENT EDITOR FUNCTIONS --- **/

window.visualManageDBTopics = async function (courseId, courseTitle) {
    const mainSection = document.getElementById('admin-main-section');
    mainSection.innerHTML = '<div class="loader-container"><div class="premium-loader"></div></div>';

    try {
        const [topicsResp, quizzesResp] = await Promise.all([
            fetch(`${API_URL}/course-topics/${courseId}`),
            fetch(`${API_URL}/quizzes/course/${courseId}`)
        ]);
        const topics = await topicsResp.json();
        const quizzes = await quizzesResp.json();

        mainSection.innerHTML = `
            <div class="back-btn" onclick="renderAdminCourses()">← Назад към курсовете</div>
            <div class="glass-card" style="padding: 2.5rem; border-radius: 24px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem;">
                    <div>
                        <h2 style="margin: 0; font-size: 1.75rem;">Теми за "${courseTitle}"</h2>
                        <p style="color: #64748b; margin: 0.5rem 0 0;">Управление на теми и тестове в базата данни</p>
                    </div>
                    <button type="button" class="btn btn-primary" onclick="addDBTopic('${courseId}', '${courseTitle.replace(/'/g, "\\'")}', event)">+ Нова Тема</button>
                </div>
                
                <div style="display: grid; gap: 1rem;">
                                ${topics.length === 0 ? `
                        <div style="text-align: center; padding: 3rem; background: #f8fafc; border-radius: 16px; border: 2px dashed #cbd5e1;">
                            <p style="color: #64748b;">Няма добавени теми за този курс.</p>
                        </div>
                    ` : topics.map((t, idx) => {
            const quiz = quizzes.find(q => (q.topic || '').trim() === (t.topic || '').trim());
            const quizId = quiz ? quiz.id : null;
            return `
                            <div class="topic-edit-row" style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 1.25rem 1.5rem; border-radius: 12px; display: flex; align-items: center; gap: 1.25rem;">
                                <div style="width: 32px; height: 32px; background: #3b82f6; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.9rem;">${idx + 1}</div>
                                <div style="flex-grow: 1;">
                                    <h4 style="margin: 0; font-size: 1.1rem; color: #1e293b;">${t.title || 'Без заглавие'}</h4>
                                    <p style="margin: 0; font-size: 0.85rem; color: #64748b;">${t.topic || ''}</p>
                                </div>
                                <div style="display: flex; gap: 0.75rem;">
                                    ${quizId ? `
                                        <button type="button" class="btn btn-outline btn-sm" onclick="visualManageDBQuestions('${quizId}', '${String(t.title || '').replace(/'/g, "\\'")}', '${courseId}', '${String(courseTitle || '').replace(/'/g, "\\'")}', event)">Въпроси</button>
                                    ` : `
                                        <button type="button" class="btn btn-outline btn-sm" style="color: #10b981; border-color: #bbf7d0;" onclick="createDBQuiz('${courseId}', '${String(t.title || '').replace(/'/g, "\\'")}', '${String(t.topic || '').replace(/'/g, "\\'")}', '${String(courseTitle || '').replace(/'/g, "\\'")}', event)">Създай Тест</button>
                                    `}
                                    <button type="button" class="btn btn-outline btn-sm" onclick="editDBTopic('${t.id}', '${courseId}', '${String(courseTitle || '').replace(/'/g, "\\'")}', '${String(t.title || '').replace(/'/g, "\\'")}', '${String(t.topic || '').replace(/'/g, "\\'")}', event)">Редактирай</button>
                                    <button type="button" class="btn btn-outline btn-sm" style="color: #ef4444; border-color: #fdbaba;" onclick="deleteDBTopic('${t.id}', '${courseId}', '${String(courseTitle || '').replace(/'/g, "\\'")}', event)">Изтрий</button>
                                </div>
                            </div>
                        `;
        }).join('')}
                </div>
            </div>
        `;
    } catch (err) {
        console.error('Error loading DB topics:', err);
    }
}

window.addDBTopic = async function (courseId, courseTitle, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    const title = prompt("Заглавие на темата:");
    if (!title) return;
    const topic = prompt("Кратко име на темата (Slug):", title.toLowerCase().replace(/[^а-яa-z0-9]/g, '-'));
    if (!topic) return;

    try {
        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id || JSON.parse(localStorage.getItem('ls_local_user') || '{}').id || '';

        const resp = await fetch(`${API_URL}/course-topics`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-user-id': currentUserId },
            body: JSON.stringify({ course_id: courseId, title, topic })
        });
        if (resp.ok) {
            visualManageDBTopics(courseId, courseTitle);
        }
    } catch (err) {
        console.error('Error adding DB topic:', err);
    }
}

window.editDBTopic = async function (id, courseId, courseTitle, oldTitle, oldTopic, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    const title = prompt("Ново заглавие на темата:", oldTitle);
    if (!title) return;
    const topic = prompt("Ново кратко име на темата:", oldTopic);
    if (!topic) return;

    try {
        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id || JSON.parse(localStorage.getItem('ls_local_user') || '{}').id || '';

        const resp = await fetch(`${API_URL}/course-topics/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'x-user-id': currentUserId },
            body: JSON.stringify({ title, topic })
        });
        if (resp.ok) {
            visualManageDBTopics(courseId, courseTitle);
        }
    } catch (err) {
        console.error('Error updating DB topic:', err);
    }
}

window.deleteDBTopic = async function (id, courseId, courseTitle, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    if (confirm("Сигурни ли сте, че искате да изтриете тази тема?")) {
        try {
            const sb = window.supabase;
            const { data: { session } } = await sb.auth.getSession();
            const currentUserId = session?.user?.id || JSON.parse(localStorage.getItem('ls_local_user') || '{}').id || '';

            const resp = await fetch(`${API_URL}/course-topics/${id}`, {
                method: 'DELETE',
                headers: { 'x-user-id': currentUserId }
            });
            if (resp.ok) {
                visualManageDBTopics(courseId, courseTitle);
            }
        } catch (err) {
            console.error('Error deleting DB topic:', err);
        }
    }
}

window.createDBQuiz = async function (courseId, title, topic, courseTitle, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    const quizId = `custom-${Date.now()}`;
    try {
        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id || JSON.parse(localStorage.getItem('ls_local_user') || '{}').id || '';

        const resp = await fetch(`${API_URL}/quizzes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-user-id': currentUserId },
            body: JSON.stringify({ id: quizId, course_id: courseId, title: `Тест: ${title}`, topic: topic })
        });
        if (resp.ok) {
            visualManageDBTopics(courseId, courseTitle);
        }
    } catch (err) {
        console.error('Error creating DB quiz:', err);
    }
}

window.visualManageDBQuestions = async function (quizId, topicTitle, courseId, courseTitle) {
    const mainSection = document.getElementById('admin-main-section');
    mainSection.innerHTML = '<div class="loader-container"><div class="premium-loader"></div></div>';

    try {
        const resp = await fetch(`${API_URL}/questions-by-quiz/${quizId}`);
        const questions = await resp.json();

        const qList = Array.isArray(questions) ? questions : [];

        mainSection.innerHTML = `
            <div class="back-btn" onclick="visualManageDBTopics('${courseId}', '${courseTitle.replace(/'/g, "\\'")}')">← Назад към темите</div>
            <div class="glass-card" style="padding: 2.5rem; border-radius: 24px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <div>
                        <h2 style="margin: 0; font-size: 1.75rem;">Въпроси за "${topicTitle}"</h2>
                        <p style="color: #64748b; margin: 0.5rem 0 0;">Курс: ${courseTitle} | Тест ID: ${quizId}</p>
                    </div>
                    <button type="button" class="btn btn-primary" onclick="addDBQuestion('${quizId}', '${topicTitle.replace(/'/g, "\\'")}', '${courseId}', '${courseTitle.replace(/'/g, "\\'")}', event)">+ Нов Въпрос</button>
                </div>
                
                <div id="db-questions-list" style="display: grid; gap: 1.5rem;">
                    ${qList.length === 0 ? `
                        <div style="text-align: center; padding: 3rem; background: #f8fafc; border-radius: 16px; border: 2px dashed #cbd5e1;">
                            <p style="color: #64748b;">Няма добавени въпроси за този тест.</p>
                        </div>
                    ` : qList.map((q, idx) => {
            let opts = q.options;
            if (typeof opts === 'string') {
                try { opts = JSON.parse(opts); } catch (e) { opts = []; }
            }
            if (!Array.isArray(opts)) opts = [];

            return `
                        <div class="question-edit-card" style="background: white; border: 1px solid #e2e8f0; border-radius: 16px; padding: 1.5rem; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                                <div style="display: flex; flex-direction: column;">
                                    <div style="font-weight: 800; color: #3b82f6;">Въпрос ${idx + 1}</div>
                                    <div style="font-size: 0.75rem; color: #64748b; font-weight: 600;">
                                        Трудност: ${q.difficulty === 3 ? '🔴 Трудно' : (q.difficulty === 2 ? '🟡 Средно' : '🟢 Лесно')}
                                    </div>
                                </div>
                                <div style="display: flex; gap: 0.5rem;">
                                    <button type="button" class="btn btn-outline btn-sm" onclick="editDBQuestion('${q.id}', '${quizId}', '${topicTitle.replace(/'/g, "\\'")}', '${courseId}', '${courseTitle.replace(/'/g, "\\'")}', event)">Редактирай</button>
                                    <button type="button" class="btn btn-outline btn-sm" style="color: #ef4444; border-color: #fdbaba;" onclick="deleteDBQuestion('${q.id}', '${quizId}', '${topicTitle.replace(/'/g, "\\'")}', '${courseId}', '${courseTitle.replace(/'/g, "\\'")}', event)">Изтрий</button>
                                </div>
                            </div>
                            <div style="font-size: 1.15rem; font-weight: 700; color: #1e293b; margin-bottom: 1rem;">${q.question_text || ''}</div>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
                                ${opts.map((opt, oIdx) => `
                                    <div style="padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.95rem; ${oIdx === q.correct_index ? 'background: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; font-weight: 600;' : 'background: #f8fafc; border: 1px solid #e2e8f0; color: #64748b;'}">
                                        ${String.fromCharCode(65 + oIdx)}: ${opt}
                                        ${oIdx === q.correct_index ? ' ✓' : ''}
                                    </div>
                                `).join('')}
                            </div>
                            ${q.explanation ? `<p style="margin-top: 1rem; font-size: 0.85rem; color: #64748b; font-style: italic; background: #f1f5f9; padding: 0.5rem 1rem; border-radius: 8px;">Обяснение: ${q.explanation}</p>` : ''}
                        </div>`;
        }).join('')}
                </div>
            </div>
        `;
    } catch (err) {
        console.error('Error loading DB questions:', err);
    }
}

window.addDBQuestion = async function (quizId, topicTitle, courseId, courseTitle, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    const text = prompt("Въведете въпроса:");
    if (!text) return;
    const optionsRaw = prompt("Въведете 4 отговора (разделени със запетая):");
    if (!optionsRaw) return;
    const options = optionsRaw.split(',').map(o => o.trim());
    const correct = parseInt(prompt("Индекс на верен отговор (0-3):", "0")) || 0;
    const difficulty = parseInt(prompt("Трудност (1=Лесно, 2=Средно, 3=Трудно):", "1")) || 1;
    const explanation = prompt("Обяснение (опционално):") || "";

    try {
        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id || JSON.parse(localStorage.getItem('ls_local_user') || '{}').id || '';

        const resp = await fetch(`${API_URL}/questions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-user-id': currentUserId },
            body: JSON.stringify({ quiz_id: quizId, question_text: text, options, correct_index: correct, explanation, points: 10, xp: 20, difficulty })
        });
        if (resp.ok) {
            visualManageDBQuestions(quizId, topicTitle, courseId, courseTitle);
        }
    } catch (err) {
        console.error('Error adding DB question:', err);
    }
}

window.editDBQuestion = async function (qId, quizId, topicTitle, courseId, courseTitle, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    try {
        // Fetch current question data to pre-fill prompts
        const qResp = await fetch(`${API_URL}/questions-by-quiz/${quizId}`);
        const questions = await qResp.json();
        const q = questions.find(item => String(item.id) === String(qId));

        if (!q) { alert("Въпросът не е намерен!"); return; }

        const text = prompt("Текст на въпроса:", q.question_text);
        if (text === null) return;

        let currentOpts = q.options;
        if (typeof currentOpts === 'string') {
            try { currentOpts = JSON.parse(currentOpts); } catch (e) { currentOpts = []; }
        }

        const optionsRaw = prompt("4 отговора (разделени със запетая):", currentOpts.join(', '));
        if (optionsRaw === null) return;
        const options = optionsRaw.split(',').map(o => o.trim());

        const correct = parseInt(prompt("Индекс на верен отговор (0-3):", q.correct_index)) || 0;
        const difficulty = parseInt(prompt("Трудност (1=Лесно, 2=Средно, 3=Трудно):", q.difficulty || 1)) || 1;
        const explanation = prompt("Обяснение:", q.explanation || "");

        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id || JSON.parse(localStorage.getItem('ls_local_user') || '{}').id || '';

        const resp = await fetch(`${API_URL}/questions/${qId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'x-user-id': currentUserId },
            body: JSON.stringify({ question_text: text, options, correct_index: correct, explanation, points: 10, xp: 20, difficulty })
        });
        if (resp.ok) {
            visualManageDBQuestions(quizId, topicTitle, courseId, courseTitle);
        }
    } catch (err) {
        console.error('Error updating DB question:', err);
    }
}

window.deleteDBQuestion = async function (qId, quizId, topicTitle, courseId, courseTitle, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    if (confirm("Сигурни ли сте, че искате да изтриете този въпрос?")) {
        try {
            const sb = window.supabase;
            const { data: { session } } = await sb.auth.getSession();
            const currentUserId = session?.user?.id || JSON.parse(localStorage.getItem('ls_local_user') || '{}').id || '';

            const resp = await fetch(`${API_URL}/questions/${qId}`, {
                method: 'DELETE',
                headers: { 'x-user-id': currentUserId }
            });
            if (resp.ok) {
                visualManageDBQuestions(quizId, topicTitle, courseId, courseTitle);
            }
        } catch (err) {
            console.error('Error deleting DB question:', err);
        }
    }
}

window.deleteUserAccount = async function (targetUserId, name) {
    if (!confirm(`Сигурни ли сте, че искате да изтриете профила на "${name}"? Това действие е необратимо.`)) return;

    try {
        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id;

        const resp = await fetch(`${API_URL}/users/${targetUserId}`, {
            method: 'DELETE',
            headers: { 'x-user-id': currentUserId }
        });

        if (resp.ok) {
            alert(`Профилът на "${name}" беше изтрит.`);
            renderProgressView(); // Refresh the list
        } else {
            const err = await resp.json();
            alert(`Грешка: ${err.error || 'Неуспешно изтриване'}`);
        }
    } catch (err) {
        console.error('Error deleting user:', err);
    }
}

window.deleteDBCourse = async function (courseId, title) {
    if (!confirm(`Сигурни ли сте, че искате да изтриете целия курс "${title}" и всички теми към него?`)) return;

    try {
        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id;

        const resp = await fetch(`${API_URL}/courses/${courseId}`, {
            method: 'DELETE',
            headers: { 'x-user-id': currentUserId }
        });

        if (resp.ok) {
            alert(`Курсът "${title}" беше изтрит.`);
            navigate('index.html?view=courses');
        } else {
            const err = await resp.json();
            alert(`Грешка: ${err.error || 'Неуспешно изтриване'}`);
        }
    } catch (err) {
        console.error('Error deleting course:', err);
    }
}

window.editDBCourse = async function (courseId, oldTitle) {
    const newTitle = prompt("Ново заглавие на курса:", oldTitle);
    if (!newTitle) return;

    try {
        const sb = window.supabase;
        const { data: { session } } = await sb.auth.getSession();
        const currentUserId = session?.user?.id;

        const resp = await fetch(`${API_URL}/courses/${courseId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-user-id': currentUserId
            },
            body: JSON.stringify({ title: newTitle })
        });

        if (resp.ok) {
            alert("Курсът беше обновен.");
            navigate('index.html?view=courses');
        } else {
            const err = await resp.json();
            alert(`Грешка: ${err.error || 'Неуспешна редакция'}`);
        }
    } catch (err) {
        console.error('Error editing course:', err);
    }
}
