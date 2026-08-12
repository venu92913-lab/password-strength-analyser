/**
 * UI Renderer for Password Vault & Reuse Prevention Database Tab
 */

import { getVaultEntries, clearVault, deleteVaultEntry } from './vault.js';

export function renderVaultUI(containerEl, onTestInAnalyzer) {
  const entries = getVaultEntries();

  containerEl.innerHTML = `
    <div class="glass-card" style="margin-bottom: 1.5rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <div>
          <div class="section-title" style="margin-bottom: 0.25rem;">
            <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            Salted Password Hash Database (Vault Simulator)
          </div>
          <p style="font-size: 0.85rem; color: var(--text-muted);">
            Demonstrates zero-knowledge password hash storage. Passwords are saved as <code>SHA-256(Salt + Password)</code> with a unique 16-byte hex salt per entry.
          </p>
        </div>

        ${entries.length > 0 ? `
          <button class="btn btn-danger btn-sm" id="btn-clear-vault">
            🗑️ Clear Vault Database (${entries.length})
          </button>
        ` : ''}
      </div>
    </div>

    ${entries.length === 0 ? `
      <div class="glass-card" style="text-align: center; padding: 3rem 1.5rem;">
        <div style="font-size: 3rem; margin-bottom: 0.5rem;">🔒</div>
        <h3 style="margin-bottom: 0.5rem;">Your Vault is Empty</h3>
        <p style="color: var(--text-muted); font-size: 0.9rem; max-width: 500px; margin: 0 auto 1.5rem;">
          Analyze a password or generate a new one, then click "Save to Vault". The database will store salted SHA-256 hashes to prevent password reuse across your accounts!
        </p>
      </div>
    ` : `
      <div class="glass-card">
        <div class="table-wrapper">
          <table class="vault-table">
            <thead>
              <tr>
                <th>Entry Label</th>
                <th>Salt (16-byte Hex)</th>
                <th>Salted SHA-256 Hash Digest</th>
                <th>Strength</th>
                <th>Date Saved</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${entries.map(entry => `
                <tr>
                  <td style="font-weight: 600; color: #fff;">${entry.label}</td>
                  <td><code class="hash-mono">${entry.salt.substring(0, 12)}...</code></td>
                  <td><code class="hash-mono">${entry.hash.substring(0, 20)}...</code></td>
                  <td>
                    <span class="score-badge ${entry.level === 'Strong' || entry.level === 'Unbreakable' ? 'score-strong' : entry.level === 'Moderate' ? 'score-moderate' : 'score-weak'}" style="padding: 0.2rem 0.6rem; font-size: 0.75rem;">
                      ${entry.level} (${entry.score}/100)
                    </span>
                  </td>
                  <td style="color: var(--text-muted); font-size: 0.8rem;">${new Date(entry.createdAt).toLocaleDateString()} ${new Date(entry.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                  <td>
                    <button class="btn btn-secondary btn-sm delete-entry-btn" data-id="${entry.id}" title="Delete entry">
                      🗑️
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `}
  `;

  // Attach delete listeners
  document.querySelectorAll('.delete-entry-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.closest('button').dataset.id;
      deleteVaultEntry(id);
      renderVaultUI(containerEl, onTestInAnalyzer);
    });
  });

  const clearBtn = document.getElementById('btn-clear-vault');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear all salted password entries from the vault?')) {
        clearVault();
        renderVaultUI(containerEl, onTestInAnalyzer);
      }
    });
  }
}
