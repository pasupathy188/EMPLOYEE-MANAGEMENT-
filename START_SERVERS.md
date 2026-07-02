# How to Run the Application

## Quick Start

### Option 1: Run in Separate Terminals (Recommended)

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### Option 2: Run Backend First, Then Frontend

1. Open first terminal and run:
```bash
cd backend
npm start
```

2. Wait for "✅ Connected to MongoDB successfully"
3. Open second terminal and run:
```bash
cd frontend
npm start
```

## What You Should See

### Backend Output:
```
✅ Connected to MongoDB successfully
📊 Database: employee_management
🚀 Server is running on port 5000
🌐 API: http://localhost:5000/api
```

### Frontend Output:
```
Compiled successfully!
You can now view employee-management-frontend in the browser.
  Local:            http://localhost:3000
```

## Important Notes

1. **MongoDB must be running first** - The backend won't start without MongoDB connection
2. **Create .env file** in backend folder if you haven't:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/employee_management
   JWT_SECRET=your_secret_key_here
   NODE_ENV=development
   ```
3. **Browser will open automatically** to http://localhost:3000

## Troubleshooting

- **MongoDB connection error**: Make sure MongoDB is running (local or Atlas)
- **Port already in use**: Stop other services using ports 3000 or 5000
- **Module not found**: Run `npm install` in both backend and frontend folders

