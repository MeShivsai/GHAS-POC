// routes/reports.js
// 🚨 INTENTIONAL VULNERABILITIES for GHAS CodeQL demonstration

const express = require('express');
const router = express.Router();
const axios = require('axios');
const fs = require('fs');

// ------------------------------------------------------------------
// POST /api/reports/webhook
// 🚨 SSRF — server makes HTTP request to user-controlled URL
// ------------------------------------------------------------------
router.post('/webhook', async (req, res) => {
  const { callbackUrl, reportData } = req.body;

  // 🚨 SSRF: No validation of callbackUrl
  // Attacker can target: http://localhost:27017 (MongoDB)
  //                      http://169.254.169.254/latest/meta-data/
  //                      http://internal-service.company.internal/api/admin
  try {
    const response = await axios.post(callbackUrl, reportData, {
      timeout: 10000,
      // 🚨 No allowlist of permitted domains
      // 🚨 No blocking of private IP ranges
    });
    res.json({ status: 'Webhook sent', response: response.data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------
// GET /api/reports/export
// 🚨 CSV Injection — user data injected into CSV without escaping
// ------------------------------------------------------------------
router.get('/export', (req, res) => {
  const users = [
    { name: '=cmd|" /C calc"!A0', email: 'attacker@evil.com', role: 'user' },  // 🚨 Example payload
    { name: 'John Doe', email: 'john@app.com', role: 'user' },
  ];

  // 🚨 CSV Injection: No escaping of formula characters (=, +, -, @)
  // Opening in Excel executes the formula
  const csvRows = users.map(u => `${u.name},${u.email},${u.role}`);
  const csv = ['Name,Email,Role', ...csvRows].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=report.csv');
  res.send(csv);
});

// ------------------------------------------------------------------
// POST /api/reports/fetch-external
// 🚨 Open Redirect + SSRF
// ------------------------------------------------------------------
router.get('/redirect', (req, res) => {
  const { url } = req.query;

  // 🚨 Open redirect — no domain validation
  // Phishing: /api/reports/redirect?url=https://evil.com/fake-login
  res.redirect(url);
});

module.exports = router;
