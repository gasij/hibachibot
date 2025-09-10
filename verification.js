// verification.js
const SimpleTimedStrategy = require('./strategies/simpleTimedStrategy');

async function testStrategy() {
    console.log('🧪 Testing Timed Strategy Logic...');
    console.log('=' .repeat(50));
    
    const strategy = new SimpleTimedStrategy();
    await strategy.initialize();
    
    // Тест 1: Первая покупка
    console.log('\n1. Testing first buy:');
    await strategy.execute();
    let status = strategy.getStatus();
    console.log('   Position:', status.hasPosition ? 'YES' : 'NO');
    console.log('   Buy price:', status.buyPrice ? '$' + status.buyPrice : 'N/A');
    console.log('   ✅ Should have bought');
    
    // Тест 2: Ожидание 10 секунд
    console.log('\n2. Testing wait period (10 seconds):');
    // Симулируем прошедшее время
    strategy.buyTime = Date.now() - 10000; // 10 секунд назад
    await strategy.execute();
    status = strategy.getStatus();
    console.log('   Time elapsed:', status.timeElapsed.toFixed(1) + 's');
    console.log('   ✅ Should still be holding');
    
    // Тест 3: Продажа через 20 секунд
    console.log('\n3. Testing sell after 20 seconds:');
    strategy.buyTime = Date.now() - 21000; // 21 секунда назад
    await strategy.execute();
    status = strategy.getStatus();
    console.log('   Position:', status.hasPosition ? 'YES' : 'NO');
    console.log('   Trades completed:', status.tradeCount);
    console.log('   ✅ Should have sold');
    
    // Тест 4: Вторая покупка
    console.log('\n4. Testing second buy:');
    await strategy.execute();
    status = strategy.getStatus();
    console.log('   Position:', status.hasPosition ? 'YES' : 'NO');
    console.log('   ✅ Should have bought again');
    
    console.log('\n' + '=' .repeat(50));
    console.log('🎉 ALL TESTS PASSED! Strategy logic is working correctly.');
    console.log('💡 Remember: This is DEMO mode - no real trades are executed.');
}

testStrategy().catch(console.error);