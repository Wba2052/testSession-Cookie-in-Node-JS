const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const router = express.Router();

// ------------------------
// Register
// ------------------------
router.post("/register", async (req, res) => {
  const { username, password } = req.body;
  try {
    const exist = await User.findOne({ username });
    if (exist) return res.status(400).json({ message: "User already exists" });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hash });

    res.json({ message: "User registered" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ------------------------
// Login
// ------------------------
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid password" });

    req.session.userId = user._id;

    // Save session trước khi trả response
    req.session.save((err) => {
      if (err) return res.status(500).json({ message: "Session save failed" });
      res.json({ message: "Logged in" });
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ------------------------
// Profile (require login)
// ------------------------
router.get("/profile", async (req, res) => {
  if (!req.session.userId)
    return res.status(401).json({ message: "Not logged in" });

  try {
    const user = await User.findById(req.session.userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ------------------------
// Dashboard
// ------------------------
router.get("/dashboard", (req, res) => {
  if (!req.session.userId)
    return res.status(401).json({ message: "Not logged in" });
  res.json({ message: "Welcome to dashboard" });
});

// ------------------------
// Logout
// ------------------------
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: "Logout failed" });
    res.clearCookie("sid"); // Xóa cookie trên client
    res.json({ message: "Logged out" });
  });
});

module.exports = router;
