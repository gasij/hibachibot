const apiService = require('../services/api');
const SignatureService = require('../services/signature');
const { strategy, hibachi } = require('../config');

class SimpleTimedStrategy {
    constructor() {
        this.position = null;
        this.buyTime = null;
        this.buyPrice = null;
        this.contractInfo = null;
        this.tradeCount = 0;
        this.totalProfit = 0;
    }

    async initialize() {
        console.log('Initializing Timed Strategy...');
        
        try {
            const exchangeInfo = await apiService.getExchangeInfo();
            const contractSymbol = strategy.symbol.replace('/USDT', '');
            
            if (exchangeInfo && exchangeInfo.contracts) {
                this.contractInfo = exchangeInfo.contracts.find(c => c.symbol === strategy.symbol);
            }
            
            if (!this.contractInfo) {
                console.log('Using mock contract data');
                this.contractInfo = {
                    id: 1,
                    symbol: 'BTC/USDT',
                    underlyingDecimals: 8,
                    settlementDecimals: 6
                };
            }
            
            console.log(`✅ Strategy initialized for: ${this.contractInfo.symbol}`);
            
        } catch (error) {
            console.log('Using mock data due to initialization error');
            this.contractInfo = {
                id: 1,
                symbol: 'BTC/USDT',
                underlyingDecimals: 8,
                settlementDecimals: 6
            };
        }
    }

    async execute() {
        try {
            if (!this.contractInfo) {
                await this.initialize();
            }

            // Получаем текущую цену
            const ticker = await apiService.getTicker(strategy.symbol);
            const currentPrice = parseFloat(ticker.lastPrice);
            const currentTime = Date.now();

            console.log(`💰 Current BTC price: $${currentPrice.toFixed(2)}`);
            console.log(`🕒 Time: ${new Date().toLocaleTimeString()}`);

            // Если нет позиции - покупаем
            if (!this.position) {
                console.log('🎯 BUY signal: Purchasing $5 worth of BTC');
                
                // Рассчитываем количество BTC на $5
                const btcAmount = 5 / currentPrice;
                console.log(`📦 Buying: ${btcAmount.toFixed(6)} BTC for $5`);
                
                // В демо-режиме просто запоминаем
                this.position = {
                    amount: btcAmount,
                    buyPrice: currentPrice,
                    buyTime: currentTime
                };
                
                this.buyTime = currentTime;
                this.buyPrice = currentPrice;
                this.tradeCount++;
                
                console.log(`⏰ Will sell in 20 seconds...`);
                
            } else {
                // Проверяем прошло ли 20 секунд
                const timeElapsed = (currentTime - this.buyTime) / 1000;
                
                if (timeElapsed >= 20) {
                    // Продаем
                    const sellValue = this.position.amount * currentPrice;
                    const profit = sellValue - 5; // Изначально купили на $5
                    this.totalProfit += profit;
                    
                    console.log('🎯 SELL signal: 20 seconds elapsed');
                    console.log(`💰 Sold: ${this.position.amount.toFixed(6)} BTC for $${sellValue.toFixed(2)}`);
                    console.log(`📈 Profit: $${profit.toFixed(2)} (${((profit / 5) * 100).toFixed(1)}%)`);
                    console.log(`🏆 Total profit: $${this.totalProfit.toFixed(2)}`);
                    console.log(`🔢 Trades completed: ${this.tradeCount}`);
                    
                    // Сбрасываем позицию
                    this.position = null;
                    this.buyTime = null;
                    this.buyPrice = null;
                    
                } else {
                    // Ждем
                    const timeLeft = 20 - timeElapsed;
                    console.log(`⏳ Waiting: ${timeLeft.toFixed(1)} seconds left to sell`);
                    
                    // Показываем текущий PnL
                    const currentValue = this.position.amount * currentPrice;
                    const currentProfit = currentValue - 5;
                    console.log(`📊 Current PnL: $${currentProfit.toFixed(2)}`);
                }
            }

            console.log('---');

        } catch (error) {
            console.error('Strategy error:', error.message);
        }
    }

    // Метод для получения статуса
    getStatus() {
        return {
            hasPosition: !!this.position,
            buyPrice: this.buyPrice,
            buyTime: this.buyTime,
            timeElapsed: this.buyTime ? (Date.now() - this.buyTime) / 1000 : 0,
            tradeCount: this.tradeCount,
            totalProfit: this.totalProfit
        };
    }
}

module.exports = SimpleTimedStrategy;