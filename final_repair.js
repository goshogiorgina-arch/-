const fs = require('fs');
const path = 'd:/DPlubcho/assets/js/app.js';
let content = fs.readFileSync(path, 'utf8');

// 1. Define lastViewId at the top if not present
if (!content.includes('let lastViewId')) {
    content = 'let lastViewId = null;\n' + content;
}

// 2. Fix the routing function name mismatch
content = content.replace(/renderCreateCourseView\(\)/g, 'renderCreateView()');

// 3. Fix the HTML tag corruption introduced by the faulty repair script
// Pattern: </<tag> -> </tag>
const tags = ['h1','h2','h3','h4','div','span','p','a','li','ul','ol','header','footer','section','article',
              'button','label','select','option','iframe','textarea','strong','br','i','b','u'];

tags.forEach(tag => {
    const corruptedRegex = new RegExp('<\\/\\s*<\\s*\\/\\s*' + tag + '>', 'gi'); // matches </</tag>? No.
    // Actually, looking at the code, it was </<div>.
    // So regex for </<tag>
    const regex = new RegExp('<\\/\\s*<\\s*' + tag + '>', 'gi');
    content = content.replace(regex, '</' + tag + '>');
});

// 4. Specifically fix lines like </<span> and </<div> that didn't match the general pattern if they are nested
content = content.replace(/<\/<span>/g, '</span>');
content = content.replace(/<\/<div>/g, '</div>');
content = content.replace(/<\/ <\/div>/g, '</div>');
content = content.replace(/<\/ <\/p>/g, '</p>');
content = content.replace(/<\/ <\/span>/g, '</span>');

// 5. Fix any missing opening brackets that might have been messed up
// My previous script did: return p1 + '<' + p2 + '>';
// If p1 was '/', it became '/<tag>'.
tags.forEach(tag => {
    const regex = new RegExp('\\/\\s*<' + tag, 'gi');
    content = content.replace(regex, '</' + tag);
});

// 6. Final cleanup of common artifacts
content = content.replace(/<\/ <\/p>/g, '</p>');
content = content.replace(/<\/ <\/div>/g, '</div>');
content = content.replace(/<\/ <\/span>/g, '</span>');

// 7. Fix the typo in updateNavbar identified manually
content = content.replace(/\(\)<\/<span>/g, ')</span>');

fs.writeFileSync(path, content, 'utf8');
console.log('Fixed app.js for real this time.');
