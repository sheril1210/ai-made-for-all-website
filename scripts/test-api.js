const fetch = require('node-fetch');

async function testAPI() {
    const token = '0bf49aef-d415-4cb1-98c5-183985beb13f';
    const url = `http://localhost:3000/api/parental-consent/verify?token=${token}`;

    console.log('Testing API endpoint:', url);

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log('\nResponse status:', response.status);
        console.log('Response data:', JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error:', error.message);
    }
}

testAPI();
