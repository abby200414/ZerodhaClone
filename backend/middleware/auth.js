const jwt = require("jsonwebtoken");
const { UserModel } = require("../model/UserModel");

if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error("FATAL: JWT_SECRET environment variable is not set!");
}

const JWT_SECRET = process.env.JWT_SECRET || "dev-key-only-for-testing";
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || "dev-refresh-key-for-testing";

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided."
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await UserModel.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found."
      });
    }

    req.userId = user._id;
    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token."
      });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please login again."
      });
    }
    return res.status(500).json({
      success: false,
      message: "Server error during authentication."
    });
  }
};

const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, REFRESH_SECRET, { expiresIn: "30d" });
};

module.exports = { authMiddleware, generateToken, generateRefreshToken, JWT_SECRET, REFRESH_SECRET };
