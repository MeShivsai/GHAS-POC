// GHAS POC Backend - Express Application
// WARNING: This file intentionally contains security vulnerabilities
// for GitHub Advanced Security demonstration purposes ONLY.
// DO NOT use this code in production without fixing all flagged issues.

GITHUB_TOKEN=ghp_aBcDeFgHiJkLmNoPqRsTuVwXyZ123456
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const helmet = require('helmet');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const productRoutes = require('./routes/products');
const adminRoutes = require('./routes/admin');
const uploadRoutes = require('./routes/upload');
const reportRoutes = require('./routes/reports');

const app = express();

// --- CONFIG ---
// 🚨 SECRET SCANNING TARGET: Hardcoded credentials (GHAS Secret Scanning will flag these)
const DB_PASSWORD = "P@ssw0rd!SuperSecret123";
const JWT_SECRET = "ghp_fakeTokenForGHASSecretScanningDemo1234567890abc"; // fake GitHub PAT format
const AWS_ACCESS_KEY = "AKIAIOSFODNN7EXAMPLE";
const AWS_SECRET_KEY = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY";
const STRIPE_SECRET = "sk_live_FakeStripeKeyForGHASDemo1234567890";
const SENDGRID_API_KEY = "SG.FakeSendGridKeyForGHAS.DemoKey1234567890abcdef";

// 🚨 INTENTIONALLY WEAK CORS - CodeQL: overly permissive CORS
app.use(cors({ origin: '*', credentials: true }));

app.use(morgan('dev'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Note: helmet is imported but misconfigured below intentionally
app.use(helmet({
  contentSecurityPolicy: false, // 🚨 CSP disabled
  xssFilter: false,             // 🚨 XSS protection disabled
}));

// --- DB CONNECTION ---
const MONGO_URI = process.env.MONGO_URI || `mongodb://admin:${DB_PASSWORD}@localhost:27017/ghas_poc`;
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('DB Error:', err));

// --- ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/reports', reportRoutes);

// 🚨 CodeQL: Serving user-controlled static paths (path traversal risk)
app.use('/static', express.static(path.join(__dirname, '../public')));

// 🚨 CodeQL: Verbose error disclosure — stack traces sent to client
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: err.message,
    stack: err.stack,       // NEVER send stack traces to clients
    config: {
      db: MONGO_URI,        // NEVER expose connection strings
    }
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`JWT_SECRET: ${JWT_SECRET}`); // 🚨 Logging secrets
});

module.exports = app;
