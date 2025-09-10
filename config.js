const config = {
    hibachi: {
        apiKey: 'zoNds9Jcplv7ZxXCRDM6M9NP8ap9Cdt5-Pedz0RKpXM=',
        secretKey: '0w05WEIEV15xFT1yH+W5mXXMr9bSWOtRkm9U5gUJ7Rw=', // ЗАМЕНИТЕ на реальный секретный ключ
        accountId: '14506'
    },
    endpoints: {
        base: 'https://hibachifinance.com/api/v1',
        ws: 'wss://hibachifinance.com/ws'
    },
    strategy: {
        symbol: 'BTC/USDT',
        quantity: 0.001,
        fastMA: 5,
        slowMA: 10,
        tradeAmount: 5 // Сумма в долларах для покупки
    },
    settings: {
        mockMode: true,
        checkInterval: 1000 // Проверка каждую секунду
    }
};

module.exports = config;