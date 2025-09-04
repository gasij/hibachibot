const axios = require('axios');
const { endpoints, hibachi } = require('../config');
const SignatureService = require('./signature');

class ApiService {
    constructor() {
        this.client = axios.create({
            baseURL: endpoints.base,
            headers: {
                'Authorization': hibachi.apiKey,
                'Content-Type': 'application/json',
                'User-Agent': 'Hibachi-Trading-Bot/1.0'
            }
        });
    }

    // Получение информации о бирже
    async getExchangeInfo() {
        try {
            const response = await this.client.get('/market/exchange-info');
            return response.data;
        } catch (error) {
            console.error('Error getting exchange info:', error.response?.data || error.message);
            throw error;
        }
    }

    // Получение цен
    async getTicker(symbol) {
        try {
            const response = await this.client.get(`/market/ticker?symbol=${symbol}`);
            return response.data;
        } catch (error) {
            console.error('Error getting ticker:', error.response?.data || error.message);
            throw error;
        }
    }

    // Размещение ордера
    async placeOrder(orderData) {
        try {
            const signature = SignatureService.signOrderPayload(orderData);
            
            const payload = {
                ...orderData,
                signature,
                accountId: hibachi.accountId
            };

            const response = await this.client.post('/trade/order', payload);
            return response.data;
        } catch (error) {
            console.error('Error placing order:', error.response?.data || error.message);
            throw error;
        }
    }

    // Получение открытых ордеров
    async getOpenOrders() {
        try {
            const response = await this.client.get(`/trade/orders?accountId=${hibachi.accountId}`);
            return response.data;
        } catch (error) {
            console.error('Error getting orders:', error.response?.data || error.message);
            throw error;
        }
    }

    // Отмена ордера
    async cancelOrder(orderId) {
        try {
            const response = await this.client.delete(`/trade/order/${orderId}`, {
                data: { accountId: hibachi.accountId }
            });
            return response.data;
        } catch (error) {
            console.error('Error canceling order:', error.response?.data || error.message);
            throw error;
        }
    }
}

module.exports = new ApiService();