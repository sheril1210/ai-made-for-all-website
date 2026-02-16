
// using global fetch

async function main() {
    try {
        const response = await fetch("http://localhost:3000/api/certificates/verify?number=AIFA-2026-E69D69C8");
        const data = await response.json();
        console.log(JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error:', error);
    }
}

main();
