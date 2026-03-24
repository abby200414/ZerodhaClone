# 🔐 Authentication Flow Diagrams

## Complete Authentication Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                             │
│                     http://localhost:5173                           │
│                                                                      │
│  ┌────────────────────────────────┐  ┌────────────────────────────┐ │
│  │   Login.jsx / Signup.jsx       │  │   Dashboard (Protected)    │ │
│  │                                │  │                            │ │
│  │  const { login } = useAuth()   │  │  Reads token from:         │ │
│  │  onClick → login(email, pwd)   │  │  localStorage.getItem()    │ │
│  │                                │  │                            │ │
│  │  Shows error if !success       │  │  If no token:              │ │
│  │  Redirects if success          │  │  → redirect to /login      │ │
│  └────────────────────────────────┘  └────────────────────────────┘ │
│                      ↓                            ↓                   │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │         AuthContext (context/AuthContext.jsx)                 │ │
│  │                                                                │ │
│  │  State: user, token, loading, error                           │ │
│  │  Methods: login(), register(), logout()                       │ │
│  │                                                                │ │
│  │  → Calls authService.login(email, password)                   │ │
│  │  → Stores token in localStorage                               │ │
│  │  → Returns { success, message, data }                         │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                      ↓                                               │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │    authService (services/authService.js) ⭐ NEW                │ │
│  │                                                                │ │
│  │  • register(name, email, password)                            │ │
│  │  • login(email, password)                                     │ │
│  │  • getCurrentUser()                                           │ │
│  │  • refreshAccessToken()                                       │ │
│  │  • logout()                                                   │ │
│  │                                                                │ │
│  │  Request Interceptor:                                         │ │
│  │  → Adds "Authorization: Bearer {token}"                       │ │
│  │                                                                │ │
│  │  Response Interceptor:                                        │ │
│  │  → Logs errors for debugging                                  │ │
│  │  → Always returns { success, message, data }                  │ │
│  └────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
                              ↓ (HTTPS Request)
                              
┌────────────────────────────────────────────────────────────────────┐
│                    BACKEND (Node.js Express)                       │
│                    http://localhost:8080                           │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  Express Routes (routes/auth.js)                           │ │
│  │                                                              │ │
│  │  POST /api/auth/register                                   │ │
│  │  ├─ Validate input (name, email, password)                │ │
│  │  ├─ Check if user exists                                  │ │
│  │  ├─ Hash password with bcrypt                             │ │
│  │  ├─ Create user in MongoDB                                │ │
│  │  ├─ Generate JWT token (7-day expiry)                     │ │
│  │  ├─ Generate refresh token (30-day expiry)                │ │
│  │  └─ Return { token, refreshToken, user }                  │ │
│  │                                                              │ │
│  │  POST /api/auth/login                                      │ │
│  │  ├─ Validate input (email, password)                       │ │
│  │  ├─ Find user by email                                     │ │
│  │  ├─ Compare password with bcrypt.compare()                 │ │
│  │  ├─ Generate new tokens                                    │ │
│  │  └─ Return { token, refreshToken, user }                   │ │
│  │                                                              │ │
│  │  GET /api/auth/me (Protected Route)                         │ │
│  │  ├─ Validate Bearer token via authMiddleware               │ │
│  │  ├─ Find user by ID from token                             │ │
│  │  └─ Return user info                                       │ │
│  │                                                              │ │
│  │  POST /api/auth/refresh  ⭐ FIXED                           │ │
│  │  ├─ Validate refresh token                                 │ │
│  │  ├─ Check if expiry time hasn't passed                     │ │
│  │  ├─ Generate new access token                              │ │
│  │  └─ Return new token                                       │ │
│  │                                                              │ │
│  │  POST /api/auth/logout                                     │ │
│  │  └─ Return success (client clears token)                   │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                    ↓                                │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  Auth Middleware (middleware/auth.js)                      │ │
│  │                                                              │ │
│  │  authMiddleware(req, res, next):                            │ │
│  │  ├─ Extract Bearer token from header                        │ │
│  │  ├─ Verify token with JWT.verify()                          │ │
│  │  ├─ Set req.userId from token payload                       │ │
│  │  └─ Call next()                                             │ │
│  │                                                              │ │
│  │  generateToken(userId):                                     │ │
│  │  └─ Create JWT with 7-day expiry                            │ │
│  │                                                              │ │
│  │  generateRefreshToken(userId):                              │ │
│  │  └─ Create JWT with 30-day expiry                           │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                ↓                                   │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  User Model (model/UserModel.js)                           │ │
│  │  Connected to MongoDB Atlas                                │ │
│  │                                                              │ │
│  │  Schema:                                                     │ │
│  │  ├─ name: string (required)                                │ │
│  │  ├─ email: string (required, unique)                       │ │
│  │  ├─ password: string (required, hashed)                    │ │
│  │  ├─ funds: number (default: 100000)                        │ │
│  │  ├─ createdAt: timestamp                                   │ │
│  │  └─ updatedAt: timestamp                                   │ │
│  │                                                              │ │
│  │  Methods:                                                    │ │
│  │  └─ comparePassword(candidatePassword)                     │ │
│  │     Uses bcrypt.compare()                                  │ │
│  └──────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
                              ↓ (Response)
                              
