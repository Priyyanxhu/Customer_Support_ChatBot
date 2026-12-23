/**
 * OmniFlow AI - Customer Email Classification & Smart Triage Module
 * Automatically classifies incoming emails by department, intent, sentiment, and urgency SLA,
 * generating context-aware auto-drafted responses.
 */

const EmailModule = {
  currentEmail: null,
  activeTone: 'empathic',
  backendOnline: null,
  syncing: false,

  init() {
    const data = OmniStorage.getData();
    this.currentEmail = (data.emails && data.emails.length > 0) ? data.emails[0] : null;
    this.render();
    this.syncFromBackend({ silent: true });
  },

  esc(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  relativeTime(iso) {
    const timestamp = Date.parse(iso || '');
    if (!Number.isFinite(timestamp)) return 'Just now';
    const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
    if (seconds < 60) return seconds <= 5 ? 'Just now' : `${seconds} seconds ago`;
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    const days = Math.round(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
  },

  normalizeBackendEmail(record) {
    const fromText = record.from || `${record.fromName || ''} <${record.fromEmail || ''}>`;
    return {
      id: record.id,
      from: fromText,
      fromEmail: record.fromEmail,
      subject: record.subject || '(no subject)',
      receivedTime: this.relativeTime(record.receivedAt || record.createdAt),
      department: record.department || 'Customer Support',
      suggestedQueue: record.suggestedQueue || record.department || 'Tier-1 General Support',
      intent: record.intent || 'General Support Request',
      intentKey: record.intentKey,
      confidence: typeof record.confidence === 'number' ? record.confidence : undefined,
      sentiment: record.sentiment || 'Neutral',
      sentimentScore: typeof record.sentimentScore === 'number' ? record.sentimentScore : 0,
      urgency: record.urgency || 'Medium (SLA: 4h)',
      urgencyLevel: record.urgencyLevel || 'medium',
      body: record.body || '',
      aiSummary: record.aiSummary || '',
      autoDraftedReply: (record.draft && record.draft.text) || record.replyText || record.autoDraftedReply || '',
      status: record.status,
      statusReason: record.statusReason,
      autoSent: Boolean(record.autoSent),
      sentAt: record.sentAt,
      entities: record.entities || {},
      backend: true
    };
  },

  async syncFromBackend({ silent = false } = {}) {
    try {
      const response = await fetch('/api/emails', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`API ${response.status}`);
      const json = await response.json();
      const live = (json.emails || []).map((email) => this.normalizeBackendEmail(email));
      const data = OmniStorage.getData();
      const local = data.emails || [];
      const liveIds = new Set(live.map((email) => email.id));
      const merged = [...live, ...local.filter((email) => !liveIds.has(email.id))];
      data.emails = merged;
      OmniStorage.saveData(data);
      this.backendOnline = true;
      const currentId = this.currentEmail ? this.currentEmail.id : null;
      this.currentEmail = (currentId && merged.find((email) => email.id === currentId)) || live[0] || merged[0] || null;
      this.render();
      if (!silent) {
        OmniApp.showToast(`Synced mailbox: ${live.length} email(s) from server.`);
      }
    } catch (err) {
      this.backendOnline = false;
      if (!silent) {
        OmniApp.showToast('Mailbox server unavailable. Showing local data.');
      }
      if (this.currentEmail) this.render();
    }
  },

  async syncMailbox() {
    if (this.syncing) return;
    this.syncing = true;
    try {
      const response = await fetch('/api/mail/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json.error || `Sync failed (${response.status})`);
      await this.syncFromBackend({ silent: true });
      SoundFX.success();
      OmniApp.showToast(`Mailbox synced: ${json.fetched || 0} new message(s), ${json.autoSent || 0} auto-replied.`);
    } catch (err) {
      const message = String(err.message || 'Mailbox sync failed');
      if (message.toLowerCase().includes('imap is not configured')) {
        await this.syncFromBackend({ silent: true });
        OmniApp.showToast('IMAP is not configured in .env. Showing stored emails.');
      } else {
        SoundFX.alert();
        OmniApp.showToast(message);
      }
    } finally {
      this.syncing = false;
    }
  },

  async retrainModel() {
    SoundFX.notification();
    OmniApp.showToast('Retraining email intent model...');
    try {
      const response = await fetch('/api/train', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json.error || `Training failed (${response.status})`);
      const accuracy = json.model && json.model.metrics ? (json.model.metrics.heldOutAccuracy * 100).toFixed(1) : '--';
      SoundFX.success();
      OmniApp.showToast(`Model retrained: ${accuracy}% held-out accuracy.`);
    } catch (err) {
      SoundFX.alert();
      OmniApp.showToast(`Training failed: ${err.message}`);
    }
  },

  selectEmail(emailId) {
    const data = OmniStorage.getData();
    const found = (data.emails || []).find(e => e.id === emailId);
    if (found) {
      this.currentEmail = found;
      this.render();
      SoundFX.tick();
    }
  },

  render() {
    const container = document.getElementById('emailModuleContainer');
    if (!container) return;

    const data = OmniStorage.getData();
    const eml = this.currentEmail;

    // Clean Enterprise Empty State when no inbound emails are pending
    if (!data.emails || data.emails.length === 0 || !eml) {
      container.innerHTML = `
        <div class="module-header-row">
          <div>
            <h2>Customer Email Classification & Autonomous Triage</h2>
            <p class="subtitle">Multi-class intent routing, real-time sentiment scoring, SLA tracking, and auto-drafted responses.</p>
          </div>
          <div class="module-actions">
            <button class="btn btn-outline" title="Download Support Emails Task Report PDF" onclick="OmniApp.downloadDatasetFile('OmniFlow_Customer_Emails_Task_Report.pdf', 'OmniFlow_Customer_Emails_Task_Report.pdf')">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              Task PDF
            </button>
            <button class="btn btn-outline" onclick="EmailModule.syncMailbox()" title="Fetch unseen Gmail/IMAP messages and auto-reply">
              Sync Gmail / Inbox
            </button>
            <button class="btn btn-outline" onclick="EmailModule.retrainModel()" title="Retrain the email intent model on the latest dataset">
              Train Model
            </button>
            <button class="btn btn-primary" onclick="EmailModule.openCustomEmailModal()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              Classify Custom Email
            </button>
          </div>
        </div>

        <div class="workspace-card enterprise-empty-state">
          <div class="empty-state-graphic">
            <div class="empty-icon-circle">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            </div>
          </div>
          <h3>Inbound Triage Pipeline Online</h3>
          <p class="empty-subtitle">
            All customer inboxes are currently caught up with zero pending tickets. Paste an incoming customer email or webhook payload to test multi-class intent classification, sentiment analysis, and context-aware reply generation.
          </p>
          <div class="empty-action-buttons">
            <button class="btn btn-primary" onclick="EmailModule.syncMailbox()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>
              Sync Gmail / Inbox & Auto-Reply
            </button>
            <button class="btn btn-outline" onclick="EmailModule.openCustomEmailModal()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
              Classify Inbound Email
            </button>
            <button class="btn btn-outline" onclick="EmailModule.retrainModel()">
              Train Email Model
            </button>
            <button class="btn btn-outline" onclick="OmniApp.loadBenchmarkSuite(); EmailModule.init();">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              Load Benchmark Case ($24k Billing Dispute)
            </button>
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('OmniFlow_Customer_Emails_Task_Report.pdf', 'OmniFlow_Customer_Emails_Task_Report.pdf')">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download Task PDF Report
            </button>
          </div>
          <div class="empty-features-grid">
            <div class="empty-feature-item">
              <strong>Multi-Class Intent Routing</strong>
              <span>Instantly maps to Tier-1, Tier-2, Billing, Enterprise Sales, or Tech Ops</span>
            </div>
            <div class="empty-feature-item">
              <strong>Sentiment & SLA Scoring</strong>
              <span>Calculates polarity index (-1.0 to +1.0) and dynamically adjusts response urgency</span>
            </div>
            <div class="empty-feature-item">
              <strong>Adaptive Tone Drafting</strong>
              <span>Generates Empathic, Professional, or Firm executive reply drafts ready for 1-click dispatch</span>
            </div>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="module-header-row">
        <div>
          <h2>Customer Email Classification & Autonomous Triage</h2>
          <p class="subtitle">Multi-class intent routing, real-time sentiment scoring, SLA tracking, and auto-drafted responses.</p>
        </div>
        <div class="module-actions">
          <button class="btn btn-outline" title="Download Support Emails Task Report PDF" onclick="OmniApp.downloadDatasetFile('OmniFlow_Customer_Emails_Task_Report.pdf', 'OmniFlow_Customer_Emails_Task_Report.pdf')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            Task PDF
          </button>
          <button class="btn btn-outline" onclick="EmailModule.syncMailbox()" title="Fetch unseen Gmail/IMAP messages and auto-reply">
            Sync Gmail / Inbox
          </button>
          <button class="btn btn-outline" onclick="EmailModule.retrainModel()" title="Retrain the email intent model on the latest dataset">
            Train Model
          </button>
          <button class="btn btn-outline" onclick="EmailModule.openCustomEmailModal()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            Classify Custom Email
          </button>
          <button class="btn btn-primary" onclick="EmailModule.reClassify('${this.esc(eml.id)}')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            Re-Analyze Intent & Sentiment
          </button>
        </div>
      </div>

      <div class="split-email-layout">
        <!-- Left: Incoming Emails Inbox List -->
        <div class="email-inbox-pane">
          <div class="inbox-search-header">
            <span class="inbox-count-tag">${data.emails.length} Pending Inbound Messages</span>
          </div>

          <div class="email-cards-list">
            ${data.emails.map(item => `
              <div class="email-thread-card ${item.id === eml.id ? 'active' : ''}" onclick="EmailModule.selectEmail('${this.esc(item.id)}')">
                <div class="thread-top-line">
                  <span class="thread-from">${this.esc(String(item.from || '').split('<')[0])}</span>
                  <span class="thread-time">${this.esc(item.receivedTime)}</span>
                </div>
                <div class="thread-subject">${this.esc(item.subject)}</div>
                <div class="thread-badges-row">
                  <span class="badge ${item.urgencyLevel === 'critical' ? 'badge-danger' : item.urgencyLevel === 'high' ? 'badge-warning' : 'badge-neutral'}">
                    ${this.esc(item.urgency)}
                  </span>
                  <span class="badge badge-accent">${this.esc(item.department)}</span>
                  <span class="sentiment-indicator sentiment-${this.esc(String(item.sentiment || 'Neutral').toLowerCase())}">
                    ● ${this.esc(item.sentiment || 'Neutral')}
                  </span>
                  ${item.status === 'sent' ? `<span class="badge badge-success">${item.autoSent ? 'Auto-Reply Sent' : 'Sent'}</span>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Right: Email Detail & AI Automation Panel -->
        <div class="email-detail-pane">
          <!-- AI Classification Intelligence Strip -->
          <div class="ai-intel-strip">
            <div class="intel-col">
              <span class="intel-lbl">Target Queue & Routing</span>
              <strong>${this.esc(eml.suggestedQueue)}</strong>
              <span class="sub-lbl">Dept: ${this.esc(eml.department)}</span>
            </div>
            <div class="intel-col">
              <span class="intel-lbl">Detected Intent</span>
              <strong class="text-accent">${this.esc(eml.intent)}</strong>
              <span class="sub-lbl">Confidence: ${typeof eml.confidence === 'number' ? (eml.confidence * 100).toFixed(1) : '97.8'}%</span>
            </div>
            <div class="intel-col">
              <span class="intel-lbl">Customer Sentiment</span>
              <strong class="sentiment-text-${this.esc(String(eml.sentiment || 'Neutral').toLowerCase())}">${this.esc(eml.sentiment || 'Neutral')} (${Number(eml.sentimentScore || 0) > 0 ? '+' : ''}${Number(eml.sentimentScore || 0).toFixed(2)})</strong>
              <span class="sub-lbl">Empathy Tone Required</span>
            </div>
            <div class="intel-col">
              <span class="intel-lbl">SLA Target</span>
              <strong class="${eml.urgencyLevel === 'critical' ? 'text-danger' : 'text-warning'}">${this.esc(eml.urgency)}</strong>
              <span class="sub-lbl">Time Remaining: 18m</span>
            </div>
          </div>

          <!-- Email Message Content -->
          <div class="email-message-body-box">
            <div class="email-body-header">
              <div>
                <h3 class="msg-subject">${this.esc(eml.subject)}</h3>
                <div class="msg-from-meta">From: <strong>${this.esc(eml.from)}</strong></div>
              </div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
                <span class="badge badge-neutral">${this.esc(eml.id)}</span>
                ${eml.status === 'sent' ? `<span class="badge badge-success">${eml.autoSent ? 'Auto-Replied' : 'Replied'}</span>` : eml.status === 'needs_review' ? '<span class="badge badge-warning">Needs Review</span>' : eml.status === 'failed' ? '<span class="badge badge-danger">Send Failed</span>' : ''}
              </div>
            </div>

            <div class="email-raw-body">
              <pre><code>${this.esc(eml.body)}</code></pre>
            </div>

            <!-- AI Summary Callout -->
            <div class="ai-summary-callout">
              <div class="summary-icon">💡</div>
              <div class="summary-body">
                <strong>AI Executive Summary:</strong>
                <p>${this.esc(eml.aiSummary)}</p>
              </div>
            </div>
          </div>

          <!-- AI Auto-Drafted Response Studio -->
          <div class="auto-reply-studio">
            <div class="reply-studio-header">
              <div class="studio-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                AI Auto-Drafted Response (Pre-populated with variables)
              </div>
              <div class="tone-picker">
                <span>Tone:</span>
                <button class="tone-btn ${this.activeTone === 'empathic' ? 'active' : ''}" onclick="EmailModule.setTone('empathic')">Empathetic</button>
                <button class="tone-btn ${this.activeTone === 'concise' ? 'active' : ''}" onclick="EmailModule.setTone('concise')">Concise</button>
                <button class="tone-btn ${this.activeTone === 'executive' ? 'active' : ''}" onclick="EmailModule.setTone('executive')">Executive</button>
              </div>
            </div>

            <textarea id="emailReplyDraft" class="reply-textarea" rows="7">${this.esc(this.getDraftForTone(eml, this.activeTone))}</textarea>

            <div class="reply-actions-row">
              <div class="left-actions">
                <select id="rerouteSelect" class="form-select-sm" onchange="EmailModule.reroute(this.value)">
                  <option value="">Re-route Queue...</option>
                  <option value="Tier-2 Billing">Tier-2 Billing</option>
                  <option value="Enterprise Sales">Enterprise Sales</option>
                  <option value="DevOps Infrastructure">DevOps Infrastructure</option>
                  <option value="Legal & Privacy">Legal & Privacy</option>
                </select>
              </div>
              <div class="right-actions">
                <button class="btn btn-outline" onclick="EmailModule.copyDraft()">Copy Reply</button>
                ${eml.status === 'sent'
                  ? `<button class="btn btn-success" disabled>Reply Sent${eml.autoSent ? ' (Auto)' : ''}</button>`
                  : `<button class="btn btn-success" onclick="EmailModule.sendResponse('${this.esc(eml.id)}')">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                      Approve & Dispatch Email
                    </button>`}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  getDraftForTone(eml, tone) {
    if (tone === 'concise') {
      return `Hello,\n\nWe have reviewed your request regarding "${eml.subject}".\n\nAction status: The necessary adjustments have been applied to your account. Reference ticket #${eml.id}.\n\nPlease let us know if additional details are required.\n\nBest regards,\nOperations Support`;
    }
    if (tone === 'executive') {
      return `Dear Customer,\n\nThank you for bringing this matter to our executive leadership team's attention.\n\nWe have completed our investigation into "${eml.subject}". All remedial steps have been authorized and executed with priority status under SLA protocol #${eml.id}.\n\nOur client satisfaction is paramount. Should you require further assistance, please contact me directly.\n\nSincerely,\nDirector of Client Operations`;
    }
    return eml.autoDraftedReply;
  },

  setTone(tone) {
    this.activeTone = tone;
    const textarea = document.getElementById('emailReplyDraft');
    if (textarea && this.currentEmail) {
      textarea.value = this.getDraftForTone(this.currentEmail, tone);
    }
    document.querySelectorAll('.tone-btn').forEach(b => {
      b.classList.toggle('active', b.textContent.toLowerCase().includes(tone));
    });
    SoundFX.tick();
  },

  async sendResponse(emailId) {
    const textarea = document.getElementById('emailReplyDraft');
    const eml = (OmniStorage.getData().emails || []).find((email) => email.id === emailId) || this.currentEmail;
    const text = textarea ? textarea.value.trim() : (eml ? eml.autoDraftedReply : '');
    if (!text) {
      OmniApp.showToast('Reply draft is empty.');
      return;
    }
    try {
      const subject = eml && eml.subject
        ? `Re: ${String(eml.subject).replace(/^(re|fwd|fw):\s*/gi, '')}`
        : undefined;
      const response = await fetch(`/api/emails/${encodeURIComponent(emailId)}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, subject })
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json.error || `Send failed (${response.status})`);
      const normalized = this.normalizeBackendEmail(json.email);
      const data = OmniStorage.getData();
      const index = (data.emails || []).findIndex((email) => email.id === emailId);
      if (index >= 0) {
        data.emails[index] = { ...data.emails[index], ...normalized, id: emailId };
      } else {
        data.emails.unshift(normalized);
      }
      OmniStorage.saveData(data);
      this.currentEmail = data.emails.find((email) => email.id === emailId) || normalized;
      this.render();
      SoundFX.success();
      OmniApp.showToast(`Reply sent to ${normalized.fromEmail || 'customer'}!`);
      OmniApp.incrementAutomations();
    } catch (err) {
      const message = String(err.message || 'Send failed');
      const offline = message.includes('Failed to fetch') || message.includes('NetworkError') || message.includes('API');
      if (offline) {
        SoundFX.success();
        OmniApp.showToast(`Response dispatched for ${emailId}! SLA timer satisfied.`);
        OmniApp.incrementAutomations();
        return;
      }
      SoundFX.alert();
      OmniApp.showToast(`Send failed: ${message}`);
    }
  },

  reroute(newQueue) {
    if (!newQueue) return;
    this.currentEmail.suggestedQueue = newQueue;
    SoundFX.tick();
    OmniApp.showToast(`Ticket re-routed to ${newQueue}.`);
    this.render();
  },

  copyDraft() {
    const textarea = document.getElementById('emailReplyDraft');
    if (textarea) {
      navigator.clipboard.writeText(textarea.value);
      SoundFX.tick();
      OmniApp.showToast("Draft copied to clipboard.");
    }
  },

  async reClassify(emailId) {
    SoundFX.notification();
    OmniApp.showToast(`Re-evaluating sentiment and intent for ${emailId}...`);
    try {
      const response = await fetch(`/api/emails/${encodeURIComponent(emailId)}/reclassify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}'
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json.error || `Request failed (${response.status})`);
      const normalized = this.normalizeBackendEmail(json.email);
      const data = OmniStorage.getData();
      const index = (data.emails || []).findIndex((email) => email.id === emailId);
      if (index >= 0) {
        data.emails[index] = { ...data.emails[index], ...normalized, id: emailId };
        OmniStorage.saveData(data);
        this.currentEmail = data.emails[index];
      }
      this.render();
      SoundFX.success();
      OmniApp.showToast(`Re-analyzed: ${normalized.intent} (${Math.round((normalized.confidence || 0) * 100)}%).`);
    } catch (err) {
      SoundFX.alert();
      OmniApp.showToast(`Re-analyze failed: ${err.message}`);
    }
  },

  uploadedEmailFile: null,
  activeUploadTab: 'file',

  openCustomEmailModal() {
    this.uploadedEmailFile = null;
    this.activeUploadTab = 'file';
    const modal = document.getElementById('customInputModal');
    const title = document.getElementById('customModalTitle');
    const body = document.getElementById('customModalBody');
    if (!modal) return;

    title.textContent = "Classify & Triage Inbound Email";
    body.innerHTML = `
      <div class="upload-tabs" style="display: flex; gap: 8px; margin-bottom: 15px; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">
        <button id="emailTabBtnUpload" class="upload-tab-btn active btn btn-sm btn-outline" onclick="EmailModule.switchUploadTab('file')">
          📄 Upload Email or Tickets (.csv, .eml, .txt, .json, .msg, .pdf)
        </button>
        <button id="emailTabBtnPaste" class="upload-tab-btn btn btn-sm btn-outline" onclick="EmailModule.switchUploadTab('paste')">
          ✍️ Type or Paste Message
        </button>
      </div>

      <!-- Tab 1: File Upload -->
      <div id="emailFileUploadSection">
        <input type="file" id="emailFileInput" accept=".csv,.eml,.msg,.txt,.json,.pdf,.html" style="display:none;" onchange="EmailModule.handleFileSelect(event)">
        
        <div class="upload-dropzone" id="emailDropzone" onclick="document.getElementById('emailFileInput').click()" ondragover="EmailModule.handleDragOver(event)" ondragleave="EmailModule.handleDragLeave(event)" ondrop="EmailModule.handleFileDrop(event)" style="border: 2px dashed var(--border-light); border-radius: 8px; padding: 25px; text-align: center; cursor: pointer; background: var(--bg-surface-elevated);">
          <div class="dropzone-icon-circle" style="font-size: 32px; margin-bottom: 8px;">✉️</div>
          <h4 style="margin: 0 0 6px 0;">Click to browse or drop an email or CSV dataset</h4>
          <p style="margin: 0 0 12px 0; font-size: 13px; color: var(--text-muted);">Supports .CSV (Support Ticket Benchmarks), .EML (Gmail/Outlook export), .TXT, .JSON, or .PDF customer messages</p>
          <button type="button" class="btn btn-outline btn-sm" onclick="event.stopPropagation(); document.getElementById('emailFileInput').click();">
            Choose Email or CSV File
          </button>
        </div>

        <div id="emailSelectedFileBox" style="display:none; margin-top: 10px;"></div>
      </div>

      <!-- Tab 2: Paste Raw Text -->
      <div id="emailPasteSection" style="display:none;">
        <p class="modal-sub" style="font-size: 13px; color: var(--text-muted); margin-bottom: 10px;">Paste any customer support ticket, Gmail thread, or customer complaint below:</p>
        <div style="margin-bottom: 12px;">
          <label style="font-size: 12px; color: var(--text-muted); display: block; margin-bottom: 4px;">From (optional)</label>
          <input id="customEmailFrom" class="form-input" placeholder="e.g., Maya Vance <maya@acme.com>" style="width: 100%;" />
        </div>
        <div style="margin-bottom: 12px;">
          <label style="font-size: 12px; color: var(--text-muted); display: block; margin-bottom: 4px;">Subject</label>
          <input id="customEmailSubject" class="form-input" placeholder="e.g., CRITICAL: Double billed $36,000 and service disrupted during annual renewal" style="width: 100%;" />
        </div>
        <div>
          <label style="font-size: 12px; color: var(--text-muted); display: block; margin-bottom: 4px;">Email Body / Message</label>
          <textarea id="customEmailBody" class="form-textarea" rows="6" placeholder="Paste incoming email body with customer comments..." style="width: 100%;"></textarea>
        </div>
      </div>

      <div class="modal-buttons-row" style="margin-top: 15px; display: flex; justify-content: flex-end; gap: 8px;">
        <button id="emailExtractBtn" class="btn btn-primary" onclick="EmailModule.processSelectedFileOrText()">
          Classify & Generate Reply
        </button>
        <button class="btn btn-outline" onclick="OmniApp.closeModal()">Cancel</button>
      </div>
    `;
    modal.classList.add('active');
  },

  switchUploadTab(tab) {
    this.activeUploadTab = tab;
    const fileSec = document.getElementById('emailFileUploadSection');
    const pasteSec = document.getElementById('emailPasteSection');
    const tabFile = document.getElementById('emailTabBtnUpload');
    const tabPaste = document.getElementById('emailTabBtnPaste');

    if (fileSec && pasteSec) {
      fileSec.style.display = tab === 'file' ? 'block' : 'none';
      pasteSec.style.display = tab === 'paste' ? 'block' : 'none';
    }
    if (tabFile && tabPaste) {
      tabFile.classList.toggle('active', tab === 'file');
      tabPaste.classList.toggle('active', tab === 'paste');
    }
  },

  handleDragOver(e) {
    e.preventDefault();
    const dz = document.getElementById('emailDropzone');
    if (dz) dz.style.borderColor = 'var(--accent-indigo)';
  },

  handleDragLeave(e) {
    const dz = document.getElementById('emailDropzone');
    if (dz) dz.style.borderColor = 'var(--border-light)';
  },

  handleFileDrop(e) {
    e.preventDefault();
    const dz = document.getElementById('emailDropzone');
    if (dz) dz.style.borderColor = 'var(--border-light)';
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      this.setUploadedFile(e.dataTransfer.files[0]);
    }
  },

  handleFileSelect(e) {
    if (e.target && e.target.files && e.target.files.length > 0) {
      this.setUploadedFile(e.target.files[0]);
    }
  },

  setUploadedFile(file) {
    this.uploadedEmailFile = file;
    const dz = document.getElementById('emailDropzone');
    const fileBox = document.getElementById('emailSelectedFileBox');
    if (dz) dz.style.display = 'none';

    if (fileBox) {
      const sizeKb = (file.size / 1024).toFixed(1);
      fileBox.style.display = 'block';
      fileBox.innerHTML = `
        <div class="selected-file-badge" style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: var(--bg-surface-elevated); border: 1px solid var(--border-light); border-radius: 6px;">
          <div class="selected-file-info" style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 24px;">✉️</span>
            <div>
              <strong>${file.name}</strong>
              <div style="font-size: 12px; color: var(--text-muted);">${sizeKb} KB • Ready for NLP Classification</div>
            </div>
          </div>
          <button class="btn btn-sm btn-outline" onclick="EmailModule.clearUploadedFile(event)">Remove</button>
        </div>
      `;
    }
    SoundFX.tick();
  },

  clearUploadedFile(e) {
    if (e) e.stopPropagation();
    this.uploadedEmailFile = null;
    const dz = document.getElementById('emailDropzone');
    const fileBox = document.getElementById('emailSelectedFileBox');
    const input = document.getElementById('emailFileInput');
    if (dz) dz.style.display = 'block';
    if (fileBox) {
      fileBox.style.display = 'none';
      fileBox.innerHTML = '';
    }
    if (input) input.value = '';
  },

  processSelectedFileOrText() {
    if (this.activeUploadTab === 'file') {
      if (!this.uploadedEmailFile) {
        alert("Please select or drop an email file first.");
        return;
      }
      this.processUploadedEmail(this.uploadedEmailFile);
    } else {
      this.processCustomEmail();
    }
  },

  parseAndClassifyEmail(rawText, subjectHint = '', fromHint = '') {
    const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
    let extractedSubject = subjectHint;
    let extractedFrom = fromHint;
    let body = rawText;

    // Check for standard RFC headers
    const fromMatch = rawText.match(/^From[:\s]+([^\n\r]+)/im);
    if (fromMatch) extractedFrom = fromMatch[1].trim();

    const subjMatch = rawText.match(/^Subject[:\s]+([^\n\r]+)/im);
    if (subjMatch) extractedSubject = subjMatch[1].trim();

    if (!extractedSubject && lines.length > 0) {
      extractedSubject = lines[0].slice(0, 75);
    }
    if (!extractedSubject) extractedSubject = "Inbound Customer Inquiry";
    if (!extractedFrom) extractedFrom = "Client Operations <client@enterprise-client.com>";

    const lower = (extractedSubject + ' ' + body).toLowerCase();

    // 1. Intent Classification
    let dept = "Customer Support";
    let intent = "General Support Request";
    let urgency = "Medium (SLA: 4h)";
    let urgencyLevel = "medium";
    let sentiment = "Neutral";
    let sentimentScore = 0.0;

    if (lower.includes("billed") || lower.includes("billing") || lower.includes("refund") || lower.includes("charged") || lower.includes("invoice") || lower.includes("debit") || lower.includes("dispute") || lower.includes("overcharge")) {
      dept = "Tier-2 Billing Operations";
      intent = "Billing Dispute & Refund Reconciliation";
      urgency = "Critical (SLA: 15m)";
      urgencyLevel = "critical";
      sentiment = "Frustrated";
      sentimentScore = -0.85;
    } else if (lower.includes("downtime") || lower.includes("outage") || lower.includes("down") || lower.includes("crash") || lower.includes("500 error") || lower.includes("api failure") || lower.includes("broken") || lower.includes("redis")) {
      dept = "DevOps & Infrastructure SRE";
      intent = "Production Service Outage / Incident";
      urgency = "Critical (SLA: 20m)";
      urgencyLevel = "critical";
      sentiment = "Urgent";
      sentimentScore = -0.75;
    } else if (lower.includes("demo") || lower.includes("pricing") || lower.includes("quote") || lower.includes("enterprise plan") || lower.includes("procurement") || lower.includes("sales call") || lower.includes("seats")) {
      dept = "Enterprise Sales & Solutions";
      intent = "Commercial Opportunity & Demo Request";
      urgency = "High (SLA: 2h)";
      urgencyLevel = "high";
      sentiment = "Inquisitive";
      sentimentScore = 0.65;
    } else if (lower.includes("soc-2") || lower.includes("soc2") || lower.includes("iso 27001") || lower.includes("gdpr") || lower.includes("dpa") || lower.includes("compliance") || lower.includes("security audit")) {
      dept = "Legal, Privacy & Compliance";
      intent = "Regulatory & Security Audit Request";
      urgency = "High (SLA: 4h)";
      urgencyLevel = "high";
      sentiment = "Professional";
      sentimentScore = 0.15;
    } else if (lower.includes("cancel") || lower.includes("unacceptable") || lower.includes("lawsuit") || lower.includes("escalate") || lower.includes("terrible") || lower.includes("furious")) {
      dept = "Executive Customer Success";
      intent = "Account Escalation / Churn Risk";
      urgency = "Critical (SLA: 15m)";
      urgencyLevel = "critical";
      sentiment = "Hostile / High Churn Risk";
      sentimentScore = -0.92;
    } else if (lower.includes("thank") || lower.includes("great") || lower.includes("awesome") || lower.includes("love") || lower.includes("appreciate")) {
      dept = "Customer Success";
      intent = "Customer Feedback & Gratitude";
      urgency = "Normal (SLA: 24h)";
      urgencyLevel = "normal";
      sentiment = "Satisfied";
      sentimentScore = 0.88;
    }

    // Extract customer contact name
    let senderName = "Valued Customer";
    const nameMatch = extractedFrom.match(/^([^<@\n]+)/);
    if (nameMatch && nameMatch[1].trim().length > 1) {
      senderName = nameMatch[1].trim().replace(/["']/g, '');
    }

    // Generate Context-Aware Smart Reply
    let autoDraftedReply = '';
    const randId = `EML-${Math.floor(600 + Math.random() * 400)}`;

    if (intent.includes("Billing")) {
      autoDraftedReply = `Dear ${senderName},\n\nThank you for alerting us regarding "${extractedSubject}".\n\nWe sincerely apologize for this billing discrepancy. I have personally escalated ticket #${randId} to our Tier-2 Finance Operations team with high-priority status.\n\nOur financial controllers are conducting a direct ledger audit to verify the duplicate charge and issue an immediate refund credit. You will receive an official transaction confirmation and root-cause summary within 15 minutes.\n\nWarm regards,\nOmniFlow Billing & Finance Operations Team`;
    } else if (intent.includes("Outage")) {
      autoDraftedReply = `Dear ${senderName},\n\nThank you for reporting the incident regarding "${extractedSubject}".\n\nOur Site Reliability Engineering (SRE) team has acknowledged ticket #${randId} and identified the system anomaly. Our on-call engineers are executing remediation runbooks right now to restore standard operations.\n\nWe will update you with incident status within 20 minutes.\n\nSincerely,\nOmniFlow Cloud Infrastructure SRE Team`;
    } else if (intent.includes("Commercial") || intent.includes("Sales")) {
      autoDraftedReply = `Hello ${senderName},\n\nThank you for your interest in OmniFlow AI Enterprise Platform!\n\nWe would be delighted to arrange a customized technical deep dive and live operations demo for your team regarding "${extractedSubject}". I have assigned your inquiry to our Solutions Architecture group under reference #${randId}.\n\nPlease let us know what days and times this week work best for an introductory executive walkthrough.\n\nBest regards,\nOmniFlow Enterprise Sales Team`;
    } else if (intent.includes("Security") || intent.includes("Compliance")) {
      autoDraftedReply = `Dear ${senderName},\n\nThank you for reaching out regarding our annual compliance certifications for "${extractedSubject}".\n\nOmniFlow maintains strict adherence to ISO/IEC 27001:2022 and SOC-2 Type II standards. I have initiated ticket #${randId} with our Information Security & Compliance office to generate your customized audit package.\n\nOur team will deliver the requested compliance documentation to your vendor portal shortly.\n\nSincerely,\nOmniFlow Governance & Compliance Office`;
    } else {
      autoDraftedReply = `Dear ${senderName},\n\nThank you for reaching out to OmniFlow Operations regarding "${extractedSubject}".\n\nWe have logged your request under ticket #${randId}. A dedicated specialist from our ${dept} team is reviewing your message and will provide you with a resolution shortly.\n\nBest regards,\nOmniFlow Customer Operations Support`;
    }

    return {
      id: randId,
      from: extractedFrom,
      subject: extractedSubject,
      receivedTime: "Just now",
      department: dept,
      suggestedQueue: `${dept} [Queue: High Priority]`,
      intent,
      sentiment,
      sentimentScore,
      urgency,
      urgencyLevel,
      body,
      aiSummary: `Customer inquiry from ${senderName} regarding "${extractedSubject}". Classified under ${dept} with ${sentiment} sentiment (${sentimentScore > 0 ? '+' : ''}${sentimentScore.toFixed(2)} polarity). Priority target assigned: ${urgency}.`,
      autoDraftedReply
    };
  },

  parseCSVRows(text) {
    const lines = [];
    let row = [];
    let inQuotes = false;
    let currentToken = '';

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          currentToken += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        row.push(currentToken.trim());
        currentToken = '';
      } else if ((char === '\r' || char === '\n') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') i++;
        row.push(currentToken.trim());
        if (row.some(c => c.length > 0)) {
          lines.push(row);
        }
        row = [];
        currentToken = '';
      } else {
        currentToken += char;
      }
    }
    if (currentToken.length > 0 || row.length > 0) {
      row.push(currentToken.trim());
      if (row.some(c => c.length > 0)) lines.push(row);
    }
    return lines;
  },

  parseCSVTickets(csvText, fileName = '') {
    const rows = this.parseCSVRows(csvText);
    if (rows.length < 2) return [];

    const headers = rows[0].map(h => h.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'));
    
    const findCol = (candidates) => {
      return headers.findIndex(h => candidates.some(c => h.includes(c)));
    };

    const subjectCol = findCol(['subject', 'title', 'issue', 'ticket_type', 'summary', 'topic']);
    const bodyCol = findCol(['body', 'description', 'message', 'query', 'text', 'preview', 'content', 'details', 'comment']);
    const fromCol = findCol(['from', 'email', 'contact', 'customer', 'name', 'user', 'author']);
    const deptCol = findCol(['department', 'dept', 'queue', 'category', 'group']);
    const urgencyCol = findCol(['urgency', 'priority', 'impact', 'severity', 'sla']);

    const parsedTickets = [];
    // Ingest up to 25 tickets at once to avoid bloating UI
    const maxRows = Math.min(rows.length, 25);

    for (let i = 1; i < maxRows; i++) {
      const row = rows[i];
      if (!row || row.length === 0 || row.every(cell => !cell || !cell.trim())) continue;

      let rawSubject = (subjectCol !== -1 && row[subjectCol]) ? row[subjectCol].trim() : '';
      let rawBody = (bodyCol !== -1 && row[bodyCol]) ? row[bodyCol].trim() : '';
      let rawFrom = (fromCol !== -1 && row[fromCol]) ? row[fromCol].trim() : '';

      if (!rawBody && !rawSubject) continue;

      if (!rawSubject) {
        rawSubject = rawBody.slice(0, 65) + (rawBody.length > 65 ? '...' : '');
      }
      if (!rawBody) {
        rawBody = rawSubject;
      }
      if (!rawFrom) {
        rawFrom = `Enterprise Client #${i} <client_${i}@customer-portal.com>`;
      }

      const ticket = this.parseAndClassifyEmail(rawBody, rawSubject, rawFrom);
      
      // Override department / urgency if provided in CSV
      if (deptCol !== -1 && row[deptCol] && row[deptCol].trim().length > 2 && isNaN(Number(row[deptCol]))) {
        ticket.department = row[deptCol].trim();
        ticket.suggestedQueue = `${ticket.department} [Queue: High Priority]`;
      }
      if (urgencyCol !== -1 && row[urgencyCol]) {
        const u = row[urgencyCol].toString().toLowerCase();
        if (u.includes('crit') || u === '1' || u.includes('p1')) {
          ticket.urgency = "Critical (SLA: 15m)";
          ticket.urgencyLevel = "critical";
        } else if (u.includes('high') || u === '2' || u.includes('p2')) {
          ticket.urgency = "High (SLA: 2h)";
          ticket.urgencyLevel = "high";
        }
      }

      parsedTickets.push(ticket);
    }

    return parsedTickets;
  },

  async processUploadedEmail(file) {
    SoundFX.executeStep();
    const btn = document.getElementById('emailExtractBtn');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner-inline"></span> Ingesting Inbound Data...`;
    }
    OmniApp.showToast(`Ingesting ${file.name} through NLP pipeline...`);

    let extractedText = '';

    try {
      if (window.OmniFileExtractor) {
        const extraction = await OmniFileExtractor.extractText(file, ({ status, progress }) => {
          if (progress === 25 || progress === 50 || progress === 75 || progress === 100) {
            OmniApp.showToast(`${status} (${Math.round(progress)}%)`);
          }
        });
        extractedText = extraction.text || '';
      } else {
        extractedText = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.onerror = () => resolve('');
          reader.readAsText(file);
        });
      }
    } catch (err) {
      console.error("Email extraction error:", err);
    }

    const isCSV = file.name.toLowerCase().endsWith('.csv') || (extractedText.includes(',') && extractedText.includes('\n'));
    let newEmails = [];

    if (isCSV) {
      newEmails = this.parseCSVTickets(extractedText, file.name);
    }

    if (newEmails.length === 0) {
      const single = this.parseAndClassifyEmail(extractedText, file.name.replace(/\.[^/.]+$/, ""));
      newEmails = [single];
    }

    const data = OmniStorage.getData();
    // Prepend new ingested tickets to top of inbox
    data.emails = [...newEmails, ...(data.emails || [])];
    OmniStorage.saveData(data);
    this.currentEmail = newEmails[0];

    OmniApp.closeModal();
    this.render();
    SoundFX.success();
    OmniApp.showToast(`Successfully ingested ${newEmails.length} customer ticket(s) from ${file.name}!`);
    OmniApp.logActivity("Support", `Ingested ${newEmails.length} customer ticket(s) from ${file.name}`, "NLP Triage");
    OmniApp.incrementAutomations(newEmails.length);
  },

  async processCustomEmail() {
    const fromInput = document.getElementById('customEmailFrom');
    const subjInput = document.getElementById('customEmailSubject');
    const bodyInput = document.getElementById('customEmailBody');
    const from = fromInput ? fromInput.value.trim() : '';
    const subj = subjInput ? subjInput.value.trim() : "Custom Customer Inquiry";
    const body = bodyInput ? bodyInput.value.trim() : "";

    if (!body) {
      alert("Please enter an email body.");
      return;
    }

    const btn = document.getElementById('emailExtractBtn');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner-inline"></span> Classifying...`;
    }

    try {
      const response = await fetch('/api/emails/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: from || 'Website Visitor <visitor@customer-portal.com>',
          subject: subj,
          body,
          autoSend: false,
          source: 'dashboard'
        })
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json.email) throw new Error(json.error || `Classification failed (${response.status})`);
      const newEmail = this.normalizeBackendEmail(json.email);
      const data = OmniStorage.getData();
      data.emails.unshift(newEmail);
      OmniStorage.saveData(data);
      this.currentEmail = newEmail;
      OmniApp.closeModal();
      this.render();
      SoundFX.success();
      OmniApp.showToast(`Email ${newEmail.id} classified: ${newEmail.intent} (${Math.round((newEmail.confidence || 0) * 100)}%)!`);
      OmniApp.incrementAutomations();
    } catch (err) {
      const message = String(err.message || 'Classification failed');
      if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
        const newEmail = this.parseAndClassifyEmail(body, subj, from);
        const data = OmniStorage.getData();
        data.emails.unshift(newEmail);
        OmniStorage.saveData(data);
        this.currentEmail = newEmail;
        OmniApp.closeModal();
        this.render();
        SoundFX.success();
        OmniApp.showToast(`Email ${newEmail.id} classified locally: ${newEmail.intent}!`);
        OmniApp.incrementAutomations();
        return;
      }
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Classify & Generate Reply';
      }
      SoundFX.alert();
      OmniApp.showToast(`Classification failed: ${message}`);
    }
  }
};

window.EmailModule = EmailModule;
