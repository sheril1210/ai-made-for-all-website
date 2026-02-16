
const fs = require('fs');

async function test() {
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388';
    const url = `http://localhost:3000/api/debug/check-history?userId=${userId}&sort=newest`;

    try {
        const res = await fetch(url);
        console.log('Status:', res.status);
        if (res.ok) {
            const data = await res.json();
            fs.writeFileSync('debug-output.json', JSON.stringify(data, null, 2));
            console.log('Output written to debug-output.json');
        } else {
            const text = await res.text();
            console.log('Error:', text);
        }
    } catch (e) {
        console.error('Fetch error:', e);
    }
}

test();
