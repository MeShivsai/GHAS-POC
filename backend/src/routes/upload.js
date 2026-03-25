// routes/upload.js
// 🚨 INTENTIONAL VULNERABILITIES for GHAS CodeQL demonstration

const express = require('express');
const router = express.Router();
const fileUpload = require('express-fileupload');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

router.use(fileUpload());

// ------------------------------------------------------------------
// POST /api/upload/file
// 🚨 Unrestricted File Upload — no type validation, no size limit
// ------------------------------------------------------------------
router.post('/file', (req, res) => {
  if (!req.files || !req.files.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const uploadedFile = req.files.file;
  const { destination } = req.body;

  // 🚨 CRITICAL: Path traversal via destination param
  // Attacker sends destination = "../../etc/cron.d" to place a cron job
  // CodeQL rule: js/path-injection
  const uploadPath = path.join('/var/uploads', destination || '', uploadedFile.name);

  // 🚨 No file type validation — attacker can upload .php, .sh, .exe
  // 🚨 No file size limit
  uploadedFile.mv(uploadPath, (err) => {
    if (err) return res.status(500).json({ error: err.message });

    // 🚨 Command injection via filename
    exec(`chmod 644 ${uploadPath}`, (execErr) => {
      if (execErr) console.error(execErr);
    });

    res.json({
      message: 'File uploaded',
      path: uploadPath,      // 🚨 Exposing internal file system path
      size: uploadedFile.size,
      mimetype: uploadedFile.mimetype,  // 🚨 Trusting client-provided MIME type
    });
  });
});

// ------------------------------------------------------------------
// POST /api/upload/avatar
// 🚨 No image validation, stored XSS via SVG upload
// ------------------------------------------------------------------
router.post('/avatar', (req, res) => {
  if (!req.files || !req.files.avatar) {
    return res.status(400).json({ error: 'No avatar uploaded' });
  }

  const avatar = req.files.avatar;

  // 🚨 SVG files can contain embedded JavaScript — stored XSS
  // No validation that the file is actually an image
  const avatarPath = path.join('/var/uploads/avatars', avatar.name);

  avatar.mv(avatarPath, (err) => {
    if (err) return res.status(500).json({ error: err.message });

    // 🚨 Returning user-controlled filename in response without sanitization
    res.json({
      avatarUrl: `/static/avatars/${avatar.name}`,
      message: `Avatar ${avatar.name} uploaded successfully`,  // 🚨 Reflected XSS risk
    });
  });
});

// ------------------------------------------------------------------
// GET /api/upload/download
// 🚨 Path Traversal — arbitrary file read
// ------------------------------------------------------------------
router.get('/download', (req, res) => {
  const { file } = req.query;

  // 🚨 Path traversal: ?file=../../etc/passwd
  // No path normalization or jail check
  const filePath = '/var/uploads/' + file;  // 🚨 Direct string concat, no path.resolve jail

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  res.download(filePath);
});

module.exports = router;
