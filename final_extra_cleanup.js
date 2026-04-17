const fs = require('fs');
const path = require('path');

// 1. Clean curriculum-data.js
const curriculumPath = path.resolve(__dirname, 'assets/js/curriculum-data.js');
let curriculumContent = fs.readFileSync(curriculumPath, 'utf8');

// The file looks like: const curriculumData = { ... };
// We want to remove the top-level keys "Природни науки" and "Гражданско образование"
// Since it's a JS file, we'll use a safer approach: identify the keys and their blocks.

function removeKeyFromJsonLikeJs(content, keyToRemove) {
    // Regex to find the key and its entire object/array body
    // This assumes the key is at the top level of the object
    const escapedKey = keyToRemove.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\s*"${escapedKey}"\\s*:\\s*{`, 'g');
    
    let match;
    while ((match = regex.exec(content)) !== null) {
        let start = match.index;
        let braceCount = 1;
        let end = -1;
        for (let i = match.index + match[0].length; i < content.length; i++) {
            if (content[i] === '{') braceCount++;
            else if (content[i] === '}') braceCount--;
            
            if (braceCount === 0) {
                end = i + 1;
                break;
            }
        }
        
        if (end !== -1) {
            let chunkToRemove = content.substring(start, end);
            // Also try to remove trailing comma if it exists
            let remaining = content.substring(end);
            if (remaining.trim().startsWith(',')) {
                const commaIndex = remaining.indexOf(',');
                end += commaIndex + 1;
            }
            // Or leading comma
            let prev = content.substring(0, start).trim();
            if (prev.endsWith(',')) {
                const lastComma = content.substring(0, start).lastIndexOf(',');
                start = lastComma;
            }
            
            content = content.substring(0, start) + content.substring(end);
            regex.lastIndex = 0; // Reset search since content changed
        }
    }
    return content;
}

console.log('Cleaning curriculum-data.js...');
curriculumContent = removeKeyFromJsonLikeJs(curriculumContent, 'Природни науки');
curriculumContent = removeKeyFromJsonLikeJs(curriculumContent, 'Гражданско образование');
fs.writeFileSync(curriculumPath, curriculumContent);
console.log('Cleaned curriculum-data.js');

// 2. Clean quizzes.js
const quizzesPath = path.resolve(__dirname, 'assets/js/quizzes.js');
let quizzesContent = fs.readFileSync(quizzesPath, 'utf8');

function removeQuizzesByCourse(content) {
    // Quizzes look like: 'quiz-id': { course: "Course Name", ... }
    // We want to remove any quiz where course is "Природни науки" or "Гражданско образование"
    
    const subjectsToRemove = ["Природни науки", "Гражданско образование"];
    
    subjectsToRemove.forEach(subj => {
        // Regex to find any key whose body includes course: "Subject"
        // This is a bit tricky with multiline JS objects.
        // We'll look for blocks that contain the subject string.
        
        const lines = content.split('\n');
        let newLines = [];
        let inObject = false;
        let objectLines = [];
        let shouldRemoveObject = false;
        let braceLevel = 0;
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            
            if (line.includes("'") && line.includes(":") && line.trim().endsWith("{") && braceLevel === 1) {
                // Potential start of a quiz object (top level of window.allQuizzes)
                inObject = true;
                objectLines = [line];
                shouldRemoveObject = false;
                braceLevel++;
                continue;
            }
            
            if (inObject) {
                objectLines.push(line);
                if (line.includes(`course: "${subj}"`) || line.includes(`course: '${subj}'`)) {
                    shouldRemoveObject = true;
                }
                
                // Track braces
                const openCount = (line.match(/{/g) || []).length;
                const closeCount = (line.match(/}/g) || []).length;
                braceLevel += openCount - closeCount;
                
                if (braceLevel === 1) {
                    // End of object
                    if (!shouldRemoveObject) {
                        newLines.push(...objectLines);
                    } else {
                        console.log(`Removed quiz block for ${subj}`);
                    }
                    inObject = false;
                    objectLines = [];
                }
            } else {
                newLines.push(line);
                const openCount = (line.match(/{/g) || []).length;
                const closeCount = (line.match(/}/g) || []).length;
                braceLevel += openCount - closeCount;
            }
        }
        content = newLines.join('\n');
    });
    return content;
}

console.log('Cleaning quizzes.js...');
quizzesContent = removeQuizzesByCourse(quizzesContent);
fs.writeFileSync(quizzesPath, quizzesContent);
console.log('Cleaned quizzes.js');
