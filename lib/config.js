const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

function bool(value, fallback = false) {
  if (value === undefined || value === null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).trim().toLowerCase());
}

function num(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function list(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const rootDir = path.join(__dirname, '..');

const config = {
  rootDir,
  port: num(process.env.PORT, 8000),
  business: {
    email: process.env.BUSINESS_EMAIL || 'support@omniflow.ai',
    name: process.env.BUSINESS_NAME || 'OmniFlow',
    legalName: process.env.BUSINESS_LEGAL_NAME || 'OmniFlow Enterprise Operations Inc.',
    agentName: process.env.AGENT_NAME || 'OmniFlow Customer Operations',
    signature: process.env.EMAIL_SIGNATURE || 'OmniFlow Customer Operations Team',
    supportEmail: process.env.SUPPORT_EMAIL || process.env.BUSINESS_EMAIL || 'support@omniflow.ai',
    trustPortal: process.env.TRUST_PORTAL || 'https://trust.omniflow.io'
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: num(process.env.SMTP_PORT, 465),
    secure: bool(process.env.SMTP_SECURE, true),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || '',
    replyTo: process.env.SMTP_REPLY_TO || ''
  },
  imap: {
    host: process.env.IMAP_HOST || '',
    port: num(process.env.IMAP_PORT, 993),
    secure: bool(process.env.IMAP_SECURE, true),
    user: process.env.IMAP_USER || '',
    pass: process.env.IMAP_PASS || '',
    mailbox: process.env.IMAP_MAILBOX || 'INBOX',
    pollEnabled: bool(process.env.EMAIL_POLL_ENABLED, false),
    pollIntervalMs: Math.max(5000, num(process.env.EMAIL_POLL_INTERVAL_MS, 30000)),
    markSeen: bool(process.env.IMAP_MARK_SEEN, true),
    markAnswered: bool(process.env.IMAP_MARK_ANSWERED, true),
    folderForSent: process.env.IMAP_SENT_FOLDER || '',
    maxMessagesPerPoll: num(process.env.IMAP_MAX_MESSAGES_PER_POLL, 20)
  },
  automation: {
    autoSend: bool(process.env.AUTO_SEND, true),
    dryRun: bool(process.env.DRY_RUN, false),
    minConfidence: num(process.env.AUTO_SEND_MIN_CONFIDENCE, 0.35),
    maxRepliesPerSenderPerDay: num(process.env.MAX_AUTO_REPLIES_PER_SENDER_PER_DAY, 3),
    humanReviewIntents: list(process.env.HUMAN_REVIEW_INTENTS),
    webhookSecret: process.env.WEBHOOK_SECRET || '',
    adminToken: process.env.ADMIN_TOKEN || ''
  },
  llm: {
    provider: (process.env.LLM_PROVIDER || 'none').toLowerCase(),
    required: bool(process.env.LLM_REQUIRED, false),
    openai: {
      apiKey: process.env.OPENAI_API_KEY || '',
      baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini'
    },
    gemini: {
      apiKey: process.env.GEMINI_API_KEY || '',
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash'
    },
    ollama: {
      baseUrl: process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434',
      model: process.env.OLLAMA_MODEL || 'llama3.1'
    }
  },
  paths: (() => {
    const runtimeDir = process.env.OMNIFLOW_DATA_DIR
      ? path.resolve(process.env.OMNIFLOW_DATA_DIR)
      : path.join(rootDir, 'data', 'runtime');
    return {
      trainingData: path.join(rootDir, 'ml', 'training_data.json'),
      model: path.join(rootDir, 'models', 'email-model.json'),
      runtimeDir,
      store: path.join(runtimeDir, 'store.json'),
      outbox: path.join(runtimeDir, 'outbox.jsonl')
    };
  })()
};

config.smtpConfigured = Boolean(config.smtp.host && config.smtp.user && config.smtp.pass);
config.imapConfigured = Boolean(config.imap.host && config.imap.user && config.imap.pass);

module.exports = config;
