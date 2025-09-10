const ApiService = require('./services/api');
const SimpleTimedStrategy = require('./simpleTimedStrategy');

class TradingBot {
    constructor() {
        this.strategy = new SimpleTimedStrategy();
        this.isRunning = false;
        this.intervalId = null;
    }

    async start() {
        console.log('🚀 Starting Hibachi Trading Bot');
        console.log('🎯 Strategy: Buy $5 BTC, sell after 20 seconds');
        console.log('💡 DEMO MODE - No real trades executed');
        console.log('---');
        
        try {
            // Тестируем подключение
            const connected = await ApiService.testConnection();
            if (!connected) {
                console.log('⚠️  API connection failed, using mock data');
            }

            // Загружаем баланс
            const balance = await ApiService.getBalance();
            console.log('💰 Account Balance:');
            console.log(`   USDT: ${balance.free.USDT} (free) / ${balance.total.USDT} (total)`);
            console.log(`   BTC: ${balance.free.BTC} (free) / ${balance.total.BTC} (total)`);
            
            // Инициализируем стратегию
            await this.strategy.initialize();
            
            // Запускаем стратегию
            this.isRunning = true;
            
            // Запускаем с интервалом 1 секунда для точного отсчета времени
            this.intervalId = setInterval(async () => {
                if (this.isRunning) {
                    await this.strategy.execute();
                    
                    // Показываем статус каждые 5 секунд
                    if (Math.floor(Date.now() / 1000) % 5 === 0) {
                        this.showStatus();
                    }
                }
            }, 1000);

            console.log('\n✅ Bot started successfully!');
            console.log('⏹️  Press Ctrl+C to stop\n');

        } catch (error) {
            console.error('Failed to start bot:', error.message);
            console.log('Starting in demo mode with error recovery...');
            this.isRunning = true;
            this.startDemoMode();
        }
    }

    showStatus() {
        const status = this.strategy.getStatus();
        console.log('\n📊 BOT STATUS:');
        console.log(`   Trades completed: ${status.tradeCount}`);
        console.log(`   Total profit: $${status.totalProfit.toFixed(2)}`);
        
        if (status.hasPosition) {
            console.log(`   Current position: $5 BTC bought at $${status.buyPrice}`);
            console.log(`   Time held: ${status.timeElapsed.toFixed(1)}/20 seconds`);
        } else {
            console.log('   No active position - waiting for buy signal');
        }
        console.log('---');
    }

    startDemoMode() {
        this.intervalId = setInterval(async () => {
            if (this.isRunning) {
                try {
                    await this.strategy.execute();
                } catch (error) {
                    console.log('Demo mode error:', error.message);
                }
            }
        }, 1000);
    }

    stop() {
        this.isRunning = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
        console.log('\n🛑 Bot stopped');
        
        // Показываем финальную статистику
        const status = this.strategy.getStatus();
        console.log('\n🎯 FINAL STATISTICS:');
        console.log(`   Total trades: ${status.tradeCount}`);
        console.log(`   Total profit: $${status.totalProfit.toFixed(2)}`);
        console.log(`   Average profit per trade: $${status.tradeCount > 0 ? (status.totalProfit / status.tradeCount).toFixed(2) : '0.00'}`);
    }

    // Метод для тестирования
    async test() {
        console.log('🧪 Testing bot components...');
        
        try {
            await this.strategy.initialize();
            console.log('✅ Strategy initialized');
            
            const balance = await ApiService.getBalance();
            console.log('✅ Balance loaded');
            
            const ticker = await ApiService.getTicker('BTC/USDT');
            console.log('✅ Ticker loaded:', ticker.lastPrice);
            
            return true;
        } catch (error) {
            console.error('❌ Test failed:', error.message);
            return false;
        }
    }
}

// Запуск бота
const bot = new TradingBot();

// Добавляем команды для тестирования
if (process.argv.includes('--test')) {
    bot.test().then(success => {
        process.exit(success ? 0 : 1);
    });
} else {
    bot.start().catch(console.error);
}

// Обработка graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    bot.stop();
    process.exit(0);
});

// Глобальная обработка ошибок
process.on('unhandledRejection', (error) => {
    console.log('⚠️  Unhandled rejection:', error.message);
});

process.on('uncaughtException', (error) => {
    console.log('⚠️  Uncaught exception:', error.message);
});