const express = require("express");
const router = express.Router();
const User = require("../models/User");

const auth = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { formatUser } = require("../utils/formatters");

router.post("/", auth, allowRoles("MANAGER"), async (req, res) => {
  try {
    const { password, ...otherData } = req.body;
    let userData = { ...otherData };

    if (password) {
      const bcrypt = require("bcrypt");
      userData.password = await bcrypt.hash(password, 10);
    }

    const user = await User.create(userData);
    res.status(201).json(formatUser(user));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/", auth, allowRoles("MANAGER"), async (req, res) => {
  try {
    const users = await User.find().populate("role");
    res.json(users.map(formatUser));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
