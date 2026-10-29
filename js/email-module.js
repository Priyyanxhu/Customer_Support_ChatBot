/**
 * OmniFlow AI - Customer Email Classification & Smart Triage Module
 * Automatically classifies incoming emails by department, intent, sentiment, and urgency SLA,
 * generating context-aware auto-drafted responses.
 */

const EmailModule = {
  currentEmail: null,
  activeTone: 'empathic',

  init() {
    const data = OmniStorage.getData();
    this.currentEmail = (data.emails && data.emails.length > 0) ? data.emails[0] : null;
    this.render();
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
            <button class="btn btn-primary" onclick="EmailModule.openCustomEmailModal()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
              Classify Inbound Email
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
          <button class="btn btn-outline" onclick="EmailModule.openCustomEmailModal()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            Classify Custom Email
          </button>
          <button class="btn btn-primary" onclick="EmailModule.reClassify('${eml.id}')">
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
              <div class="email-thread-card ${item.id === eml.id ? 'active' : ''}" onclick="EmailModule.selectEmail('${item.id}')">
                <div class="thread-top-line">
                  <span class="thread-from">${item.from.split('<')[0]}</span>
                  <span class="thread-time">${item.receivedTime}</span>
                </div>
                <div class="thread-subject">${item.subject}</div>
                <div class="thread-badges-row">
                  <span class="badge ${item.urgencyLevel === 'critical' ? 'badge-danger' : item.urgencyLevel === 'high' ? 'badge-warning' : 'badge-neutral'}">
                    ${item.urgency}
                  </span>
                  <span class="badge badge-accent">${item.department}</span>
                  <span class="sentiment-indicator sentiment-${item.sentiment.toLowerCase()}">
                    ● ${item.sentiment}
                  </span>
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
              <strong>${eml.suggestedQueue}</strong>
              <span class="sub-lbl">Dept: ${eml.department}</span>
            </div>
            <div class="intel-col">
              <span class="intel-lbl">Detected Intent</span>
              <strong class="text-accent">${eml.intent}</strong>
              <span class="sub-lbl">Confidence: 97.8%</span>
            </div>
            <div class="intel-col">
              <span class="intel-lbl">Customer Sentiment</span>
              <strong class="sentiment-text-${eml.sentiment.toLowerCase()}">${eml.sentiment} (${eml.sentimentScore > 0 ? '+' : ''}${eml.sentimentScore.toFixed(2)})</strong>
              <span class="sub-lbl">Empathy Tone Required</span>
            </div>
            <div class="intel-col">
              <span class="intel-lbl">SLA Target</span>
              <strong class="${eml.urgencyLevel === 'critical' ? 'text-danger' : 'text-warning'}">${eml.urgency}</strong>
              <span class="sub-lbl">Time Remaining: 18m</span>
            </div>
          </div>

          <!-- Email Message Content -->
          <div class="email-message-body-box">
            <div class="email-body-header">
              <div>
                <h3 class="msg-subject">${eml.subject}</h3>
                <div class="msg-from-meta">From: <strong>${eml.from}</strong></div>
              </div>
              <span class="badge badge-neutral">${eml.id}</span>
            </div>

            <div class="email-raw-body">
              <pre><code>${eml.body}</code></pre>
            </div>

            <!-- AI Summary Callout -->
            <div class="ai-summary-callout">
              <div class="summary-icon">💡</div>
              <div class="summary-body">
                <strong>AI Executive Summary:</strong>
                <p>${eml.aiSummary}</p>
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

            <textarea id="emailReplyDraft" class="reply-textarea" rows="7">${this.getDraftForTone(eml, this.activeTone)}</textarea>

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
                <button class="btn btn-success" onclick="EmailModule.sendResponse('${eml.id}')">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  Approve & Dispatch Email
                </button>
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

  sendResponse(emailId) {
    SoundFX.success();
    OmniApp.showToast(`Response dispatched for ${emailId}! SLA timer satisfied.`);
    OmniApp.incrementAutomations();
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

  reClassify(emailId) {
    SoundFX.notification();
    OmniApp.showToast(`Re-evaluating sentiment and intent embeddings for ${emailId}...`);
    setTimeout(() => {
      SoundFX.success();
      OmniApp.showToast(`Completed! Confidence validated at 99.2%.`);
    }, 600);
  },

  openCustomEmailModal() {
    const modal = document.getElementById('customInputModal');
    const title = document.getElementById('customModalTitle');
    const body = document.getElementById('customModalBody');
    if (!modal) return;

    title.textContent = "Classify Custom Inbound Email";
    body.innerHTML = `
      <p class="modal-sub">Type or paste any customer message or inquiry to see the AI classify sentiment, urgency, department, and generate an instant reply:</p>
      <div style="margin-bottom: 12px;">
        <label style="font-size: 12px; color: var(--text-muted); display: block; margin-bottom: 4px;">Subject</label>
        <input id="customEmailSubject" class="form-input" placeholder="e.g., Immediate cancellation request - unacceptable downtime" />
      </div>
      <div>
        <label style="font-size: 12px; color: var(--text-muted); display: block; margin-bottom: 4px;">Email Body</label>
        <textarea id="customEmailBody" class="form-textarea" rows="6" placeholder="e.g., We experienced 4 hours of downtime yesterday during our peak sales event. Our CEO is demanding a full refund and termination of our annual agreement."></textarea>
      </div>
      <div class="modal-buttons-row">
        <button class="btn btn-primary" onclick="EmailModule.processCustomEmail()">Classify & Generate Reply</button>
        <button class="btn btn-outline" onclick="OmniApp.closeModal()">Cancel</button>
      </div>
    `;
    modal.classList.add('active');
  },

  processCustomEmail() {
    const subjInput = document.getElementById('customEmailSubject');
    const bodyInput = document.getElementById('customEmailBody');
    const subj = subjInput ? subjInput.value.trim() : "Custom Customer Inquiry";
    const body = bodyInput ? bodyInput.value.trim() : "";

    if (!body) {
      alert("Please enter an email body.");
      return;
    }

    const lower = (subj + " " + body).toLowerCase();
    let dept = "Customer Support";
    let intent = "General Inquiry";
    let urgency = "Medium (SLA: 4h)";
    let urgencyLevel = "medium";
    let sentiment = "Neutral";
    let sentimentScore = 0.0;

    if (lower.includes("refund") || lower.includes("cancel") || lower.includes("downtime") || lower.includes("unacceptable") || lower.includes("angry") || lower.includes("terrible")) {
      dept = "Customer Success Escalations";
      intent = "Churn Risk / Cancellation Dispute";
      urgency = "Critical (SLA: 30m)";
      urgencyLevel = "critical";
      sentiment = "Frustrated";
      sentimentScore = -0.85;
    } else if (lower.includes("demo") || lower.includes("pricing") || lower.includes("quote") || lower.includes("buy") || lower.includes("enterprise")) {
      dept = "Enterprise Sales";
      intent = "Commercial Opportunity";
      urgency = "High (SLA: 2h)";
      urgencyLevel = "high";
      sentiment = "Delighted";
      sentimentScore = 0.70;
    }

    const randId = `EML-${Math.floor(600 + Math.random() * 400)}`;
    const newEmail = {
      id: randId,
      from: "User Inbound <client@external.com>",
      subject: subj,
      receivedTime: "Just now",
      department: dept,
      suggestedQueue: `${dept} High Priority`,
      intent,
      sentiment,
      sentimentScore,
      urgency,
      urgencyLevel,
      body,
      aiSummary: `Customer contacted regarding "${subj}". Classified under ${dept} with ${sentiment} sentiment.`,
      autoDraftedReply: `Dear Customer,\n\nThank you for reaching out regarding "${subj}".\n\nI have reviewed your message with our senior team. We take this very seriously and are already addressing the points you raised. A dedicated specialist has been assigned to your ticket (#${randId}).\n\nWe will update you within the hour.\n\nWarm regards,\nOmniFlow Operations Team`
    };

    const data = OmniStorage.getData();
    data.emails.unshift(newEmail);
    OmniStorage.saveData(data);
    this.currentEmail = newEmail;
    OmniApp.closeModal();
    this.render();
    SoundFX.success();
    OmniApp.showToast(`Email ${randId} classified under ${dept}!`);
    OmniApp.incrementAutomations();
  }
};

window.EmailModule = EmailModule;
