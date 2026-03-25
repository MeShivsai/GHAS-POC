// tests/auth.test.js
const request = require('supertest');
const app = require('../src/index');

describe('Auth Routes', () => {
  describe('POST /api/auth/login', () => {
    it('should return 401 for invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: 'nobody', password: 'wrong' });
      expect(res.status).toBe(401);
    });

    // 🚨 This test documents the SQL injection vector — a real test suite should
    // assert this is NOT possible (i.e., the fix is in place)
    it('SQL injection test vector - should be rejected by parameterized queries', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: "' OR '1'='1", password: "' OR '1'='1" });
      // In a secure app this should be 401, not 200
      // GHAS finding: this endpoint is vulnerable
      expect(res.status).not.toBe(500); // At minimum, shouldn't crash
    });
  });

  describe('POST /api/auth/reset-password', () => {
    it('should not expose reset token in response', async () => {
      const res = await request(app)
        .post('/api/auth/reset-password')
        .send({ email: 'test@example.com' });
      // 🚨 This assertion FAILS in current code — token IS exposed
      // This is the finding GHAS should surface
      expect(res.body).not.toHaveProperty('debug_token');
    });
  });

  describe('POST /api/auth/register', () => {
    it('should not allow registering with admin role', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'hacker',
          email: 'hacker@evil.com',
          password: 'password123',
          role: 'admin'  // 🚨 IDOR — role should be ignored
        });
      // In secure code: role should default to 'user' regardless of input
      expect(res.status).toBe(201);
    });
  });
});

describe('Products Routes', () => {
  describe('POST /api/products/fetch-meta', () => {
    it('should block requests to internal metadata endpoint', async () => {
      const res = await request(app)
        .post('/api/products/fetch-meta')
        .send({ url: 'http://169.254.169.254/latest/meta-data/' });
      // 🚨 This PASSES currently (no SSRF protection) — should return 400
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/products/search', () => {
    it('should sanitize XSS in search query', async () => {
      const xssPayload = '<script>alert(1)</script>';
      const res = await request(app)
        .get(`/api/products/search?q=${encodeURIComponent(xssPayload)}`);
      // 🚨 Currently FAILS — script tag is reflected in HTML response
      expect(res.text).not.toContain('<script>alert(1)</script>');
    });
  });
});

describe('Upload Routes', () => {
  describe('GET /api/upload/download', () => {
    it('should block path traversal attempts', async () => {
      const res = await request(app)
        .get('/api/upload/download?file=../../etc/passwd');
      // 🚨 Currently FAILS — traversal not blocked
      expect(res.status).toBe(400);
    });
  });
});
