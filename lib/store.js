const fs = require('fs');
const path = require('path');
const config = require('./config');

const DEFAULT_STORE = {
  version: 1,
  emails: [],
  outbox: [],
  activity: [],
  settings: {},
  meta: {
    lastPollAt: null,
    lastPollResult: null,
    lastPollError: null,
    pollerStartedAt: null,
    lastTrainAt: null,
    lastTrainMetrics: null
  }
};

let cache = null;

function defaultSettings() {
  return {
    autoSend: config.automation.autoSend,
    minConfidence: config.automation.minConfidence,
    maxRepliesPerSenderPerDay: config.automation.maxRepliesPerSenderPerDay,
    humanReviewIntents: config.automation.humanReviewIntents,
    signature: config.business.signature,
    agentName: config.business.agentName
  };
}

function ensureDir() {
  fs.mkdirSync(config.paths.runtimeDir, { recursive: true });
  fs.mkdirSync(path.dirname(config.paths.store), { recursive: true });
}

function normalizeLoadedStore(data) {
  const base = JSON.parse(JSON.stringify(DEFAULT_STORE));
  if (!data || typeof data !== 'object') return base;
  return {
    ...base,
    ...data,
    emails: Array.isArray(data.emails) ? data.emails : [],
    outbox: Array.isArray(data.outbox) ? data.outbox : [],
    activity: Array.isArray(data.activity) ? data.activity : [],
    settings: data.settings && typeof data.settings === 'object' ? data.settings : {},
    meta: { ...base.meta, ...(data.meta || {}) }
  };
}

function load() {
  if (cache) return cache;
  ensureDir();
  try {
    if (fs.existsSync(config.paths.store)) {
      const raw = fs.readFileSync(config.paths.store, 'utf8');
      cache = normalizeLoadedStore(JSON.parse(raw));
    } else {
      cache = JSON.parse(JSON.stringify(DEFAULT_STORE));
    }
  } catch (err) {
    console.error('Failed to read store, starting fresh:', err.message);
    cache = JSON.parse(JSON.stringify(DEFAULT_STORE));
  }
  return cache;
}

function persist() {
  ensureDir();
  const tmp = `${config.paths.store}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(cache, null, 2));
  fs.renameSync(tmp, config.paths.store);
}

function getEmails({ limit, status } = {}) {
  const store = load();
  let emails = store.emails.slice();
  if (status) emails = emails.filter((email) => email.status === status);
  if (limit && Number.isFinite(Number(limit))) emails = emails.slice(0, Number(limit));
  return emails;
}

function getEmail(id) {
  return load().emails.find((email) => email.id === id) || null;
}

function findByMessageId(messageId) {
  if (!messageId) return null;
  const normalized = String(messageId).trim();
  return load().emails.find((email) => email.messageId && String(email.messageId).trim() === normalized) || null;
}

function addEmail(record) {
  const store = load();
  store.emails.unshift(record);
  persist();
  return record;
}

function updateEmail(id, patch) {
  const store = load();
  const index = store.emails.findIndex((email) => email.id === id);
  if (index === -1) return null;
  store.emails[index] = { ...store.emails[index], ...patch };
  persist();
  return store.emails[index];
}

function addOutbox(entry) {
  const store = load();
  store.outbox.unshift(entry);
  if (store.outbox.length > 500) store.outbox.length = 500;
  persist();
  try {
    ensureDir();
    fs.appendFileSync(config.paths.outbox, `${JSON.stringify(entry)}\n`);
  } catch (err) {
    console.error('Failed to append outbox log:', err.message);
  }
  return entry;
}

function addActivity(entry) {
  const store = load();
  store.activity.unshift({ time: new Date().toISOString(), ...entry });
  if (store.activity.length > 200) store.activity.length = 200;
  persist();
}

function setMeta(patch) {
  const store = load();
  store.meta = { ...store.meta, ...patch };
  persist();
  return store.meta;
}

function getMeta() {
  return load().meta;
}

function getSettings() {
  return { ...defaultSettings(), ...(load().settings || {}) };
}

function updateSettings(patch = {}) {
  const store = load();
  const next = { ...(store.settings || {}) };
  if (typeof patch.autoSend === 'boolean') next.autoSend = patch.autoSend;
  if (Number.isFinite(Number(patch.minConfidence))) {
    next.minConfidence = Math.min(1, Math.max(0, Number(patch.minConfidence)));
  }
  if (Number.isFinite(Number(patch.maxRepliesPerSenderPerDay))) {
    next.maxRepliesPerSenderPerDay = Math.max(1, Math.floor(Number(patch.maxRepliesPerSenderPerDay)));
  }
  if (Array.isArray(patch.humanReviewIntents)) {
    next.humanReviewIntents = patch.humanReviewIntents.map(String).filter(Boolean);
  }
  if (typeof patch.signature === 'string') next.signature = patch.signature.trim().slice(0, 500);
  if (typeof patch.agentName === 'string') next.agentName = patch.agentName.trim().slice(0, 200);
  store.settings = next;
  persist();
  return getSettings();
}

function countRecentRepliesFromSender(fromEmail, windowMs = 24 * 60 * 60 * 1000) {
  if (!fromEmail) return 0;
  const cutoff = Date.now() - windowMs;
  const target = String(fromEmail).toLowerCase();
  return load().emails.filter((email) => {
    if (!email.autoSent || email.status !== 'sent') return false;
    if (String(email.fromEmail || '').toLowerCase() !== target) return false;
    const sentTime = Date.parse(email.sentAt || email.receivedAt || 0);
    return Number.isFinite(sentTime) && sentTime >= cutoff;
  }).length;
}

function getStats() {
  const store = load();
  const emails = store.emails;
  const byIntent = {};
  const byStatus = {};
  let confidenceSum = 0;
  let confidenceCount = 0;
  for (const email of emails) {
    if (email.intentKey) byIntent[email.intentKey] = (byIntent[email.intentKey] || 0) + 1;
    if (email.status) byStatus[email.status] = (byStatus[email.status] || 0) + 1;
    if (Number.isFinite(email.confidence)) {
      confidenceSum += email.confidence;
      confidenceCount += 1;
    }
  }
  const sent = emails.filter((email) => email.status === 'sent');
  return {
    totalEmails: emails.length,
    sentReplies: sent.length,
    autoSentReplies: sent.filter((email) => email.autoSent).length,
    pendingReview: emails.filter((email) => email.status === 'needs_review' || email.status === 'drafted').length,
    failed: emails.filter((email) => email.status === 'failed').length,
    avgConfidence: confidenceCount ? confidenceSum / confidenceCount : 0,
    byIntent,
    byStatus,
    outboxCount: store.outbox.length,
    lastProcessedAt: emails.length ? emails[0].createdAt : null,
    lastPollAt: store.meta.lastPollAt,
    lastPollResult: store.meta.lastPollResult,
    lastPollError: store.meta.lastPollError
  };
}

function getOutbox(limit = 50) {
  return load().outbox.slice(0, limit);
}

function getActivity(limit = 100) {
  return load().activity.slice(0, limit);
}

function resetStore() {
  cache = JSON.parse(JSON.stringify(DEFAULT_STORE));
  persist();
}

module.exports = {
  load,
  persist,
  getEmails,
  getEmail,
  findByMessageId,
  addEmail,
  updateEmail,
  addOutbox,
  addActivity,
  setMeta,
  getMeta,
  getSettings,
  updateSettings,
  countRecentRepliesFromSender,
  getStats,
  getOutbox,
  getActivity,
  resetStore,
  config
};
