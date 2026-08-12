/**
 * Password Entropy & Security Analysis Engine
 */

// Common weak password dictionary
export const COMMON_DICTIONARY = [
  "123456", "password", "123456789", "12345678", "12345", "1234567", "qwerty", "111111",
  "1234567890", "1234321", "admin", "welcome", "iloveyou", "sunshine", "secret", "monkey",
  "dragon", "master", "football", "shadow", "abc123", "pass123", "letmein", "superman",
  "login", "root", "guest", "trustno1", "printer", "computer", "password123", "admin123"
];

// Sequential keyboard patterns
const KEYBOARD_PATTERNS = [
  "qwertyuiop", "asdfghjkl", "zxcvbnm",
  "1234567890", "0987654321",
  "abcdefghijklmnopqrstuvwxyz"
];

// Common Leet Speak substitutions
const LEET_MAP = {
  '@': 'a', '4': 'a',
  '3': 'e',
  '1': 'i', '!': 'i', '|': 'i',
  '0': 'o',
  '5': 's', '$': 's',
  '7': 't', '+': 't',
  '8': 'b',
  '9': 'g',
  '2': 'z'
};

/**
 * Normalizes leet speak to standard English characters
 */
export function normalizeLeet(str) {
  let normalized = str.toLowerCase();
  for (const [leet, char] of Object.entries(LEET_MAP)) {
    normalized = normalized.replaceAll(leet, char);
  }
  return normalized;
}

/**
 * Calculates Character Pool Size (R) and identifies character types
 */
export function getCharPoolInfo(str) {
  let pool = 0;
  let hasLower = false;
  let hasUpper = false;
  let hasDigit = false;
  let hasSymbol = false;
  let hasSpace = false;

  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code >= 97 && code <= 122) hasLower = true;
    else if (code >= 65 && code <= 90) hasUpper = true;
    else if (code >= 48 && code <= 57) hasDigit = true;
    else if (code === 32) hasSpace = true;
    else hasSymbol = true;
  }

  if (hasLower) pool += 26;
  if (hasUpper) pool += 26;
  if (hasDigit) pool += 10;
  if (hasSpace) pool += 1;
  if (hasSymbol) pool += 33;

  return { pool, hasLower, hasUpper, hasDigit, hasSymbol, hasSpace };
}

/**
 * Detects spatial keyboard patterns and sequential runs
 */
export function checkSequentialPatterns(str) {
  const lower = str.toLowerCase();
  let foundPattern = false;
  let patternName = "";

  for (const pattern of KEYBOARD_PATTERNS) {
    for (let i = 0; i <= pattern.length - 3; i++) {
      const sub = pattern.substring(i, i + 3);
      if (lower.includes(sub)) {
        foundPattern = true;
        patternName = sub;
        break;
      }
    }
    if (foundPattern) break;
  }

  return { foundPattern, patternName };
}

/**
 * Detects consecutive repeated characters (e.g. 'aaaa', '1111')
 */
export function checkRepeatedChars(str) {
  let maxRepeats = 1;
  let currentRepeats = 1;

  for (let i = 1; i < str.length; i++) {
    if (str[i] === str[i - 1]) {
      currentRepeats++;
      if (currentRepeats > maxRepeats) maxRepeats = currentRepeats;
    } else {
      currentRepeats = 1;
    }
  }

  return maxRepeats >= 3;
}

/**
 * Formats time in seconds to human readable string (e.g. "3 hours", "12,000 years")
 */
export function formatCrackTime(seconds) {
  if (seconds <= 0) return "Instant";
  if (seconds < 1) return "< 1 second";
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  
  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.round(minutes)} minutes`;
  
  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} hours`;
  
  const days = hours / 24;
  if (days < 365) return `${Math.round(days)} days`;
  
  const years = days / 365.25;
  if (years < 1000) return `${Math.round(years).toLocaleString()} years`;
  if (years < 1e6) return `${(years / 1000).toFixed(1)}k years`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)} million years`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion years`;
  return `${(years / 1e12).toFixed(1)} trillion years`;
}

/**
 * Main Password Strength Evaluation Function
 */
