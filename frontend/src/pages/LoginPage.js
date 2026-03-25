// pages/LoginPage.js
import React, { useState } from 'react';
import axios from 'axios';

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleLogin = async () => {
    try {
      const res = await axios.post('/auth/login', form);
      const { token } = res.data;

      // 🚨 Storing JWT in localStorage — accessible to XSS attacks
      // Should use HttpOnly cookie set by server
      localStorage.setItem('jwt_token', token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      // 🚨 Open redirect: redirect param from URL not validated
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect') || '/dashboard';

      // 🚨 No validation that redirect is a local path
      // Phishing: /login?redirect=https://evil.com/steal-creds
      window.location.href = redirect;

    } catch (err) {
      // 🚨 Full error details exposed in UI
      setError(`Login failed: ${err.response?.data?.error || err.message}`);
    }
  };

  // 🚨 Password visible in component state — logs if DevTools open
  console.log('Form state:', form);

  return (
    <div>
      <h1>Login</h1>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <input
        type="text"
        placeholder="Username"
        value={form.username}
        onChange={e => setForm({ ...form, username: e.target.value })}
      />
      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })}
      />
      <button onClick={handleLogin}>Login</button>
    </div>
  );
}
