const crypto = require('crypto');
const { hibachi } = require('../config');

class SignatureService {
    // Подпись для ордеров (HMAC для Exchange Managed accounts)
    static signOrderPayload(orderData) {
        const {
            nonce,
            contractId,
            quantity,
            side, // 0 - Ask, 1 - Bid
            price,
            maxFeesPercent
        } = orderData;

        // Создаем buffer в правильном порядке
        const buffer = Buffer.concat([
            Buffer.from(nonce.toString(16).padStart(16, '0'), 'hex'), // 8 bytes
            Buffer.from(contractId.toString(16).padStart(8, '0'), 'hex'), // 4 bytes
            Buffer.from(quantity.toString(16).padStart(16, '0'), 'hex'), // 8 bytes
            Buffer.from(side.toString(16).padStart(8, '0'), 'hex'), // 4 bytes
            Buffer.from(price.toString(16).padStart(16, '0'), 'hex'), // 8 bytes
            Buffer.from(maxFeesPercent.toString(16).padStart(16, '0'), 'hex') // 8 bytes
        ]);

        // Создаем HMAC подпись
        const hmac = crypto.createHmac('sha256', hibachi.secretKey);
        hmac.update(buffer);
        return hmac.digest('hex');
    }

    // Конвертация цены в внутренний формат HiBachi
    static convertPrice(price, underlyingDecimals, settlementDecimals) {
        const decimalsDiff = underlyingDecimals - settlementDecimals;
        return BigInt(Math.floor(price * Math.pow(2, 32) * Math.pow(10, decimalsDiff)));
    }

    // Конвертация количества во внутренний формат
    static convertQuantity(quantity, decimals) {
        return BigInt(quantity * Math.pow(10, decimals));
    }
}

module.exports = SignatureService;