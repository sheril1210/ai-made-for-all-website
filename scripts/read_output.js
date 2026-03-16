
const fs = require('fs');
const content = fs.readFileSync('d:\\git\\ai-made-for-all\\scripts\\output_all_courses.txt', 'utf16le');
const lines = content.split('\n');
let found = false;
for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('Fundamentals of AI')) {
        console.log('--- FOUND Fundamentals of AI ---');
        // Log few lines around it
        for (let j = Math.max(0, i - 10); j < Math.min(lines.length, i + 20); j++) {
            console.log(lines[j]);
        }
        found = true;
        break;
    }
}
if (!found) console.log('Fundamentals of AI not found in file');
