# MongoDB Setup Guide

## Option 1: Local MongoDB Installation

### Windows:
1. Download MongoDB from: https://www.mongodb.com/try/download/community
2. Install MongoDB Community Server
3. MongoDB usually runs automatically as a Windows service
4. If not running, start it manually:
   ```bash
   # Open Services (services.msc) and start "MongoDB" service
   # Or use command line:
   net start MongoDB
   ```

### macOS:
```bash
# Install using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### Linux (Ubuntu/Debian):
```bash
# Install MongoDB
sudo apt-get install -y mongodb

# Start MongoDB service
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

### Verify MongoDB is Running:
```bash
# Open MongoDB shell
mongosh

# Or check connection
mongosh "mongodb://localhost:27017"
```

## Option 2: MongoDB Atlas (Cloud - Recommended for Beginners)

1. **Create Account:**
   - Go to: https://www.mongodb.com/cloud/atlas
   - Sign up for free account

2. **Create Cluster:**
   - Click "Build a Database"
   - Choose FREE tier (M0)
   - Select your region
   - Click "Create"

3. **Setup Database Access:**
   - Go to "Database Access" in left menu
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Enter username and password (save these!)
   - Set privileges to "Atlas admin" or "Read and write to any database"
   - Click "Add User"

4. **Setup Network Access:**
   - Go to "Network Access" in left menu
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Or add your specific IP address
   - Click "Confirm"

5. **Get Connection String:**
   - Go to "Database" in left menu
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `employee_management` or your database name

6. **Update .env file:**
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/employee_management?retryWrites=true&w=majority
   ```

## Connection String Examples:

### Local MongoDB:
```
mongodb://localhost:27017/employee_management
```

### MongoDB Atlas:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/employee_management?retryWrites=true&w=majority
```

## Test Connection:

After setting up, start your backend server:
```bash
cd backend
npm start
```

You should see:
```
✅ Connected to MongoDB successfully
📊 Database: employee_management
Server is running on port 5000
```

If you see connection errors, check:
- MongoDB service is running (for local)
- Connection string is correct (for Atlas)
- Network access is allowed (for Atlas)
- Username and password are correct (for Atlas)

