const config = require('./config');
const store = require('./store');
const { loadModel } = require('./classifier');
const { normalizeWhitespace, escapeHtml } = require('./text');

const PLACEHOLDER_PATTERN = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

function humanDuration(minutes) {
  const value = Number(minutes);
  if (!Number.isFinite(value) || value <= 0) return 'the next business day';
  if (value < 60) return `${value} minutes`;
  if (value < 1440) {
    const hours = value / 60;
    return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} hours`;
  }
  const days = value / 1440;
  return `${Number.isInteger(days) ? days : days.toFixed(1)} days`;
}

function cleanSubject(subject) {
  const cleaned = normalizeWhitespace(subject || '')
    .replace(/^(re|fwd|fw)\s*:\s*/gi, '')
    .replace(/^(re|fwd|fw)\s*:\s*/gi, '')
    .trim();
  return cleaned || 'your message';
}

function selectTemplate(intentMeta, sourceText) {
  const templates = Array.isArray(intentMeta.templates) ? intentMeta.templates : [];
  if (templates.length === 0) {
    return {
      text: 'Thank you for contacting us about {{subject}}. We have received your message and a member of our team will follow up with you shortly.'
    };
  }
  const lower = String(sourceText || '').toLowerCase();
  for (const template of templates) {
    if (Array.isArray(template.when) && template.when.some((term) => lower.includes(String(term).toLowerCase()))) {
      return template;
    }
  }
  return templates[templates.length - 1];
}

function buildContext({ email, analysis, ticketId }) {
  const model = loadModel();
  const company = { ...(model.company || {}), ...config.business };
  const settings = store.getSettings();
  const entities = analysis.entities || {};
  const invoiceId = (entities.invoiceIds || [])[0] || '';
  const orderId = (entities.orderIds || [])[0] || '';
  const amount = (entities.amounts || [])[0] || '';
  const firstName = analysis.greetingName && analysis.greetingName !== 'there' ? analysis.greetingName : '';
  return {
    subject: cleanSubject(email.subject),
    invoiceReference: invoiceId ? `invoice #${invoiceId}` : 'your invoice',
    orderReference: orderId ? `Order #${orderId}` : 'Your order',
    amountReference: amount ? ` of ${amount}` : '',
    ticketReference: `ticket #${ticketId}`,
    slaShort: humanDuration(analysis.slaMinutes),
    company: company.name || 'OmniFlow',
    legalName: company.legalName || 'OmniFlow Enterprise Operations Inc.',
    supportEmail: company.supportEmail || config.business.supportEmail,
    trustPortal: company.trustPortal || config.business.trustPortal,
    agentName: settings.agentName || company.agentName || 'OmniFlow Customer Operations',
    signature: settings.signature || company.signature || 'OmniFlow Customer Operations Team',
    senderName: analysis.fromName || 'Valued Customer',
    firstName
  };
}

function fillTemplate(template, context) {
  return String(template || '')
    .replace(PLACEHOLDER_PATTERN, (_, key) => (context[key] !== undefined ? String(context[key]) : ''))
    .replace(/[ \t]+/g, ' ')
    .replace(/ +([.,!?;:])/g, '$1')
    .replace(/(^|[.!?]\s+)([a-z])/g, (match, prefix, char) => `${prefix}${char.toUpperCase()}`)
    .trim();
}

function textToHtml(text) {
  const paragraphs = String(text || '')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`);
  return `<div style="font-family: Arial, Helvetica, sans-serif; font-size: 14px; line-height: 1.6; color: #1f2937;">${paragraphs.join('')}</div>`;
}

function buildTemplateDraft({ email, analysis, ticketId }) {
  const model = loadModel();
  const intentMeta = model.intents[analysis.intentKey] || model.intents.general_support;
  const context = buildContext({ email, analysis, ticketId });
  const template = selectTemplate(intentMeta, `${email.subject || ''}\n${email.body || ''}`);
  let core = fillTemplate(template.text, context);

  const empathyRequired = ['billing_dispute', 'technical_outage', 'account_escalation', 'returns_refunds'].includes(analysis.intentKey);
  if (empathyRequired && !/apolog|sorry/i.test(core)) {
    core = `I understand this situation is causing concern, and I sincerely apologize for the inconvenience. ${core}`;
  }

  const greeting = context.firstName ? `Dear ${context.firstName},` : 'Hello,';
  const closing = ['empathic', 'warm'].includes(intentMeta.tone) ? 'Warm regards,' : 'Best regards,';
  const signature = context.signature || context.agentName;
  const text = `${greeting}\n\n${core}\n\n${closing}\n${signature}`;
  const subject = `Re: ${cleanSubject(email.subject)}`;
  return {
    subject,
    text,
    html: textToHtml(text),
    tone: intentMeta.tone || 'professional',
    templateUsed: template.text
  };
}

function llmConfigured() {
  const provider = config.llm.provider;
  if (provider === 'openai') return Boolean(config.llm.openai.apiKey);
  if (provider === 'gemini') return Boolean(config.llm.gemini.apiKey);
  if (provider === 'ollama') return Boolean(config.llm.ollama.baseUrl && config.llm.ollama.model);
  return false;
}

async function fetchWithTimeout(url, options, timeoutMs = 25000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAI(systemPrompt, userPrompt) {
  const { apiKey, baseUrl, model } = config.llm.openai;
  const response = await fetchWithTimeout(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 450,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })
  });
  if (!response.ok) throw new Error(`OpenAI error ${response.status}: ${await response.text()}`);
  const data = await response.json();
  return data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : '';
}

async function callGemini(systemPrompt, userPrompt) {
  const { apiKey, model } = config.llm.gemini;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 450 }
    })
  });
  if (!response.ok) throw new Error(`Gemini error ${response.status}: ${await response.text()}`);
  const data = await response.json();
  const parts = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
  return Array.isArray(parts) ? parts.map((part) => part.text || '').join('') : '';
}

async function callOllama(systemPrompt, userPrompt) {
  const { baseUrl, model } = config.llm.ollama;
  const response = await fetchWithTimeout(`${baseUrl.replace(/\/$/, '')}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      options: { temperature: 0.3 },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })
  });
  if (!response.ok) throw new Error(`Ollama error ${response.status}: ${await response.text()}`);
  const data = await response.json();
  return (data.message && data.message.content) || '';
}

