
import * as fs from 'fs';

async function main() {
    // Read the original sheril data (UTF-16LE from git show > tmp)
    const raw = fs.readFileSync('tmp/sheril_debug_data.json', 'utf16le');
    const clean = raw.replace(/^\uFEFF/, '');
    const data = JSON.parse(clean);
    
    const mapping: Record<string, string> = {};
    data.courses.forEach((c: any) => {
        mapping[c.id] = c.title;
    });
    
    // Write out a clean UTF-8 mapping file
    fs.writeFileSync('tmp/id_mapping.json', JSON.stringify(mapping, null, 2), 'utf8');
    console.log('✅ Mapping saved to tmp/id_mapping.json (UTF-8)');
}

main();
