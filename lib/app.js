const path = require('path');
const express = require('express');
const config = require('./config');
const store = require('./store');
const classifier = require('./classifier');
const drafter = require('./drafter');
const processor = require('./processor');
const mailer = require('./mailer');
const inbox = require('./inbox');
const poller = require('./poller');
const trainer = require('./trainer');

function wrap(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function requireAdmin(req, res, next) {
  const configured = config.automation.adminToken;
  if (!configured) return next();
  const headerToken = req.get('x-admin-token') || (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (headerToken !== configured) {
    return res.status(401).json({ ok: false, error: 'Unauthorized: valid admin token required' });
  }
  return next();
}

function verifyWebhook(req, res, next) {
  const secret = config.automation.webhookSecret;
  if (!secret) return next();
  const provided = req.get('x-webhook-secret') || req.query.secret || req.body?.secret;
  if (provided !== secret) {
    return res.status(401).json({ ok: false, error: 'Unauthorized: invalid webhook secret' });
  }
  return next();
}

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '4mb' }));
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', wrap(async (req, res) => {
    const model = classifier.getModelInfo();
    const stats = store.getStats();
    res.json({
      ok: true,
      service: 'omniflow-ai-email-automation',
      time: new Date().toISOString(),
      model: {
        available: model.available,
        algorithm: model.algorithm,
        trainedAt: model.trainedAt,
        accuracy: model.metrics ? model.metrics.heldOutAccuracy : null,
        macroF1: model.metrics ? model.metrics.heldOutMacroF1 : null,
        classes: model.classes ? model.classes.length : 0,
        error: model.error
      },
      mail: {
        businessEmail: config.business.email,
        smtpConfigured: config.smtpConfigured,
        imapConfigured: config.imapConfigured,
        dryRun: mailer.isDryRun(),
        autoSend: store.getSettings().autoSend,
        minConfidence: store.getSettings().minConfidence,
        llmProvider: config.llm.provider,
        llmConfigured: drafter.llmConfigured()
      },
      poller: poller.getPollerStatus(),
      stats
    });
  }));

  app.get('/api/model', wrap(async (req, res) => {
    res.json({ ok: true, model: classifier.getModelInfo() });
  }));

  app.post('/api/train', requireAdmin, wrap(async (req, res) => {
    const body = req.body || {};
    const epochs = Number.isFinite(Number(body.epochs)) ? Math.min(500, Math.max(20, Number(body.epochs))) : undefined;
    const started = Date.now();
    const artifact = trainer.trainModel({ epochs });
    classifier.clearCache();
    const info = classifier.getModelInfo();
    const meta = store.setMeta({
      lastTrainAt: artifact.trainedAt,
      lastTrainMetrics: {
        heldOutAccuracy: artifact.metrics.heldOutAccuracy,
        heldOutMacroF1: artifact.metrics.heldOutMacroF1,
        examples: artifact.summary.examples,
        intents: artifact.summary.intents
      }
    });
    store.addActivity({
      type: 'model_trained',
      message: `Retrained email model on ${artifact.summary.examples} examples (held-out accuracy ${(artifact.metrics.heldOutAccuracy * 100).toFixed(1)}%, macro F1 ${(artifact.metrics.heldOutMacroF1 * 100).toFixed(1)}%)`
    });
    res.json({
      ok: true,
      message: 'Email intent model retrained successfully',
      elapsedMs: Date.now() - started,
      model: info,
      meta
    });
  }));

  app.get('/api/emails', wrap(async (req, res) => {
    const emails = store.getEmails({ limit: req.query.limit, status: req.query.status });
    res.json({ ok: true, count: emails.length, emails });
  }));

  app.get('/api/emails/:id', wrap(async (req, res) => {
    const email = store.getEmail(req.params.id);
    if (!email) return res.status(404).json({ ok: false, error: 'Email not found' });
    res.json({ ok: true, email });
  }));

  app.post('/api/emails/classify', wrap(async (req, res) => {
    const { from, fromName, fromEmail, subject, body, text } = req.body || {};
    if (!subject && !body && !text) {
      return res.status(400).json({ ok: false, error: 'Provide at least subject or body' });
    }
    const preview = await processor.classifyAndDraftPreview({ from, fromName, fromEmail, subject, body: body || text });
    res.json({ ok: true, ...preview });
  }));

  app.post('/api/emails/process', wrap(async (req, res) => {
    const payload = req.body || {};
    if (!payload.subject && !payload.body && !payload.text) {
      return res.status(400).json({ ok: false, error: 'Provide at least subject or body' });
    }
    const options = { source: 'api' };
    if (typeof payload.autoSend === 'boolean') options.autoSend = payload.autoSend;
    const result = await processor.processInboundEmail(payload, options);
    res.status(result.skipped ? 200 : 201).json({ ok: true, ...result });
  }));

  app.post('/api/emails/:id/send', wrap(async (req, res) => {
    const { text, subject, html, force } = req.body || {};
    try {
      const email = await processor.sendReplyForEmail(req.params.id, {
        text,
        subject,
        html,
        force: Boolean(force)
      });
      res.json({ ok: true, email });
    } catch (err) {
      res.status(err.statusCode || 500).json({ ok: false, error: err.message, email: err.email || null });
    }
  }));

  app.post('/api/emails/:id/reclassify', wrap(async (req, res) => {
    const record = store.getEmail(req.params.id);
    if (!record) return res.status(404).json({ ok: false, error: 'Email not found' });
    const analysis = classifier.classifyEmail(record);
    const draft = await drafter.generateDraft({ email: record, analysis, ticketId: record.id });
    const updated = store.updateEmail(record.id, {
      department: analysis.department,
      suggestedQueue: analysis.suggestedQueue,
      intent: analysis.intent,
      intentKey: analysis.intentKey,
      confidence: analysis.confidence,
      topIntents: analysis.topIntents,
      sentiment: analysis.sentiment,
      sentimentScore: analysis.sentimentScore,
      urgency: analysis.urgency,
      urgencyLevel: analysis.urgencyLevel,
      slaMinutes: analysis.slaMinutes,
      entities: analysis.entities,
      aiSummary: analysis.aiSummary,
      autoDraftedReply: record.status === 'sent' ? record.replyText || draft.text : draft.text,
      draft: record.status === 'sent'
        ? { ...(record.draft || {}), subject: draft.subject }
        : { subject: draft.subject, text: draft.text, html: draft.html, tone: draft.tone, llmUsed: draft.llmUsed, llmProvider: draft.llmProvider, llmError: draft.llmError || null },
      updatedAt: new Date().toISOString()
    });
    res.json({ ok: true, email: updated, analysis });
  }));

  app.post('/api/inbound', verifyWebhook, wrap(async (req, res) => {
    const payload = req.body || {};
    if (!payload.from && !payload.fromEmail) {
      return res.status(400).json({ ok: false, error: 'Missing sender (from or fromEmail)' });
    }
    if (!payload.subject && !payload.body && !payload.text) {
      return res.status(400).json({ ok: false, error: 'Missing subject and body' });
    }
    const options = { source: payload.source || 'webhook' };
    if (typeof payload.autoSend === 'boolean') options.autoSend = payload.autoSend;
    const result = await processor.processInboundEmail(payload, options);
    res.status(result.skipped ? 200 : 201).json({ ok: true, ...result });
  }));

  app.post('/api/mail/sync', requireAdmin, wrap(async (req, res) => {
    try {
      const result = await poller.runPollOnce();
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(err.statusCode || 500).json({ ok: false, error: err.message });
    }
  }));

  app.post('/api/mail/test', requireAdmin, wrap(async (req, res) => {
    const [smtp, imap] = await Promise.all([mailer.verifySmtp(), inbox.verifyImap()]);
    res.json({ ok: smtp.ok && (imap.ok || !imap.configured), smtp, imap });
  }));

  app.get('/api/settings', wrap(async (req, res) => {
    res.json({
      ok: true,
      settings: store.getSettings(),
      readOnly: {
        businessEmail: config.business.email,
        businessName: config.business.name,
        smtpConfigured: config.smtpConfigured,
        imapConfigured: config.imapConfigured,
        dryRun: mailer.isDryRun(),
        pollEnabled: config.imap.pollEnabled,
        pollIntervalMs: config.imap.pollIntervalMs,
        llmProvider: config.llm.provider,
        llmConfigured: drafter.llmConfigured()
      }
    });
  }));

  app.put('/api/settings', requireAdmin, wrap(async (req, res) => {
    const settings = store.updateSettings(req.body || {});
    store.addActivity({ type: 'settings_updated', message: 'Automation settings updated' });
    res.json({ ok: true, settings });
  }));

  app.get('/api/stats', wrap(async (req, res) => {
    res.json({ ok: true, stats: store.getStats(), poller: poller.getPollerStatus() });
  }));

  app.get('/api/outbox', wrap(async (req, res) => {
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
    res.json({ ok: true, outbox: store.getOutbox(limit) });
  }));

  app.get('/api/activity', wrap(async (req, res) => {
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
    res.json({ ok: true, activity: store.getActivity(limit) });
  }));

  app.use('/api', (req, res) => {
    res.status(404).json({ ok: false, error: 'API endpoint not found' });
  });

  const rootDir = config.rootDir;
  app.use('/css', express.static(path.join(rootDir, 'css')));
  app.use('/js', express.static(path.join(rootDir, 'js')));
  app.use('/assets', express.static(path.join(rootDir, 'assets')));
  app.use('/datasets', express.static(path.join(rootDir, 'datasets')));

  const allowedRootFile = /^\/(?:index\.html|[A-Za-z0-9 _.-]+\.(?:pdf|md|ico|png|jpg|jpeg|svg|webp))$/i;
  app.get(/^\/(?!api(?:\/|$)).*/, (req, res, next) => {
    let requestPath;
    try {
      requestPath = decodeURIComponent(req.path);
    } catch (_) {
      return res.status(400).send('Bad request');
    }
    if (requestPath.includes('\0') || requestPath.includes('..')) return res.status(400).send('Bad request');
    if (allowedRootFile.test(requestPath)) {
      const absolute = path.resolve(rootDir, `.${requestPath}`);
      if (absolute.startsWith(rootDir + path.sep)) {
        return res.sendFile(absolute, (err) => {
          if (err) next();
        });
      }
    }
    if (path.extname(requestPath) && requestPath !== '/index.html') {
      return res.status(404).send('Not found');
    }
    return res.sendFile(path.join(rootDir, 'index.html'));
  });

  app.use((err, req, res, next) => {
    console.error('[server] Unhandled error:', err);
    if (res.headersSent) return next(err);
    res.status(err.statusCode || 500).json({ ok: false, error: err.message || 'Internal server error' });
  });

  return app;
}

module.exports = { createApp };