async function refineWithLLM({ email, analysis, draft, ticketId }) {
  if (!llmConfigured()) {
    if (config.llm.required) throw new Error(`LLM provider "${config.llm.provider}" is not configured`);
    return null;
  }
  const model = loadModel();
  const intentMeta = model.intents[analysis.intentKey] || model.intents.general_support;
  const settings = store.getSettings();
  const company = { ...(model.company || {}), ...config.business };
  const entities = analysis.entities || {};
  const systemPrompt = [
    `You are the email operations assistant for ${company.legalName || 'OmniFlow'}.`,
    'Write a polished, empathetic, concise reply to the customer email.',
    'STRICT RULES:',
    '- Use only facts given in the customer email and the analysis. Never invent refund IDs, transaction ARNs, dates, prices, or commitments.',
    '- Keep any invoice number, order number, ticket reference, and amount that appear in the draft exactly as provided.',
    '- Do not claim a refund has already been executed unless the provided draft says so.',
    '- Keep the reply between 90 and 180 words.',
    '- Include the greeting and sign-off from the draft.',
    '- Return plain text only, with no subject line and no markdown.',
    `- The target SLA acknowledgement is within ${humanDuration(analysis.slaMinutes)}.`
  ].join('\n');
  const userPrompt = [
    `Customer: ${analysis.fromName} <${analysis.fromEmail}>`,
    `Subject: ${email.subject}`,
    `Detected intent: ${intentMeta.label} (${Math.round(analysis.confidence * 100)}% confidence)`,
    `Department: ${intentMeta.department} | Queue: ${intentMeta.queue}`,
    `Urgency: ${intentMeta.urgency} | Sentiment: ${analysis.sentiment} (${analysis.sentimentScore})`,
    `Extracted entities: ${JSON.stringify({ invoiceIds: entities.invoiceIds || [], orderIds: entities.orderIds || [], amounts: entities.amounts || [] })}`,
    `Ticket ID: ${ticketId}`,
    `Signature: ${settings.signature || company.signature}`,
    '',
    'Customer email:',
    email.body || '',
    '',
    'Reference draft to polish:',
    draft.text
  ].join('\n');

  let raw = '';
  if (config.llm.provider === 'openai') raw = await callOpenAI(systemPrompt, userPrompt);
  else if (config.llm.provider === 'gemini') raw = await callGemini(systemPrompt, userPrompt);
  else if (config.llm.provider === 'ollama') raw = await callOllama(systemPrompt, userPrompt);
  const refined = String(raw || '').trim();
  if (!refined) throw new Error('LLM returned an empty response');
  return refined;
}

async function generateDraft({ email, analysis, ticketId }) {
  const templateDraft = buildTemplateDraft({ email, analysis, ticketId });
  let text = templateDraft.text;
  let llmUsed = false;
  let llmError = null;

  if (llmConfigured()) {
    try {
      const refined = await refineWithLLM({ email, analysis, draft: templateDraft, ticketId });
      if (refined) {
        text = refined;
        llmUsed = true;
      }
    } catch (err) {
      llmError = err.message;
      if (config.llm.required) throw err;
      console.warn('LLM draft refinement failed, using trained playbook draft:', err.message);
    }
  } else if (config.llm.required) {
    throw new Error(`LLM provider "${config.llm.provider}" is required but not configured`);
  }

  return {
    subject: templateDraft.subject,
    text,
    html: textToHtml(text),
    tone: templateDraft.tone,
    templateUsed: templateDraft.templateUsed,
    llmUsed,
    llmProvider: llmUsed ? config.llm.provider : 'none',
    llmError
  };
}

module.exports = {
  generateDraft,
  buildTemplateDraft,
  textToHtml,
  cleanSubject,
  humanDuration,
  llmConfigured
};
