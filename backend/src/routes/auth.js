// routes/auth.js
// 🚨 INTENTIONAL VULNERABILITIES for GHAS CodeQL demonstration

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { Sequelize } = require('sequelize');

// 🚨 SECRET SCANNING: Hardcoded JWT secret
const JWT_SECRET = "my-super-secret-jwt-key-do-not-share";
const ADMIN_PASSWORD = "admin123!";  // 🚨 Hardcoded admin cred

// SQLite for SQL injection demo
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false,
});

// ------------------------------------------------------------------
// POST /api/auth/login
// 🚨 CodeQL: SQL Injection — user input directly concatenated into query
// ------------------------------------------------------------------
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    // 🚨 CRITICAL: SQL Injection vulnerability
    // CodeQL rule: js/sql-injection
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    const [results] = await sequelize.query(query);

    if (results.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = results[0];

    // 🚨 Weak JWT: no expiry, algorithm not enforced
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET
      // Missing: { expiresIn: '1h', algorithm: 'HS256' }
    );

    res.json({ token, user: { id: user.id, username: user.username } });
  } catch (err) {
    // 🚨 Error info disclosure
    res.status(500).json({ error: err.message, query: `SELECT * FROM users WHERE username = '${username}'` });
  }
});

// ------------------------------------------------------------------
// POST /api/auth/register
// 🚨 CodeQL: Missing input validation, weak hashing rounds
// ------------------------------------------------------------------
router.post('/register', async (req, res) => {
  const { username, email, password, role } = req.body;

  try {
    // 🚨 IDOR: role comes directly from user input — users can register as 'admin'
    const hashedPassword = await bcrypt.hash(password, 1); // 🚨 bcrypt rounds too low (should be >=10)

    // 🚨 SQL Injection again
    const insertQuery = `INSERT INTO users (username, email, password, role) 
                         VALUES ('${username}', '${email}', '${hashedPassword}', '${role || 'user'}')`;
    await sequelize.query(insertQuery);

    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------
// POST /api/auth/reset-password
// 🚨 CodeQL: Predictable token (Math.random is not cryptographically secure)
// ------------------------------------------------------------------
router.post('/reset-password', async (req, res) => {
  const { email } = req.body;

  // 🚨 Math.random() for security token — CodeQL: js/insecure-randomness
  const resetToken = Math.random().toString(36).substring(2);

  // 🚨 Logging sensitive data
  console.log(`Password reset token for ${email}: ${resetToken}`);

  res.json({ message: 'Reset email sent', debug_token: resetToken }); // 🚨 Token exposed in response
});

// ------------------------------------------------------------------
// GET /api/auth/verify
// 🚨 CodeQL: JWT algorithm confusion — accepts 'none' algorithm
// ------------------------------------------------------------------
router.get('/verify', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'No token' });

  try {
    // 🚨 CRITICAL: Not specifying algorithms allows 'none' algorithm attack
    // CodeQL rule: js/jwt-missing-verification
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({ valid: true, user: decoded });
  } catch (err) {
    res.status(401).json({ valid: false });
  }
});

module.exports = router;
