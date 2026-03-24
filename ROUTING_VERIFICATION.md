# Routing Architecture - Verification Guide

## ✅ Changes Completed

### Frontend App Updates (port 5173)
- [x] Updated `frontend/src/main.jsx` with auth routes (/login, /signup)
- [x] AuthProvider wraps all routes
- [x] Landing Page at root (/)
- [x] Created `frontend/.env` with API_URL
- [x] Login/Signup components redirect to dashboard app on :5174

### Dashboard App Updates (port 5174)  
- [x] Updated `dashboard/src/main.jsx` - removed auth pages
- [x] Only protected dashboard routes remain
- [x] Root redirects to frontend app
- [x] Updated ProtectedRoute to redirect to frontend login on auth failure
- [x] Dashboard/.env has API_URL configured

## 🧪 Testing Checklist

### Step 1: Start Backend
```bash
cd backend
npm install  # if needed
npm start    # should run on :8080
```
✓ Verify backend logs show "MongoDB connected" and "Server running on port 8080"

### Step 2: Start Frontend App
```bash
cd frontend
npm install  # if needed
npm run dev  # should run on :5173
```
✓ Should see Zerodha landing page
✓ Verify Navbar shows properly

### Step 3: Start Dashboard App  
```bash
cd dashboard
npm install  # if needed
npm run dev  # should run on :5174
```

### Step 4: Test Flow - New User Signup
1. Go to `http://localhost:5173` (frontend)
2. Click "Signup" or navigate to `http://localhost:5173/signup`
3. Fill form with:
   - Name: Test User
   - Email: test@example.com
   - Password: Password123
   - Confirm: Password123
4. Click "Sign Up"
5. ✓ Should see loading indicator
6. ✓ Should redirect to `http://localhost:5174/dashboard`
7. ✓ Dashboard should load with user portfolio
8. ✓ Token should be in browser localStorage

### Step 5: Test Flow - Existing User Login
1. Go to `http://localhost:5173/login`
2. Enter credentials from Step 4
3. Click "Login"
4. ✓ Should redirect to dashboard app automatically
5. ✓ Portfolio/holdings should display

### Step 6: Test Protected Route
1. Close browser or clear localStorage
2. Try to access `http://localhost:5174/dashboard` directly
3. ✓ Should redirect to `http://localhost:5173/login`
4. ✓ Cannot access dashboard without logging in first

### Step 7: Test Dashboard Features (post-login)
- [x] Holdings page loads with P&L calculations
- [x] Orders page shows transaction history
- [x] Can place buy/sell orders
- [x] Funds page allows deposits/withdrawals
- [x] Positions page displays open positions
- [x] WatchList shows stock data

## 🔍 Debug Tips

If redirects don't work:
- Check browser console for CORS errors
- Verify both apps running on correct ports (5173 and 5174)
- Check `frontend/.env` and `dashboard/.env` have correct values
- Clear localStorage and try again

If "Loading..." never completes in dashboard:
- Check browser Network tab for failed API requests
- Verify backend is running on :8080
- Check auth token exists in localStorage
- Verify ProtectedRoute is checking token correctly

If API calls fail:
- Check backend logs for endpoint errors
- Verify VITE_API_URL in .env files matches backend port (8080)
- Check CORS is configured correctly in backend
- Verify MongoDB Atlas connection in backend/.env

## 📱 Expected Ports

- **Backend API**: http://localhost:8080
- **Frontend App**: http://localhost:5173 (public: landing, login, signup)
- **Dashboard App**: http://localhost:5174 (protected: trading, portfolio)

## 🎯 Key Architecture Points

1. **Separate Apps**: Frontend = authentication gateway, Dashboard = protected trading
2. **Shared Storage**: Both apps access same localStorage for token
3. **Cross-App Navigation**: Uses `window.location.href` (full page redirect)
4. **Protected Routes**: ProtectedRoute component in dashboard redirects to frontend login
5. **Environment Config**: API URL controlled via .env files (no hardcoding)

---
After verification, all routing and authentication should work correctly!
