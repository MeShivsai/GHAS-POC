# Security Policy

## ⚠️ Important Disclaimer

**This repository is a GHAS (GitHub Advanced Security) Proof of Concept.**

It **intentionally contains** security vulnerabilities, hardcoded secrets, and vulnerable dependencies for the purpose of demonstrating GHAS features including:

- CodeQL code scanning
- Secret scanning & push protection
- Dependabot security alerts
- Supply chain security / SBOM
- Dependency review

**DO NOT deploy this application to any environment accessible from the internet.**
**DO NOT use any credentials, keys, or secrets in this repo — they are fake/demo values.**

---

## GHAS Features Being Demonstrated

### 1. Code Scanning (CodeQL)
The following vulnerability categories are intentionally present:

| Category | CWE | Location |
|----------|-----|----------|
| SQL Injection | CWE-89 | `backend/src/routes/auth.js`, `users.js` |
| Command Injection | CWE-78 | `backend/src/routes/products.js`, `admin.js` |
| Path Traversal | CWE-22 | `backend/src/routes/upload.js`, `products.js` |
| XSS (Reflected) | CWE-79 | `backend/src/routes/products.js` |
| XSS (DOM) | CWE-79 | `frontend/src/pages/SearchPage.js`, `App.js` |
| SSRF | CWE-918 | `backend/src/routes/products.js`, `reports.js` |
| Insecure Randomness | CWE-338 | `backend/src/routes/auth.js` |
| Code Injection | CWE-94 | `backend/src/routes/admin.js` |
| SSTI | CWE-94 | `backend/src/routes/admin.js` |
| XXE | CWE-611 | `backend/src/routes/products.js` |
| Open Redirect | CWE-601 | `backend/src/routes/reports.js`, `frontend/LoginPage.js` |
| ReDoS | CWE-400 | `backend/src/routes/users.js` |
| Log Injection | CWE-117 | `backend/src/routes/admin.js` |
| JWT Misconfiguration | CWE-347 | `backend/src/routes/auth.js` |
| Prototype Pollution | CWE-1321 | `backend/src/routes/admin.js` |
| YAML Injection | CWE-502 | `backend/src/routes/admin.js` |
| CSV Injection | CWE-1236 | `backend/src/routes/reports.js` |

### 2. Secret Scanning
Fake secrets intentionally placed in code (NOT real credentials):

| Secret Type | Location |
|-------------|----------|
| GitHub PAT (fake) | `backend/src/index.js` |
| AWS Access Key (fake) | `backend/src/index.js`, `Dockerfile` |
| Stripe Secret Key (fake) | `backend/src/index.js` |
| SendGrid API Key (fake) | `backend/src/index.js` |
| Google API Key (fake) | `frontend/src/App.js` |
| JWT Secret | `backend/src/routes/auth.js` |
| DB Credentials | `docker-compose.yml`, `backend/src/index.js` |

### 3. Dependabot
Intentionally outdated/vulnerable packages:

| Package | Version | Known CVE |
|---------|---------|-----------|
| lodash | 4.17.20 | CVE-2019-10744 (Prototype Pollution) |
| axios | 0.21.1 | CVE-2021-3749 (ReDoS) |
| marked | 2.0.7 | CVE-2022-21681 (ReDoS) |
| minimist | 1.2.5 | CVE-2021-44906 (Prototype Pollution) |
| node-fetch | 2.6.1 | CVE-2022-0235 (Exposure of Sensitive Info) |
| serialize-javascript | 3.1.0 | CVE-2020-7660 (RCE) |
| handlebars | 4.7.6 | CVE-2021-23369 (RCE) |
| jquery | 3.5.1 | CVE-2020-11023 (XSS) |
| node-forge | 0.10.0 | Multiple CVEs |
| express | 4.17.1 | Multiple CVEs |
| mongoose | 5.13.3 | CVE-2022-24304 |
| js-yaml | 3.14.1 | CVE-2021-4235 |

### 4. Supply Chain / SBOM
The `security.yml` workflow generates SPDX-format SBOMs for both frontend and backend.

---

## Reporting Real Security Issues

If you discover a real security vulnerability in this demo repo's **infrastructure or CI** (not the intentional app vulns), please open a GitHub Issue.
