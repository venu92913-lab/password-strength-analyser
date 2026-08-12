/**
 * Password Generator & Smart Password Enhancer Engine
 */

// Diceware Wordlist for Memorable Passphrases
const WORDLIST = [
  "anchor", "beacon", "breeze", "canyon", "castle", "cosmic", "crystal", "dragon",
  "falcon", "forest", "galaxy", "harbor", "island", "jungle", "knight", "lantern",
  "legend", "matrix", "meadow", "meteor", "mountain", "nebula", "ocean", "orbit",
  "palace", "phoenix", "planet", "prism", "quantum", "radial", "shadow", "shield",
  "silver", "solar", "spark", "spectrum", "sphere", "summit", "thunder", "timber",
  "titan", "torrent", "valley", "velocity", "vortex", "voyage", "wisdom", "zenith"
];

const UPPER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER_CHARS = "abcdefghijklmnopqrstuvwxyz";
const NUMBER_CHARS = "0123456789";
const SYMBOL_CHARS = "!@#$%^&*()_+-=[]{}|;:,.<>?";
const AMBIGUOUS = "1lI0O";

/**
 * Generates a random character string based on user options
 */
export function generateCustomPassword(options = {}) {
  const {
    length = 16,
    includeUpper = true,
    includeLower = true,
    includeNumbers = true,
    includeSymbols = true,
    avoidAmbiguous = true
  } = options;

  let pool = "";
  if (includeUpper) pool += UPPER_CHARS;
  if (includeLower) pool += LOWER_CHARS;
  if (includeNumbers) pool += NUMBER_CHARS;
  if (includeSymbols) pool += SYMBOL_CHARS;

  if (avoidAmbiguous) {
    for (const amb of AMBIGUOUS) {
      pool = pool.replaceAll(amb, "");
    }
  }

  if (!pool || pool.length === 0) pool = LOWER_CHARS + NUMBER_CHARS;

  const array = new Uint32Array(length);
  window.crypto.getRandomValues(array);

  let result = "";
  for (let i = 0; i < length; i++) {
    result += pool[array[i] % pool.length];
  }

  return result;
}

/**
 * Generates a memorable Diceware passphrase (e.g. "cosmic-falcon-quantum-beacon!7")
 */
export function generatePassphrase(wordCount = 4, separator = "-", includeNumber = true, capitalize = true) {
  const words = [];
  const array = new Uint32Array(wordCount);
  window.crypto.getRandomValues(array);

  for (let i = 0; i < wordCount; i++) {
    let word = WORDLIST[array[i] % WORDLIST.length];
    if (capitalize) {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    }
    words.push(word);
  }

  let passphrase = words.join(separator);

  if (includeNumber) {
    const num = Math.floor(Math.random() * 90) + 10; // 10-99
    passphrase += separator + num;
  }

  passphrase += "!"; // Append symbol for maximum strength

  return passphrase;
}

/**
 * "Fix My Password" Smart Suggester
 * Intelligent algorithm that takes a weak password and creates 3 strong, memorable alternatives
 */
export function enhancePassword(weakPwd) {
  if (!weakPwd || weakPwd.trim().length === 0) {
    return [
      generatePassphrase(4, "-"),
      generateCustomPassword({ length: 18 }),
      generatePassphrase(4, "_", true, true)
    ];
  }

  const clean = weakPwd.trim();
  const options = [];

  // Option 1: Diceware expansion around original text
  const word1 = WORDLIST[Math.floor(Math.random() * WORDLIST.length)];
  const word2 = WORDLIST[Math.floor(Math.random() * WORDLIST.length)];
  const capitalizedWord1 = word1.charAt(0).toUpperCase() + word1.slice(1);
  const capitalizedWord2 = word2.charAt(0).toUpperCase() + word2.slice(1);
  options.push(`${capitalizedWord1}-${clean}-${capitalizedWord2}!99`);

  // Option 2: Smart Symbol & Number Injection
  let opt2 = clean;
  // Replace basic vowels or append symbols if missing
  if (!/[!@#$%^&*()]/.test(opt2)) opt2 += "!#$";
  if (!/[0-9]/.test(opt2)) opt2 += "2026";
  if (opt2.length < 16) {
    const fillWord = WORDLIST[Math.floor(Math.random() * WORDLIST.length)];
    opt2 = opt2.charAt(0).toUpperCase() + opt2.slice(1) + "_" + fillWord.toUpperCase() + "!7";
  }
  options.push(opt2);

  // Option 3: Modern Diceware Passphrase
  options.push(generatePassphrase(4, ".", true, true));

  return options;
}
