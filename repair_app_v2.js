const fs = require('fs');
const path = 'd:/DPlubcho/assets/js/app.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Fix missing '<' before closing tags
const tags = ['h1','h2','h3','h4','div','span','p','a','li','ul','ol','header','footer','section','article',
              'button','label','select','option','iframe','textarea','strong','br','i','b','u'];

tags.forEach(tag => {
    // Case 1: text/tag> -> text</tag>
    const regexClose = new RegExp('([^<])\\/(' + tag + ')>', 'gi');
    content = content.replace(regexClose, '$1</$2>');
    
    // Case 2: text tag> -> text<tag> (for opening tags that are missing <)
    const regexOpen = new RegExp('([^<\\w])(' + tag + '(\\s+[a-z-]+="[^"]*")*)>', 'gi');
    content = content.replace(regexOpen, (match, p1, p2) => {
        if (p1 === '<') return match;
        return p1 + '<' + p2 + '>';
    });
});

// 2. Fix boxShadow and other known broken strings
content = content.replace(/bo🔒hadow/g, 'boxShadow');
content = content.replace(/ккъм/g, 'към');
content = content.replace(/авaомаaи!ни/g, 'автоматични');
content = content.replace(/Резлaаaи/g, 'Резултати');
content = content.replace(/оa aе = aове/g, 'от тестове');
content = content.replace(/✓лагол/g, 'Глагол');
content = content.replace(/✓еомеaи/g, 'Геометрия');
content = content.replace(/1@0B=> :J >5B> B01;>/g, 'Обратно към таблото');
content = content.replace(/✓е ка пи заеждане/g, 'Грешка при зареждане');
content = content.replace(/к = а/g, 'курса');
content = content.replace(/те = aове/g, 'тестове');
content = content.replace(/aе = aове/g, 'тестове');
content = content.replace(/aе = a/g, 'тест');
content = content.replace(/Уок \/ xлан/g, 'Урок / План');
content = content.replace(/🔒 Уок/g, 'Урок');
content = content.replace(/ = ав` =  и/g, 'Завърши'); 
content = content.replace(/пе но/g, 'успешно');
content = content.replace(/✓зпа0ане/g, 'Изпращане');
content = content.replace(/нлиане/g, 'нулиране');
content = content.replace(/✓мейл`a/g, 'Имейлът');
content = content.replace(/изпаaен/g, 'изпратен');
content = content.replace(/✓ = ТР✓"Т"/g, 'ИЗТРИЕТЕ');
content = content.replace(/поaебиaел/g, 'потребител');
content = content.replace(/опеа и е/g, 'операция е');
content = content.replace(/необаaима/g, 'необратима');
content = content.replace(/Сигни ли  = aе/g, 'Сигурни ли сте');
content = content.replace(/✓е ка/g, 'Грешка');
content = content.replace(/✓ека/g, 'Грешка');
content = content.replace(/✓е /g, 'Гре');
content = content.replace(/✓/g, 'Г');

// Specific fixes for line 1028 etc
content = content.replace(/<div class="stat-card"> span class/g, '<div class="stat-card"><span class');
content = content.replace(/<div class="stat-card">  span class/g, '<div class="stat-card"><span class');

fs.writeFileSync(path, content, 'utf8');
console.log('Fixed app.js');
