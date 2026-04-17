const sqlite3 = require('sqlite3');
const fs = require('fs');
const path = require('path');

const db = new sqlite3.Database('D:/DPlubcho/antigravity.db');

db.all('SELECT id, subject, grade, title FROM courses ORDER BY grade ASC, subject ASC', [], (err, rows) => {
    if (err) {
        console.error(err);
        process.exit(1);
    }
    
    let md = "# Списък с ID-та на всички курсове\n\n";
    md += "| ID | Предмет (Subject) | Клас (Grade) | Заглавие на курса |\n";
    md += "|---|---|---|---|\n";
    
    rows.forEach(r => {
        md += `| **${r.id}** | ${r.subject} | ${r.grade} | ${r.title} |\n`;
    });
    
    const artifactPath = "C:/Users/lubcho/.gemini/antigravity/brain/6369642a-ef2e-4b26-bb93-13a3fa93e95a/course_ids.md";
    fs.writeFileSync(artifactPath, md, 'utf-8');
    
    console.log("Markdown table generated at: " + artifactPath);
});
