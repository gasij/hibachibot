const config = {
    hibachi: {
        apiKey: 'YOUR_API_KEY_HERE',
        secretKey: 'YOUR_SECRET_KEY_HERE',
        accountId: 'YOUR_ACCOUNT_ID_HERE',
        publicKey: 'YOUR_PUBLIC_KEY_HERE'
    },
    endpoints: {
        base: 'https://api.hibachi.xyz',
        ws: 'wss://api.hibachi.xyz/ws'
    },
    // Настройки стратегии
    strategy: {
        symbol: 'BTC/USDT-P',
        contractId: 2, // Получить из /market/exchange-info
        quantity: 0.001,
        fastMA: 50,
        slowMA: 200
    }
};

module.exports = config;