export function evaluatePassword(password) {
  if (!password || password.length === 0) {
    return {
      score: 0,
      bits: 0,
      rawBits: 0,
      level: "None",
      pool: 0,
      length: 0,
      charAnalysis: [],
      flags: [],
      crackTimes: {
        onlineSlow: "Instant",
        onlineFast: "Instant",
        offlineSlow: "Instant",
        offlineFast: "Instant"
      }
    };
  }

  const length = password.length;
  const poolInfo = getCharPoolInfo(password);
  const pool = Math.max(poolInfo.pool, 1);

  // Raw Shannon Entropy E = L * log2(R)
  const rawBits = length * Math.log2(pool);
  let bits = rawBits;

  const flags = [];

  // 1. Length Check
  if (length < 8) {
    bits *= 0.6; // Heavy penalty for < 8 chars
    flags.push({ type: 'fail', text: 'Critically short (less than 8 characters)' });
  } else if (length >= 16) {
    flags.push({ type: 'pass', text: 'Excellent length (16+ characters)' });
  } else {
    flags.push({ type: 'pass', text: `Acceptable length (${length} characters)` });
  }

  // 2. Character Variety Check
  let typesCount = 0;
  if (poolInfo.hasLower) typesCount++;
  if (poolInfo.hasUpper) typesCount++;
  if (poolInfo.hasDigit) typesCount++;
  if (poolInfo.hasSymbol) typesCount++;

  if (typesCount >= 3) {
    flags.push({ type: 'pass', text: `Good character variety (${typesCount}/4 character types)` });
  } else {
    bits *= 0.85;
    flags.push({ type: 'warn', text: `Low character variety (only ${typesCount}/4 character types)` });
  }

  // 3. Dictionary Word Check
  const lowerPwd = password.toLowerCase();
  const normalizedPwd = normalizeLeet(password);
  
  let isDictWord = COMMON_DICTIONARY.some(dict => lowerPwd.includes(dict));
  let isLeetDictWord = COMMON_DICTIONARY.some(dict => normalizedPwd.includes(dict));

  if (isDictWord) {
    bits -= 25;
    flags.push({ type: 'fail', text: 'Contains common vulnerability/dictionary word' });
  } else if (isLeetDictWord) {
    bits -= 18;
    flags.push({ type: 'warn', text: 'Contains basic leet-speak substitution of common word' });
  } else {
    flags.push({ type: 'pass', text: 'No common dictionary words detected' });
  }

  // 4. Sequential Pattern Check
  const seqCheck = checkSequentialPatterns(password);
  if (seqCheck.foundPattern) {
    bits -= 12;
    flags.push({ type: 'warn', text: `Contains sequential keyboard pattern ('${seqCheck.patternName}')` });
  }

  // 5. Repetition Check
  if (checkRepeatedChars(password)) {
    bits -= 10;
    flags.push({ type: 'warn', text: 'Contains repeated character sequence' });
  }

  // Final sanitized bits
  bits = Math.max(0, Math.round(bits * 10) / 10);

  // Score mapping 0 - 100
  let score = 0;
  let level = "Very Weak";
  let levelClass = "score-very-weak";

  if (bits < 28) {
    score = Math.min(25, Math.round((bits / 28) * 25));
    level = "Very Weak";
    levelClass = "score-very-weak";
  } else if (bits < 46) {
    score = 25 + Math.round(((bits - 28) / (46 - 28)) * 25);
    level = "Weak";
    levelClass = "score-weak";
  } else if (bits < 68) {
    score = 50 + Math.round(((bits - 46) / (68 - 46)) * 25);
    level = "Moderate";
    levelClass = "score-moderate";
  } else if (bits < 90) {
    score = 75 + Math.round(((bits - 68) / (90 - 68)) * 20);
    level = "Strong";
    levelClass = "score-strong";
  } else {
    score = Math.min(100, 95 + Math.round((bits - 90) / 10));
    level = "Unbreakable";
    levelClass = "score-unbreakable";
  }

  // Time-to-Crack Calculations (N = 2^bits combinations)
  // Average attempts required = N / 2
  const totalCombinations = Math.pow(2, bits);
  const avgAttempts = totalCombinations / 2;

  const onlineSlowSeconds = avgAttempts / 10;            // 10 attempts/sec (online throttled)
  const onlineFastSeconds = avgAttempts / 1000;          // 1,000 attempts/sec (online API)
  const offlineSlowSeconds = avgAttempts / 100000;       // 100,000 attempts/sec (PBKDF2 / Bcrypt)
  const offlineFastSeconds = avgAttempts / 100000000000; // 100 Billion attempts/sec (RTX 4090 GPU cluster)

  // Character-by-character analysis for visual heatmap
  const charAnalysis = [];
  for (let i = 0; i < password.length; i++) {
    const ch = password[i];
    const code = ch.charCodeAt(i);
    let type = "lower";
    let typeLabel = "Lowercase";

    if (code >= 65 && code <= 90) { type = "upper"; typeLabel = "Uppercase"; }
    else if (code >= 48 && code <= 57) {
      if (LEET_MAP[ch]) { type = "leet"; typeLabel = "Leet Number"; }
      else { type = "number"; typeLabel = "Number"; }
    } else if (code >= 97 && code <= 122) { type = "lower"; typeLabel = "Lowercase"; }
    else {
      if (LEET_MAP[ch]) { type = "leet"; typeLabel = "Leet Symbol"; }
      else { type = "symbol"; typeLabel = "Symbol"; }
    }

    charAnalysis.push({ char: ch, type, typeLabel });
  }

  return {
    score,
    bits,
    rawBits: Math.round(rawBits * 10) / 10,
    level,
    levelClass,
    pool,
    length,
    charAnalysis,
    flags,
    crackTimes: {
      onlineSlow: formatCrackTime(onlineSlowSeconds),
      onlineFast: formatCrackTime(onlineFastSeconds),
      offlineSlow: formatCrackTime(offlineSlowSeconds),
      offlineFast: formatCrackTime(offlineFastSeconds)
    }
  };
}
