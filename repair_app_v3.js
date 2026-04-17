const fs = require('fs');
const path = 'd:/DPlubcho/assets/js/app.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Fix Mojibake (Cyrillic corruption)
const replacements = [
    { from: /ð×ð▒ÐÇð░Ðéð¢ð¥ ð║Ðèð╝ ÐéðÁð╝ð©ÐéðÁ/g, to: 'Обратно към темите' },
    { from: /ðØð░ðÀð░ð┤ ð║Ðèð╝ ð┐ÐÇðÁð┤ð╝ðÁÐéð©ÐéðÁ/g, to: 'Назад към предметите' },
    { from: /ðÜÐâÐÇÐüÐèÐé ð¢ðÁ ðÁ ð¢ð░ð╝ðÁÐÇðÁð¢/g, to: 'Курсът не е намерен' },
    { from: /ðÆð║ð╗ÐÄÐçð▓ð░ ÐâÐÇð¥ð║ ð© ÐéðÁÐüÐé/g, to: 'Включва урок и тест' },
    { from: /ðúÐÇð¥ð║/g, to: 'Урок' },
    { from: /ð┐ÐÇðÁð┤ð© ÐâÐÇð¥ð║ð░/g, to: 'преди урока' },
    { from: /ðùð░ð┐ð¥Ðçð¢ð© ÐéðÁÐüÐéð░/g, to: 'Започни теста' },
    { from: /ðØð░ðÀð░ð┤ ð║Ðèð╝ ð║ð╗ð░Ðüð¥ð▓ðÁÐéðÁ/g, to: 'Назад към класовете' },
    { from: /ðíÐèðÀð┤ð░ð╣ ð▒ðÁðÀð┐ð╗ð░ÐéðÁð¢ ð░ð║ð░Ðâð¢Ðé/g, to: 'Създай безплатен акаунт' },
    { from: /ðÆðÁÐçðÁ ð©ð╝ð░ÐéðÁ ð░ð║ð░Ðâð¢Ðé/g, to: 'Вече имате акаунт' },
    { from: /ðÆð╗ðÁðÀÐéðÁ ÐüðÁð│ð░/g, to: 'Влезте сега' },
    { from: /ðÿð╝ð░ÐéðÁ ðÀð░ð┐ð¥Ðçð¢ð░Ðé ÐéðÁÐüÐé/g, to: 'Имате започнат тест' },
    { from: /ðùð░ð┐ð¥Ðçð▓ð░ð¢ðÁ ð¢ð░ ð¢ð¥ð▓ ÐëðÁ ð©ðÀÐéÐÇð©ðÁ ð┐ÐÇð¥ð│ÐÇðÁÐüð░/g, to: 'Започване на нов ще изтрие прогреса' },
    { from: /ðƒÐÇð¥ð┤Ðèð╗ðÂð░ð▓ð░ð¢ðÁ/g, to: 'Продължаване' },
    { from: /ð×ð▒Ðëð©/g, to: 'Общи' },
    { from: /ðùð░ð▓ÐèÐÇÐêð© ÐéðÁÐüÐéð░/g, to: 'Завърши теста' },
    { from: /ðíð╗ðÁð┤ð▓ð░Ðë ð▓ÐèÐ┐ÐÇð¥Ðü/g, to: 'Следващ въпрос' },
    { from: /ðóð▓ð¥ÐÅÐé ð¥Ðéð│ð¥ð▓ð¥ÐÇ/g, to: 'Твоят отговор' },
    { from: /ð┐ÐÇð░ðÀð¢ð¥/g, to: 'празно' },
    { from: /ðƒÐÇð░ð▓ð©ð╗ðÁð¢ ð¥Ðéð│ð¥ð▓ð¥ÐÇ/g, to: 'Правилен отговор' },
    { from: /ðÜð╗ð░Ðü/g, to: 'Клас' },
    { from: /ðíÐÇðÁð┤ðÁð¢ ÐâÐüð┐ðÁÐà/g, to: 'Среден успех' },
    { from: /ðƒÐÇð¥ð│ÐÇðÁÐü ð¢ð░ ÐâÐçðÁð¢ð©ð║ð░/g, to: 'Прогрес на ученика' },
    { from: /ð£ð¥ÐÅÐé ðƒÐÇð¥ð│ÐÇðÁÐü/g, to: 'Моят Прогрес' },
    { from: /ðƒÐÇðÁð│ð╗ðÁð┤ ð¢ð░ ð┐ð¥ÐüÐéð©ðÂðÁð¢ð©ÐÅÐéð░ ð¢ð░/g, to: 'Преглед на постиженията на' },
    { from: /ðöð¥ð▒ÐÇðÁ ð┤ð¥Ðêð╗ð© ð¥ð▒ÐÇð░Ðéð¢ð¥/g, to: 'Добре дошли обратно' },
    { from: /ð┐ð¥ÐéÐÇðÁð▒ð©ÐéðÁð╗/g, to: 'потребител' },
    { from: /ð×ð▒Ðë ÐâÐüð┐ðÁÐà/g, to: 'Общ успех' },
    { from: /ð¥ÐåðÁð¢ð║ð©/g, to: 'оценки' },
    { from: /ðÆð©ðÂ ð▓Ðüð©Ðçð║ð©/g, to: 'Виж всички' },
    { from: /ðöð¥ð▒ð░ð▓ð©/g, to: 'Добави' },
    { from: /1-ð▓ð© ÐüÐÇð¥ð║/g, to: '1-ви срок' },
    { from: /2-ÐÇð© ÐüÐÇð¥ð║/g, to: '2-ри срок' },
    { from: /ðôð¥ð┤ð©Ðêð¢ð░/g, to: 'Годишна' },
    { from: /ðóðÁÐüÐé/g, to: 'Тест' },
    { from: /ðƒÐÇð¥ð┤Ðèð╗ðÂð©/g, to: 'Продължи' },
    { from: /ðíÐèðÀð┤ð░ð╣ ð┐ÐèÐÇÐ▓ð©ÐÅ Ðüð© ð║ÐâÐÇÐü/g, to: 'Създай първия си курс' },
    { from: /ðíð©ð│ÐâÐÇð¢ð© ð╗ð© ÐüÐéðÁ/g, to: 'Сигурни ли сте' },
    { from: /ð┤ð░ ð©ðÀÐéÐÇð©ðÁÐéðÁ/g, to: 'да изтриете' },
    { from: /ðÿðÀÐéÐÇð©ð▓ð░ð¢ðÁÐéð¥ ðÁ ð¢ðÁð¥ð▒ÐÇð░Ðéð©ð╝ð¥/g, to: 'Изтриването е необратимо' },
    { from: /ð×ð¢ð╗ð░ð╣ð¢/g, to: 'Онлайн' },
    { from: /ðƒð¥Ðüð╗ðÁð┤ð¢ð¥/g, to: 'Последно' },
    { from: /ðØð©ð║ð¥ð│ð░/g, to: 'Никога' },
    { from: /ð¥Ðäð©Ðåð©ð░ð╗ð¢ð░ ð¥ÐåðÁð¢ð║ð░/g, to: 'официална оценка' },
    { from: /ð©Ðüð║ð░ÐéðÁ ð┤ð░ ð¢ð░ð┐ÐâÐüð¢ðÁÐéðÁ ÐéðÁÐüÐéð░/g, to: 'искате да напуснете теста' },
    { from: /ðƒÐÇð¥ð│ÐÇðÁÐüÐèÐé ð▓ð© ÐëðÁ ð▒Ðèð┤ðÁ ðÀð░ð│Ðâð▒ðÁð¢/g, to: 'Прогресът ви ще бъде загубен' },
    { from: /ðúÐçð©ÐéðÁð╗/g, to: 'Учител' },
    { from: /ðÉð┤ð╝ð©ð¢/g, to: 'Админ' },
    { from: /ðúÐçðÁð¢ð©ð║/g, to: 'Ученик' },
    { from: /ðóðÁð╝ð░/g, to: 'Тема' },
    { from: /ð×ÐåðÁð¢ð║ð░/g, to: 'Оценка' },
    { from: /ðóð¥Ðçð║ð©/g, to: 'Точки' },
    { from: /ÔåÉ/g, to: '←' },
    { from: /Ô£ô/g, to: '✓' },
    { from: /Ô£ò/g, to: '✕' }
];

