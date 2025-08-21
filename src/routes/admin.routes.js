const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Admin } = require("../models/admin.model");
const { body, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const router = express.Router();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: { message: "Too many login attempts, please try again later" }
});
router.use("/login", authLimiter);
router.use("/signup", authLimiter);

/**************** SIGNUP ****************/
router.post("/signup", [
  body("username")
    .isLength({ min: 3 })
    .withMessage("Username must be at least 3 characters long")
    .isAlphanumeric()
    .withMessage("Username must contain only letters and numbers"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
  body("role")
    .isIn(["admin", "superadmin"])
    .withMessage("Role must be either admin or superadmin")
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: "Validation failed",
        errors: errors.array()
      });
    }

    const { username, password, role } = req.body;

    const existing = await Admin.findOne({ where: { username } });
    if (existing) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await Admin.create({
      username,
      password: hashedPassword,
      role,
    });

    res.status(201).json({ message: "Signup successful" });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Signup failed", error: error.message });
  }
});

/**************** LOGIN ****************/
router.post("/login", [
  body("username").notEmpty().withMessage("Username is required"),
  body("password").notEmpty().withMessage("Password is required")
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: "Validation failed",
        errors: errors.array()
      });
    }

    console.log("Login request received:", req.body);

    const { username, password } = req.body;
    console.log("Login request received:", req.body);
    console.log("Admin not found:", username);
    console.log("Password mismatch for user:", username);
    const admin = await Admin.findOne({ where: { username } });
    if (!admin) {
      console.log("Admin not found:", username);
      return res.status(400).json({ message: "Invalid username or password" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      console.log("Password mismatch for user:", username);
      return res.status(400).json({ message: "Invalid username or password" });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Store token in database
    admin.token = token;
    await admin.save();

    console.log("DB updated with token for user:", admin.username);

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: admin.id,
        username: admin.username,
        role: admin.role
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, message: "Login failed", error: error.message });
  }
});

/**************** LOGOUT ****************/
router.post("/logout", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authorization token required" });
    }

    const token = authHeader.substring(7); // Remove "Bearer " prefix

    // Find admin with this token
    const admin = await Admin.findOne({ where: { token } });
    if (!admin) {
      return res.status(400).json({ message: "Invalid token" });
    }

    // Remove token from database (instead of deleting the admin)
    admin.token = null;
    await admin.save();

    res.json({ message: "Logout successful" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ message: "Logout failed", error: error.message });
  }
});

/**************** VERIFY TOKEN ****************/
router.get("/verify", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ valid: false, message: "Authorization token required" });
    }

    const token = authHeader.substring(7);

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if token exists in database
    const admin = await Admin.findOne({
      where: {
        id: decoded.id,
        token: token
      }
    });

    if (!admin) {
      return res.status(401).json({ valid: false, message: "Invalid token" });
    }

    res.json({
      valid: true,
      user: {
        id: admin.id,
        username: admin.username,
        role: admin.role
      }
    });
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ valid: false, message: "Invalid token" });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ valid: false, message: "Token expired" });
    }

    console.error("Token verification error:", error);
    res.status(500).json({ valid: false, message: "Token verification failed" });
  }
});

module.exports = router;