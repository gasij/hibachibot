const { hibachi } = require('../config');

class ApiService {
    constructor() {
        console.log('⚠️  Running in FULL MOCK MODE - Using simulated data');
        this.mockData = this.generateMockData();
    }

    generateMockData() {
        return {
            exchangeInfo: {
                contracts: [
                    {
                        id: 1,
                        symbol: 'BTC/USDT',
                        name: 'Bitcoin',
                        underlyingDecimals: 8,
                        settlementDecimals: 6,
                        minQuantity: 0.001,
                        maxQuantity: 100,
                        pricePrecision: 2,
                        quantityPrecision: 6
                    },
                    {
                        id: 2,
                        symbol: 'ETH/USDT',
                        name: 'Ethereum',
                        underlyingDecimals: 8,
                        settlementDecimals: 6,
                        minQuantity: 0.01,
                        maxQuantity: 1000,
                        pricePrecision: 2,
                        quantityPrecision: 4
                    }
                ],
                servers: [{ url: 'wss://mock.hibachi.fi/ws' }],
                timezone: 'UTC',
                serverTime: Date.now()
            },
            ticker: {
                symbol: 'BTC/USDT',
                lastPrice: (35000 + (Math.random() - 0.5) * 2000).toFixed(2),
                openPrice: (34800).toFixed(2),
                highPrice: (35500).toFixed(2),
                lowPrice: (34500).toFixed(2),
                volume: (1250 + Math.random() * 500).toFixed(2),
                quoteVolume: (43750000 + Math.random() * 2000000).toFixed(2),
                priceChange: ((Math.random() - 0.5) * 500).toFixed(2),
                priceChangePercent: ((Math.random() - 0.5) * 3).toFixed(2),
                timestamp: Date.now()
            },
            balance: {
                total: { USDT: 2500.50, BTC: 0.052, ETH: 2.3 },
                free: { USDT: 1500.25, BTC: 0.032, ETH: 1.8 },
                used: { USDT: 1000.25, BTC: 0.02, ETH: 0.5 },
                timestamp: Date.now()
            }
        };
    }

    async getExchangeInfo() {
        await this.delay(800);
        console.log('📊 Mock exchange info loaded');
        return this.mockData.exchangeInfo;
    }

    async getTicker(symbol) {
        await this.delay(500);
        // Обновляем цену для реалистичности
        const currentPrice = parseFloat(this.mockData.ticker.lastPrice);
        const newPrice = currentPrice + (Math.random() - 0.5) * 100;
        this.mockData.ticker.lastPrice = newPrice.toFixed(2);
        this.mockData.ticker.timestamp = Date.now();
        
        console.log(`📈 Mock ticker for ${symbol}: $${this.mockData.ticker.lastPrice}`);
        return this.mockData.ticker;
    }

    async getBalance() {
        await this.delay(600);
        console.log('💰 Mock balance loaded');
        return this.mockData.balance;
    }

    async placeOrder(orderData) {
        await this.delay(1000);
        const side = orderData.side === 1 ? 'BUY' : 'SELL';
        const price = orderData.price / Math.pow(10, 6); // Конвертируем обратно
        
        console.log(`🔄 Mock ${side} order: ${orderData.quantity} BTC at $${price}`);
        
        return {
            id: 'mock_' + Date.now(),
            status: 'filled',
            symbol: 'BTC/USDT',
            side: side.toLowerCase(),
            price: price,
            quantity: orderData.quantity / Math.pow(10, 8), // Конвертируем обратно
            executedQty: orderData.quantity / Math.pow(10, 8),
            cummulativeQuoteQty: (orderData.quantity / Math.pow(10, 8)) * price,
            timestamp: new Date().toISOString(),
            clientOrderId: 'mock_client_' + Date.now()
        };
    }

    async getOpenOrders() {
        await this.delay(400);
        console.log('📋 Mock open orders: 0');
        return [];
    }

    async cancelOrder(orderId) {
        await this.delay(700);
        console.log(`❌ Mock order cancelled: ${orderId}`);
        return { 
            status: 'cancelled', 
            id: orderId,
            symbol: 'BTC/USDT',
            timestamp: new Date().toISOString()
        };
    }

    async testConnection() {
        await this.delay(300);
        console.log('✅ Mock connection test passed');
        return true;
    }

    async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

module.exports = new ApiService();