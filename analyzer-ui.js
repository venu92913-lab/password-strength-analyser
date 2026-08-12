/**
 * UI Renderer for Password Strength Analyzer Tab
 */

import { evaluatePassword } from './entropy.js';
import { checkPasswordReuse } from './vault.js';
import { enhancePassword } from './generator.js';

export async function renderAnalyzerUI(password, containerEl) {
  const analysis = evaluatePassword(password);
  const reuseCheck = await checkPasswordReuse(password);
  const suggestions = enhancePassword(password);

  // SVG Gauge calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (analysis.score / 100) * circumference;

  let gaugeColor = 'var(--accent-crimson)';
  if (analysis.score >= 75) gaugeColor = 'var(--accent-emerald)';
  else if (analysis.score >= 50) gaugeColor = 'var(--primary-cyan)';
  else if (analysis.score >= 25) gaugeColor = 'var(--accent-amber)';

  containerEl.innerHTML = `
    ${reuseCheck.isReused ? `
      <div class="reuse-alert-banner">
        <div class="alert-icon">⚠️</div>
        <div>
          <div class="alert-title">CRITICAL SECURITY WARNING: PASSWORD REUSE DETECTED</div>
          <div class="alert-desc">
            This password matches a previously saved hash in your vault (Entry: <strong>${reuseCheck.matchedEntry.label}</strong> created ${new Date(reuseCheck.matchedEntry.createdAt).toLocaleDateString()}).
            Reusing passwords across multiple services exposes all your accounts if a single breach occurs!
          </div>
        </div>
      </div>
    ` : ''}

    <!-- Top Glass Card: Gauge & Main Metrics -->
    <div class="glass-card">
      <div class="section-title">
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        Password Strength Gauge
      </div>

      <div class="gauge-container">
        <svg width="150" height="150" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="${radius}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"/>
          <circle cx="60" cy="60" r="${radius}" fill="none" stroke="${gaugeColor}" stroke-width="10"
            stroke-dasharray="${circumference}" stroke-dashoffset="${strokeOffset}"
            stroke-linecap="round" transform="rotate(-90 60 60)" style="transition: stroke-dashoffset 0.5s ease, stroke 0.5s ease;"/>
          <text x="60" y="55" text-anchor="middle" fill="#fff" font-size="24" font-weight="800" font-family="Plus Jakarta Sans">${analysis.score}</text>
          <text x="60" y="74" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="Fira Code">/ 100</text>
        </svg>

        <div class="score-badge ${analysis.levelClass}">
          ${analysis.level}
        </div>
      </div>

      <div class="grid-3" style="margin-top: 1.5rem;">
        <div class="metric-card">
          <div class="metric-label">Shannon Entropy</div>
          <div class="metric-value" style="color: var(--primary-cyan);">${analysis.bits} <span style="font-size: 0.75rem;">bits</span></div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Char Pool (R)</div>
          <div class="metric-value">${analysis.pool}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Length (L)</div>
          <div class="metric-value">${analysis.length}</div>
        </div>
      </div>
    </div>

    <!-- Row 2: Character Heatmap & Vulnerability Checklist -->
    <div class="grid-2" style="margin-top: 1.5rem;">
      <div class="glass-card">
        <div class="section-title">
          <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h7"/></svg>
          Character Type Heatmap & Visual Breakdown
        </div>
        <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">
          Hover over characters to inspect structure. Blue = Uppercase, Gray = Lowercase, Green = Number, Purple = Symbol, Gold = Leet substitution.
        </p>

        <div class="heatmap-container">
          ${analysis.charAnalysis.length > 0 ? analysis.charAnalysis.map(c => `
            <span class="char-chip char-${c.type}" title="${c.typeLabel}: '${c.char}'">${c.char}</span>
          `).join('') : '<span style="color: var(--text-dim); font-size: 0.9rem;">Type a password above to view character breakdown...</span>'}
        </div>
      </div>

      <div class="glass-card">
        <div class="section-title">
          <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          Security Audit & Vulnerability Checklist
        </div>

        <ul class="flag-list">
          ${analysis.flags.length > 0 ? analysis.flags.map(f => `
            <li class="flag-item">
              <span class="flag-icon flag-${f.type}">
                ${f.type === 'pass' ? '✓' : f.type === 'fail' ? '✕' : '⚠️'}
              </span>
              <span>${f.text}</span>
            </li>
          `).join('') : '<li class="flag-item" style="color: var(--text-dim);">Awaiting password input...</li>'}
        </ul>
      </div>
    </div>

    <!-- Row 3: Smart Alternatives ("Fix My Password") -->
    <div class="glass-card" style="margin-top: 1.5rem;">
      <div class="section-title">
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        Smart Password Alternatives & Enhancements
      </div>
      <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.75rem;">
        Intelligent alternatives derived by fixing vulnerabilities in your entered password while keeping it memorable:
      </p>

      <div class="grid-3">
        ${suggestions.map((s, idx) => `
          <div class="suggestion-card">
            <div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">Option ${idx + 1}</div>
              <div class="suggestion-pwd">${s}</div>
            </div>
            <button class="btn btn-secondary btn-sm copy-suggestion-btn" data-pwd="${s}" title="Copy password">
              📋
            </button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
