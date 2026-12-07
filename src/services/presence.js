// Developed by Cline Development
// Cline — presence: supports Playing, Watching, Listening, Competing, Custom Status,
// independent online/idle/dnd/invisible status, and persistent rotation.

const fs = require('fs');
const path = require('path');
const { ActivityType } = require('discord.js');
const config = require('../settings');

const STORE_PATH = path.join(__dirname, '..', 'settings', 'presence.json');
const FALLBACK_TEXT = '{prefix}help ♡ Cline';
const VALID_STATUSES = ['online', 'idle', 'dnd', 'invisible'];
const MIN_INTERVAL_SEC = 15;
const DEFAULT_INTERVAL_SEC = 60;
const MAX_TEXT_LEN = 128;

const ACTIVITY_TYPES = {
  playing: ActivityType.Playing,
  watching: ActivityType.Watching,
  listening: ActivityType.Listening,
  competing: ActivityType.Competing,
  custom: ActivityType.Custom,
};

let rotationTimer = null;
let rotationIndex = 0;
let activeClient = null;
let shutdownHooked = false;

const fill = (template) =>
  String(template || FALLBACK_TEXT)
    .replace(/\{prefix\}/g, config.PREFIX)
    .slice(0, MAX_TEXT_LEN);

function getDefaultState() {
  const cfg = config.STATUS || {};
  return {
    status: VALID_STATUSES.includes(cfg.status) ? cfg.status : 'online',
    type: 'custom',
    text: cfg.text || FALLBACK_TEXT,
    rotation: {
      enabled: false,
      intervalSeconds: DEFAULT_INTERVAL_SEC,
      items: [],
    },
  };
}

function loadState() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
      const def = getDefaultState();
      return {
        status: VALID_STATUSES.includes(raw.status) ? raw.status : def.status,
        type: raw.type === null ? null : (ACTIVITY_TYPES[raw.type] !== undefined ? raw.type : def.type),
        text: raw.text !== undefined ? raw.text : def.text,
        rotation: {
          enabled: Boolean(raw.rotation?.enabled),
          intervalSeconds: Math.max(MIN_INTERVAL_SEC, Number(raw.rotation?.intervalSeconds) || DEFAULT_INTERVAL_SEC),
          items: Array.isArray(raw.rotation?.items)
            ? raw.rotation.items.filter((i) => i && ACTIVITY_TYPES[i.type] !== undefined && typeof i.text === 'string' && i.text.trim())
            : [],
        },
      };
    }
  } catch (_) { /* fall back to default */ }
  return getDefaultState();
}

function saveState(state) {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), 'utf8');
}

function buildActivity(type, text) {
  if (!type || text === null || text === '') return [];
  const filled = fill(text);
  if (!filled) return [];
  if (type === 'custom') {
    return [{ type: ActivityType.Custom, name: 'Custom Status', state: filled }];
  }
  const discordType = ACTIVITY_TYPES[type];
  if (discordType === undefined) return [];
  return [{ type: discordType, name: filled }];
}

