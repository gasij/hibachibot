const WebSocket = require('ws');
const { endpoints, hibachi } = require('../config');

class WebSocketService {
    constructor() {
        this.ws = null;
        this.reconnectInterval = 5000;
        this.isConnected = false;
        this.subscriptions = new Set();
        this.messageHandlers = new Map();
    }

    connect() {
        return new Promise((resolve, reject) => {
            console.log('Connecting to Hibachi WebSocket...');

            this.ws = new WebSocket(endpoints.ws, {
                headers: {
                    'Authorization': hibachi.apiKey,
                    'User-Agent': 'Hibachi-Trading-Bot/1.0'
                }
            });

            this.ws.on('open', () => {
                console.log('WebSocket connected to Hibachi');
                this.isConnected = true;
                this.setupPing();
                
                // Ресубскрайбимся на все предыдущие подписки
                this.resubscribeAll();
                resolve();
            });

            this.ws.on('message', (data) => {
                try {
                    const message = JSON.parse(data);
                    this.handleMessage(message);
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            });

            this.ws.on('error', (error) => {
                console.error('WebSocket error:', error);
                reject(error);
            });

            this.ws.on('close', (code, reason) => {
                console.log(`WebSocket disconnected. Code: ${code}, Reason: ${reason}`);
                this.isConnected = false;
                this.scheduleReconnect();
            });
        });
    }

    setupPing() {
        // Ping каждые 30 секунд для поддержания соединения
        this.pingInterval = setInterval(() => {
            if (this.isConnected) {
                this.ws.ping();
            }
        }, 30000);
    }

    scheduleReconnect() {
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
        }

        this.reconnectTimeout = setTimeout(() => {
            console.log('Attempting to reconnect...');
            this.connect().catch(console.error);
        }, this.reconnectInterval);
    }

    subscribe(symbol, channel = 'ticker') {
        const subscriptionKey = `${channel}:${symbol}`;
        
        if (this.subscriptions.has(subscriptionKey)) {
            console.log('Already subscribed to:', subscriptionKey);
            return;
        }

        const message = {
            op: 'subscribe',
            args: [`${channel}:${symbol}`]
        };

        if (this.isConnected) {
            this.ws.send(JSON.stringify(message));
        }

        this.subscriptions.add(subscriptionKey);
        console.log('Subscribed to:', subscriptionKey);
    }

    unsubscribe(symbol, channel = 'ticker') {
        const subscriptionKey = `${channel}:${symbol}`;
        
        const message = {
            op: 'unsubscribe',
            args: [`${channel}:${symbol}`]
        };

        if (this.isConnected) {
            this.ws.send(JSON.stringify(message));
        }

        this.subscriptions.delete(subscriptionKey);
        console.log('Unsubscribed from:', subscriptionKey);
    }

    resubscribeAll() {
        if (this.subscriptions.size === 0) return;

        console.log('Resubscribing to all channels...');
        
        this.subscriptions.forEach(subscriptionKey => {
            const [channel, symbol] = subscriptionKey.split(':');
            const message = {
                op: 'subscribe',
                args: [subscriptionKey]
            };
            
            this.ws.send(JSON.stringify(message));
        });
    }

    onMessage(channel, handler) {
        if (!this.messageHandlers.has(channel)) {
            this.messageHandlers.set(channel, new Set());
        }
        this.messageHandlers.get(channel).add(handler);
    }

    offMessage(channel, handler) {
        if (this.messageHandlers.has(channel)) {
            this.messageHandlers.get(channel).delete(handler);
        }
    }

    handleMessage(message) {
        // Обрабатываем разные типы сообщений
        if (message.table && message.data) {
            // Market data messages
            const channel = message.table;
            const handlers = this.messageHandlers.get(channel);
            
            if (handlers) {
                handlers.forEach(handler => handler(message.data));
            }
        } else if (message.op === 'pong') {
            // Pong response
            console.log('Received pong');
        } else if (message.error) {
            // Error messages
            console.error('WebSocket error message:', message.error);
        } else {
            // Other messages
            console.log('Unknown message type:', message);
        }
    }

    // Методы для подписки на конкретные каналы
    subscribeTicker(symbol) {
        this.subscribe(symbol, 'ticker');
    }

    subscribeOrderBook(symbol) {
        this.subscribe(symbol, 'orderBook');
    }

    subscribeTrades(symbol) {
        this.subscribe(symbol, 'trades');
    }

    subscribeOrders() {
        // Подписка на свои ордера
        this.subscribe(hibachi.accountId, 'orders');
    }

    subscribePositions() {
        // Подписка на свои позиции
        this.subscribe(hibachi.accountId, 'positions');
    }

    // Отправка кастомного сообщения
    send(message) {
        if (this.isConnected) {
            this.ws.send(JSON.stringify(message));
        } else {
            console.error('WebSocket not connected');
        }
    }

    disconnect() {
        if (this.pingInterval) {
            clearInterval(this.pingInterval);
        }

        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
        }

        if (this.ws) {
            this.ws.close();
        }

        this.isConnected = false;
        console.log('WebSocket disconnected');
    }

    // Статус соединения
    getStatus() {
        return {
            isConnected: this.isConnected,
            subscriptions: Array.from(this.subscriptions),
            url: endpoints.ws
        };
    }
}

// Создаем singleton instance
module.exports = new WebSocketService();