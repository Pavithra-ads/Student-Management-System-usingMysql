const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const { validateAuth } = require("../validators/authValidator");

const router = express.Router();

router.post("/register", async (req, res, next) => {
  const errors = validateAuth(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const username = req.body.username.trim();
  const role = req.body.role ?? "staff";

  try {
    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const [result] = await pool.execute(
      "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
      [username, passwordHash, role]
    );
    res.status(201).json({ id: result.insertId, username, role });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Username already exists" });
    }
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  const errors = validateAuth(req.body, false);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const username = req.body.username.trim();

  try {
    const [rows] = await pool.execute(
      "SELECT id, username, password_hash, role FROM users WHERE username = ?",
      [username]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(req.body.password, user.password_hash))) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
    const payload = { id: user.id, username: user.username, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.status(200).json({ token, user: payload });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
