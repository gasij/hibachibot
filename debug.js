const axios = require('axios');
const { hibachi } = require('./config');

async function debugAPI() {
    console.log('🔍 Debugging API responses...');
    
    const testEndpoints = [
        '/market/exchange-info',
        '/account/balance',
        '/health',
        '/ping'
    ];

    for (const endpoint of testEndpoints) {
        try {
            console.log(`\nTesting: ${endpoint}`);
            const response = await axios.get(`https://hibachifinance.com/api/v1${endpoint}`, {
                headers: {
                    'Authorization': `Bearer ${hibachi.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 5000
            });

            console.log(`Status: ${response.status}`);
            console.log(`Content-Type: ${response.headers['content-type']}`);
            
            if (response.headers['content-type']?.includes('html')) {
                console.log('❌ HTML response instead of JSON');
                console.log('Response snippet:', response.data.substring(0, 200));
            } else if (typeof response.data === 'object') {
                console.log('✅ JSON response');
                console.log('Response keys:', Object.keys(response.data));
            } else {
                console.log('Response:', typeof response.data, response.data);
            }

        } catch (error) {
            console.log(`❌ Error: ${error.response?.status || error.code}`);
            if (error.response) {
                console.log('Headers:', error.response.headers);
                if (error.response.data && typeof error.response.data === 'string') {
                    console.log('Response snippet:', error.response.data.substring(0, 200));
                }
            }
        }
        
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
}

debugAPI();