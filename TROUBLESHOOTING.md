# Troubleshooting Guide

## Common Errors and Solutions

### 1. Backend Errors

#### Error: "MongoDB connection error"
**Solution:**
- Make sure MongoDB is running
- Create `.env` file in `backend` folder:
  ```
  PORT=5000
  MONGODB_URI=mongodb://localhost:27017/employee_management
  JWT_SECRET=your_secret_key_here
  NODE_ENV=development
  ```
- For MongoDB Atlas, update `MONGODB_URI` with your connection string

#### Error: "Cannot find module"
**Solution:**
```bash
cd backend
npm install
```

#### Error: "Port 5000 already in use"
**Solution:**
- Stop other services using port 5000
- Or change PORT in `.env` file

### 2. Frontend Errors

#### Error: "Module not found" or "Cannot find module"
**Solution:**
```bash
cd frontend
npm install
```

#### Error: "PostCSS/Tailwind not working"
**Solution:**
- Make sure `postcss.config.js` and `tailwind.config.js` exist
- Check that `src/index.css` has Tailwind directives:
  ```css
  @tailwind base;
  @tailwind components;
  @tailwind utilities;
  ```

#### Error: "Port 3000 already in use"
**Solution:**
- Stop other React apps running on port 3000
- Or set PORT environment variable:
  ```bash
  set PORT=3001
  npm start
  ```

#### Error: "Failed to compile" or "Syntax error"
**Solution:**
- Check for missing imports
- Verify all `.jsx` files have proper exports
- Clear cache and reinstall:
  ```bash
  cd frontend
  rm -rf node_modules package-lock.json
  npm install
  ```

### 3. MongoDB Errors

#### Error: "MongoServerError: Authentication failed"
**Solution:**
- Check username and password in connection string
- Verify database user has proper permissions

#### Error: "MongooseServerSelectionError"
**Solution:**
- MongoDB service is not running
- Check network connection
- Verify connection string is correct

### 4. General Solutions

#### Clear all and reinstall:
```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

#### Check if servers are running:
- Backend: Open `http://localhost:5000/api/health`
- Frontend: Should open automatically at `http://localhost:3000`

## Still Having Issues?

1. Check the terminal output for specific error messages
2. Verify all dependencies are installed
3. Make sure MongoDB is running
4. Check that ports 3000 and 5000 are available
5. Verify `.env` file exists in backend folder

