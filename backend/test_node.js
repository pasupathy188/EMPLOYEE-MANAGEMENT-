const fs = require('fs');
console.log('Starting test...');
try {
    fs.writeFileSync('test_log.txt', 'HELLO FROM NODE');
    console.log('File written');
} catch (err) {
    console.error('Error:', err);
}
