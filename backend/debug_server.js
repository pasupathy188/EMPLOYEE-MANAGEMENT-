const fs = require('fs');
const path = require('path');
const outFile = path.join(__dirname, 'debug_check.txt');

try {
    fs.writeFileSync(outFile, 'Node is functional and can write files.\n');
    console.log('Successfully wrote to ' + outFile);
} catch (e) {
    console.error('Failed to write file:', e);
}

try {
    require('./server.js');
} catch (e) {
    fs.appendFileSync(outFile, 'Error requiring server.js: ' + e.stack + '\n');
}
