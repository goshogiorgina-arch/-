const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'assets', 'js', 'curriculum-data.js');
let content = fs.readFileSync(filePath, 'utf8');

// The file starts with "const curriculumData = {"
// We want to extract the object part.
const startMarker = 'const curriculumData = ';
const endMarker = '};';

const startIndex = content.indexOf(startMarker);
const endIndex = content.lastIndexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
    console.error('Markers not found');
    process.exit(1);
}

const objStr = content.substring(startIndex + startMarker.length, endIndex + 1);

// We can't easily eval it if it contains complex structures or non-JSON,
// but it looks like a standard JS object.
// Let's use a safer way: string replacement for the specific blocks.

const keysToRemove = [
    'Английски език',
    'Психология',
    'Изкуства и творчество',
    'Физическо възпитание и спорт'
];

let newContent = content;

keysToRemove.forEach(key => {
    // Regex to find "key": { ... }, including nested braces
    // This is tricky. Let's use a simpler approach: 
    // find the start of the key and the next key or end of object.
    
    const keyPattern = new RegExp(`\\s*"${key}":\\s*{`, 'g');
    let match;
    while ((match = keyPattern.exec(newContent)) !== null) {
        const start = match.index;
        // Find the matching closing brace
        let braceCount = 1;
        let end = -1;
        for (let i = match.index + match[0].length; i < newContent.length; i++) {
            if (newContent[i] === '{') braceCount++;
            if (newContent[i] === '}') braceCount--;
            if (braceCount === 0) {
                end = i + 1;
                break;
            }
        }
        
        if (end !== -1) {
            // Check for a trailing comma
            let finalEnd = end;
            if (newContent[end] === ',') {
                finalEnd = end + 1;
            }
            
            newContent = newContent.substring(0, start) + newContent.substring(finalEnd);
            // Reset regex search because string changed
            keyPattern.lastIndex = 0;
        }
    }
});

// Fix potential trailing commas before closing braces
newContent = newContent.replace(/,\s*}/g, '\n    }');

fs.writeFileSync(filePath, newContent, 'utf8');
console.log('Successfully removed categories and cleaned up curriculum-data.js');
