/**
 * OmniFlow AI - Cross-Department Enterprise Operations Copilot
 * Natural language AI assistant capable of triggering workflows, querying databases,
 * and orchestrating operations across Finance, Support, HR, Legal, and IT.
 */

const Copilot = {
  isOpen: false,
  isSpeaking: false,
  recognition: null,

  init() {
    this.setupSpeech();
    this.renderInitialMessage();
  },

  setupSpeech() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      this.recognition = new SpeechRec();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        const input = document.getElementById('copilotInput');
        if (input) {
          input.value = transcript;
          this.handleSendMessage();
        }
      };

      this.recognition.onerror = () => {
        this.stopVoiceInput();
      };

      this.recognition.onend = () => {
        this.stopVoiceInput();
      };
    }
  },

  toggleVoiceInput() {
    if (!this.recognition) {
      OmniApp.showToast("Speech Recognition not supported in this browser.");
      return;
    }
    const btn = document.getElementById('copilotVoiceBtn');
    if (this.isListening) {
      this.stopVoiceInput();
    } else {
      this.isListening = true;
      if (btn) btn.classList.add('recording');
      try {
        this.recognition.start();
        OmniApp.showToast("Listening... speak your operations command.");
      } catch (e) {
        this.stopVoiceInput();
      }
    }
  },

  stopVoiceInput() {
    this.isListening = false;
    const btn = document.getElementById('copilotVoiceBtn');
    if (btn) btn.classList.remove('recording');
    if (this.recognition) {
      try { this.recognition.stop(); } catch (e) {}
    }
  },

  toggle() {
    this.isOpen = !this.isOpen;
    const drawer = document.getElementById('copilotDrawer');
    const fab = document.getElementById('copilotFab');
    if (drawer) drawer.classList.toggle('open', this.isOpen);
    if (fab) fab.classList.toggle('active', this.isOpen);
    SoundFX.tick();
  },

  renderInitialMessage() {
    const chatBody = document.getElementById('copilotChatBody');
    if (!chatBody) return;

    chatBody.innerHTML = `
      <div class="chat-msg bot-msg">
        <div class="bot-avatar-icon">🤖</div>
        <div class="msg-bubble">
          <p>Hello! I'm <strong>OmniFlow Copilot</strong>, your autonomous business operations assistant.</p>
          <p>I can orchestrate workflows across all enterprise departments: <strong>extract invoices</strong>, <strong>classify customer emails</strong>, <strong>audit contracts</strong>, <strong>screen job candidates</strong>, <strong>generate financial reports</strong>, and <strong>execute IT runbooks</strong>.</p>
          <div class="quick-chips-row">
            <button class="chip-btn" onclick="Copilot.quickPrompt('Extract invoice for Apex Cloud')">🧾 Extract Apex Invoice</button>
            <button class="chip-btn" onclick="Copilot.quickPrompt('Classify urgent billing email')">✉️ Classify Billing Email</button>
            <button class="chip-btn" onclick="Copilot.quickPrompt('What are our top financial anomalies?')">📈 Check Budget Anomalies</button>
            <button class="chip-btn" onclick="Copilot.quickPrompt('Execute Redis cache flush runbook')">⚙️ Flush Redis Cache</button>
            <button class="chip-btn" onclick="Copilot.quickPrompt('Evaluate candidate Maya Lin')">👥 Screen Maya Lin</button>
          </div>
        </div>
      </div>
    `;
  },

  quickPrompt(text) {
    const input = document.getElementById('copilotInput');
    if (input) {
      input.value = text;
      this.handleSendMessage();
    }
  },

  handleSendMessage() {
    const input = document.getElementById('copilotInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    this.appendUserMessage(text);
    SoundFX.executeStep();

    // Show typing indicator
    this.showTypingIndicator();

    setTimeout(() => {
      this.removeTypingIndicator();
      this.processCommand(text);
    }, 550);
  },

  appendUserMessage(text) {
    const chatBody = document.getElementById('copilotChatBody');
    if (!chatBody) return;

    const div = document.createElement('div');
    div.className = 'chat-msg user-msg';
    div.innerHTML = `
      <div class="msg-bubble">${this.escapeHTML(text)}</div>
      <div class="user-avatar-icon">👤</div>
    `;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
  },

  showTypingIndicator() {
    const chatBody = document.getElementById('copilotChatBody');
    if (!chatBody) return;

    const div = document.createElement('div');
    div.id = 'copilotTyping';
    div.className = 'chat-msg bot-msg typing-msg';
    div.innerHTML = `
      <div class="bot-avatar-icon">🤖</div>
      <div class="msg-bubble typing-dots">
        <span></span><span></span><span></span>
      </div>
    `;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
  },

  removeTypingIndicator() {
    const el = document.getElementById('copilotTyping');
    if (el) el.remove();
  },

  processCommand(userText) {
    const lower = userText.toLowerCase();
    let reply = "";
    let actionCallback = null;
    let buttonLabel = null;

    // 1. INVOICE COMMANDS
    if (lower.includes("invoice") || lower.includes("ap") || lower.includes("apex") || lower.includes("starlight") || lower.includes("bill")) {
      reply = `I've analyzed the Accounts Payable queue. Found invoice **#INV-2026-8491** from **Apex Cloud Infrastructure** ($14,250.00). 
- 3-Way PO matched to <code>PO-8849-APEX</code>
- Confidence Score: **98.7%**
- GL Accounts: Auto-classified to Hosting & Support.`;
      buttonLabel = "View & Approve in Invoices Tab";
      actionCallback = () => { OmniApp.switchTab('invoices'); };
    }
    // 2. EMAIL CLASSIFICATION COMMANDS
    else if (lower.includes("email") || lower.includes("billing dispute") || lower.includes("triage") || lower.includes("inbox") || lower.includes("support")) {
      reply = `Triaged 4 incoming customer emails. **Top priority:**
- **From:** Marcus Vance (SolarSystems Corp)
- **Subject:** URGENT: Billed twice for invoice #INV-9921 ($24,000)
- **Sentiment:** Frustrated (-0.78)
- **Status:** Auto-drafted empathetic apology and refund initiation ready for your review.`;
      buttonLabel = "Open Email Triage Studio";
      actionCallback = () => { OmniApp.switchTab('emails'); };
    }
    // 3. DOCUMENT / CONTRACT COMMANDS
    else if (lower.includes("contract") || lower.includes("nda") || lower.includes("msa") || lower.includes("document") || lower.includes("legal")) {
      reply = `Audited **Master Services Agreement (MSA) - CloudScale Analytics**.
- **Risk Score:** 72/100 (High Risk Flag)
- **Key finding:** Section 8.2 imposes unlimited liability for confidentiality breaches.
- **AI Recommendation:** Auto-generated counter-proposal capping liability at 12 months fees.`;
      buttonLabel = "Review Legal Redlines";
      actionCallback = () => { OmniApp.switchTab('documents'); };
    }
    // 4. RECRUITMENT / ONBOARDING COMMANDS
    else if (lower.includes("recruit") || lower.includes("candidate") || lower.includes("maya") || lower.includes("resume") || lower.includes("onboarding") || lower.includes("hire")) {
      reply = `Screened candidate **Maya Lin** for **Senior AI Full-Stack Engineer**:
- **Match Score:** 94% (Exceptional)
- **Strengths:** 7 yrs experience, built enterprise RAG multi-agent pipelines at Voxel AI.
- **Onboarding status:** 75% complete (Background check & IT provisioning finished; hardware in transit).`;
      buttonLabel = "Open People Ops Desk";
      actionCallback = () => { OmniApp.switchTab('recruitment'); };
    }
    // 5. FINANCE REPORTING / ANOMALIES COMMANDS
    else if (lower.includes("finance") || lower.includes("anomaly") || lower.includes("budget") || lower.includes("variance") || lower.includes("cfo") || lower.includes("spend")) {
      const data = OmniStorage.getData();
      const fin = data.financeReporting || {};
      const metrics = fin.summaryMetrics || {};
      const anomalyCount = (fin.anomalies || []).length;
      const criticalAnomalies = (fin.anomalies || []).filter(a => a.severity === 'Critical' || a.severity === 'High').length;

      reply = `Generated **${fin.period || 'Financial Variance Audit'}**:
- **Budget:** $${(metrics.totalBudget || 0).toLocaleString()} vs **Actuals:** $${(metrics.totalActual || 0).toLocaleString()} ${(metrics.varianceAmount || 0) >= 0 ? '+' : ''}$${(metrics.varianceAmount || 0).toLocaleString()} (${metrics.variancePercent || 0}%)
- **Variance Direction:** ${metrics.direction || 'Balanced'}
- **Anomalies:** ${anomalyCount} flagged (${criticalAnomalies} critical)
- **Critical Alert:** ${criticalAnomalies > 0 ? `Blocked $${criticalAnomalies > 0 ? (fin.anomalies || [].find(a => a.severity === 'Critical') || fin.anomalies || [].find(a => a.severity === 'High') || {}).amount || '$0' : '$0'} wire anomaly` : 'No critical anomalies detected'}
- **Auto-Remediation:** ${criticalAnomalies > 0 ? 'Frozen transactions require dual CFO authentication' : 'All transactions validated'}`;

      buttonLabel = "Inspect CFO Briefing Pack";
      actionCallback = () => { OmniApp.switchTab('finance'); };
    }
    // 6. IT OPERATIONS / RUNBOOK COMMANDS
    else if (lower.includes("it") || lower.includes("redis") || lower.includes("disk") || lower.includes("incident") || lower.includes("runbook") || lower.includes("devops") || lower.includes("ssl")) {
      reply = `IT Operations Telemetry Check:
- **Active Incident:** Incident #INC-8821 (Frankfurt K8s worker disk pressure) mitigated by Self-Healing Bot.
- **Runbook Ready:** Emergency Redis Cache Pool Flush (12s runtime, Low risk).`;
      buttonLabel = "Open IT Runbook Console";
      actionCallback = () => { OmniApp.switchTab('itops'); };
    }
    // 7. EXECUTIVE KPI COMMANDS
    else if (lower.includes("how many") || lower.includes("hours saved") || lower.includes("roi") || lower.includes("stats") || lower.includes("metrics")) {
      reply = `This month OmniFlow AI has autonomously executed:
- **18,450 Repetitive Business Tasks**
- **1,642.5 Hours Saved** across 6 enterprise departments
- **$82,125 Operational Cost Reductions**
- **99.4% Accuracy Rate** with 0 SLA violations.`;
      buttonLabel = "View Executive Dashboard";
      actionCallback = () => { OmniApp.switchTab('overview'); };
    }
    // GENERAL / GREETING
    else {
      reply = `I can help automate repetitive workflows across any department. Try asking:
- "Extract invoice for Apex Cloud"
- "Classify billing dispute email"
- "Analyze high-risk contract clauses"
- "Screen candidate Maya Lin"
- "Check Q3 budget anomalies"
- "Execute Redis cache flush runbook"`;
    }

    this.appendBotMessage(reply, buttonLabel, actionCallback);
    SoundFX.notification();
    OmniApp.incrementAutomations();
  },

  appendBotMessage(markdownText, buttonLabel, callback) {
    const chatBody = document.getElementById('copilotChatBody');
    if (!chatBody) return;

    const div = document.createElement('div');
    div.className = 'chat-msg bot-msg';

    let html = `<div class="bot-avatar-icon">🤖</div><div class="msg-bubble">`;
    html += this.formatMarkdown(markdownText);

    if (buttonLabel && callback) {
      const btnId = `actionBtn_${Date.now()}`;
      html += `<div style="margin-top: 10px;"><button id="${btnId}" class="btn btn-sm btn-primary">${buttonLabel}</button></div>`;
      setTimeout(() => {
        const b = document.getElementById(btnId);
        if (b) b.addEventListener('click', callback);
      }, 50);
    }

    html += `</div>`;
    div.innerHTML = html;
    chatBody.appendChild(div);
    chatBody.scrollTop = chatBody.scrollHeight;
  },

  formatMarkdown(text) {
    let out = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');
    return `<p>${out}</p>`;
  },

  escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }
};

window.Copilot = Copilot;
