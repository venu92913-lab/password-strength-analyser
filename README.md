# 🛡️ CipherGuard - Password Strength Analyzer & Salted Vault

An interactive, high-performance web application designed to evaluate user password security, generate strong alternatives, and prevent password reuse using salted cryptographic hashes.

![Password Security](https://img.shields.io/badge/Security-Web%20Crypto%20API-cyan)
![License](https://img.shields.io/badge/License-MIT-emerald)

---

## 🌟 Key Features

1. **Real-Time Password Strength & Entropy Engine**:
   - **Shannon Entropy Gauge**: Calculates exact information entropy ($E = L \cdot \log_2(R)$) with animated SVG circular gauge & 5-tier classification (*Very Weak*, *Weak*, *Moderate*, *Strong*, *Unbreakable*).
   - **Character Visual Heatmap**: Color-coded chips breaking down character types (Uppercase, Lowercase, Numbers, Symbols, and Leet-speak substitutions).
   - **Vulnerability Detector**: Flags dictionary words, spatial keyboard patterns (`qwerty`, `123456`), and repeated characters.

2. **Smart Password & Passphrase Generator**:
   - **Custom Password Generator**: Customizable length (8-64), character sets, and ambiguous character filter (`1, l, I, 0, O`).
   - **Diceware Memorable Passphrase Generator**: Multi-word passphrases (e.g. `Cosmic-Falcon-Quantum-Beacon!79`).
   - **"Fix My Password" Smart Enhancer**: Upgrades weak input passwords into strong, memorable alternatives.

3. **Salted Password Database & Reuse Detector**:
   - **Zero-Knowledge Hash Storage**: Saves passwords locally using **Salted SHA-256 Hashes** (`SHA-256(16-byte Salt + Password)`).
   - **Instant Password Reuse Alert**: Cross-checks entered passwords against stored hashes and fires a high-visibility warning banner on matches.

---

## 🛠️ Technology Stack

- **Frontend Core**: Vanilla ES6 JavaScript Modules, HTML5, CSS3 Glassmorphism
- **Cryptography**: Native Browser Web Crypto API (`window.crypto.subtle`)
- **Storage**: LocalStorage / IndexedDB Salted Hash Storage
- **Design & Typography**: Google Fonts (*Plus Jakarta Sans* & *Fira Code*), Animated Canvas Particles

---

## 🚀 How to Run Locally

1. Clone or download this repository.
2. Open terminal in the project folder.
3. Serve using any HTTP server:
   ```bash
   python -m http.server 8000
   ```
4. Open your browser and navigate to `http://localhost:8000`.

---

## 📄 License

MIT License. Educational & Personal Security Tool.
