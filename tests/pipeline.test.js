const os = require('os');
const path = require('path');

process.env.OMNIFLOW_DATA_DIR = path.join(os.tmpdir(), `omniflow-pipeline-test-${process.pid}-${Date.now()}`);
process.env.DRY_RUN = 'true';
process.env.AUTO_SEND = 'true';
process.env.WEBHOOK_SECRET = '';
process.env.ADMIN_TOKEN = '';
process.env.LLM_PROVIDER = 'none';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../lib/app');
const store = require('../lib/store');
const config = require('../lib/config');

let server;
let baseUrl;

test.before(async () => {
  store.resetStore();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => resolve());
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
});

async function request(method, urlPath, body) {
  const response = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const json = await response.json().catch(() => null);
  return { status: response.status, json, response };
}

test('health endpoint reports model and mail configuration', async () => {
  const { status, json } = await request('GET', '/api/health');
  assert.equal(status, 200);
  assert.equal(json.ok, true);
  assert.equal(json.model.available, true);
  assert.ok(json.model.classes >= 14);
  assert.equal(json.mail.dryRun, true);
});

test('classify endpoint returns intent, entities and a draft without storing', async () => {
  const { status, json } = await request('POST', '/api/emails/classify', {
    from: 'Sarah Jenkins <s.jenkins@apexfintech.io>',
    subject: 'Request for Enterprise Demo: AI Workflow Automation for 450 users',
    body: 'We would like to schedule a tailored demo next Tuesday. Please share enterprise pricing.'
  });
  assert.equal(status, 200);
  assert.equal(json.analysis.intentKey, 'sales_demo');
  assert.match(json.draft.text, /Dear Sarah,/);
  assert.match(json.draft.subject, /^Re:/);
  assert.equal(store.getEmails().length, 0);
});

test('inbound webhook processes email, drafts reply, and auto-sends in dry-run mode', async () => {
  const sample = {
    from: 'Marcus Vance <m.vance@solarsystems-corp.com>',
    fromEmail: 'm.vance@solarsystems-corp.com',
    fromName: 'Marcus Vance',
    to: config.business.email,
    subject: 'URGENT: Billed twice for Annual Enterprise renewal invoice #INV-9921',
    body: 'Our company was debited $24,000 twice on October 25th for invoice #INV-9921. Please reverse the duplicate charge immediately.',
    messageId: '<pipeline-test-1@solarsystems-corp.com>'
  };
  const { status, json } = await request('POST', '/api/inbound', sample);
  assert.equal(status, 201);
  assert.equal(json.autoSent, true);
  assert.equal(json.email.status, 'sent');
  assert.equal(json.email.intentKey, 'billing_dispute');
  assert.equal(json.email.autoSent, true);
  assert.match(json.email.replyText, /Dear Marcus,/);
  assert.match(json.email.replyText, /INV-9921/);

  const outbox = store.getOutbox();
  assert.ok(outbox.length >= 1);
  assert.equal(outbox[0].to, 'm.vance@solarsystems-corp.com');
  assert.equal(outbox[0].dryRun, true);
  assert.equal(outbox[0].mode, 'dry_run');
  assert.match(outbox[0].subject, /^Re:/);

  const duplicate = await request('POST', '/api/inbound', sample);
  assert.equal(duplicate.json.duplicate, true);
  assert.equal(store.getEmails().length, 1);

  const secondSend = await request('POST', `/api/emails/${json.email.id}/send`, { text: 'duplicate' });
  assert.equal(secondSend.status, 409);
});

test('auto-generated and self-addressed messages are skipped', async () => {
  const auto = await request('POST', '/api/inbound', {
    from: 'Auto Responder <auto@customer.com>',
    subject: 'Automatic reply: Out of office',
    body: 'I am out of office.',
    messageId: '<auto-1@customer.com>',
    autoSubmitted: 'auto-replied'
  });
  assert.equal(auto.status, 200);
  assert.equal(auto.json.skipped, true);
  assert.equal(auto.json.reason, 'auto_generated');

  const self = await request('POST', '/api/inbound', {
    from: `${config.business.name} <${config.business.email}>`,
    subject: 'Test',
    body: 'Self message',
    messageId: '<self-1@omniflow.ai>'
  });
  assert.equal(self.json.skipped, true);
  assert.equal(self.json.reason, 'self_address');
});

test('process with autoSend false stores draft, then manual send dispatches edited text', async () => {
  const processed = await request('POST', '/api/emails/process', {
    from: 'Elena Rostova <elena@nordicdesign.se>',
    subject: 'Question regarding GDPR Data Processing Addendum (DPA)',
    body: 'Could you please share your updated Standard Contractual Clauses and DPA for European customers?',
    messageId: '<pipeline-test-2@nordicdesign.se>',
    autoSend: false
  });
  assert.equal(processed.status, 201);
  assert.equal(processed.json.autoSent, false);
  assert.equal(processed.json.email.status, 'drafted');
  assert.equal(processed.json.email.intentKey, 'compliance_request');

  const edited = 'Dear Elena,\n\nPlease find our updated DPA attached.\n\nBest regards,\nOmniFlow Legal';
  const sent = await request('POST', `/api/emails/${processed.json.email.id}/send`, {
    text: edited,
    subject: 'Re: GDPR DPA Request'
  });
  assert.equal(sent.status, 200);
  assert.equal(sent.json.email.status, 'sent');
  assert.equal(sent.json.email.autoSent, false);
  assert.equal(sent.json.email.replyText, edited);

  const listed = await request('GET', '/api/emails');
  assert.equal(listed.json.count, 2);
  assert.ok(listed.json.emails.some((email) => email.id === processed.json.email.id && email.status === 'sent'));
});

test('stats and outbox endpoints reflect processed emails', async () => {
  const stats = await request('GET', '/api/stats');
  assert.equal(stats.status, 200);
  assert.equal(stats.json.stats.totalEmails, 2);
  assert.equal(stats.json.stats.sentReplies, 2);
  assert.equal(stats.json.stats.autoSentReplies, 1);
  assert.ok(stats.json.stats.byIntent.billing_dispute >= 1);
  assert.ok(stats.json.stats.byIntent.compliance_request >= 1);

  const outbox = await request('GET', '/api/outbox');
  assert.equal(outbox.status, 200);
  assert.ok(outbox.json.outbox.length >= 2);
});

test('static server serves the app but never exposes backend or config files', async () => {
  const home = await fetch(`${baseUrl}/`);
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(html, /OmniFlow/);

  const packageJson = await fetch(`${baseUrl}/package.json`);
  assert.equal(packageJson.status, 404);

  const serverFile = await fetch(`${baseUrl}/server.js`);
  assert.equal(serverFile.status, 404);

  const envFile = await fetch(`${baseUrl}/.env`);
  const envText = await envFile.text();
  assert.ok(!envText.includes('SMTP_PASS'));
});
