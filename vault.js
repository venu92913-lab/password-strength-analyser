/**
 * Password Vault & Reuse Prevention Database
 * Stores salted SHA-256 hashes locally in LocalStorage / IndexedDB to prevent password reuse
 */

import { generateSalt, hashWithSalt } from './crypto-utils.js';

const VAULT_STORAGE_KEY = 'pwd_strength_vault_entries_v1';

/**
 * Retrieves all vault entries from local storage
 */
export function getVaultEntries() {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load vault entries', e);
    return [];
  }
}

/**
 * Saves a new password entry to the vault as a Salted SHA-256 Hash
 */
export async function savePasswordToVault(label, password, score, level) {
  if (!password) return null;

  const entries = getVaultEntries();
  const salt = generateSalt(16);
  const hash = await hashWithSalt(password, salt);

  const newEntry = {
    id: 'val_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    label: label || 'Saved Password',
    salt: salt,
    hash: hash,
    score: score,
    level: level,
    createdAt: new Date().toISOString()
  };

  entries.unshift(newEntry);
  localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(entries));
  return newEntry;
}

/**
 * Checks if an input password matches any previously saved hash in the vault
 */
export async function checkPasswordReuse(password) {
  if (!password) return { isReused: false, matchedEntry: null };

  const entries = getVaultEntries();
  for (const entry of entries) {
    const computedHash = await hashWithSalt(password, entry.salt);
    if (computedHash === entry.hash) {
      return {
        isReused: true,
        matchedEntry: entry
      };
    }
  }

  return { isReused: false, matchedEntry: null };
}

/**
 * Clears all entries from the vault
 */
export function clearVault() {
  localStorage.removeItem(VAULT_STORAGE_KEY);
}

/**
 * Deletes a single entry from vault by ID
 */
export function deleteVaultEntry(id) {
  let entries = getVaultEntries();
  entries = entries.filter(e => e.id !== id);
  localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(entries));
}
