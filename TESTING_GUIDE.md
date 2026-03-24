# 🧪 Authentication Flow - Complete Testing Guide

## OVERVIEW

This guide provides step-by-step instructions to test the fixed authentication flow:
- **Frontend**: Signup/Login → Token storage → Redirect to Dashboard
- **Backend**: User registration → Password hashing → JWT token generation
- **Dashboard**: Token validation → Protected routes

---

## STEP 1: START THE SERVERS

### Terminal 1 - Backend (Port 8080)
```bash
cd backend
npm install  # First time only
npm start
```

**Expected output**:
```
MongoDB Connected successfully
Server running on port 8080
```

### Terminal 2 - Frontend (Port 5173)
```bash
cd frontend
npm install  # First time only
npm run dev
```

**Expected output**:
```
  VITE v... ready in XXX ms

  ➜  Local:   http://localhost:5173/
```

### Terminal 3 - Dashboard (Port 5174 or separate port)
```bash
cd dashboard
npm install  # First time only
npm run dev -- --port 5174
```

**Expected output**: Similar to frontend, running on port 5174

---

## STEP 2: TEST WITH POSTMAN

### Test 2.1 - User Registration

**Create a new POST request in Postman:**

```
URL: http://localhost:8080/api/auth/register
Method: POST
```

**Headers**:
```
Content-Type: application/json
```

**Request Body** (raw JSON):
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Expected Response** (Status 201):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "660abc123def456789abcdef",
      "name": "John Doe",
      "email": "john@example.com",
      "funds": 100000
    }
  }
}
```

**If error** (Status 409):
```json
{
  "success": false,
  "message": "User already exists with this email"
}
```

---

### Test 2.2 - User Login

**Create a new POST request in Postman:**

```
URL: http://localhost:8080/api/auth/login
Method: POST
```

**Headers**:
```
Content-Type: application/json
```

**Request Body** (raw JSON):
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Expected Response** (Status 200):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "660abc123def456789abcdef",
      "name": "John Doe",
      "email": "john@example.com",
      "funds": 100000
    }
  }
}
```

**If wrong password** (Status 401):
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

### Test 2.3 - Get Current User (Protected Route)

**Create a new GET request in Postman:**

```
URL: http://localhost:8080/api/auth/me
Method: GET
```

**Headers**:
```
Authorization: Bearer {TOKEN_FROM_LOGIN_RESPONSE}
Content-Type: application/json
```

Replace `{TOKEN_FROM_LOGIN_RESPONSE}` with the actual token from Test 2.2

**Expected Response** (Status 200):
```json
{
  "success": true,
  "data": {
    "id": "660abc123def456789abcdef",
    "name": "John Doe",
    "email": "john@example.com",
    "funds": 100000
  }
}
```

**If no token or invalid token** (Status 401):
```json
{
  "success": false,
  "message": "Invalid token."
}
```

---

### Test 2.4 - Refresh Token

**Create a new POST request in Postman:**

```
URL: http://localhost:8080/api/auth/refresh
Method: POST
```

**Headers**:
```
Content-Type: application/json
```

**Request Body** (raw JSON):
```json
{
  "refreshToken": "{REFRESH_TOKEN_FROM_LOGIN_RESPONSE}"
}
```

Replace `{REFRESH_TOKEN_FROM_LOGIN_RESPONSE}` with the actual refresh token from Test 2.2

**Expected Response** (Status 200):
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (NEW TOKEN)"
  }
}
```

---

## STEP 3: TEST IN BROWSER (Frontend + Dashboard)

### Test 3.1 - Signup via Browser

1. **Open** http://localhost:5173/signup
2. **Fill form**:
   - Full Name: `Jane Doe`
   - Email: `jane@example.com`
   - Password: `password456`
   - Confirm Password: `password456`
3. **Click "Sign up"**
4. **Expected behavior**:
   - Form validates input
   - Loading spinner shows "Signing up..."
   - Backend creates user (check console for `✓ Registration successful`)
   - Token stored in localStorage
   - Auto-redirect to dashboard at http://localhost:5174 (or configured URL)

**Browser console should show**:
```
🔄 Registering new user: jane@example.com
✓ Registration successful
🔄 Redirecting to dashboard: http://localhost:5174/dashboard
```

**Check localStorage** (F12 → Application → Local Storage):
```
token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
refreshToken: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

### Test 3.2 - Error Cases

#### Invalid Email Format
- Input: `notanemail`
- Expected: Error message "Please enter a valid email"

#### Password Too Short
- Input: `123`
- Expected: Error message "Password must be at least 6 characters"

#### Passwords Don't Match
- Password: `password`
- Confirm: `different`
- Expected: Error message "Passwords do not match"

#### User Already Exists
- Use same email from Test 3.1 (jane@example.com)
- Expected error from backend: "User already exists with this email"

---

### Test 3.3 - Login via Browser

1. **Clear localStorage** (F12 → Application → Local Storage → Remove token)
2. **Navigate to** http://localhost:5173/login
3. **Fill form**:
   - Email: `jane@example.com`
   - Password: `password456`
4. **Click "Login"**
5. **Expected behavior**:
   - Form validates input
   - Loading spinner shows "Logging in..."
   - Backend validates credentials (check console)
   - Token stored in localStorage
   - Auto-redirect to dashboard

**Browser console should show**:
```
🔄 Logging in user: jane@example.com
✓ Login successful
🔄 Redirecting to dashboard: http://localhost:5174/dashboard
```