function applyPresence(client, state) {
  const target = client || activeClient;
  if (!target?.user) return { ok: false, error: 'Discord client is not ready.' };
  try {
    const activities = buildActivity(state.type, state.text);
    target.user.setPresence({
      status: state.status || 'online',
      activities,
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Failed to set presence.' };
  }
}

function stopRotation() {
  if (rotationTimer) {
    clearInterval(rotationTimer);
    rotationTimer = null;
  }
}

function startRotation(client) {
  stopRotation();
  const target = client || activeClient;
  const state = loadState();
  if (!state.rotation.enabled || !state.rotation.items.length || !target) return false;

  const intervalMs = Math.max(MIN_INTERVAL_SEC, state.rotation.intervalSeconds) * 1000;
  const tick = () => {
    const current = loadState();
    if (!current.rotation.enabled || !current.rotation.items.length) {
      stopRotation();
      return;
    }
    const item = current.rotation.items[rotationIndex % current.rotation.items.length];
    rotationIndex = (rotationIndex + 1) % current.rotation.items.length;
    applyPresence(target, { status: current.status, type: item.type, text: item.text });
  };

  tick();
  rotationTimer = setInterval(tick, intervalMs);
  if (typeof rotationTimer.unref === 'function') rotationTimer.unref();
  return true;
}

function startPresence(client) {
  activeClient = client;
  if (!shutdownHooked) {
    shutdownHooked = true;
    process.once('SIGINT', stopRotation);
    process.once('SIGTERM', stopRotation);
  }
  const state = loadState();
  if (state.rotation.enabled && state.rotation.items.length) {
    startRotation(client);
  } else {
    applyPresence(client, state);
  }
  return rotationTimer;
}

function setActivity(client, type, text) {
  const normalized = String(type || '').toLowerCase();
  if (ACTIVITY_TYPES[normalized] === undefined) {
    return { ok: false, error: `Invalid activity type. Use: ${Object.keys(ACTIVITY_TYPES).join(', ')}.` };
  }
  const clean = String(text || '').trim();
  if (!clean) {
    return { ok: false, error: 'Activity text cannot be empty.' };
  }
  if (clean.length > MAX_TEXT_LEN) {
    return { ok: false, error: `Activity text must be ${MAX_TEXT_LEN} characters or fewer.` };
  }

  const state = loadState();
  state.type = normalized;
  state.text = clean;
  // Manual activity change pauses rotation
  state.rotation.enabled = false;
  stopRotation();

  const res = applyPresence(client, state);
  if (!res.ok) return res;
  saveState(state);
  return { ok: true, state };
}

function clearCustomStatus(client) {
  const state = loadState();
  state.type = null;
  state.text = '';
  state.rotation.enabled = false;
  stopRotation();

  const res = applyPresence(client, state);
  if (!res.ok) return res;
  saveState(state);
  return { ok: true, state };
}

function setStatus(client, status) {
  const normalized = String(status || '').toLowerCase();
  if (!VALID_STATUSES.includes(normalized)) {
    return { ok: false, error: `Invalid status. Use: ${VALID_STATUSES.join(', ')}.` };
  }
  const state = loadState();
  state.status = normalized;
  const res = applyPresence(client, state);
  if (!res.ok) return res;
  saveState(state);
  return { ok: true, state };
}

function resetPresence(client) {
  stopRotation();
  rotationIndex = 0;
  const def = getDefaultState();
  const res = applyPresence(client, def);
  if (!res.ok) return res;
  saveState(def);
  return { ok: true, state: def };
}

function toggleRotation(client, enabled) {
  const state = loadState();
  if (enabled && !state.rotation.items.length) {
    return { ok: false, error: 'Rotation list is empty. Add items first with `presence rotation add <type> <text>`.' };
  }
  state.rotation.enabled = Boolean(enabled);
  saveState(state);
  if (state.rotation.enabled) {
    rotationIndex = 0;
    startRotation(client);
  } else {
    stopRotation();
    applyPresence(client, state);
  }
  return { ok: true, state };
}

function addRotationItem(type, text) {
  const normalized = String(type || '').toLowerCase();
  if (ACTIVITY_TYPES[normalized] === undefined) {
    return { ok: false, error: `Invalid activity type. Use: ${Object.keys(ACTIVITY_TYPES).join(', ')}.` };
  }
  const clean = String(text || '').trim();
  if (!clean) return { ok: false, error: 'Activity text cannot be empty.' };
  if (clean.length > MAX_TEXT_LEN) {
    return { ok: false, error: `Activity text must be ${MAX_TEXT_LEN} characters or fewer.` };
  }
  const state = loadState();
  state.rotation.items.push({ type: normalized, text: clean });
  saveState(state);
  return { ok: true, state };
}

function removeRotationItem(indexOneBased) {
  const idx = Number(indexOneBased) - 1;
  const state = loadState();
  if (!Number.isInteger(idx) || idx < 0 || idx >= state.rotation.items.length) {
    return { ok: false, error: `Invalid item number. Use 1 to ${state.rotation.items.length}.` };
  }
  const [removed] = state.rotation.items.splice(idx, 1);
  if (!state.rotation.items.length && state.rotation.enabled) {
    state.rotation.enabled = false;
    stopRotation();
  }
  saveState(state);
  return { ok: true, removed, state };
}

function setRotationInterval(client, seconds) {
  const sec = Number(seconds);
  if (!Number.isFinite(sec) || sec < MIN_INTERVAL_SEC) {
    return { ok: false, error: `Interval must be at least ${MIN_INTERVAL_SEC} seconds.` };
  }
  const state = loadState();
  state.rotation.intervalSeconds = Math.floor(sec);
  saveState(state);
  if (state.rotation.enabled && state.rotation.items.length) {
    startRotation(client);
  }
  return { ok: true, state };
}

module.exports = {
  startPresence,
  stopRotation,
  loadState,
  fill,
  setActivity,
  clearCustomStatus,
  setStatus,
  resetPresence,
  toggleRotation,
  addRotationItem,
  removeRotationItem,
  setRotationInterval,
  VALID_STATUSES,
  ACTIVITY_TYPES,
  MIN_INTERVAL_SEC,
  MAX_TEXT_LEN,
};