┌────────────────────────────────────────────────────────────────────┐
│               DATABASE (MongoDB Atlas Cloud)                       │
│                                                                    │
│  users collection:                                                │
│  {                                                                │
│    _id: ObjectId,                                               │
│    name: "John Doe",                                            │
│    email: "john@example.com",                                   │
│    password: "$2b$10$...",  (bcrypt hashed)                     │
│    funds: 100000,                                               │
│    createdAt: ISODate,                                          │
│    updatedAt: ISODate                                           │
│  }                                                                │
│                                                                    │
│  holdings collection                                              │
│  orders collection                                                │
│  positions collection                                             │
└────────────────────────────────────────────────────────────────────┘
```

---

## Signal Flow - Signup Success Path ✅

```
User enters email/password form
            ↓
Clicks "Sign up" button
            ↓
Frontend validates input (email format, password length)
            ↓
Calls AuthContext.register(name, email, password)
            ↓
AuthContext calls authService.register(name, email, password)
            ↓
authService creates axios POST request
            ↓
Request interceptor adds Authorization header (if token exists)
            ↓
HTTP POST to http://localhost:8080/api/auth/register
            ↓
Backend receives request { name, email, password }
            ↓
Express validates request (express-validator middleware)
            ↓
Check if user already exists in MongoDB
            ↓
If exists → Return { success: false, message: "User already exists" }
            ↓
If not exists:
  ├─ Hash password with bcrypt (10 rounds)
  ├─ Create user in MongoDB
  ├─ Generate access token (7d expiry): JWT signed with JWT_SECRET
  ├─ Generate refresh token (30d expiry): JWT signed with REFRESH_SECRET
  └─ Return { success: true, data: { token, refreshToken, user } }
            ↓
Response: { success: true, message: "User registered successfully",
            data: { token: "eyJ...", refreshToken: "eyJ...",
                    user: { id, name, email, funds } } }
            ↓
Response interceptor logs success
            ↓
authService stores token in localStorage
            ↓
authService returns { success: true, message, data }
            ↓
AuthContext updates state: setUser(userData), setToken(newToken)
            ↓
AuthContext returns { success: true, message }
            ↓
Login.jsx receives result with success: true
            ↓
Shows loading for 500ms (delay for state to settle)
            ↓
Redirects to http://localhost:5174/dashboard
            ↓
Dashboard starts, reads token from localStorage
            ↓
Dashboard AuthContext calls authService.getCurrentUser()
            ↓
Backend GET /api/auth/me with Bearer token
            ↓
authMiddleware validates token, finds user
            ↓
Backend returns user info
            ↓
Dashboard displays user info
            ↓
✅ Sign up complete!
```

---

## Signal Flow - Login Failure Path ❌

```
User enters email/password form
            ↓
Calls AuthContext.login(email, password)
            ↓
AuthContext calls authService.login(email, password)
            ↓
HTTP POST to http://localhost:8080/api/auth/login with { email, password }
            ↓
Backend receives request
            ↓
Express validates request
            ↓
Attempts to find user by email in MongoDB
            ↓
User not found OR password doesn't match
            ↓
Returns { success: false, message: "Invalid email or password" }
            ↓
Status code: 401 (Unauthorized)
            ↓
Response interceptor logs error
            ↓
authService catches error, returns { success: false, message: "Invalid email or password" }
            ↓
AuthContext receives failure result
            ↓
Sets error state: setError(errorMsg)
            ↓
Returns { success: false, message }
            ↓
Login.jsx receives result with success: false
            ↓
Checks: if (!result.success) → Don't redirect
            ↓
Error message displays from AuthContext.error
            ↓
User sees: "Invalid email or password"
            ↓
Can retry login
```

---

## Token Storage & Usage

### Where Token Is Stored

```
🖥️ Browser
├─ localStorage (persistent across closed + reopened tab)
│  ├─ "token" → JWT access token (7-day expiry)
│  └─ "refreshToken" → JWT refresh token (30-day expiry)
│
├─ Axios defaults (in memory, lost on page refresh)
│  └─ headers.common["Authorization"] → "Bearer {token}"
│
└─ AuthContext (React state)
   └─ token, user → Cleared on logout or on page refresh until localStorage check
```

### Token Usage Flow

```
1. User logs in → authService stores token in localStorage

