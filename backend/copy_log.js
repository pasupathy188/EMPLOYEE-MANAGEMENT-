const fs = require('fs');
try {
    fs.copyFileSync('server_startup.log', 'server_log_view.txt');
    console.log('Log copied successfully');
} catch (e) {
    console.error('Copy failed:', e);
}
