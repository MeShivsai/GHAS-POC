// routes/users.js
const express = require('express');
const router = express.Router();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false,
});

// ------------------------------------------------------------------
// GET /api/users/profile
// 🚨 IDOR — any user can view any user's profile by changing the id param
// ------------------------------------------------------------------
router.get('/profile', async (req, res) => {
  const { id } = req.query;

  // 🚨 No check that the requesting user owns this profile
  // 🚨 SQL injection via id param
  const query = `SELECT id, username, email, phone, address, ssn, credit_card 
                 FROM users WHERE id = ${id}`;

  try {
    const [results] = await sequelize.query(query);
    if (!results.length) return res.status(404).json({ error: 'User not found' });

    // 🚨 SSN and credit card returned to client
    res.json({ user: results[0] });
  } catch (err) {
    res.status(500).json({ error: err.message, query });
  }
});

// ------------------------------------------------------------------
// PUT /api/users/update
// 🚨 Mass assignment — user can update any field including role
// ------------------------------------------------------------------
router.put('/update', async (req, res) => {
  const { id } = req.query;
  const updates = req.body; // 🚨 All fields from body passed to DB without allowlist

  const setClauses = Object.keys(updates)
    .map(k => `${k} = '${updates[k]}'`) // 🚨 SQL injection
    .join(', ');

  const query = `UPDATE users SET ${setClauses} WHERE id = ${id}`;

  try {
    await sequelize.query(query);
    res.json({ message: 'User updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------
// GET /api/users/search
// 🚨 NoSQL Injection pattern + Regex DoS
// ------------------------------------------------------------------
router.get('/search', async (req, res) => {
  const { username } = req.query;

  // 🚨 ReDoS: User-controlled regex
  // Payload: "^(a+)+$" causes catastrophic backtracking
  try {
    const regex = new RegExp(username); // 🚨 CodeQL: js/redos
    const query = `SELECT * FROM users WHERE username REGEXP '${username}'`;
    const [results] = await sequelize.query(query);
    res.json({ users: results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
