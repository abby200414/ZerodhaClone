require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const { HoldingsModel } = require("./model/HoldingsModel");
const { PositionsModel } = require("./model/PositionsModel");
const { OrdersModel } = require("./model/OrdersModel");
const { UserModel } = require("./model/UserModel");
const { authMiddleware } = require("./middleware/auth");
const authRoutes = require("./routes/auth");

// Environment validation
const PORT = process.env.PORT || 8080;
const uri = process.env.MONGO_URL;
const NODE_ENV = process.env.NODE_ENV || "development";
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

if (!uri) {
  console.error("ERROR: MONGO_URL environment variable is not set!");
  process.exit(1);
}

const app = express();

// CORS with whitelist
const corsOptions = {
  origin: FRONTEND_URL,
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body parser with size limits
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later."
  }
});
app.use("/api/", limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many authentication attempts, please try again later."
  }
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

app.use("/api/auth", authRoutes);

app.get("/allHoldings", authMiddleware, async (req, res) => {
  try {
    const allHoldings = await HoldingsModel.find({ userId: req.userId });
    res.json({
      success: true,
      data: allHoldings
    });
  } catch (error) {
    console.error("Error fetching holdings:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch holdings"
    });
  }
});

app.get("/allPositions", authMiddleware, async (req, res) => {
  try {
    const allPositions = await PositionsModel.find({ userId: req.userId });
    res.json({
      success: true,
      data: allPositions
    });
  } catch (error) {
    console.error("Error fetching positions:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch positions"
    });
  }
});

app.get("/allOrders", authMiddleware, async (req, res) => {
  try {
    const allOrders = await OrdersModel.find({ userId: req.userId })
      .sort({ createdAt: -1 });
    res.json({
      success: true,
      data: allOrders
    });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders"
    });
  }
});

app.post("/newOrder", authMiddleware, async (req, res) => {
  try {
    const { name, qty, price, mode } = req.body;

    if (!name || !qty || !price || !mode) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: name, qty, price, mode"
      });
    }

    if (qty <= 0 || price <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity and price must be positive numbers"
      });
    }

    const newOrder = new OrdersModel({
      userId: req.userId,
      name,
      qty,
      price,
      mode: mode.toUpperCase()
    });

    await newOrder.save();

    const user = await UserModel.findById(req.userId);
    const orderValue = qty * price;

    if (mode.toUpperCase() === "BUY") {
      if (user.funds < orderValue) {
        newOrder.status = "FAILED";
        await newOrder.save();
        return res.status(400).json({
          success: false,
          message: "Insufficient funds"
        });
      }
      user.funds -= orderValue;
      await user.save();
    } else if (mode.toUpperCase() === "SELL") {
      // For SELL orders, simply add the funds (in a real app, verify holdings)
      user.funds += orderValue;
      await user.save();
    }

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: newOrder
    });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({
      success: false,
      message: "Failed to place order"
    });
  }
});

app.get("/user/funds", authMiddleware, async (req, res) => {
  try {
    const user = await UserModel.findById(req.userId);
    res.json({
      success: true,
      data: { 
        funds: user.funds,
        userId: user._id,
        email: user.email
      }
    });
  } catch (error) {
    console.error("Error fetching funds:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch funds"
    });
  }
});

// Add funds endpoint
app.post("/user/add-funds", authMiddleware, async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a positive number"
      });
    }

    if (amount > 1000000) {
      return res.status(400).json({
        success: false,
        message: "Deposit limit is ₹10,00,000"
      });
    }

    const user = await UserModel.findById(req.userId);
    user.funds += amount;
    await user.save();

    res.json({
      success: true,
      message: "Funds added successfully",
      data: { 
        funds: user.funds,
        addedAmount: amount
      }
    });
  } catch (error) {
    console.error("Error adding funds:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add funds"
    });
  }
});

// Withdraw funds endpoint
app.post("/user/withdraw-funds", authMiddleware, async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a positive number"
      });
    }

    const user = await UserModel.findById(req.userId);

    if (user.funds < amount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient funds for withdrawal"
      });
    }

    user.funds -= amount;
    await user.save();

    res.json({
      success: true,
      message: "Withdrawal successful",
      data: { 
        funds: user.funds,
        withdrawnAmount: amount
      }
    });
  } catch (error) {
    console.error("Error withdrawing funds:", error);
    res.status(500).json({
      success: false,
      message: "Failed to withdraw funds"
    });
  }
});

// Cancel order endpoint
app.put("/order/:orderId/cancel", authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await OrdersModel.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this order"
      });
    }

    if (order.status !== "PENDING" && order.status !== "COMPLETED") {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel an order with status: " + order.status
      });
    }

    // Refund funds if it was a BUY order
    if (order.mode === "BUY") {
      const user = await UserModel.findById(req.userId);
      const refundAmount = order.qty * order.price;
      user.funds += refundAmount;
      await user.save();
    }

    order.status = "CANCELLED";
    await order.save();

    res.json({
      success: true,
      message: "Order cancelled successfully",
      data: order
    });
  } catch (error) {
    console.error("Error cancelling order:", error);
    res.status(500).json({
      success: false,
      message: "Failed to cancel order"
    });
  }
});

// Get single order
app.get("/order/:orderId", authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await OrdersModel.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this order"
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch order"
    });
  }
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

mongoose.connect(uri)
  .then(() => {
    console.log("MongoDB Connected successfully");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
