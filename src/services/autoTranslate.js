// Developed by LivingYuji
const axios = require('axios');

const LANGUAGES = {
  auto: 'Any Language (Auto Detect)',
  en: 'English',
  hi: 'Hindi',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  pt: 'Portuguese',
  ru: 'Russian',
  ar: 'Arabic',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Chinese',
};

const cooldowns = new Map();
const COOLDOWN_MS = 1500;

function isRateLimited(channelId) {
  const now = Date.now();
  const prev = cooldowns.get(channelId) || 0;
  if (now - prev < COOLDOWN_MS) return true;
  cooldowns.set(channelId, now);
  return false;
}

function splitText(text, max = 1900) {
  const chunks = [];
  let rest = String(text || '');
  while (rest.length > max) {
    chunks.push(rest.slice(0, max));
    rest = rest.slice(max);
  }
  if (rest) chunks.push(rest);
  return chunks;
}

async function translateText(text, sourceLang = 'auto', targetLang = 'en') {
  const clean = String(text || '').trim();
  if (!clean) return null;
  const url = 'https://translate.googleapis.com/translate_a/single';
  const res = await axios.get(url, {
    params: { client: 'gtx', sl: sourceLang, tl: targetLang, dt: 't', q: clean },
    timeout: 8000,
  });
  const data = res.data;
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    throw new Error('Unexpected translation provider response');
  }
  const translated = data[0].map((part) => part?.[0] || '').join('').trim();
  const detected = typeof data[2] === 'string' && data[2].trim() ? data[2].trim() : null;
  if (sourceLang === 'auto' && !detected) return null;
  return { translated, detected: detected || sourceLang };
}

module.exports = { LANGUAGES, isRateLimited, splitText, translateText };
