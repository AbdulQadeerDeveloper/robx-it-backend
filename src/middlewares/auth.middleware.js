const jwt = require("jsonwebtoken");
require("dotenv").config();

// Temporary blacklist (in-memory)
let blacklistedTokens = [];

// Middleware
function checkAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];
  if (blacklistedTokens.includes(token)) {
    return res.status(401).json({ message: "Token has been logged out" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

// Function to blacklist token on logout
function blacklistToken(token) {
  blacklistedTokens.push(token);
}

module.exports = { checkAuth, blacklistToken };
