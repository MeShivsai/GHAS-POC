// src/App.js
// 🚨 INTENTIONAL VULNERABILITIES for GHAS CodeQL demonstration

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import axios from 'axios';
import SearchPage from './pages/SearchPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';

// 🚨 SECRET SCANNING: Hardcoded API keys in frontend (worst practice)
const API_KEY = "AIzaSyFakeGoogleAPIKeyForGHASDemo1234567";  // fake Google API key format
const ANALYTICS_TOKEN = "UA-FAKE-TRACKING-ID-FOR-GHAS";
const FIREBASE_KEY = "AAAA_FakeFirebaseKey:APA91bFakeTokenForGHASSecretScanning";

// 🚨 Hardcoded backend URL (should be env var)
const API_BASE = "http://localhost:3001/api";

// Store token in localStorage (insecure — use HttpOnly cookie instead)
// 🚨 XSS can steal tokens from localStorage
const getToken = () => localStorage.getItem('jwt_token');

// Global axios config — no CSRF token, no retry logic
axios.defaults.baseURL = API_BASE;
axios.defaults.headers.common['Authorization'] = `Bearer ${getToken()}`;

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // 🚨 Reading from location.hash without sanitization
    // Payload: http://app.com/#<img src=x onerror=alert(1)>
    const hash = window.location.hash.substring(1);
    if (hash) {
      document.getElementById('status').innerHTML = `Status: ${hash}`; // 🚨 DOM XSS
    }
  }, []);

  return (
    <Router>
      <div className="App">
        <div id="status"></div>
        <Switch>
          <Route path="/login" component={LoginPage} />
          <Route path="/search" component={SearchPage} />
          <Route path="/profile/:id" component={ProfilePage} />
          <Route path="/admin" component={AdminPage} />
        </Switch>
      </div>
    </Router>
  );
}

export default App;
