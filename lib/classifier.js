const fs = require('fs');
const config = require('./config');
const { tokenizeEmail, parseAddress, firstName, normalizeWhitespace } = require('./text');

let cachedModel = null;
let cachedMtime = 0;

const NEGATIVE_WEIGHTS = {
  furious: 2.4, unacceptable: 2.4, terrible: 2.2, worst: 2.4, horrible: 2.2,
  lawsuit: 2.2, legal: 1.6, cancel: 1.8, cancelling: 1.8, canceling: 1.8,
  terminate: 1.8, churn: 1.4, angry: 2.2, frustrated: 2.0, disappointed: 1.8,
  ignored: 1.8, fail: 1.4, failed: 1.4, failure: 1.4, broken: 1.5, down: 1.4,
  outage: 1.6, crash: 1.6, crashed: 1.6, urgent: 1.1, asap: 1.0, immediately: 0.8,
  incorrect: 1.2, wrong: 1.0, overcharged: 1.8, overcharge: 1.8, duplicate: 1.0,
  twice: 0.9, dispute: 1.2, complaint: 1.5, breach: 1.6, worried: 1.2,
  problem: 0.9, issue: 0.7, error: 0.9, errors: 0.9, timeout: 0.9, timeouts: 0.9,
  stuck: 1.0, missing: 1.0, damaged: 1.2, defective: 1.2, delay: 0.9,
  delayed: 0.9, late: 0.9, unavailable: 1.2, degraded: 1.0, throttled: 1.0,
  disrupted: 1.2, forgive: 0.3
};

const POSITIVE_WEIGHTS = {
  thank: 1.4, thanks: 1.4, appreciate: 1.5, happy: 1.6, great: 1.4, excellent: 1.7,
  amazing: 1.8, awesome: 1.8, fantastic: 1.8, love: 1.8, loved: 1.8, wonderful: 1.8,
  perfect: 1.8, impressed: 1.4, helpful: 1.2, smooth: 1.2, pleased: 1.5,
  recommend: 1.3, kudos: 1.5, outstanding: 1.8, delighted: 1.8, fast: 0.8,
  quick: 0.8, good: 0.8, gorgeous: 1.4, grateful: 1.5
};

const NEGATIVE_PHRASES = [
  'not working', 'not happy', 'not satisfied', 'not resolved', 'never received',
  'has not arrived', 'have not received', 'did not receive', 'still waiting',
  'no response', 'no one', "can't log in", 'cannot log in', 'locked out'
];

const POSITIVE_PHRASES = [
  'thank you', 'great job', 'well done', 'really appreciate', 'much appreciated',
  'five star', '5 star', 'highly recommend'
];

function loadModel(force = false) {
  if (!fs.existsSync(config.paths.model)) {
    throw new Error(`Trained model not found at ${config.paths.model}. Run: npm run train`);
  }
  const mtime = fs.statSync(config.paths.model).mtimeMs;
  if (!force && cachedModel && cachedMtime === mtime) return cachedModel;
  const model = JSON.parse(fs.readFileSync(config.paths.model, 'utf8'));
  cachedModel = model;
  cachedMtime = mtime;
  return model;
}

function clearCache() {
  cachedModel = null;
  cachedMtime = 0;
}

function vectorize(tokens, model) {
  const counts = new Map();
  for (const token of tokens) {
    const index = model.vocab[token];
    if (index === undefined) continue;
    counts.set(index, (counts.get(index) || 0) + 1);
  }
  const indices = [];
  const values = [];
  let norm = 0;
  for (const [index, count] of counts.entries()) {
    const value = (1 + Math.log(count)) * model.idf[index];
    indices.push(index);
    values.push(value);
    norm += value * value;
  }
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < values.length; i++) values[i] /= norm;
  return { indices, values };
}

function predictIntent({ subject, body }) {
  const model = loadModel();
  const tokens = tokenizeEmail({ subject, body });
  const sample = vectorize(tokens, model);
  const classes = model.classes;
  const scores = new Array(classes.length).fill(0);
  let maxScore = -Infinity;
  for (let c = 0; c < classes.length; c++) {
    let sum = model.bias[c];
    const row = model.weights[c];
    for (let k = 0; k < sample.indices.length; k++) {
      sum += row[sample.indices[k]] * sample.values[k];
    }
    scores[c] = sum;
    if (sum > maxScore) maxScore = sum;
  }
  let sumExp = 0;
  const probs = scores.map((score) => {
    const value = Math.exp(score - maxScore);
    sumExp += value;
    return value;
  });
  for (let c = 0; c < probs.length; c++) probs[c] /= sumExp;
  const ranked = probs
    .map((probability, index) => ({ intentKey: classes[index], probability }))
    .sort((a, b) => b.probability - a.probability);

  const top = ranked[0];
  const topIntents = ranked.slice(0, 3).map((item) => ({
    intentKey: item.intentKey,
    label: (model.intents[item.intentKey] && model.intents[item.intentKey].label) || item.intentKey,
    confidence: Math.round(item.probability * 10000) / 10000
  }));

  return {
    intentKey: top.intentKey,
    confidence: Math.round(top.probability * 10000) / 10000,
    topIntents,
    tokens
  };
}

