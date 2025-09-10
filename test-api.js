const axios = require('axios');

const API_BASE = 'https://api.hibachi.xyz/api/v1';
const API_KEY = 'zoNds9Jcplv7ZxXCRDM6M9NP8ap9Cdt5-Pedz0RKpXM=';

async function testEndpoints() {
    try {
        console.log('Testing Hibachi API endpoints...');
        
        // Попробуем разные варианты endpoints
        const endpointsToTest = [
            '/market/exchange-info',
            '/market/ticker',
            '/account/balance',
            '/account/info',
            '/user/balance',
            '/user/assets',
            '/v1/account/balance',
            '/v1/user/balance'
        ];

        for (const endpoint of endpointsToTest) {
            try {
                const response = await axios.get(API_BASE + endpoint, {
                    headers: {
                        'Authorization': `Bearer ${API_KEY}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 5000
                });
                console.log(`✓ ${endpoint}: ${response.status}`);
                if (response.data) console.log('  Data:', Object.keys(response.data));
            } catch (error) {
                console.log(`✗ ${endpoint}: ${error.response?.status || error.code}`);
            }
            await new Promise(resolve => setTimeout(resolve, 1000)); // Задержка между запросами
        }

    } catch (error) {
        console.error('Test failed:', error.message);
    }
}

testEndpoints();