const axios = require('axios');
const https = require('https');

// Создаем axios instance с отключенной проверкой SSL (на случай самоподписанных сертификатов)
const apiTester = axios.create({
    httpsAgent: new https.Agent({  
        rejectUnauthorized: false
    }),
    timeout: 5000,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
});

async function exploreHibachi() {
    const baseDomain = 'https://hibachifinance.com';
    console.log(`🔍 Exploring ${baseDomain}...`);

    // Проверим основные пути API
    const apiPaths = [
        '/api/v1',
        '/api/v2', 
        '/v1/api',
        '/v2/api',
        '/api',
        '/graphql',
        '/rpc',
        '/rest',
        '/v1',
        '/v2'
    ];

    // Проверим основные endpoints
    const endpointsToTest = [
        '/market/exchange-info',
        '/market/ticker',
        '/account/balance',
        '/user/balance',
        '/auth/status',
        '/health',
        '/status',
        '/info',
        '/ping'
    ];

    console.log('\n1. Testing API paths...');
    for (const path of apiPaths) {
        const url = baseDomain + path;
        try {
            const response = await apiTester.get(url);
            console.log(`✅ ${path}: ${response.status}`);
            if (response.headers['content-type']?.includes('json')) {
                console.log(`   Content: ${JSON.stringify(response.data).substring(0, 100)}...`);
            }
        } catch (error) {
            if (error.response) {
                console.log(`❌ ${path}: ${error.response.status}`);
            } else {
                console.log(`❌ ${path}: ${error.code}`);
            }
        }
        await new Promise(resolve => setTimeout(resolve, 300));
    }

    console.log('\n2. Testing specific endpoints...');
    for (const endpoint of endpointsToTest) {
        // Тестируем на разных путях
        const testUrls = [
            baseDomain + '/api/v1' + endpoint,
            baseDomain + '/api' + endpoint,
            baseDomain + '/v1' + endpoint,
            baseDomain + endpoint
        ];

        for (const url of testUrls) {
            try {
                const response = await apiTester.get(url);
                console.log(`✅ ${url}: ${response.status}`);
                if (response.data && typeof response.data === 'object') {
                    console.log(`   Keys: ${Object.keys(response.data).join(', ')}`);
                }
                break; // Если нашли работающий, переходим к следующему endpoint
            } catch (error) {
                // Пропускаем ошибки
            }
        }
    }

    console.log('\n3. Checking website content...');
    try {
        const response = await apiTester.get(baseDomain);
        const html = response.data;
        
        // Ищем API ссылки в HTML
        const apiLinks = html.match(/https?:\/\/[^"']*api[^"']*/gi) || [];
        console.log('Found API links:', apiLinks.slice(0, 5));
        
        // Ищем JavaScript файлы с API конфигурацией
        const jsFiles = html.match(/src="([^"]*\.js)"/gi) || [];
        console.log('JS files:', jsFiles.slice(0, 3));
        
    } catch (error) {
        console.log('Website content error:', error.code);
    }
}

exploreHibachi();