2. Frontend makes API call → axios interceptor looks up token
   ├─ If token exists → Adds "Authorization: Bearer {token}" header
   └─ If no token → Sends request without Authorization header

3. Backend receives request:
   ├─ authMiddleware extracts Bearer token from header
   ├─ Verifies token signature using JWT_SECRET
   └─ If valid → Allows request to proceed
   └─ If invalid/expired → Returns 401 Unauthorized

4. Response comes back:
   ├─ If 401 with expired token → authService calls refreshAccessToken()
   ├─ Uses refreshToken to get new access token
   ├─ Updates localStorage with new token
   └─ Retries original request

5. User refreshes page:
   ├─ localStorage["token"] still there
   ├─ AuthContext checks on mount
   ├─ If token exists → Calls GET /api/auth/me to validate
   ├─ If valid → Re-populates user state
   └─ If invalid → Clears token and redirects to login
```

---

## Error Handling Flow

```
Request sent
    ↓
3 possible outcomes:

OUTCOME 1: Success (2xx)
    ├─ response.data.success = true
    ├─ Return { success: true, message, data }
    └─ Component redirects or updates UI

OUTCOME 2: Client Error (4xx)
    ├─ 400: Validation failed (invalid email format)
    ├─ 401: Invalid credentials or expired token
    ├─ 409: User already exists
    ├─ response.data.message extracted
    └─ Return { success: false, message }

OUTCOME 3: Network/Server Error (5xx or network down)
    ├─ Connection refused or 500+ status
    ├─ Catch block triggers
    ├─ Return { success: false, message: "Network error" }
    └─ Component shows user-friendly error message
```

---

## Component Interaction

```
┌──────────────────────────────────────────────────────────────┐
│                    App Component                              │
│                  (with React Router)                          │
└──────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
   ┌─────────────┐   ┌─────────────┐  ┌─────────────────┐
   │ Home.jsx    │   │ Login.jsx   │  │ Signup.jsx      │
   │ (Public)    │   │ (Public)    │  │ (Public)        │
   └─────────────┘   └──────┬──────┘  └────────┬────────┘
                             │                  │
                             └──────────┬───────┘
                                        │
                        ┌───────────────┓
                        │ AuthContext   │ ◄─── useAuth() hook
                        │               │      in components
                        ├───────────────┤
                        │ state:        │
                        │ - user        │
                        │ - token       │
                        │ - loading     │
                        │ - error       │
                        │               │
                        │ methods:      │
                        │ - login()     │◄─── Calls authService
                        │ - register()  │
                        │ - logout()    │
                        │ - clearError()│
                        └───────┬───────┘
                                │
                        ┌───────┴──────────┐
                        │                  │
                        ▼                  ▼
                   ┌─────────────┐  ┌──────────────┐
                   │ Dashboard   │  │ ProtectedRoute
                   │ (Protected) │  │ (Guards other
                   │             │  │  protected routes)
                   └─────────────┘  └──────────────┘
```

---

## Data Flow During Login

```
User Form
    ↓ (email: "user@test.com", password: "password123")
    ▼
Login Component
    ↓ (validates, calls login())
    ▼
AuthContext.login()
    ↓ (calls authService.login())
    ▼
authService.login()
    ├─ Creates axios POST request
    ├─ Request interceptor adds token if exists
    └─ Sends to backend
        ↓
        Backend receives
        ├─ Parses JSON body
        ├─ Validates with express-validator
        ├─ Queries MongoDB for user by email
        │  └─ Found: user { name, email, password(hashed), funds }
        ├─ Uses bcrypt.compare(inputPassword, hashedPassword)
        │  └─ Returns true
        ├─ Generates token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" })
        ├─ Generates refreshToken = jwt.sign({ userId }, REFRESH_SECRET, { expiresIn: "30d" })
        └─ Sends response
            ↓
Response JSON:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "660abc123def456789abcdef",
      "name": "John Doe",
      "email": "user@test.com",
      "funds": 100000
    }
  }
}
            ↓
authService receives response
    ├─ Stores token in localStorage["token"]
    ├─ Stores refreshToken in localStorage["refreshToken"]
    ├─ Sets axios default header: Authorization = "Bearer {token}"
    └─ Returns { success: true, message, data }
        ↓
AuthContext receives result
    ├─ Updates state: setToken(token), setUser(user)
    ├─ Returns { success: true, message }
        ↓
Login.jsx receives result
    ├─ Checks result.success === true
    ├─ Waits 500ms
    └─ window.location.href = dashboard URL
        ↓
Browser navigates to http://localhost:5174/dashboard
    ├─ Dashboard component mounts
    ├─ AuthContext initializes
    ├─ Reads localStorage["token"]
    ├─ Calls authService.getCurrentUser() with Bearer token
    └─ User info displays
```

---

This comprehensive visual guide helps understand how all components work together!

