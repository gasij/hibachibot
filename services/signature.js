const crypto = require('crypto');
const { hibachi } = require('../config');

class SignatureService {
    // Подпись для ордеров
    static signOrderPayload(orderData) {
        // Создаем строку для подписи в правильном порядке
        // (порядок параметров должен соответствовать документации API)
        const signatureString = [
            `accountId=${orderData.accountId}`,
            `contractId=${orderData.contractId}`,
            `maxFeesPercent=${orderData.maxFeesPercent}`,
            `nonce=${orderData.nonce}`,
            `price=${orderData.price}`,
            `quantity=${orderData.quantity}`,
            `side=${orderData.side}`
        ].join('&');

        // Создаем HMAC подпись
        const hmac = crypto.createHmac('sha256', hibachi.secretKey);
        hmac.update(signatureString);
        return hmac.digest('hex');
    }

    // Конвертация цены
    static convertPrice(price, underlyingDecimals, settlementDecimals) {
        const decimalsDiff = underlyingDecimals - settlementDecimals;
        return Math.floor(price * Math.pow(10, decimalsDiff));
    }

    // Конвертация количества
    static convertQuantity(quantity, decimals) {
        return Math.floor(quantity * Math.pow(10, decimals));
    }
}

module.exports = SignatureService;