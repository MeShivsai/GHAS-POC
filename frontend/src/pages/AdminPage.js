// pages/AdminPage.js
// 🚨 INTENTIONAL VULNERABILITIES for GHAS CodeQL demonstration

import React, { useState } from 'react';
import axios from 'axios';

export default function AdminPage() {
  const [script, setScript] = useState('');
  const [yamlInput, setYamlInput] = useState('');
  const [output, setOutput] = useState('');

  // 🚨 CodeQL: js/code-injection — eval of user input
  const runScript = () => {
    try {
      // eslint-disable-next-line no-eval
      const result = eval(script);  // 🚨 NEVER eval user input
      setOutput(String(result));
    } catch (err) {
      setOutput(`Error: ${err.message}`);
    }
  };

  const loadYaml = async () => {
    const res = await axios.post('/admin/load-yaml', { yamlContent: yamlInput });
    setOutput(JSON.stringify(res.data));
  };

  const mergeConfig = async () => {
    try {
      // 🚨 Prototype pollution payload can be sent here:
      // {"__proto__": {"isAdmin": true}}
      const userConfig = JSON.parse(yamlInput);
      const res = await axios.post('/admin/merge-config', { userConfig });
      setOutput(JSON.stringify(res.data));
    } catch (err) {
      setOutput(`Parse error: ${err.message}`);
    }
  };

  const clearCache = async () => {
    // 🚨 No CSRF token, no confirmation dialog for destructive action
    await axios.delete('/admin/cache');
    setOutput('Cache cleared');
  };

  // 🚨 No role check — any authenticated user hitting /admin gets this UI
  return (
    <div>
      <h1>Admin Panel</h1>

      <section>
        <h2>Run Script (eval)</h2>
        <textarea
          value={script}
          onChange={e => setScript(e.target.value)}
          placeholder="Enter JavaScript to execute..."
          rows={5}
        />
        <button onClick={runScript}>Execute</button>
      </section>

      <section>
        <h2>Load YAML Config</h2>
        <textarea
          value={yamlInput}
          onChange={e => setYamlInput(e.target.value)}
          rows={5}
        />
        <button onClick={loadYaml}>Load YAML</button>
        <button onClick={mergeConfig}>Merge Config (Prototype Pollution Demo)</button>
      </section>

      <section>
        <h2>Danger Zone</h2>
        {/* 🚨 No confirmation, no CSRF */}
        <button onClick={clearCache} style={{ background: 'red', color: 'white' }}>
          Clear All Cache
        </button>
      </section>

      <pre>{output}</pre>
    </div>
  );
}
