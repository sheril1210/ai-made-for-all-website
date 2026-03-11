import fs from 'fs';
import path from 'path';

const logFile = 'd:\\git\\ai-made-for-all\\actions-debug.txt';

export function debugLog(msg: string) {
    const line = `[${new Date().toISOString()}] ${msg}\n`;
    try {
        fs.appendFileSync(logFile, line);
    } catch (e) {
        // Fallback to console if file write fails
        console.error('Debug log fail:', e);
    }
    console.log(msg);
}