#### Wrong Password
- Email: `jane@example.com`
- Password: `wrongpassword`
- Expected error: "Invalid email or password"

#### Non-existent Email
- Email: `notexist@example.com`
- Password: `password`
- Expected error: "Invalid email or password" (generic)

---

### Test 3.4 - Dashboard Access Control

#### Test 3.4a - Access with Valid Token
1. **Login successfully** (Test 3.3)
2. **Dashboard should load** at http://localhost:5174/dashboard
3. **User info should display** (from AuthContext)
4. **Refresh page** → Dashboard should still be accessible (token in localStorage)

#### Test 3.4b - Access without Token
1. **Clear localStorage** (F12 → Application → Local Storage)
2. **Navigate to** http://localhost:5174/dashboard
3. **Expected behavior**: Redirect to login page at http://localhost:5173/login
4. **Browser console should show redirection logs**

#### Test 3.4c - Logout
1. **In dashboard**, click logout button
2. **Expected behavior**:
   - Token removed from localStorage
   - Redirect to login page
   - Clicking browser back button shouldn't let you back in

---

## STEP 4: ADVANCED TESTS

### Test 4.1 - Token Expiry (Simulated)

1. Get login response token (expires in 7 days)
2. To test expiry without waiting, manually set token expiry to 1 second in backend
3. Wait >1 second, try accessing protected route
4. Should get 401 error: "Token expired. Please login again."

### Test 4.2 - Cross-Browser Token Sharing
1. **Browser A**: Login on http://localhost:5173/login
2. **Browser B**: Open http://localhost:5174/dashboard
3. **Expected**: Browser B will NOT be logged in (separate localStorage)
4. **Note**: Tokens are localStorage-based, so each browser has independent session

### Test 4.3 - Concurrent Requests
1. Rapidly click signup button multiple times
2. Expected: Only first request succeeds (rate limiting: 5 req/15min)
3. Other requests get rate limit error

---

## STEP 5: DEBUGGING COMMON ERRORS

### Error: "MONGO_URL environment variable is not set"
**Fix**: Create `.env` in backend folder with:
```
MONGO_URL=mongodb+srv://user:pass@cluster.mongodb.net/zerodha
JWT_SECRET=your-secret-key-min-32-chars
REFRESH_TOKEN_SECRET=your-refresh-key-min-32-chars
PORT=8080
NODE_ENV=development
```

### Error: "Cannot POST /api/auth/register"
**Fix**: 
- Backend server not running (check Terminal 1 output)
- Check if auth routes are registered in backend/index.js
- Restart backend server

### Error: "Request failed with status code 401"
**Fix**:
- Check Authorization header format: `Bearer {TOKEN}` (space required)
- Check if token is valid (hasn't expired)
- Check if user exists in MongoDB

### Error: "CORS error - blocked by browser"
**Fix**:
- Check CORS_ORIGIN in backend/.env
- Should match frontend URL (http://localhost:5173)
- Restart backend after changing

### Error: "Redirect loop"
**Fix**:
- Check VITE_DASHBOARD_URL in frontend/.env
- Should be different from login URL (http://localhost:5174 not http://localhost:5173)
- Or use environment variable instead of hardcoded URL

### Error: "Token not stored in localStorage"
**Fix**:
- Check browser console for registration/login errors
- Check if authService.js localStorage.setItem() is called
- Check if response.data.success is true

---

## STEP 6: VERIFICATION CHECKLIST

Use this checklist to verify everything is working:

- [ ] **Backend starts** without MongoDB errors
- [ ] **Postman signup** creates user successfully (Status 201)
- [ ] **Postman login** returns token (Status 200)
- [ ] **Postman /me** works with Bearer token (Status 200)
- [ ] **Postman /refresh** generates new token (Status 200)
- [ ] **Browser signup** validates input (email, password)
- [ ] **Browser signup** stores token in localStorage
- [ ] **Browser signup** redirects to dashboard
- [ ] **Browser login** validates credentials
- [ ] **Browser login** stores token in localStorage
- [ ] **Browser login** redirects to dashboard
- [ ] **Dashboard loads** with valid token
- [ ] **Dashboard redirects** to login without token
- [ ] **Logout clears** token from localStorage
- [ ] **Error messages** display for invalid input
- [ ] **Rate limiting** works (5 attempts per 15 min on auth endpoints)
- [ ] **CORS** allows frontend requests to backend

---

## STEP 7: CONSOLE LOGGING REFERENCE

**Expected console logs when signup succeeds:**

```
🔄 Registering new user: jane@example.com
Register success response: {success: true, data: {...}}
✓ Registration successful
🔄 Redirecting to dashboard: http://localhost:5174/dashboard
```

**Expected console logs when login fails:**

```
🔄 Logging in user: admin@wrong.com
API Error: {status: 401, message: "Invalid email or password", ...}
✗ Login failed: Invalid email or password
```

---

## NEXT STEPS IF TESTS FAIL

1. **Check backend console** for error messages
2. **Check browser console** (F12) for JavaScript errors
3. **Check Network tab** (F12) to see actual requests/responses
4. **Check MongoDB** to confirm user was created
5. **Restart all servers** if changes were made
6. **Clear browser cache** (Ctrl+Shift+Delete) if still seeing old errors
7. **Check .env files** for correct configuration

---

**Last Updated**: Auth Flow Fix Session
**Framework**: React (Frontend) + Node.js + Express (Backend)
**Database**: MongoDB Atlas