function extractEntities(text, fromEmail) {
  const source = String(text || '');
  const unique = (items) => Array.from(new Set(items.map((item) => String(item).trim()).filter(Boolean)));

  const invoiceIds = unique([
    ...(source.match(/\bINV[-A-Z0-9]*\d[-A-Z0-9]*\b/gi) || []),
    ...(source.match(/\binvoice\s*(?:#|no\.?|number)?\s*([A-Z]{0,5}-?\d[\w-]*)/gi) || [])
      .map((match) => match.replace(/^invoice\s*(?:#|no\.?|number)?\s*/i, ''))
      .filter((value) => /\d/.test(value))
  ]).map((value) => value.toUpperCase());

  const orderIds = unique(source.match(/\bORD[-#:\s]?\d{3,}\b/gi) || [])
    .map((value) => value.replace(/\s+/g, '-').toUpperCase());

  const poNumbers = unique(source.match(/\bPO[-#:\s]?[A-Z0-9-]*\d[A-Z0-9-]*\b/gi) || [])
    .map((value) => value.replace(/\s+/g, '-').toUpperCase());

  const ticketIds = unique(source.match(/\b(?:INC|RMA|CASE)[-#:\s]?[A-Z0-9-]*\d[A-Z0-9-]*\b/gi) || [])
    .map((value) => value.replace(/\s+/g, '-').toUpperCase());

  const amountRegex = /(?:[$₹€£]\s?\d[\d,]*(?:\.\d{1,2})?|\b(?:USD|INR|EUR|GBP|CAD|AUD)\s?\d[\d,]*(?:\.\d{1,2})?|\b\d[\d,]*(?:\.\d{1,2})?\s?(?:USD|INR|EUR|GBP|dollars?|rupees?)\b)/gi;
  const amounts = unique(source.match(amountRegex) || []);

  const emails = unique(source.match(/\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g) || [])
    .map((value) => value.toLowerCase());

  const urls = unique(source.match(/https?:\/\/[^\s<>"')]+/gi) || []);

  const phoneNumbers = unique(source.match(/\b\+?\d[\d\s().-]{8,}\d\b/g) || [])
    .filter((value) => {
      const digits = value.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 15;
    });

  const dates = unique([
    ...(source.match(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:,\s*\d{4})?\b/gi) || []),
    ...(source.match(/\b\d{4}-\d{2}-\d{2}\b/g) || []),
    ...(source.match(/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g) || [])
  ]);

  const parsedFrom = parseAddress(fromEmail || '');
  return {
    invoiceIds,
    orderIds,
    poNumbers,
    ticketIds,
    amounts,
    emails: emails.filter((value) => value !== parsedFrom.email),
    urls,
    phoneNumbers,
    dates,
    sender: parsedFrom
  };
}

function calculateSentiment(text, playbook) {
  const lower = String(text || '').toLowerCase();
  const words = lower.replace(/[^a-z'\s]/g, ' ').split(/\s+/).filter(Boolean);
  let positive = 0;
  let negative = 0;
  for (const word of words) {
    if (POSITIVE_WEIGHTS[word]) positive += POSITIVE_WEIGHTS[word];
    if (NEGATIVE_WEIGHTS[word]) negative += NEGATIVE_WEIGHTS[word];
  }
  for (const phrase of NEGATIVE_PHRASES) {
    if (lower.includes(phrase)) negative += 2.0;
  }
  for (const phrase of POSITIVE_PHRASES) {
    if (lower.includes(phrase)) positive += 1.5;
  }

  const defaultScore = Number.isFinite(Number(playbook && playbook.sentimentScore))
    ? Number(playbook.sentimentScore)
    : 0;
  const total = positive + negative;
  const lexiconScore = total > 0 ? (positive - negative) / total : defaultScore;
  let score = total > 0 ? 0.75 * lexiconScore + 0.25 * defaultScore : defaultScore;
  score = Math.max(-1, Math.min(1, score));

  let sentiment = 'Neutral';
  if (score <= -0.25) sentiment = 'Frustrated';
  else if (score >= 0.25) sentiment = 'Delighted';

  return {
    sentiment,
    sentimentScore: Math.round(score * 100) / 100,
    signals: { positive: Math.round(positive * 10) / 10, negative: Math.round(negative * 10) / 10 },
    playbookSentiment: (playbook && playbook.sentiment) || 'Neutral'
  };
}

function formatAmountReference(amount) {
  return amount ? ` of ${amount}` : '';
}

function buildSummary({ senderName, subject, playbook, intentKey, confidence, sentiment, sentimentScore, urgency, entities }) {
  const parts = [];
  parts.push(`${senderName || 'The customer'} contacted us about "${subject || 'their request'}".`);
  parts.push(`Intent: ${playbook.label} (${Math.round(confidence * 100)}% confidence).`);
  parts.push(`Sentiment: ${sentiment} (${sentimentScore > 0 ? '+' : ''}${sentimentScore.toFixed(2)}).`);
  parts.push(`Priority: ${urgency}.`);
  const references = [];
  if (entities.invoiceIds.length) references.push(`invoice ${entities.invoiceIds[0]}`);
  if (entities.orderIds.length) references.push(`order ${entities.orderIds[0]}`);
  if (entities.amounts.length) references.push(`amount ${entities.amounts[0]}`);
  if (references.length) parts.push(`References: ${references.join(', ')}.`);
  if (intentKey === 'technical_outage' && confidence >= 0.6) parts.push('Production impact may require immediate engineering triage.');
  if (intentKey === 'account_escalation') parts.push('Churn or legal risk detected; handle with executive care.');
  return parts.join(' ');
}

function classifyEmail(email) {
  const model = loadModel();
  const subject = normalizeWhitespace(email.subject || '(no subject)');
  const body = String(email.body || email.text || '').trim();
  const rawFrom = email.from || email.fromEmail || '';
  const parsedFrom = parseAddress(rawFrom);
  const fromEmail = email.fromEmail || parsedFrom.email;
  const senderName = email.fromName || parsedFrom.name || firstName(parsedFrom.name) || 'Valued Customer';
  const greetingName = firstName(senderName) || 'there';

  const prediction = predictIntent({ subject, body });
  let intentKey = prediction.intentKey;
  let confidence = prediction.confidence;
  const lowConfidence = confidence < 0.25;
  if (!model.intents[intentKey]) {
    intentKey = 'general_support';
    confidence = Math.min(confidence, 0.2);
  }
  const playbook = model.intents[intentKey];
  const entities = extractEntities(`${subject}\n${body}`, fromEmail);
  const sentiment = calculateSentiment(`${subject}\n${body}`, playbook);

  return {
    intentKey,
    intent: playbook.label,
    department: playbook.department,
    suggestedQueue: playbook.queue,
    urgency: playbook.urgency,
    urgencyLevel: playbook.urgencyLevel,
    slaMinutes: playbook.slaMinutes,
    confidence,
    lowConfidence,
    topIntents: prediction.topIntents,
    sentiment: sentiment.sentiment,
    sentimentScore: sentiment.sentimentScore,
    sentimentSignals: sentiment.signals,
    playbookSentiment: sentiment.playbookSentiment,
    tone: playbook.tone || 'professional',
    entities,
    from: rawFrom,
    fromName: senderName,
    fromEmail,
    greetingName,
    subject,
    body,
    aiSummary: buildSummary({
      senderName,
      subject,
      playbook,
      intentKey,
      confidence,
      sentiment: sentiment.sentiment,
      sentimentScore: sentiment.sentimentScore,
      urgency: playbook.urgency,
      entities
    }),
    modelVersion: model.version,
    modelTrainedAt: model.trainedAt,
    amountReference: formatAmountReference(entities.amounts[0])
  };
}

function getModelInfo() {
  try {
    const model = loadModel();
    return {
      available: true,
      version: model.version,
      algorithm: model.algorithm,
      trainedAt: model.trainedAt,
      classes: model.classes,
      intents: Object.fromEntries(
        Object.entries(model.intents).map(([key, value]) => [key, {
          label: value.label,
          department: value.department,
          queue: value.queue,
          urgency: value.urgency
        }])
      ),
      metrics: model.metrics,
      summary: model.summary
    };
  } catch (err) {
    return { available: false, error: err.message };
  }
}

module.exports = {
  loadModel,
  clearCache,
  predictIntent,
  classifyEmail,
  extractEntities,
  calculateSentiment,
  getModelInfo
};