replacements.forEach(r => {
    content = content.replace(r.from, r.to);
});

// 2. Restore broken admin logic around line 2240
const brokenStart = '<div class="user-status ${statusClass}">';
const brokenEnd = 'window.deleteManualGrade = async function (gradeId, userId, name) {';

const restoredPart = `
                                        <div class="status-dot"></div> \${statusText}
                                    </div>
                                </div>
                                <span id ="u-email-\${u.id}" style="color: var(--text-muted);">\${u.email}</span>
                                <div style="margin-top: 0.75rem;">
                                    <span class="badge" style="background: #e0f2fe; color: #0369a1;">Роля: \${getRoleName(u.role)}</span>
                                    <span class="badge" style="background: #f0fdf4; color: #166534; margin-left: 0.5rem;">XP: \${u.xp || 0}</span>
                                </div>
                            </div>
                            <div class="admin-actions" style="margin-top: 1rem; width: 100%; justify-content: flex-end;">
                                <button class="btn btn-outline btn-sm" onclick="editAdminUser('\${u.id}')">Промяна на данни</button>
                                <button class="btn btn-primary btn-sm" onclick="viewUserHistory('\${u.id}', '\${safeName}')">Управление на оценки</button>
                                <button class="btn btn-outline btn-sm" style="color: #6366f1; border-color: #6366f1;" onclick="resetAdminPassword('\${safeEmail}')">Нулирай Паролата</button>
                                <button class="btn btn-danger btn-sm" onclick="deleteAdminUser('\${u.id}', '\${safeName}')">Изтрий</button>
                            </div>
                        </div>
                    \`;
        }).join('')}
            </div>
        \`;
    } catch (err) {
        console.error('Error fetching users:', err);
        mainSection.innerHTML = \`
            <div class="alert danger">
                <h3>Грешка при зареждане</h3>
                <p>\${err.message}</p>
                <button class="btn btn-outline btn-sm" onclick="renderAdminUsers()" style="margin-top: 1rem;">Опитай отново</button>
            </div>
        \`;
    }
}
window.deleteAdminUser = async function (userId, name) {
    if (confirm(\`Сигурни ли сте, че искате да ИЗТРИЕТЕ потребител \${name}? Тази операция е необратима!\`)) {
        try {
            const resp = await fetch(\`\${API_URL}/users/\${userId}\`, { method: 'DELETE' });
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
    if (confirm(\`Изпращане на имейл за нулиране на паролата на \${email}?\`)) {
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
    const nameEl = document.getElementById(\`u-name-\${userId}\`);
    const emailEl = document.getElementById(\`u-email-\${userId}\`);
    const newName = prompt('Ново име:', nameEl.innerText);
    const newEmail = prompt('Нов имейл:', emailEl.innerText);
    const newRole = prompt('Нова роля (student, teacher, admin):');
    if (newName && newEmail && newRole) {
        try {
            const resp = await fetch(\`\${API_URL}/users/\${userId}\`, {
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
    mainSection.innerHTML = \`
        <div class="back-btn" onclick="renderAdminUsers()">← Назад към потребителите</div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; background: white; padding: 1.5rem; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
            <div>
                <p style="margin: 0; font-size: 0.9rem; color: #64748b;">Управление на оценки за:</p>
                <h2 style="margin:0; font-size: 1.75rem;">\${name}</h2>
            </div>
            <div id="user-total-success" style="text-align: right;">
                <p style="margin: 0; font-size: 0.85rem; color: #64748b; font-weight: 600;">Общ Успех</p>
                <div style="font-size: 2.25rem; font-weight: 900; color: #3b82f6;">--</div>
            </div>
        </div>
        <div id="user-history-entries"></div>
    \`;
    try {
        const [hResp, gResp] = await Promise.all([
            fetch(\`\${API_URL}/history/\${userId}\`),
            fetch(\`\${API_URL}/grades/\${userId}\`)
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
        historyContainer.innerHTML = \`
            <div style="margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center;">
                <h3 style="margin:0;">Списък с оценки (\${count})</h3>
                <button class="btn btn-primary btn-sm" onclick="addAdminGrade('\${userId}', '\${name}')">+ Добави Ръчна Оценка</button>
            </div>
            <div class="history-list">
                \${manualGrades.length > 0 ? \`
                    <div style="margin-bottom: 1rem; padding: 0.5rem; background: #f1f5f9; border-radius: 8px; font-weight: 700; font-size: 0.9rem; color: #475569;">Официални оценки (ръчно вписани)</div>
                    \${manualGrades.map(g => \`
                        <div class="history-item" style="border-left: 4px solid #3b82f6;">
                            <div class="history-info">
                                <h3>\${g.subject || 'Обща'}</h3>
                                <span>Преподавател: \${g.teacher_name || 'Преподавател'}</span>
                                <span style="font-size: 0.75rem;">ID: MG-\${g.id} | \${new Date(g.created_at.replace(' ', 'T')).toLocaleString('bg-BG')}</span>
                                \${g.comment ? \\\`<p style="font-style: italic; color: #64748b; margin-top: 0.5rem; font-size: 0.85rem;">"\\\${g.comment}"</p>\\\` : ''}
                            </div>
                            <div class="history-stats">
                                <span class="history-grade" style="color: \\\${getGradeColor(g.grade)}">\\\${g.grade}</span>
                            </div>
                            <div class="admin-actions">
                                <button class="btn btn-danger btn-sm" onclick="deleteManualGrade('\\\${g.id}', '\\\${userId}', '\\\${name}')">Изтрий</button>
                            </div>
                        </div>
                    \`).join('')}
                \` : ''}
            </div>
        \`;
    } catch (err) {
        console.error('Error fetching user history:', err);
    }
}
`;

const startIndex = content.indexOf(brokenStart);
const endIndex = content.indexOf(brokenEnd);

if (startIndex !== -1 && endIndex !== -1) {
    const fullStart = startIndex + brokenStart.length;
    content = content.substring(0, fullStart) + restoredPart + content.substring(endIndex);
    console.log('Restored admin section.');
} else {
    console.error('Could not find marker for admin section restoration.', startIndex, endIndex);
}

// 3. Fix the double-space in API URL concatenations like "${ API_URL } /"
content = content.replace(/\$\{ API_URL \} \//g, '${API_URL}/');
content = content.replace(/\$\{ API_URL \}\//g, '${API_URL}/');
content = content.replace(/\$\{ API_URL \} /g, '${API_URL}');

fs.writeFileSync(path, content, 'utf8');
console.log('Finished repair.');
