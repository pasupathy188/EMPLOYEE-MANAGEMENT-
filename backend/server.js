const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const logFile = path.join(__dirname, 'server_startup_v2.txt');
function log(msg) {
  try {
    const timestamp = new Date().toISOString();
    const line = `[${timestamp}] ${msg}\n`;
    fs.appendFileSync(logFile, line);
    console.log(msg);
  } catch (e) {
    console.error("Failed to write to log file:", e);
  }
}

log("----------------------------------------");
log("Server process starting...");

process.on('uncaughtException', (err) => {
  log(`CRITICAL: Uncaught Exception: ${err.message}`);
  log(err.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  log('CRITICAL: Unhandled Rejection at: ' + Promise.resolve(promise));
  log('Reason: ' + (reason instanceof Error ? reason.stack : reason));
});

dotenv.config();
log("Environment variables loaded.");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/employees', require('./routes/employees'));
app.use('/api/leaves', require('./routes/leaves'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running' });
});

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/employee_management';
const PORT = process.env.PORT || 5000;

log(`Attempting to connect to MongoDB at: ${MONGODB_URI}`);

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    log('✅ Connected to MongoDB successfully');
    log(`📊 Database: ${mongoose.connection.name}`);

    app.listen(PORT, () => {
      log(`🚀 Server is running on port ${PORT}`);
      log(`🌐 API: http://localhost:${PORT}/api`);
    });
  })
  .catch((error) => {
    log(`❌ MongoDB connection error: ${error.message}`);
    log('   Possible causes:');
    log('   1. MongoDB service is not running (Solution: Start MongoDB)');
    log('   2. Connection string is incorrect');
    log('   3. Firewall/Network blocking port 27017');

  
    process.exit(1);
  });
