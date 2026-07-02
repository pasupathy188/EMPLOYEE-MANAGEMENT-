# Frontend Error Fixes

## Common Frontend Errors

### 1. Tailwind CSS Not Working
If Tailwind styles aren't applying:

**Check:**
1. `postcss.config.js` exists in frontend root
2. `tailwind.config.js` exists in frontend root  
3. `src/index.css` has Tailwind directives

**Fix:**
```bash
cd frontend
npm install -D tailwindcss postcss autoprefixer
```

### 2. Module Not Found Errors
**Fix:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### 3. Port Already in Use
**Fix:**
- Close other React apps
- Or set different port:
```bash
set PORT=3001
npm start
```

### 4. Compilation Errors
**Fix:**
```bash
cd frontend
npm start
```
Check terminal for specific error messages.

### 5. PostCSS/Tailwind Build Error
If you see PostCSS errors, try:
```bash
cd frontend
npm install --save-dev tailwindcss@latest postcss@latest autoprefixer@latest
```

## Quick Reinstall
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

