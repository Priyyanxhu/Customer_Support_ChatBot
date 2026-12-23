const crypto = require('crypto');
const nodemailer = require('nodemailer');
const config = require('./config');
const store = require('./store');

let transporter = null;

function sanitizeHeader(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function getFromAddress() {
  const name = config.business.name || 'OmniFlow';
  const address = config.business.email || config.smtp.user || 'support@omniflow.ai';
  return config.smtp.from || `${name} <${address}>`;
}

function getTransporter() {
  if (!config.smtpConfigured) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass
      },
      connectionTimeout: 20000,
      greetingTimeout: 15000,
      socketTimeout: 60000
    });
  }
  return transporter;
}

function isDryRun() {
  return config.automation.dryRun || !config.smtpConfigured;
}

function resetTransporter() {
  transporter = null;
}

async function sendEmail({ to, subject, text, html, inReplyTo, references, emailId = null, from = null }) {
  const recipient = sanitizeHeader(to);
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((recipient.match(/[^\s<>,]+@[^\s<>,]+/) || [''])[0])) {
    throw new Error(`Invalid recipient address: ${to}`);
  }
  const safeSubject = sanitizeHeader(subject);
  const fromAddress = from || getFromAddress();
  const dryRun = isDryRun();
  const outboxId = `OUT-${crypto.randomUUID()}`;
  let messageId = `dryrun-${crypto.randomUUID()}@omniflow.local`;
  let mode = 'dry_run';

  if (dryRun) {
    console.log(`[mailer] DRY-RUN reply to ${recipient}: ${safeSubject}`);
  } else {
    mode = 'smtp';
    const info = await getTransporter().sendMail({
      from: fromAddress,
      to: recipient,
      replyTo: config.smtp.replyTo || undefined,
      subject: safeSubject,
      text,
      html,
      inReplyTo: inReplyTo || undefined,
      references: references || inReplyTo || undefined
    });
    messageId = info.messageId || messageId;
  }

  const outboxEntry = {
    id: outboxId,
    time: new Date().toISOString(),
    mode,
    dryRun,
    from: fromAddress,
    to: recipient,
    subject: safeSubject,
    text,
    html,
    inReplyTo: inReplyTo || null,
    references: references || inReplyTo || null,
    messageId,
    emailId
  };
  store.addOutbox(outboxEntry);
  return { ok: true, dryRun, mode, outboxId, messageId };
}

async function verifySmtp() {
  if (!config.smtpConfigured) {
    return { ok: false, configured: false, reason: 'SMTP_HOST, SMTP_USER and SMTP_PASS are not configured' };
  }
  if (config.automation.dryRun) {
    return { ok: true, configured: true, dryRun: true, reason: 'DRY_RUN=true; messages are written to the local outbox' };
  }
  try {
    await getTransporter().verify();
    return { ok: true, configured: true, dryRun: false };
  } catch (err) {
    return { ok: false, configured: true, error: err.message };
  }
}

module.exports = {
  sendEmail,
  verifySmtp,
  isDryRun,
  getFromAddress,
  resetTransporter
};
