/**
 * UI Renderer for Password & Passphrase Generator Tab
 */

import { generateCustomPassword, generatePassphrase } from './generator.js';

export function renderGeneratorUI(containerEl, onUseInAnalyzer, onSaveVault) {
  containerEl.innerHTML = `
    <div class="grid-2">
      <!-- Left Column: Custom Character Password Generator -->
      <div class="glass-card">
        <div class="section-title">
          <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          Custom Password Generator
        </div>

        <div class="password-input-wrapper">
          <input type="text" id="gen-custom-output" class="password-input" readonly value="" />
          <button class="password-toggle-btn copy-btn-custom" title="Copy Password">📋</button>
        </div>

        <div class="slider-group">
          <div class="slider-header">
            <span>Password Length</span>
            <span class="slider-value" id="gen-length-val">18</span>
          </div>
          <input type="range" id="gen-length-slider" min="8" max="64" value="18" />
        </div>

        <div class="checkbox-grid">
          <label class="custom-checkbox">
            <input type="checkbox" id="gen-opt-upper" checked />
            <span>Uppercase (A-Z)</span>
          </label>
          <label class="custom-checkbox">
            <input type="checkbox" id="gen-opt-lower" checked />
            <span>Lowercase (a-z)</span>
          </label>
          <label class="custom-checkbox">
            <input type="checkbox" id="gen-opt-numbers" checked />
            <span>Numbers (0-9)</span>
          </label>
          <label class="custom-checkbox">
            <input type="checkbox" id="gen-opt-symbols" checked />
            <span>Symbols (!@#$)</span>
          </label>
          <label class="custom-checkbox" style="grid-column: 1 / -1;">
            <input type="checkbox" id="gen-opt-ambiguous" checked />
            <span>Avoid ambiguous chars (1, l, I, 0, O)</span>
          </label>
        </div>

        <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
          <button class="btn btn-primary" id="btn-gen-custom">
            ⚡ Generate New
          </button>
          <button class="btn btn-secondary" id="btn-analyze-custom">
            🔍 Analyze Strength
          </button>
          <button class="btn btn-secondary" id="btn-vault-custom">
            💾 Save to Vault
          </button>
        </div>
      </div>

      <!-- Right Column: Memorable Diceware Passphrase Generator -->
      <div class="glass-card">
        <div class="section-title">
          <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
          Memorable Passphrase Generator (Diceware)
        </div>

        <div class="password-input-wrapper">
          <input type="text" id="gen-passphrase-output" class="password-input" readonly value="" />
          <button class="password-toggle-btn copy-btn-passphrase" title="Copy Passphrase">📋</button>
        </div>

        <div class="slider-group">
          <div class="slider-header">
            <span>Word Count</span>
            <span class="slider-value" id="gen-words-val">4</span>
          </div>
          <input type="range" id="gen-words-slider" min="3" max="6" value="4" />
        </div>

        <div class="checkbox-grid">
          <label class="custom-checkbox">
            <input type="checkbox" id="gen-pass-num" checked />
            <span>Append Random Number</span>
          </label>
          <label class="custom-checkbox">
            <input type="checkbox" id="gen-pass-cap" checked />
            <span>Capitalize Words</span>
          </label>
        </div>

        <div style="margin-bottom: 1.25rem;">
          <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem;">Word Separator</div>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-secondary btn-sm sep-btn active" data-sep="-">Hyphen (-)</button>
            <button class="btn btn-secondary btn-sm sep-btn" data-sep=".">Dot (.)</button>
            <button class="btn btn-secondary btn-sm sep-btn" data-sep="_">Underscore (_)</button>
            <button class="btn btn-secondary btn-sm sep-btn" data-sep=" ">Space ( )</button>
          </div>
        </div>

        <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
          <button class="btn btn-primary" id="btn-gen-passphrase">
            🎲 Generate Passphrase
          </button>
          <button class="btn btn-secondary" id="btn-analyze-passphrase">
            🔍 Analyze Strength
          </button>
          <button class="btn btn-secondary" id="btn-vault-passphrase">
            💾 Save to Vault
          </button>
        </div>
      </div>
    </div>
  `;

  // Attach event listeners & initial generators
  let selectedSep = '-';

  const updateCustom = () => {
    const pwd = generateCustomPassword({
      length: parseInt(document.getElementById('gen-length-slider').value),
      includeUpper: document.getElementById('gen-opt-upper').checked,
      includeLower: document.getElementById('gen-opt-lower').checked,
      includeNumbers: document.getElementById('gen-opt-numbers').checked,
      includeSymbols: document.getElementById('gen-opt-symbols').checked,
      avoidAmbiguous: document.getElementById('gen-opt-ambiguous').checked
    });
    document.getElementById('gen-custom-output').value = pwd;
  };

  const updatePassphrase = () => {
    const pass = generatePassphrase(
      parseInt(document.getElementById('gen-words-slider').value),
      selectedSep,
      document.getElementById('gen-pass-num').checked,
      document.getElementById('gen-pass-cap').checked
    );
    document.getElementById('gen-passphrase-output').value = pass;
  };

  // Bind sliders
  document.getElementById('gen-length-slider').addEventListener('input', (e) => {
    document.getElementById('gen-length-val').innerText = e.target.value;
    updateCustom();
  });

  document.getElementById('gen-words-slider').addEventListener('input', (e) => {
    document.getElementById('gen-words-val').innerText = e.target.value;
    updatePassphrase();
  });

  // Bind checkboxes & buttons
  ['gen-opt-upper', 'gen-opt-lower', 'gen-opt-numbers', 'gen-opt-symbols', 'gen-opt-ambiguous'].forEach(id => {
    document.getElementById(id).addEventListener('change', updateCustom);
  });

  ['gen-pass-num', 'gen-pass-cap'].forEach(id => {
    document.getElementById(id).addEventListener('change', updatePassphrase);
  });

  document.querySelectorAll('.sep-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.sep-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      selectedSep = e.target.dataset.sep;
      updatePassphrase();
    });
  });

  document.getElementById('btn-gen-custom').addEventListener('click', updateCustom);
  document.getElementById('btn-gen-passphrase').addEventListener('click', updatePassphrase);

  // Copy buttons
  document.querySelector('.copy-btn-custom').addEventListener('click', () => {
    navigator.clipboard.writeText(document.getElementById('gen-custom-output').value);
    showToast('Copied password to clipboard!');
  });

  document.querySelector('.copy-btn-passphrase').addEventListener('click', () => {
    navigator.clipboard.writeText(document.getElementById('gen-passphrase-output').value);
    showToast('Copied passphrase to clipboard!');
  });

  // Send to analyzer
  document.getElementById('btn-analyze-custom').addEventListener('click', () => {
    onUseInAnalyzer(document.getElementById('gen-custom-output').value);
  });
  document.getElementById('btn-analyze-passphrase').addEventListener('click', () => {
    onUseInAnalyzer(document.getElementById('gen-passphrase-output').value);
  });

  // Save to vault
  document.getElementById('btn-vault-custom').addEventListener('click', () => {
    onSaveVault('Generated Password', document.getElementById('gen-custom-output').value);
  });
  document.getElementById('btn-vault-passphrase').addEventListener('click', () => {
    onSaveVault('Generated Passphrase', document.getElementById('gen-passphrase-output').value);
  });

  // Initial generation
  updateCustom();
  updatePassphrase();
}

function showToast(msg) {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `✨ <span>${msg}</span>`;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}
