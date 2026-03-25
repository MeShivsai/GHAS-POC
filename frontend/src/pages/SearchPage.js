// pages/SearchPage.js
// 🚨 DOM XSS via innerHTML, dangerouslySetInnerHTML, and document.write

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { marked } from 'marked';

// 🚨 marked 2.0.7 is vulnerable to ReDoS (CVE-2022-21681)
// Dependabot will flag this

export default function SearchPage() {
  const [results, setResults] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    // 🚨 DOM XSS: Reading search param without sanitization
    // ?q=<script>alert(document.cookie)</script>
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) {
      // 🚨 CodeQL rule: js/xss
      document.getElementById('search-title').innerHTML = `Results for: ${q}`;
      setQuery(q);
    }
  }, []);

  const handleSearch = async () => {
    const res = await axios.get(`/products/search?q=${query}`);

    // 🚨 dangerouslySetInnerHTML with unescaped server response
    setResults(res.data);
  };

  const renderMarkdown = (content) => {
    // 🚨 XSS via marked without sanitization
    // marked converts user markdown to HTML — no DOMPurify used
    return { __html: marked(content) };
  };

  return (
    <div>
      <h1 id="search-title">Product Search</h1>
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search products..."
      />
      <button onClick={handleSearch}>Search</button>

      {/* 🚨 DOM XSS: dangerouslySetInnerHTML with user-controlled content */}
      <div dangerouslySetInnerHTML={{ __html: results }} />

      {/* 🚨 Rendering user-supplied markdown as raw HTML */}
      <div dangerouslySetInnerHTML={renderMarkdown(query)} />
    </div>
  );
}
