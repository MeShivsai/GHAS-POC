// routes/admin.js
// 🚨 INTENTIONAL VULNERABILITIES for GHAS CodeQL demonstration

const express = require('express');
const router = express.Router();
const _ = require('lodash');   // vulnerable version 4.17.20
const fs = require('fs');
const yaml = require('js-yaml');
const { exec } = require('child_process');
const vm = require('vm');

// ------------------------------------------------------------------
// POST /api/admin/merge-config
// 🚨 Prototype Pollution via lodash merge (CVE-2019-10744)
// Dependabot will flag lodash 4.17.20 for this exact CVE
// ------------------------------------------------------------------
router.post('/merge-config', (req, res) => {
  const { userConfig } = req.body;
  const defaultConfig = { theme: 'light', language: 'en' };

  // 🚨 lodash _.merge with user-controlled object = prototype pollution
  // Payload: {"__proto__": {"isAdmin": true}}
  const merged = _.merge({}, defaultConfig, userConfig);

  res.json({ config: merged });
});

// ------------------------------------------------------------------
// POST /api/admin/load-yaml
// 🚨 CodeQL: YAML deserialization — js-yaml safeLoad vs load
// ------------------------------------------------------------------
router.post('/load-yaml', (req, res) => {
  const { yamlContent } = req.body;

  try {
    // 🚨 yaml.load() (not safeLoad) allows arbitrary JS execution
    // CodeQL rule: js/unsafe-deserialization
    const parsed = yaml.load(yamlContent);
    res.json({ config: parsed });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ------------------------------------------------------------------
// POST /api/admin/run-script
// 🚨 CodeQL: Code injection via vm.runInNewContext with user input
// ------------------------------------------------------------------
router.post('/run-script', (req, res) => {
  const { script, context } = req.body;

  try {
    // 🚨 CRITICAL: Code injection — never eval/run user-provided scripts
    // vm.runInNewContext is NOT a security sandbox
    // CodeQL rule: js/code-injection
    const result = vm.runInNewContext(script, context || {});
    res.json({ result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------
// GET /api/admin/logs
// 🚨 CodeQL: Log injection — user input embedded into logs
// ------------------------------------------------------------------
router.get('/logs', (req, res) => {
  const { filter } = req.query;

  // 🚨 Log injection: attacker can inject fake log entries
  // e.g., filter = "test\n[CRITICAL] Admin logged in as root"
  console.log(`Admin log filter request: ${filter}`);

  const logPath = '/var/log/app/app.log';

  // 🚨 Path traversal via exec + user input
  exec(`grep "${filter}" /var/log/app/app.log`, (err, stdout) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ logs: stdout });
  });
});

// ------------------------------------------------------------------
// POST /api/admin/template-render  
// 🚨 CodeQL: Server-Side Template Injection (SSTI)
// ------------------------------------------------------------------
router.post('/template-render', (req, res) => {
  const ejs = require('ejs');
  const { template, data } = req.body;

  try {
    // 🚨 SSTI: Rendering user-controlled EJS template
    // Payload: "<%= process.mainModule.require('child_process').execSync('id') %>"
    // CodeQL rule: js/server-side-template-injection  
    const rendered = ejs.render(template, data || {});
    res.json({ rendered });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------------------------------------
// DELETE /api/admin/cache
// 🚨 No CSRF protection, no rate limiting, no auth check
// ------------------------------------------------------------------
router.delete('/cache', (req, res) => {
  // 🚨 Destructive operation with zero authorization
  exec('rm -rf /tmp/cache/*', (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cache cleared' });
  });
});

// ------------------------------------------------------------------
// GET /api/admin/users  
// 🚨 Returns all users including passwords — sensitive data exposure
// ------------------------------------------------------------------
router.get('/users', async (req, res) => {
  // 🚨 No auth middleware on admin routes
  // 🚨 Returns raw password hashes — should never be returned
  const users = [
    { id: 1, username: 'admin', email: 'admin@app.com', password: '$2b$01$hashedpassword', role: 'admin' },
    { id: 2, username: 'john', email: 'john@app.com', password: '$2b$01$anotherhash', role: 'user' },
  ];
  res.json({ users }); // 🚨 Password hashes exposed
});

module.exports = router;
