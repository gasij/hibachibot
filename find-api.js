const axios = require('axios');

const API_KEY = 'zoNds9Jcplv7ZxXCRDM6M9NP8ap9Cdt5-Pedz0RKpXM=';
const POSSIBLE_BASE_URLS = [
    'https://api.hibachi.xyz',
    'https://api.hibachi.fi',
    'https://api.hibachi.com',
    'https://hibachi-api.com',
    'https://api.hibachi-exchange.com',
    'https://api.hibachitrade.com'
];

const POSSIBLE_PATHS = [
    '/api/v1',
    '/api/v2',
    '/v1/api',
    '/v2/api',
    '/api',
    ''
];

async function findApi() {
    console.log('Searching for Hibachi API...');
    
    for (const baseUrl of POSSIBLE_BASE_URLS) {
        for (const path of POSSIBLE_PATHS) {
            const fullUrl = baseUrl + path;
            
            try {
                console.log(`Testing: ${fullUrl}/market/exchange-info`);
                
                const response = await axios.get(`${fullUrl}/market/exchange-info`, {
                    headers: {
                        'Authorization': `Bearer ${API_KEY}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 3000
                });
                
                console.log(`✅ FOUND WORKING API: ${fullUrl}`);
                console.log('Response status:', response.status);
                if (response.data) {
                    console.log('Available endpoints:', Object.keys(response.data));
                }
                return fullUrl;
                
            } catch (error) {
                if (error.response) {
                    // 401 означает что endpoint существует но нужна авторизация
                    if (error.response.status === 401) {
                        console.log(`✅ FOUND API (needs auth): ${fullUrl}`);
                        return fullUrl;
                    }
                    // 404 - endpoint не существует
                    console.log(`❌ ${fullUrl}: ${error.response.status}`);
                } else {
                    console.log(`❌ ${fullUrl}: ${error.code}`);
                }
            }
            
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }
    
    console.log('❌ No working API found. Checking documentation...');
    return null;
}

// Проверим также WebSocket
async function checkWebSocket() {
    const wsUrls = [
        'wss://api.hibachi.xyz/ws',
        'wss://api.hibachi.fi/ws',
        'wss://api.hibachi.com/ws'
    ];
    
    console.log('\nChecking WebSocket endpoints...');
    for (const wsUrl of wsUrls) {
        try {
            // Простая проверка DNS resolution
            const { hostname } = new URL(wsUrl);
            require('dns').lookup(hostname, (err) => {
                if (!err) console.log(`✅ WebSocket DNS resolved: ${wsUrl}`);
                else console.log(`❌ WebSocket DNS failed: ${wsUrl}`);
            });
        } catch (error) {
            console.log(`❌ Invalid WebSocket URL: ${wsUrl}`);
        }
    }
}

findApi().then(async (apiUrl) => {
    if (apiUrl) {
        console.log(`\n🎉 Use this base URL in config.js:`);
        console.log(`baseURL: '${apiUrl}'`);
    }
    await checkWebSocket();
});