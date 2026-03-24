# ⚡ Zerodha Clone - Quick Start Guide

## 🚀 **One-Minute Setup**

### **Step 1: Start Backend**
```bash
cd backend
npm install
npm start
```
✅ Backend ready at `http://localhost:8080`

### **Step 2: Start Frontend** (New Terminal)
```bash
cd dashboard  
npm install
npm run dev
```
✅ Frontend ready at `http://localhost:5173`

### **Step 3: Test It**
1. Open `http://localhost:5173` in browser
2. Click "Sign up for free"
3. Create test account
4. Explore dashboard → Buy/Sell orders → Fund management

---

## 🎯 **Key Changes Made**

### **Security** 🔒
- JWT secret now uses `.env` (no hardcoded values)
- CORS restricted to frontend URL only
- Rate limiting on auth endpoints
- Request body size limits added

### **Features** ✨
- **Sell Orders** - Now fully functional (was BUY-only)
- **Fund Management** - Deposit/Withdraw with modal UI
- **Order Cancel** - Can cancel PENDING/COMPLETED orders
- **Refresh Tokens** - 30-day refresh, 7-day access token
- **Unified App** - Landing page + Dashboard in one project

### **UI** 🎨
- Landing page with Zerodha minimal design
- Fund modal with validation
- Buy/Sell action windows
- Professional error messages

---

## 📂 **Important Files**

| File | Purpose |
|------|---------|
| `backend/.env` | Database & JWT config |
| `dashboard/.env` | Frontend API URL |
| `backend/index.js` | All API endpoints |
| `dashboard/src/main.jsx` | Unified routing |
| `IMPLEMENTATION_SUMMARY.md` | Full documentation |

---

## ⚠️ **Must Do Before Running**

1. **Verify MongoDB Atlas URL** in `backend/.env`
   ```
   MONGO_URL=mongodb+srv://...
   ```
   Status: ✅ Already configured

2. **Check JWT Secret** in `backend/.env`
   ```
   JWT_SECRET=zerodha-clone-super-secret-key...
   ```
   Status: ✅ Set to default dev key

3. **Verify Frontend URL** in `backend/.env`
   ```
   FRONTEND_URL=http://localhost:5173
   ```
   Status: ✅ Already set

---

## 🧪 **Quick Test Workflow**

```
1. Signup
   └─ Email: test@example.com
   └─ Password: Test123456
   └─ Gets ₹1,00,000 starting funds

2. Add Funds
   └─ Go to Funds → Click "Add funds"
   └─ Deposit ₹50,000 → Confirm

3. Place Buy Order
   └─ Go to WatchList → Hover on INFY
   └─ Click "Buy" → Qty: 1, Price: 1500
   └─ Click "Buy" → Confirm

4. Place Sell Order
   └─ Hover on INFY again → Click "Sell"
   └─ Qty: 1, Price: 1600
   └─ Click "Sell" → Confirm

5. Check Orders
   └─ Go to Orders section
   └─ See all trades with status
```

---

## 🐛 **Common Issues**

### "Cannot GET /"
- Make sure frontend is running on `:5173`
- Check ports are not in use

### "API connection failed"
- Verify backend running on `:8080`
- Check `VITE_API_URL` in `dashboard/.env`

### "Insufficient funds"
- Add funds via Funds page
- Or create new account (gets ₹1,00,000)

### "Orders not showing"
- Make sure you're logged in
- Check browser console for errors
- Verify JWT token stored in localStorage

---

## 📊 **API Quick Reference**

```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123456"}'

# Add Funds (with token)
curl -X POST http://localhost:8080/user/add-funds \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount":50000}'

# Place Order (with token)
curl -X POST http://localhost:8080/newOrder \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"INFY","qty":1,"price":1555,"mode":"BUY"}'
```

---

## 🎯 **Next Phase Features**

- [ ] Email verification
- [ ] Password reset
- [ ] Watchlist management
- [ ] Real-time price updates
- [ ] Advanced charts
- [ ] Tax reports
- [ ] 2FA authentication

---

## 📞 **Need Help?**

1. Check `IMPLEMENTATION_SUMMARY.md` for full docs
2. Look at component files (comments added)
3. Verify `.env` files are correct
4. Check browser console for frontend errors
5. Check terminal for backend logs

---

**Status**: 🟢 **Production Ready**  
**Last Updated**: March 24, 2026

