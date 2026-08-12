/**
 * Password Strength Analyzer & Cryptography Lab - Main Application Entry Point
 */

import { renderAnalyzerUI } from './analyzer-ui.js';
import { renderGeneratorUI } from './generator-ui.js';
import { renderVaultUI } from './vault-ui.js';
import { savePasswordToVault } from './vault.js';
import { evaluatePassword } from './entropy.js';

let currentPassword = "P@ssw0rd123!";
let currentTab = "analyzer";

document.addEventListener('DOMContentLoaded', () => {
  initBackgroundCanvas();
  bindNavigation();
  bindPasswordInput();
  switchTab("analyzer");
});

function initBackgroundCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Particle network
  const particles = [];
  const particleCount = 45;

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      radius: Math.random() * 2 + 1
    });
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 140) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0, 243, 255, ${0.15 * (1 - dist / 140)})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Draw particle dots
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 243, 255, 0.4)';
      ctx.fill();
    }

    requestAnimationFrame(animate);
  }

  animate();
}

function bindNavigation() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const tabTarget = e.currentTarget.dataset.tab;
      switchTab(tabTarget);
    });
  });
}

function switchTab(tabName) {
  currentTab = tabName;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

  const activeBtn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
  const activeContent = document.getElementById(`tab-${tabName}`);

  if (activeBtn) activeBtn.classList.add('active');
  if (activeContent) activeContent.classList.add('active');

  const mainInputSection = document.getElementById('main-input-section');

  if (tabName === 'analyzer') {
    if (mainInputSection) mainInputSection.style.display = 'block';
    refreshAnalyzer();
  } else {
    if (mainInputSection) mainInputSection.style.display = 'none';
  }

  if (tabName === 'generator') {
    renderGeneratorUI(
      document.getElementById('tab-generator'),
      (pwd) => {
        currentPassword = pwd;
        document.getElementById('pwd-input').value = pwd;
        switchTab('analyzer');
      },
      (label, pwd) => {
        handleSaveVault(label, pwd);
      }
    );
  } else if (tabName === 'vault') {
    renderVaultUI(
      document.getElementById('tab-vault'),
      (pwd) => {
        currentPassword = pwd;
        document.getElementById('pwd-input').value = pwd;
        switchTab('analyzer');
      }
    );
  }
}

function bindPasswordInput() {
  const pwdInput = document.getElementById('pwd-input');
  const toggleBtn = document.getElementById('toggle-pwd-btn');
  const saveBtn = document.getElementById('save-vault-main-btn');

  if (pwdInput) {
    pwdInput.value = currentPassword;
    pwdInput.addEventListener('input', (e) => {
      currentPassword = e.target.value;
      refreshAnalyzer();
    });
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (pwdInput.type === 'password') {
        pwdInput.type = 'text';
        toggleBtn.innerText = '👁️';
      } else {
        pwdInput.type = 'password';
        toggleBtn.innerText = '🔒';
      }
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      handleSaveVault('Analyzed Password', currentPassword);
    });
  }

  // Delegated event listener for copying suggestions
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('copy-suggestion-btn') || e.target.closest('.copy-suggestion-btn')) {
      const btn = e.target.classList.contains('copy-suggestion-btn') ? e.target : e.target.closest('.copy-suggestion-btn');
      const pwd = btn.dataset.pwd;
      navigator.clipboard.writeText(pwd);
      showToast('Copied upgraded password to clipboard!');
    }
  });
}

function refreshAnalyzer() {
  const container = document.getElementById('tab-analyzer');
  if (container) {
    renderAnalyzerUI(currentPassword, container);
  }
}

async function handleSaveVault(label, password) {
  if (!password) {
    showToast('Cannot save empty password!');
    return;
  }
  const evalRes = evaluatePassword(password);
  await savePasswordToVault(label, password, evalRes.score, evalRes.level);
  showToast(`Saved salted hash of "${label}" to Vault!`);
  if (currentTab === 'vault') {
    renderVaultUI(document.getElementById('tab-vault'), (pwd) => {
      currentPassword = pwd;
      document.getElementById('pwd-input').value = pwd;
      switchTab('analyzer');
    });
  }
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
