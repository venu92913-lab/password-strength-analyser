/**
 * UI Renderer for Cryptography Learning & Security Lab Tab
 */

import { sha256, sha512, sha1, md5Sim, generateSalt, hashWithSalt } from './crypto-utils.js';

export function renderCryptoLabUI(containerEl) {
  containerEl.innerHTML = `
    <!-- Section 1: Interactive Shannon Entropy Math Lab -->
    <div class="glass-card" style="margin-bottom: 1.5rem;">
      <div class="section-title">
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        Interactive Shannon Entropy Math Explorer
      </div>

      <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem;">
        Password security is measured in <strong>bits of entropy</strong>, derived from Claude Shannon's information theory.
        Adjust the sliders below to explore how Character Pool Size ($R$) and Password Length ($L$) impact total combinations ($N = R^L$).
      </p>

      <div class="formula-box">
        E = L &times; log<sub>2</sub>(R) &nbsp;|&nbsp; Search Space N = R<sup>L</sup>
      </div>

      <div class="grid-2" style="margin-top: 1rem;">
        <div>
          <div class="slider-group">
            <div class="slider-header">
              <span>Password Length (L)</span>
              <span class="slider-value" id="lab-len-val">12</span>
            </div>
            <input type="range" id="lab-len-slider" min="1" max="64" value="12" />
          </div>

          <div class="slider-group">
            <div class="slider-header">
              <span>Character Pool Size (R)</span>
              <span class="slider-value" id="lab-pool-val">94</span>
            </div>
            <input type="range" id="lab-pool-slider" min="2" max="95" value="94" />
          </div>
        </div>

        <div style="background: rgba(0,0,0,0.4); padding: 1.25rem; border-radius: 14px; border: 1px solid var(--border-glass);">
          <div style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">Calculated Entropy</div>
          <div style="font-size: 2.2rem; font-weight: 800; color: var(--primary-cyan); font-family: var(--font-mono);" id="lab-calc-bits">
            78.7 bits
          </div>

          <div style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; margin-top: 0.8rem;">Total Search Combinations (N)</div>
          <div style="font-size: 1.1rem; font-weight: 700; color: var(--accent-emerald); font-family: var(--font-mono); word-break: break-all;" id="lab-calc-combinations">
            4.75 &times; 10<sup>23</sup>
          </div>

          <div style="font-size: 0.85rem; color: var(--text-main); margin-top: 0.75rem; background: rgba(0, 243, 255, 0.08); padding: 0.6rem; border-radius: 8px;" id="lab-calc-takeaway">
            💡 Adding 1 extra character to length increases security by a factor of 94&times;!
          </div>
        </div>
      </div>
    </div>

    <!-- Section 2: Salting & Rainbow Table Prevention Demo -->
    <div class="glass-card" style="margin-bottom: 1.5rem;">
      <div class="section-title">
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        Salting vs. Rainbow Tables Interactive Demo
      </div>

      <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">
        A <strong>Salt</strong> is a unique random string appended to a password before hashing. Even if two users choose the exact same password, unique salts ensure their stored hashes are completely different, defeating precomputed <strong>Rainbow Tables</strong>!
      </p>

      <div style="margin-bottom: 1rem;">
        <label style="font-size: 0.85rem; color: var(--text-muted); display: block; margin-bottom: 0.4rem;">Sample Password</label>
        <input type="text" id="salt-demo-input" class="password-input" value="secret123" style="padding: 0.75rem 1rem;" />
      </div>

      <div class="grid-2">
        <div style="background: rgba(0,0,0,0.4); padding: 1rem; border-radius: 12px; border: 1px solid var(--border-glass);">
          <div style="font-weight: 700; color: var(--accent-amber); font-size: 0.9rem;">User A (Unique Salt #1)</div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.3rem;">Salt: <code class="hash-mono" id="salt1-hex">loading...</code></div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.2rem;">Salted SHA-256 Hash:</div>
          <div class="hash-mono" style="font-size: 0.85rem; word-break: break-all; color: var(--primary-cyan); margin-top: 0.2rem;" id="hash1-hex">loading...</div>
        </div>

        <div style="background: rgba(0,0,0,0.4); padding: 1rem; border-radius: 12px; border: 1px solid var(--border-glass);">
          <div style="font-weight: 700; color: var(--accent-emerald); font-size: 0.9rem;">User B (Unique Salt #2)</div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.3rem;">Salt: <code class="hash-mono" id="salt2-hex">loading...</code></div>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.2rem;">Salted SHA-256 Hash:</div>
          <div class="hash-mono" style="font-size: 0.85rem; word-break: break-all; color: var(--primary-cyan); margin-top: 0.2rem;" id="hash2-hex">loading...</div>
        </div>
      </div>
    </div>

    <!-- Section 3: Live Cryptographic Hashing Playground -->
    <div class="glass-card" style="margin-bottom: 1.5rem;">
      <div class="section-title">
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
        Live Web Crypto Hashing Playground
      </div>

      <div style="margin-bottom: 1rem;">
        <label style="font-size: 0.85rem; color: var(--text-muted); display: block; margin-bottom: 0.4rem;">Type any plaintext message:</label>
        <input type="text" id="hash-lab-input" class="password-input" value="Hello Cryptography!" style="padding: 0.75rem 1rem;" />
      </div>

      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div style="background: rgba(0,0,0,0.3); padding: 0.8rem 1rem; border-radius: 10px; border: 1px solid var(--border-glass);">
          <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">SHA-256 (256-bit Secure Hash Standard)</div>
          <div class="hash-mono" id="hash-out-sha256" style="word-break: break-all; font-size: 0.9rem; margin-top: 0.2rem;">...</div>
        </div>

        <div style="background: rgba(0,0,0,0.3); padding: 0.8rem 1rem; border-radius: 10px; border: 1px solid var(--border-glass);">
          <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">SHA-512 (512-bit High Security)</div>
          <div class="hash-mono" id="hash-out-sha512" style="word-break: break-all; font-size: 0.85rem; margin-top: 0.2rem;">...</div>
        </div>

        <div style="background: rgba(0,0,0,0.3); padding: 0.8rem 1rem; border-radius: 10px; border: 1px solid var(--border-glass);">
          <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">SHA-1 (160-bit Deprecated / Breach Range Query Standard)</div>
          <div class="hash-mono" id="hash-out-sha1" style="word-break: break-all; font-size: 0.9rem; margin-top: 0.2rem;">...</div>
        </div>

        <div style="background: rgba(0,0,0,0.3); padding: 0.8rem 1rem; border-radius: 10px; border: 1px solid var(--border-glass);">
          <div style="font-size: 0.75rem; color: var(--accent-amber); text-transform: uppercase;">MD5 (128-bit Obsolete / Vulnerable to Collisions)</div>
          <div class="hash-mono" id="hash-out-md5" style="word-break: break-all; font-size: 0.9rem; margin-top: 0.2rem; color: var(--accent-amber);">...</div>
        </div>
      </div>
    </div>

    <!-- Section 4: k-Anonymity Zero Knowledge Concept -->
    <div class="glass-card">
      <div class="section-title">
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        k-Anonymity Breach Detection Architecture
      </div>

      <p style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.6;">
        How can a password strength tool check if your password was leaked in data breaches <strong>without ever sending your password to an external server?</strong>
      </p>

      <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 1rem;">
        <div style="flex: 1; min-width: 250px; background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 12px; border: 1px solid var(--border-glass);">
          <div style="font-weight: 700; color: var(--primary-cyan); font-size: 0.9rem; margin-bottom: 0.4rem;">Step 1: Local SHA-1 Hash</div>
          <p style="font-size: 0.8rem; color: var(--text-muted);">
            Browser hashes your password locally. E.g., <code>"password"</code> becomes <code>5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8</code>.
          </p>
        </div>

        <div style="flex: 1; min-width: 250px; background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 12px; border: 1px solid var(--border-glass);">
          <div style="font-weight: 700; color: var(--primary-cyan); font-size: 0.9rem; margin-bottom: 0.4rem;">Step 2: Send 5-Character Prefix</div>
          <p style="font-size: 0.8rem; color: var(--text-muted);">
            Browser sends ONLY the first 5 characters (<code>5BAA6</code>) to the API endpoint.
          </p>
        </div>

        <div style="flex: 1; min-width: 250px; background: rgba(0,0,0,0.3); padding: 1rem; border-radius: 12px; border: 1px solid var(--border-glass);">
          <div style="font-weight: 700; color: var(--primary-cyan); font-size: 0.9rem; margin-bottom: 0.4rem;">Step 3: Local Match</div>
          <p style="font-size: 0.8rem; color: var(--text-muted);">
            API returns thousands of hashes starting with <code>5BAA6</code>. Browser checks locally if your suffix matches!
          </p>
        </div>
      </div>
    </div>
  `;

  // Bind Entropy Sliders
  const updateEntropyMath = () => {
    const L = parseInt(document.getElementById('lab-len-slider').value);
    const R = parseInt(document.getElementById('lab-pool-slider').value);

    document.getElementById('lab-len-val').innerText = L;
    document.getElementById('lab-pool-val').innerText = R;

    const bits = L * Math.log2(R);
    document.getElementById('lab-calc-bits').innerText = `${bits.toFixed(1)} bits`;

    const combinations = Math.pow(R, L);
    if (combinations > 1e15) {
      document.getElementById('lab-calc-combinations').innerHTML = `${combinations.toExponential(2)}`;
    } else {
      document.getElementById('lab-calc-combinations').innerText = Math.round(combinations).toLocaleString();
    }

    document.getElementById('lab-calc-takeaway').innerText =
      `💡 Increasing length from ${L} to ${L + 1} expands search space by a factor of ${R}×!`;
  };

  document.getElementById('lab-len-slider').addEventListener('input', updateEntropyMath);
  document.getElementById('lab-pool-slider').addEventListener('input', updateEntropyMath);
  updateEntropyMath();

  // Bind Salting Demo
  const updateSaltingDemo = async () => {
    const pwd = document.getElementById('salt-demo-input').value;
    const salt1 = generateSalt(8);
    const salt2 = generateSalt(8);

    const hash1 = await hashWithSalt(pwd, salt1);
    const hash2 = await hashWithSalt(pwd, salt2);

    document.getElementById('salt1-hex').innerText = salt1;
    document.getElementById('hash1-hex').innerText = hash1;
    document.getElementById('salt2-hex').innerText = salt2;
    document.getElementById('hash2-hex').innerText = hash2;
  };

  document.getElementById('salt-demo-input').addEventListener('input', updateSaltingDemo);
  updateSaltingDemo();

  // Bind Hashing Playground
  const updateHashingPlayground = async () => {
    const text = document.getElementById('hash-lab-input').value;
    document.getElementById('hash-out-sha256').innerText = await sha256(text);
    document.getElementById('hash-out-sha512').innerText = await sha512(text);
    document.getElementById('hash-out-sha1').innerText = (await sha1(text)).toUpperCase();
    document.getElementById('hash-out-md5').innerText = md5Sim(text);
  };

  document.getElementById('hash-lab-input').addEventListener('input', updateHashingPlayground);
  updateHashingPlayground();
}
