const config = require('./config');
const store = require('./store');
const inbox = require('./inbox');
const processor = require('./processor');

let timer = null;
let polling = false;

function summarizePoll(result) {
  const summary = {
    fetched: result.fetched || 0,
    processed: 0,
    autoSent: 0,
    drafts: 0,
    skipped: 0,
    duplicates: 0,
    errors: 0,
    emailIds: []
  };
  for (const item of result.results || []) {
    if (item.error) {
      summary.errors += 1;
      continue;
    }
    const outcome = item.result || {};
    if (outcome.skipped) {
      summary.skipped += 1;
      continue;
    }
    if (outcome.duplicate) {
      summary.duplicates += 1;
      continue;
    }
    summary.processed += 1;
    if (outcome.autoSent) summary.autoSent += 1;
    else summary.drafts += 1;
    if (outcome.email && outcome.email.id) summary.emailIds.push(outcome.email.id);
  }
  return summary;
}

async function runPollOnce() {
  if (!config.imapConfigured) {
    const err = new Error('IMAP is not configured. Set IMAP_HOST, IMAP_USER and IMAP_PASS in .env');
    err.statusCode = 400;
    throw err;
  }
  if (polling) {
    return { ok: true, skipped: true, reason: 'poll_already_in_progress' };
  }
  polling = true;
  const startedAt = new Date().toISOString();
  try {
    const result = await inbox.pollInbox((message) => processor.processInboundEmail(message, { source: 'imap' }));
    const summary = summarizePoll(result);
    store.setMeta({
      lastPollAt: startedAt,
      lastPollResult: summary,
      lastPollError: null
    });
    store.addActivity({
      type: 'imap_poll',
      message: `IMAP poll fetched ${summary.fetched} message(s): ${summary.processed} processed, ${summary.autoSent} auto-sent, ${summary.skipped} skipped, ${summary.errors} error(s)`
    });
    return { ok: true, ...summary, results: result.results };
  } catch (err) {
    store.setMeta({
      lastPollAt: startedAt,
      lastPollError: err.message
    });
    store.addActivity({ type: 'imap_poll_error', message: `IMAP poll failed: ${err.message}` });
    throw err;
  } finally {
    polling = false;
  }
}

function startPoller() {
  if (!config.imap.pollEnabled) {
    console.log('[poller] EMAIL_POLL_ENABLED is false; IMAP polling is disabled.');
    return null;
  }
  if (!config.imapConfigured) {
    console.warn('[poller] EMAIL_POLL_ENABLED is true, but IMAP credentials are missing. Poller not started.');
    return null;
  }
  if (timer) return timer;
  store.setMeta({ pollerStartedAt: new Date().toISOString() });
  console.log(`[poller] Starting Gmail/IMAP poller every ${Math.round(config.imap.pollIntervalMs / 1000)}s on mailbox "${config.imap.mailbox}" for ${config.imap.user}`);
  runPollOnce()
    .then((result) => console.log(`[poller] Initial poll complete: fetched=${result.fetched || 0}, processed=${result.processed || 0}, autoSent=${result.autoSent || 0}`))
    .catch((err) => console.error(`[poller] Initial poll failed: ${err.message}`));
  timer = setInterval(() => {
    runPollOnce()
      .then((result) => {
        if (result.fetched) console.log(`[poller] Poll: fetched=${result.fetched}, processed=${result.processed}, autoSent=${result.autoSent}`);
      })
      .catch((err) => console.error(`[poller] Poll failed: ${err.message}`));
  }, config.imap.pollIntervalMs);
  return timer;
}

function stopPoller() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function getPollerStatus() {
  const meta = store.getMeta();
  return {
    running: Boolean(timer),
    polling,
    imapConfigured: config.imapConfigured,
    pollEnabled: config.imap.pollEnabled,
    intervalMs: config.imap.pollIntervalMs,
    mailbox: config.imap.mailbox,
    user: config.imap.user || null,
    lastPollAt: meta.lastPollAt,
    lastPollResult: meta.lastPollResult,
    lastPollError: meta.lastPollError,
    pollerStartedAt: meta.pollerStartedAt
  };
}

module.exports = {
  startPoller,
  stopPoller,
  runPollOnce,
  getPollerStatus,
  summarizePoll
};
