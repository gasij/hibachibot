const cron = require('node-cron');
const ApiService = require('./services/api');
const MAStrategy = require('./strategies/maStrategy');
const { strategy } = require('./config');

class TradingBot {
    constructor() {
        this.strategy = new MAStrategy();
        this.isRunning = false;
    }

    async start() {
        console.log('Starting Hibachi trading bot...');
        
        try {
            // Проверяем подключение
            const exchangeInfo = await ApiService.getExchangeInfo();
            console.log('Connected to Hibachi API');
            
            // Запускаем стратегию
            this.isRunning = true;
            
            // Запуск по расписанию (каждые 5 минут)
            cron.schedule('*/5 * * * *', async () => {
                if (this.isRunning) {
                    await this.strategy.execute();
                }
            });

            // Или запуск в реальном времени через WebSocket
            // this.setupWebSocket();

        } catch (error) {
            console.error('Failed to start bot:', error);
            process.exit(1);
        }
    }

    stop() {
        this.isRunning = false;
        console.log('Bot stopped');
    }
}

// Запуск бота
const bot = new TradingBot();
bot.start().catch(console.error);

// Обработка graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down...');
    bot.stop();
    process.exit(0);
});