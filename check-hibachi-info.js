// check-hibachi-info.js
const axios = require('axios');

async function checkHibachiInfo() {
    console.log('🔍 Searching for Hibachi information...');
    
    // Проверим основной сайт
    try {
        const response = await axios.get('https://www.hibachi.fi', {
            timeout: 5000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
        console.log('✅ Hibachi website is accessible');
        
        // Попробуем найти API ссылки в HTML
        const html = response.data;
        const apiLinks = html.match(/https?:\/\/[^"']*api[^"']*/gi) || [];
        console.log('Found API links in HTML:', apiLinks.slice(0, 3));
        
    } catch (error) {
        console.log('❌ Hibachi website not accessible:', error.code);
    }

    // Проверим альтернативные домены
    const domains = [
        'https://hibachi.exchange',
        'https://hibachifinance.com',
        'https://app.hibachi.fi',
        'https://trade.hibachi.fi'
    ];

    for (const domain of domains) {
        try {
            await axios.get(domain, { timeout: 3000 });
            console.log(`✅ Domain accessible: ${domain}`);
        } catch (error) {
            console.log(`❌ Domain not accessible: ${domain} (${error.code})`);
        }
    }
}

checkHibachiInfo();