const apiService = require('../services/api');
const { strategy } = require('../config');

class MAStrategy {
    constructor() {
        this.priceHistory = [];
        this.position = null;
    }

    async execute() {
        try {
            // Получаем текущую цену
            const ticker = await apiService.getTicker(strategy.symbol);
            const currentPrice = parseFloat(ticker.lastPrice);
            
            // Добавляем цену в историю
            this.priceHistory.push(currentPrice);
            
            // Поддерживаем нужную длину истории
            if (this.priceHistory.length > strategy.slowMA) {
                this.priceHistory = this.priceHistory.slice(-strategy.slowMA);
            }

            if (this.priceHistory.length >= strategy.slowMA) {
                const fastMA = this.calculateMA(strategy.fastMA);
                const slowMA = this.calculateMA(strategy.slowMA);

                console.log(`Price: ${currentPrice}, Fast MA: ${fastMA}, Slow MA: ${slowMA}`);

                // Торговая логика
                if (fastMA > slowMA && !this.position) {
                    console.log('BUY signal');
                    await this.placeOrder('buy');
                    this.position = 'long';
                } else if (fastMA < slowMA && this.position === 'long') {
                    console.log('SELL signal');
                    await this.placeOrder('sell');
                    this.position = null;
                }
            }
        } catch (error) {
            console.error('Strategy error:', error);
        }
    }

    calculateMA(period) {
        const prices = this.priceHistory.slice(-period);
        return prices.reduce((sum, price) => sum + price, 0) / prices.length;
    }

    async placeOrder(side) {
        try {
            // Здесь нужно получить актуальную информацию о контракте
            const exchangeInfo = await apiService.getExchangeInfo();
            const contract = exchangeInfo.contracts.find(c => c.symbol === strategy.symbol);
            
            const orderData = {
                nonce: Date.now() * 1000, // Микросекунды
                contractId: contract.id,
                quantity: SignatureService.convertQuantity(strategy.quantity, contract.underlyingDecimals),
                side: side === 'buy' ? 1 : 0, // 1 - Bid, 0 - Ask
                price: SignatureService.convertPrice(
                    parseFloat(ticker.lastPrice), 
                    contract.underlyingDecimals, 
                    contract.settlementDecimals
                ),
                maxFeesPercent: 50 // 0.5%
            };

            const result = await apiService.placeOrder(orderData);
            console.log('Order placed:', result);
            return result;
        } catch (error) {
            console.error('Error placing order:', error);
        }
    }
}

module.exports = MAStrategy;