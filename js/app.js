/**
 * OmniFlow AI - Enterprise Operations Application Coordinator
 * Handles tab navigation, executive metrics, live event streams, batch automation simulator,
 * modal dialogs, and cross-department state synchronization.
 */

const OmniApp = {
  currentTab: 'home',
  sessionOperationsCount: 0,
  activityFeed: [],

  logActivity(dept, desc, tag = "Executed") {
    this.sessionOperationsCount++;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    this.activityFeed.unshift({ time: timeStr, dept, desc, tag });
    
    // Update live counter in header
    const counter = document.getElementById('todayCounter');
    if (counter) counter.textContent = this.sessionOperationsCount;

    // Re-render live feed if on overview tab
    if (this.currentTab === 'overview') {
      const list = document.getElementById('liveActivityList');
      if (list) {
        list.innerHTML = this.activityFeed.map(item => `
          <div class="event-stream-row">
            <span class="event-time">${item.time}</span>
            <span class="event-dept-badge dept-badge-${item.dept.toLowerCase().replace(/[^a-z]/g, '')}">${item.dept}</span>
            <span class="event-desc">${item.desc}</span>
            <span class="event-tag">${item.tag}</span>
          </div>
        `).join('');
      }
    }
  },

  init() {
    this.initTheme();
    this.setupNavigation();
    this.renderHero();
    this.renderOverview();
    this.setupKeyboardShortcuts();

    // Initialize modules
    InvoiceModule.init();
    EmailModule.init();
    DocumentModule.init();
    RecruitmentModule.init();
    FinanceModule.init();
    ITOpsModule.init();
    Copilot.init();

    // Check query params if any
    const hash = window.location.hash.replace('#', '');
    if (hash && ['home', 'overview', 'invoices', 'emails', 'documents', 'recruitment', 'finance', 'itops'].includes(hash)) {
      this.switchTab(hash);
    }
  },

  initTheme() {
    const savedTheme = localStorage.getItem('omniflow_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const lightIcon = document.getElementById('themeLightIcon');
    const darkIcon = document.getElementById('themeDarkIcon');
    const label = document.querySelector('.theme-label');
    if (lightIcon && darkIcon) {
      lightIcon.style.display = savedTheme === 'light' ? 'block' : 'none';
      darkIcon.style.display = savedTheme === 'dark' ? 'block' : 'none';
    }
    if (label) {
      label.textContent = savedTheme === 'light' ? 'Light' : 'Dark';
    }
  },

  toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('omniflow_theme', newTheme);

    const lightIcon = document.getElementById('themeLightIcon');
    const darkIcon = document.getElementById('themeDarkIcon');
    const label = document.querySelector('.theme-label');
    if (lightIcon && darkIcon) {
      lightIcon.style.display = newTheme === 'light' ? 'block' : 'none';
      darkIcon.style.display = newTheme === 'dark' ? 'block' : 'none';
    }
    if (label) {
      label.textContent = newTheme === 'light' ? 'Light' : 'Dark';
    }

    SoundFX.tick();
    this.showToast(`Switched to ${newTheme === 'light' ? 'Light' : 'Dark'} Mode`);
  },

  setupNavigation() {
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.dataset.tab;
        if (tab) this.switchTab(tab);
      });
    });

    const fab = document.getElementById('copilotFab');
    if (fab) {
      fab.addEventListener('click', () => Copilot.toggle());
    }

    const drawerClose = document.getElementById('copilotCloseBtn');
    if (drawerClose) {
      drawerClose.addEventListener('click', () => Copilot.toggle());
    }

    const copilotSendBtn = document.getElementById('copilotSendBtn');
    if (copilotSendBtn) {
      copilotSendBtn.addEventListener('click', () => Copilot.handleSendMessage());
    }

    const copilotInput = document.getElementById('copilotInput');
    if (copilotInput) {
      copilotInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          Copilot.handleSendMessage();
        }
      });
    }

    const voiceBtn = document.getElementById('copilotVoiceBtn');
    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => Copilot.toggleVoiceInput());
    }

    const customModal = document.getElementById('customInputModal');
    if (customModal) {
      customModal.addEventListener('click', (e) => {
        if (e.target === customModal) {
          this.closeModal();
        }
      });
    }
  },

  switchTab(tabName) {
    this.currentTab = tabName;
    window.location.hash = tabName;

    // Update nav buttons
    document.querySelectorAll('.nav-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Update tab view panels
    document.querySelectorAll('.module-view').forEach(panel => {
      panel.classList.toggle('active', panel.id === `tab-${tabName}`);
    });

    SoundFX.tick();

    if (tabName === 'home') {
      this.renderHero();
    } else if (tabName === 'overview') {
      this.renderOverview();
    } else if (tabName === 'invoices') {
      if (window.InvoiceModule) window.InvoiceModule.render();
    } else if (tabName === 'emails') {
      if (window.EmailModule) window.EmailModule.render();
    } else if (tabName === 'documents') {
      if (window.DocumentModule) window.DocumentModule.render();
    } else if (tabName === 'recruitment') {
      if (window.RecruitmentModule) window.RecruitmentModule.render();
    } else if (tabName === 'finance') {
      if (window.FinanceModule) window.FinanceModule.render();
    } else if (tabName === 'itops') {
      if (window.ITOpsModule) window.ITOpsModule.render();
    }
  },

  toggleSound() {
    SoundFX.enabled = !SoundFX.enabled;
    const onIcon = document.getElementById('soundOnIcon');
    const offIcon = document.getElementById('soundOffIcon');
    const label = document.querySelector('.sound-label');
    if (onIcon && offIcon) {
      onIcon.style.display = SoundFX.enabled ? 'block' : 'none';
      offIcon.style.display = SoundFX.enabled ? 'none' : 'block';
    }
    if (label) {
      label.textContent = SoundFX.enabled ? 'Audio On' : 'Muted';
    }
    if (SoundFX.enabled) {
      SoundFX.success();
      this.showToast("Procedural Sound FX Enabled");
    } else {
      this.showToast("Sound FX Muted");
    }
  },

  renderHero() {
    const container = document.getElementById('homeHeroContainer');
    if (!container) return;

    const agentNodes = [
      { tab: 'invoices', icon: '🧾', name: 'Invoice & AP Automation', detail: '3-way PO match & GL extraction' },
      { tab: 'emails', icon: '✉️', name: 'Customer Email Triage', detail: 'Urgency SLA & empathetic drafts' },
      { tab: 'documents', icon: '📄', name: 'Legal Contract Review', detail: 'Clause risk & instant redlines' },
      { tab: 'recruitment', icon: '👥', name: 'Talent & Onboarding', detail: 'JD scoring & interview loops' },
      { tab: 'finance', icon: '📈', name: 'CFO Variance & Fraud', detail: 'Anomaly sentinel & board memos' },
      { tab: 'itops', icon: '⚙️', name: 'IT Ops Self-Healing', detail: 'Runbook execution & IAM control' }
    ];

    const pillars = [
      {
        num: '01',
        title: 'Multimodal Ingestion',
        desc: 'Process raw PDFs, scanned invoices, CSV ledgers, and contract clauses with sub-second structured extraction.'
      },
      {
        num: '02',
        title: 'Deterministic Guardrails',
        desc: 'Automated 3-way PO reconciliation, duplicate expense interception, and policy-backed wire holds.'
      },
      {
        num: '03',
        title: 'Unified AI Copilot',
        desc: 'Control every operational department from a single voice-enabled command drawer or executive deck.'
      }
    ];

    container.innerHTML = `
      <div class="hero-page-wrapper">
        <!-- Main Hero Showcase Canvas -->
        <section class="hero-showcase-canvas">
          <div class="hero-grid-pattern" aria-hidden="true"></div>
          <div class="hero-ambient-orb hero-orb-primary" aria-hidden="true"></div>
          <div class="hero-ambient-orb hero-orb-secondary" aria-hidden="true"></div>

          <div class="hero-stage-layout">
            <!-- Left Editorial Copy Column -->
            <div class="hero-copy-col">
              <div class="hero-status-pill">
                <span class="pulse-dot"></span>
                <span>Autonomous Enterprise Operations Mesh</span>
              </div>

              <h1 class="hero-display-title">
                Intelligent Operations.<br>
                <span class="hero-accent-gradient">Zero Manual Drag.</span>
              </h1>

              <p class="hero-lead-copy">
                OmniFlow orchestrates specialized AI agents across Finance, Customer Support, Legal, HR, and IT Operations—turning complex enterprise workflows into instant, auditable outcomes.
              </p>

              <div class="hero-cta-group">
                <button class="btn-hero-primary" onclick="OmniApp.switchTab('overview')">
                  <span>Explore Workspaces</span>
                  <span class="hero-cta-arrow" aria-hidden="true">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </span>
                </button>
                <button class="btn-hero-secondary" onclick="Copilot.toggle()">
                  <span>✦ Launch AI Copilot</span>
                </button>
                <button class="btn-hero-ghost" onclick="OmniApp.loadBenchmarkSuite(); OmniApp.switchTab('overview');">
                  <span>Load Benchmark Suite</span>
                </button>
              </div>

              <div class="hero-kpi-strip">
                <div class="hero-kpi-item">
                  <span class="hero-kpi-val">99.4%</span>
                  <span class="hero-kpi-lbl">Extraction Precision</span>
                </div>
                <div class="hero-kpi-divider"></div>
                <div class="hero-kpi-item">
                  <span class="hero-kpi-val">&lt; 0.4s</span>
                  <span class="hero-kpi-lbl">3-Way PO Match</span>
                </div>
                <div class="hero-kpi-divider"></div>
                <div class="hero-kpi-item">
                  <span class="hero-kpi-val">6 Agents</span>
                  <span class="hero-kpi-lbl">24/7 Autonomous</span>
                </div>
                <div class="hero-kpi-divider"></div>
                <div class="hero-kpi-item">
                  <span class="hero-kpi-val">1,640+ hrs</span>
                  <span class="hero-kpi-lbl">Reclaimed / Month</span>
                </div>
              </div>
            </div>

            <!-- Right Interactive Command Mesh Card -->
            <div class="hero-visual-col">
              <div class="hero-mesh-card">
                <div class="hero-mesh-header">
                  <div class="mesh-window-dots" aria-hidden="true">
                    <span></span><span></span><span></span>
                  </div>
                  <span class="mesh-title">Live Multi-Agent Telemetry</span>
                  <span class="mesh-live-pill">
                    <span class="pulse-dot"></span>
                    Nominal
                  </span>
                </div>

                <div class="hero-mesh-list">
                  ${agentNodes.map(node => `
                    <button type="button" class="hero-mesh-row" onclick="OmniApp.switchTab('${node.tab}')">
                      <div class="mesh-row-left">
                        <span class="mesh-row-icon">${node.icon}</span>
                        <div class="mesh-row-text">
                          <strong>${node.name}</strong>
                          <span>${node.detail}</span>
                        </div>
                      </div>
                      <div class="mesh-row-right">
                        <span class="mesh-row-arrow" aria-hidden="true">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                            <polyline points="12 5 19 12 12 19"></polyline>
                          </svg>
                        </span>
                      </div>
                    </button>
                  `).join('')}
                </div>

                <div class="hero-mesh-footer">
                  <span>ERP • CRM • Legal • HRIS • ITSM Mesh</span>
                  <button type="button" class="mesh-footer-link" onclick="OmniApp.openPitchModal()">View ROI Calculator →</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 3-Pillar Architecture Highlights -->
        <section class="hero-pillars-grid">
          ${pillars.map(p => `
            <div class="hero-pillar-card">
              <span class="pillar-index">${p.num}</span>
              <h3>${p.title}</h3>
              <p>${p.desc}</p>
            </div>
          `).join('')}
        </section>
      </div>
    `;
  },

  renderOverview() {
    const container = document.getElementById('overviewModuleContainer');
    if (!container) return;

    const data = OmniStorage.getData();
    const m = data.metrics;

    const overviewCards = [
      {
        tab: 'invoices',
        deptClass: 'dept-invoices',
        icon: '🧾',
        title: 'Invoice Information Extraction',
        desc: 'Extracts line items, vendor details, and tax amounts with 3-way PO matching and NetSuite/SAP sync.'
      },
      {
        tab: 'emails',
        deptClass: 'dept-emails',
        icon: '✉️',
        title: 'Customer Email Triage',
        desc: 'Classifies sentiment, customer urgency SLA, and generates context-aware empathetic drafted responses.'
      },
      {
        tab: 'documents',
        deptClass: 'dept-documents',
        icon: '📄',
        title: 'Document & Contract Processing',
        desc: 'Scans MSAs, NDAs, and SOC 2 audits to detect liability caps, indemnification traps, and generate redlines.'
      },
      {
        tab: 'recruitment',
        deptClass: 'dept-recruitment',
        icon: '👥',
        title: 'Recruitment & Onboarding',
        desc: 'Parses candidate resumes against JD criteria, synthesizes interview probes, and orchestrates zero-touch IT setup.'
      },
      {
        tab: 'finance',
        deptClass: 'dept-finance',
        icon: '📈',
        title: 'Financial Reporting & Anomalies',
        desc: 'Generates CFO-level variance narratives and detects duplicate expense claims and fraudulent wire attempts.'
      },
      {
        tab: 'itops',
        deptClass: 'dept-itops',
        icon: '⚙️',
        title: 'IT Operations Automation',
        desc: 'Autonomous service desk triage, self-healing cluster incident resolution, and zero-trust IAM role provisioning.'
      }
    ];

    container.innerHTML = `
      <!-- Hero Banner removed per user request -->

      <!-- Department Operational Modules Grid -->
      <div class="dept-cards-grid">
        ${overviewCards.map(card => `
          <div class="dept-card ${card.deptClass}" onclick="OmniApp.switchTab('${card.tab}')">
            <div class="dept-glow-radial"></div>
            <div class="dept-icon-row">
              <div class="dept-icon-wrapper">
                <span class="dept-icon">${card.icon}</span>
              </div>
            </div>
            <h3>${card.title}</h3>
            <p>${card.desc}</p>
            <div class="dept-card-arrow-footer">
              <span class="dept-arrow-circle" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </span>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Live Enterprise Operations Feed removed per user request -->
    `;
  },

  runBatchSimulation() {
    SoundFX.executeStep();
    this.showToast("Starting autonomous batch agent fleet across 6 departments...");

    const modal = document.getElementById('customInputModal');
    const title = document.getElementById('customModalTitle');
    const body = document.getElementById('customModalBody');
    if (!modal) return;

    title.textContent = "Autonomous Multi-Agent Batch Ingestion";
    body.innerHTML = `
      <div style="text-align: center; padding: 20px 0;">
        <div class="progress-spinner" style="margin: 0 auto 16px;"></div>
        <h3 id="batchProgressTitle">Dispatching 50 departmental operations tasks...</h3>
        <p id="batchProgressDesc" class="text-muted" style="font-size: 13px;">Executing parallel OCR pipelines, email NLP embeddings, and IT self-healing probes...</p>
        <div class="progress-bar-track" style="margin: 20px auto; max-width: 400px;">
          <div id="batchProgressBar" class="progress-bar-fill" style="width: 10%;"></div>
        </div>
        <div id="batchTaskLogs" class="batch-logs-container"></div>
      </div>
    `;
    modal.classList.add('active');

    const tasks = [
      { dept: "Finance", desc: "Ingested Invoice #INV-2026-9014: 3-way match confirmed ($8,420.00)" },
      { dept: "Support", desc: "Triaged Email #EML-509: Priority customer dispute → Escalated to Tier-2" },
      { dept: "Legal", desc: "Audited Vendor Contract #DOC-942: Non-compete clause auto-redlined" },
      { dept: "HR", desc: "Screened 12 engineering applicants: Top candidates matched to open requisitions" },
      { dept: "Finance", desc: "Audited Q3 cloud compute variances: Detected idle instances ($3,200/mo saved)" },
      { dept: "DevOps", desc: "Incident #INC-8930 Auto-Healed: Cleared DNS cache and rotated certificates" }
    ];

    let current = 0;
    const bar = document.getElementById('batchProgressBar');
    const logs = document.getElementById('batchTaskLogs');
    const titleEl = document.getElementById('batchProgressTitle');

    const interval = setInterval(() => {
      if (current < tasks.length) {
        if (bar) bar.style.width = `${((current + 1) / tasks.length) * 100}%`;
        const task = tasks[current];
        if (logs) {
          const row = document.createElement('div');
          row.className = 'batch-log-item';
          row.textContent = `${task.dept}: ${task.desc}`;
          logs.appendChild(row);
        }
        OmniApp.logActivity(task.dept, task.desc, "Batch Fleet");
        SoundFX.executeStep();
        current++;
      } else {
        clearInterval(interval);
        if (titleEl) titleEl.textContent = "✓ 50 Autonomous Tasks Completed Successfully!";
        SoundFX.success();
        this.incrementAutomations(50);
        setTimeout(() => {
          this.closeModal();
          this.showToast("Batch run complete: 50 tasks processed with 0 human bottlenecks!");
        }, 1200);
      }
    }, 400);
  },

  incrementAutomations(count = 1) {
    this.sessionOperationsCount += count;
    const todayEl = document.getElementById('todayCounter');
    if (todayEl) {
      todayEl.textContent = this.sessionOperationsCount.toLocaleString();
    }
    const sessionOpsEl = document.getElementById('overviewSessionOps');
    if (sessionOpsEl) {
      sessionOpsEl.textContent = this.sessionOperationsCount.toLocaleString();
    }
  },

  resetAllData() {
    OmniStorage.resetData();
    this.sessionOperationsCount = 0;
    this.activityFeed = [];
    const todayEl = document.getElementById('todayCounter');
    if (todayEl) todayEl.textContent = '0';
    
    // Re-initialize modules
    InvoiceModule.init();
    EmailModule.init();
    DocumentModule.init();
    RecruitmentModule.init();
    FinanceModule.init();
    ITOpsModule.init();
    
    if (this.currentTab === 'overview') {
      this.renderOverview();
    }
    this.showToast("All temporary data purged. Platform restored to clean enterprise state.");
  },

  loadBenchmarkSuite() {
    OmniStorage.loadBenchmarkSuite();
    this.logActivity("Platform", "Ingested enterprise benchmark evaluation suite (Finance, AP, IT, Legal, HR)", "Benchmark Ready");
    
    // Re-initialize modules
    InvoiceModule.init();
    EmailModule.init();
    DocumentModule.init();
    RecruitmentModule.init();
    FinanceModule.init();
    ITOpsModule.init();
    
    if (this.currentTab === 'overview') {
      this.renderOverview();
    }
    this.showToast("Enterprise Benchmark Evaluation Suite Loaded!");
  },

  showToast(msg, options = {}) {
    const duration = (options && typeof options.duration === 'number') ? options.duration : 2800;
    let toast = document.getElementById('appToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'appToast';
      toast.className = 'app-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, duration);
  },

  closeModal() {
    const modal = document.getElementById('customInputModal');
    if (modal) {
      modal.classList.remove('active');
      const card = modal.querySelector('.modal-card');
      if (card) card.classList.remove('modal-card-lg');
    }
  },

  downloadDatasetFile(path, filename) {
    const a = document.createElement('a');
    a.href = path;
    a.download = filename || path.split('/').pop();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    SoundFX.tick();
    this.showToast(`Downloading ${filename}...`);
  },

  openDatasetsModal() {
    SoundFX.tick();
    const modal = document.getElementById('customInputModal');
    const title = document.getElementById('customModalTitle');
    const body = document.getElementById('customModalBody');
    const card = modal ? modal.querySelector('.modal-card') : null;
    if (!modal || !title || !body) return;

    if (card) card.classList.add('modal-card-lg');
    title.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        <span>OmniFlow AI & Support ChatBot — Test Datasets Center</span>
      </div>
    `;

    body.innerHTML = `
      <div class="datasets-banner-box">
        <div class="datasets-banner-info">
          <h4>📦 Master Enterprise Test Suite & Executive Task Reports</h4>
          <p>Consolidated test datasets and dedicated publication-grade PDF reports for individual enterprise tasks: Invoices, Customer Emails, Legal Contracts, Recruitment, Finance, and IT Ops.</p>
        </div>
        <div class="datasets-banner-actions">
          <button class="btn btn-primary" onclick="OmniApp.downloadDatasetFile('OmniFlow_Test_Datasets_Report.pdf', 'OmniFlow_Test_Datasets_Report.pdf')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            Master Dataset PDF
          </button>
          <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/omniflow_master_test_suite.json', 'omniflow_master_test_suite.json')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Master JSON (40 KB)
          </button>
          <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/benchmark/all_support_tickets_benchmark.csv', 'all_support_tickets_benchmark.csv')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Benchmark CSV (48.5k)
          </button>
        </div>
      </div>

      <div class="datasets-section-title">📄 Individual Task Intelligence Reports (Download Task PDFs)</div>
      <div class="datasets-grid">
        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">🧾 Invoices & AP Report</div>
            <span class="dataset-card-badge badge-json">PDF Report</span>
          </div>
          <div class="dataset-card-desc">Detailed AP extraction ledger, 3-way PO match log, bank routing fraud check, and H100 GPU line-item allocations.</div>
          <div class="dataset-card-meta"><span>5 Invoices</span><span>5.9 KB PDF</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-primary" onclick="OmniApp.downloadDatasetFile('OmniFlow_Invoices_Task_Report.pdf', 'OmniFlow_Invoices_Task_Report.pdf')">Download Task PDF</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">✉️ Customer Emails Report</div>
            <span class="dataset-card-badge badge-json">PDF Report</span>
          </div>
          <div class="dataset-card-desc">Urgent ticket triage, sentiment scores (-0.92 to +0.85), $36k Vantage dispute resolution, and auto-replies.</div>
          <div class="dataset-card-meta"><span>5 Tickets</span><span>4.7 KB PDF</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-primary" onclick="OmniApp.downloadDatasetFile('OmniFlow_Customer_Emails_Task_Report.pdf', 'OmniFlow_Customer_Emails_Task_Report.pdf')">Download Task PDF</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">📄 Legal Contracts Report</div>
            <span class="dataset-card-badge badge-json">PDF Report</span>
          </div>
          <div class="dataset-card-desc">MSA and NDA clause risk audits, uncapped liability warnings, termination penalty redlines, and counter-proposals.</div>
          <div class="dataset-card-meta"><span>3 Contracts (66 pgs)</span><span>4.4 KB PDF</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-primary" onclick="OmniApp.downloadDatasetFile('OmniFlow_Legal_Documents_Task_Report.pdf', 'OmniFlow_Legal_Documents_Task_Report.pdf')">Download Task PDF</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">👥 Recruitment Screening Report</div>
            <span class="dataset-card-badge badge-json">PDF Report</span>
          </div>
          <div class="dataset-card-desc">Candidate competency parsing, Staff AI engineer matching, gap analysis, and 5-stage automated onboarding sequence.</div>
          <div class="dataset-card-meta"><span>4 Candidates</span><span>4.5 KB PDF</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-primary" onclick="OmniApp.downloadDatasetFile('OmniFlow_Recruitment_Task_Report.pdf', 'OmniFlow_Recruitment_Task_Report.pdf')">Download Task PDF</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">📈 Finance Operations Report</div>
            <span class="dataset-card-badge badge-json">PDF Report</span>
          </div>
          <div class="dataset-card-desc">Q3 budget vs actual variance breakdown ($1.42M spend), R&D GPU overrun audit, and $48,500 wire fraud interception.</div>
          <div class="dataset-card-meta"><span>4 Depts + Anomalies</span><span>4.5 KB PDF</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-primary" onclick="OmniApp.downloadDatasetFile('OmniFlow_Finance_Intelligence_Task_Report.pdf', 'OmniFlow_Finance_Intelligence_Task_Report.pdf')">Download Task PDF</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">⚙️ IT Ops & Runbooks Report</div>
            <span class="dataset-card-badge badge-json">PDF Report</span>
          </div>
          <div class="dataset-card-desc">Frankfurt K8s disk pressure auto-healing, Okta MFA biometric desync (42s MTTR), and zero-touch Redis cache flush.</div>
          <div class="dataset-card-meta"><span>3 Incidents + Runbooks</span><span>4.3 KB PDF</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-primary" onclick="OmniApp.downloadDatasetFile('OmniFlow_IT_Operations_Task_Report.pdf', 'OmniFlow_IT_Operations_Task_Report.pdf')">Download Task PDF</button>
          </div>
        </div>
      </div>

      <div class="datasets-section-title">✉️ Customer Support & Email Triage Datasets</div>
      <div class="datasets-grid">
        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">Enterprise Support Tickets</div>
            <span class="dataset-card-badge badge-csv">CSV & JSON</span>
          </div>
          <div class="dataset-card-desc">Real SLA escalations, double-billing disputes ($36k), sales RFPs (1.2k seats), and GDPR compliance audit requests.</div>
          <div class="dataset-card-meta"><span>5 Tickets</span><span>Urgency, Sentiment, Routing</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/customer_support/support_tickets_enterprise.csv', 'support_tickets_enterprise.csv')">Download CSV</button>
            <button class="btn btn-primary" onclick="OmniApp.loadDatasetToModule('emails', 'dataset_2a')">Load into Emails</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">Chatbot Intents & Dialogue</div>
            <span class="dataset-card-badge badge-json">JSON</span>
          </div>
          <div class="dataset-card-desc">Customer support conversation flows: order tracking, return RMA, warranty replacement, and live agent escalation.</div>
          <div class="dataset-card-meta"><span>5 Intents</span><span>Multi-turn dialogues</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/customer_support/customer_support_intents.json', 'customer_support_intents.json')">Download JSON</button>
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/customer_support/customer_support_dialogues.json', 'customer_support_dialogues.json')">Dialogues</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">Support Tickets Benchmark Sample</div>
            <span class="dataset-card-badge badge-csv">CSV</span>
          </div>
          <div class="dataset-card-desc">Curated 500-ticket clean sample from Microsoft/Endava NLP dataset with ticket title, body, category, and urgency level.</div>
          <div class="dataset-card-meta"><span>500 Rows</span><span>144 KB CSV</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/benchmark/support_tickets_sample_500.csv', 'support_tickets_sample_500.csv')">Download CSV</button>
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/benchmark/support_tickets_sample_500.json', 'support_tickets_sample_500.json')">Download JSON</button>
          </div>
        </div>
      </div>

      <div class="datasets-section-title">🧾 Accounts Payable & Invoices Datasets</div>
      <div class="datasets-grid">
        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">Invoices General Ledger</div>
            <span class="dataset-card-badge badge-csv">CSV</span>
          </div>
          <div class="dataset-card-desc">Tabular ledger of enterprise invoices with vendor ID, category, amounts, tax, PO matching flag, and OCR confidence scores.</div>
          <div class="dataset-card-meta"><span>5 Invoices</span><span>CSV Ledger</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/invoices/invoices_ledger.csv', 'invoices_ledger.csv')">Download CSV</button>
            <button class="btn btn-primary" onclick="OmniApp.loadDatasetToModule('invoices', 'dataset_1a')">Load Nexus GPU ($21k)</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">Raw Invoices OCR Text Suite</div>
            <span class="dataset-card-badge badge-txt">TXT & JSON</span>
          </div>
          <div class="dataset-card-desc">5 unformatted raw OCR text transcript files ready for document ingestion: GPU node hosting, cybersecurity, and freight.</div>
          <div class="dataset-card-meta"><span>5 Files</span><span>datasets/invoices/raw_ocr</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/invoices/invoices_test_suite.json', 'invoices_test_suite.json')">Download JSON</button>
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/invoices/raw_ocr/invoice_1_nexus_gpu_cloud.txt', 'invoice_1_nexus_gpu_cloud.txt')">Raw OCR TXT</button>
          </div>
        </div>
      </div>

      <div class="datasets-section-title">📄 Legal Contracts & Recruitment Datasets</div>
      <div class="datasets-grid">
        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">Contracts & Compliance Suite</div>
            <span class="dataset-card-badge badge-json">JSON & TXT</span>
          </div>
          <div class="dataset-card-desc">CloudScale MSA with Section 8.2 unlimited liability risk flag, Aurora BioTech NDA, and Datadive SOC 2 Type II audit report.</div>
          <div class="dataset-card-meta"><span>3 Agreements</span><span>Risk Scores 12-72</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/contracts_legal/contracts_test_suite.json', 'contracts_test_suite.json')">Download JSON</button>
            <button class="btn btn-primary" onclick="OmniApp.loadDatasetToModule('documents', 'dataset_3a')">Load High-Risk MSA</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">Candidate Screening Resumes</div>
            <span class="dataset-card-badge badge-json">JSON & TXT</span>
          </div>
          <div class="dataset-card-desc">Elena Rostova (Staff AI, 94% match), Lucas Bennett (Junior Dev, 48% gap test), and Maya Lin (Full-Stack AI, 96% match).</div>
          <div class="dataset-card-meta"><span>3 Candidates</span><span>Skills & Gap Analysis</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/recruitment/candidates_test_suite.json', 'candidates_test_suite.json')">Download JSON</button>
            <button class="btn btn-primary" onclick="OmniApp.loadDatasetToModule('recruitment', 'dataset_4a')">Load Elena (94%)</button>
          </div>
        </div>
      </div>

      <div class="datasets-section-title">📈 Finance Operations & IT Ops Runbooks</div>
      <div class="datasets-grid">
        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">Q3 Enterprise General Ledger</div>
            <span class="dataset-card-badge badge-csv">CSV</span>
          </div>
          <div class="dataset-card-desc">6-department budget vs. actuals ledger: R&D compute surge, Marketing CAC, Sales seats, G&A SOC 2 compliance, and Support automation savings.</div>
          <div class="dataset-card-meta"><span>6 Departments</span><span>Variance Attribution</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/finance/enterprise_general_ledger_q3.csv', 'enterprise_general_ledger_q3.csv')">Download CSV</button>
            <button class="btn btn-primary" onclick="OmniApp.loadDatasetToModule('finance', 'ledger')">View in Finance</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">Corporate Expense Anomalies</div>
            <span class="dataset-card-badge badge-csv">CSV</span>
          </div>
          <div class="dataset-card-desc">Duplicate Le Bernardin expense submission, $48,500 weekend wire anomaly, and $350/mo ghost SaaS subscription.</div>
          <div class="dataset-card-meta"><span>3 Flagged Incidents</span><span>CFO Audit Trail</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/finance/corporate_expense_anomalies.csv', 'corporate_expense_anomalies.csv')">Download CSV</button>
            <button class="btn btn-primary" onclick="OmniApp.loadDatasetToModule('finance', 'anomalies')">View in Finance</button>
          </div>
        </div>

        <div class="dataset-card">
          <div class="dataset-card-header">
            <div class="dataset-card-title">IT Ops Incidents & Runbooks</div>
            <span class="dataset-card-badge badge-json">JSON</span>
          </div>
          <div class="dataset-card-desc">Frankfurt K8s disk pressure, Okta MFA token desync, Redis cache flush, Let's Encrypt SSL renewal, and offboarding runbooks.</div>
          <div class="dataset-card-meta"><span>3 Incidents + 3 Runbooks</span><span>JSON Telemetry</span></div>
          <div class="dataset-card-actions">
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('datasets/itops/itops_incidents_runbooks.json', 'itops_incidents_runbooks.json')">Download JSON</button>
            <button class="btn btn-primary" onclick="OmniApp.loadDatasetToModule('itops', 'runbooks')">View in IT Ops</button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('active');
  },

  loadDatasetToModule(moduleName, datasetKey) {
    this.closeModal();
    SoundFX.executeStep();
    if (moduleName === 'invoices') {
      const data = OmniStorage.getData();
      const existing = data.invoices.find(i => i.id === 'INV-2026-7740');
      if (!existing) {
        data.invoices.unshift({
          id: "INV-2026-7740",
          vendor: "Nexus Cloud Infrastructure LLC",
          vendorCategory: "GPU Cloud Compute & Networking",
          vendorAddress: "100 Federal Street, 28th Floor, Boston, MA 02110",
          taxId: "US-04-3910582",
          invoiceNumber: "INV-2026-7740",
          poNumber: "PO-9920-NEXUS",
          poMatched: true,
          issueDate: "2026-10-24",
          dueDate: "2026-11-23",
          paymentTerms: "Net 30",
          currency: "USD",
          status: "Extracted - Ready",
          confidenceScore: 99.2,
          lineItems: [
            { desc: "Dedicated NVIDIA HGX H100 8-GPU Node (720 hrs @ $22.50/hr)", qty: 720, unitPrice: 22.50, amount: 16200.00, glCode: "GL-6100 (Hosting)" },
            { desc: "NVLink Multi-Node Interconnect Fabric (400 Gbps)", qty: 1, unitPrice: 2400.00, amount: 2400.00, glCode: "GL-6100 (Hosting)" },
            { desc: "Distributed Ceph Object Storage Cluster (50 TB)", qty: 50, unitPrice: 35.00, amount: 1750.00, glCode: "GL-6100 (Hosting)" },
            { desc: "24/7 Enterprise Tier-1 Support SLA", qty: 1, unitPrice: 1500.00, amount: 1500.00, glCode: "GL-6110 (Support)" }
          ],
          subtotal: 21850.00,
          taxRate: 0.0,
          taxAmount: 0.00,
          total: 21850.00,
          fraudRisk: "Low Risk",
          fraudNote: "Bank routing and PO reference fully verified with AP master record.",
          rawText: "NEXUS CLOUD INFRASTRUCTURE LLC\n100 Federal Street, Boston, MA 02110\nInvoice Number: INV-2026-7740\nTotal Due: $21,850.00 USD"
        });
        OmniStorage.saveData(data);
      }
      this.switchTab('invoices');
      InvoiceModule.selectInvoice('INV-2026-7740');
      this.showToast("Loaded Dataset 1A: Nexus Cloud GPU Cluster ($21,850.00)");
    } else if (moduleName === 'emails') {
      const data = OmniStorage.getData();
      const existing = data.emails.find(e => e.id === 'EML-601');
      if (!existing) {
        data.emails.unshift({
          id: "EML-601",
          from: "Jonathan Sterling <j.sterling@vantage-logistics.com>",
          subject: "CRITICAL: Double billed $36,000 and service disrupted during annual renewal",
          receivedTime: "Just now",
          department: "Finance & Billing",
          suggestedQueue: "Tier-2 Billing Escalations",
          intent: "Billing Dispute / Duplicate Charge",
          sentiment: "Frustrated",
          sentimentScore: -0.92,
          urgency: "Critical (SLA: 30m)",
          urgencyLevel: "critical",
          body: "We just discovered that our account was debited $36,000 twice on October 26th for invoice #INV-8820. We require an immediate refund today.",
          aiSummary: "Critical SLA escalation: duplicate $36k debit. Frustrated tone.",
          autoDraftedReply: "Dear Jonathan, an immediate refund of $36,000.00 has been initiated through our merchant gateway. Post-mortem RCA attached."
        });
        OmniStorage.saveData(data);
      }
      this.switchTab('emails');
      EmailModule.selectEmail('EML-601');
      this.showToast("Loaded Dataset 2A: Urgent Billing Dispute ($36,000)");
    } else if (moduleName === 'documents') {
      this.switchTab('documents');
      DocumentModule.selectDoc('DOC-901');
      this.showToast("Loaded Dataset 3A: CloudScale MSA (High-Risk Liability Flag)");
    } else if (moduleName === 'recruitment') {
      const data = OmniStorage.getData();
      if (!data.recruitment) data.recruitment = { candidates: [], activeRoles: [], onboardingPipeline: [] };
      const existing = data.recruitment.candidates.find(c => c.name === 'Elena Rostova');
      if (!existing) {
        data.recruitment.candidates.unshift({
          id: "CAN-04",
          name: "Elena Rostova",
          email: "elena.rostova@ai-research.org",
          currentTitle: "Staff AI Platform Engineer",
          experienceYears: 8,
          matchScore: 94,
          matchRating: "Exceptional Match",
          education: "M.S. in Computer Science, Stanford University",
          skills: ["Python", "PyTorch", "TypeScript", "Go", "Ray", "vLLM", "Kubernetes", "Kafka", "pgvector"],
          matchedRequirements: [
            "5+ years building distributed AI clusters (8 verified)",
            "Deep experience with vLLM dynamic batching & RAG pipelines",
            "Mentorship of distributed engineering teams"
          ],
          strengths: "Reduced GPU inference costs by 38% via vLLM batching. RAG pipeline handling 12k req/min.",
          gapFlags: "None. Ready for immediate offer extension.",
          recommendedInterviewQuestions: [
            "How did you design cache invalidation for the 12k req/min RAG architecture?",
            "Can you walk through your INT8 dynamic quantization implementation in vLLM?"
          ],
          stage: "Offer Extended"
        });
      }
      if (!data.recruitment.onboardingPipeline || data.recruitment.onboardingPipeline.length === 0) {
        data.recruitment.onboardingPipeline = [{
          newHire: "Elena Rostova",
          role: "Senior AI Full-Stack Engineer",
          startDate: "2026-11-15",
          progressPercent: 75,
          steps: [
            { id: "ob-1", title: "Automated Background & Criminal Check", status: "Completed", timestamp: "Verified via Checkr", autoTrigger: "Checkr API" },
            { id: "ob-2", title: "DocuSign Offer Letter & NDA Countersigned", status: "Completed", timestamp: "Countersigned Oct 26", autoTrigger: "DocuSign Webhook" },
            { id: "ob-3", title: "IT Accounts Provisioned (Okta, Google Workspace, GitHub)", status: "Completed", timestamp: "12 developer licenses staged", autoTrigger: "OmniFlow IT Bot" },
            { id: "ob-4", title: "Hardware Dispatch (MacBook Pro M3 Max + Monitor)", status: "In Progress", timestamp: "Tracking #UPS-8849", autoTrigger: "FedEx/UPS API" },
            { id: "ob-5", title: "Day 1 Welcome Calendar & Buddy Sync", status: "Scheduled", timestamp: "Nov 15, 09:00 AM", autoTrigger: "Google Calendar API" }
          ]
        }];
      }
      OmniStorage.saveData(data);
      if (window.RecruitmentModule) {
        RecruitmentModule.currentCandidate = data.recruitment.candidates[0];
      }
      this.switchTab('recruitment');
      this.showToast("Loaded Dataset 4A: Elena Rostova (Staff AI Engineer, 94% Match)");
    } else if (moduleName === 'finance') {
      if (window.FinanceModule && typeof FinanceModule.loadPreset === 'function') {
        FinanceModule.loadPreset(datasetKey === 'anomalies' ? 'anomalies' : 'q3_ledger');
      } else {
        const data = OmniStorage.getData();
        if (!data.financeReporting || !data.financeReporting.departmentVariances || data.financeReporting.departmentVariances.length === 0) {
          const benchmark = OmniStorage.getBenchmarkData();
          data.financeReporting = benchmark.financeReporting;
          OmniStorage.saveData(data);
        }
      }
      this.switchTab('finance');
      this.showToast(datasetKey === 'anomalies' ? "Loaded Corporate Expense Anomalies Dataset ($50.6k)" : "Loaded Q3 Enterprise General Ledger Dataset");
    } else if (moduleName === 'itops') {
      this.switchTab('itops');
      this.showToast("Loaded IT Operations Incidents & Runbooks Dataset");
    }
  },

  openPitchModal() {
    SoundFX.tick();
    const modal = document.getElementById('customInputModal');
    const title = document.getElementById('customModalTitle');
    const body = document.getElementById('customModalBody');
    const card = modal ? modal.querySelector('.modal-card') : null;
    if (!modal || !title || !body) return;

    if (card) card.classList.add('modal-card-lg');
    title.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 7h-4V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v3H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM10 4h4v3h-4V4z"/></svg>
        <span>OmniFlow AI — Executive Sales Presentation & Commercial ROI Suite</span>
      </div>
    `;

    body.innerHTML = `
      <!-- Hero Value Prop Banner -->
      <div class="pitch-hero-banner">
        <div class="pitch-hero-info">
          <div class="pitch-badge-tag">⭐ Executive Pitch Deck Ready</div>
          <h3>Close Deals Faster: Back-Office Autonomous Operations</h3>
          <p>Deliver 99.4% operational accuracy, 1,640+ monthly hours reclaimed, and guaranteed 1.8-month payback across Finance, Support, Legal, HR, and IT.</p>
        </div>
        <div class="pitch-hero-actions">
          <button class="btn btn-pitch-gold" onclick="OmniApp.downloadDatasetFile('OmniFlow_Enterprise_Client_Pitch_Deck.pdf', 'OmniFlow_Enterprise_Client_Pitch_Deck.pdf')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            Download Pitch Deck PDF (6-Page)
          </button>
          <button class="btn btn-outline" style="color: #ffffff; border-color: rgba(255,255,255,0.4);" onclick="OmniApp.downloadDatasetFile('SALES_PITCH_KIT.md', 'SALES_PITCH_KIT.md')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            Sales Playbook (MD)
          </button>
        </div>
      </div>

      <!-- Real-Time Interactive ROI Calculator -->
      <div class="roi-calculator-box">
        <div class="roi-calc-header">
          <div>
            <div class="roi-calc-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Interactive Client ROI & Payback Calculator
            </div>
            <div class="roi-calc-subtitle">Adjust the sliders to mirror your prospective client's organization size and compensation structure.</div>
          </div>
          <span class="badge badge-success" style="font-size: 11px; padding: 4px 8px;">Live Projection</span>
        </div>

        <div class="roi-inputs-grid">
          <div class="roi-slider-group">
            <div class="roi-slider-label-row">
              <span>Back-Office Operations Team Size:</span>
              <span id="roiTeamVal" class="roi-val-badge">35 employees</span>
            </div>
            <input id="roiTeamInput" type="range" class="roi-slider" min="5" max="200" step="5" value="35" oninput="OmniApp.updateROI()" />
            <div class="roi-slider-hint">
              <span>5 (Boutique)</span>
              <span>50 (Mid-Market)</span>
              <span>200+ (Enterprise)</span>
            </div>
          </div>

          <div class="roi-slider-group">
            <div class="roi-slider-label-row">
              <span>Loaded Hourly Rate ($ / hr):</span>
              <span id="roiRateVal" class="roi-val-badge">$45 / hr</span>
            </div>
            <input id="roiRateInput" type="range" class="roi-slider" min="25" max="150" step="5" value="45" oninput="OmniApp.updateROI()" />
            <div class="roi-slider-hint">
              <span>$25/hr (Clerical)</span>
              <span>$45/hr (Blended)</span>
              <span>$150/hr (Specialist)</span>
            </div>
          </div>
        </div>

        <div class="roi-results-strip">
          <div class="roi-metric-box">
            <div id="roiHoursSaved" class="roi-metric-val">1,488 hrs</div>
            <div class="roi-metric-lbl">Monthly Time Reclaimed</div>
          </div>
          <div class="roi-metric-box">
            <div id="roiGrossSavings" class="roi-metric-val">$803,520</div>
            <div class="roi-metric-lbl">Gross Annual Value</div>
          </div>
          <div class="roi-metric-box highlight">
            <div id="roiNetSavings" class="roi-metric-val">$749,520</div>
            <div class="roi-metric-lbl">Net Annual Savings (Year 1)</div>
          </div>
          <div class="roi-metric-box">
            <div id="roiPayback" class="roi-metric-val">0.8 mos</div>
            <div class="roi-metric-lbl">Payback Period (1,388% ROI)</div>
          </div>
        </div>
      </div>

      <!-- 4-Step Guided Client Live Demo Flow -->
      <div class="pitch-section-heading">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        Recommended 5-Minute Client Demonstration Flow (Click to Launch Live)
      </div>
      <div class="pitch-steps-grid">
        <div class="pitch-step-card" onclick="OmniApp.launchPitchDemo(1)">
          <div class="pitch-step-number">Step 1 • Finance AP</div>
          <div class="pitch-step-title">3-Way PO Match in 0.4s</div>
          <div class="pitch-step-desc">Load $21.8k GPU cluster invoice. Demonstrates automated OCR, GL allocation, and bank fraud validation.</div>
          <div class="pitch-step-trigger">Launch Live Demo ➔</div>
        </div>

        <div class="pitch-step-card" onclick="OmniApp.launchPitchDemo(2)">
          <div class="pitch-step-number">Step 2 • Customer Support</div>
          <div class="pitch-step-title">Critical SLA & Sentiment</div>
          <div class="pitch-step-desc">Triage $36,000 double billing dispute from Vantage Logistics with auto-drafted refund & post-mortem.</div>
          <div class="pitch-step-trigger">Launch Live Demo ➔</div>
        </div>

        <div class="pitch-step-card" onclick="OmniApp.launchPitchDemo(3)">
          <div class="pitch-step-number">Step 3 • Legal & Risk</div>
          <div class="pitch-step-title">Contract Liability Redline</div>
          <div class="pitch-step-desc">Highlight high-risk uncapped liability and IP indemnity terms in CloudScale Master Services Agreement.</div>
          <div class="pitch-step-trigger">Launch Live Demo ➔</div>
        </div>

        <div class="pitch-step-card" onclick="OmniApp.launchPitchDemo(4)">
          <div class="pitch-step-number">Step 4 • IT Ops Mesh</div>
          <div class="pitch-step-title">Autonomous Self-Healing</div>
          <div class="pitch-step-desc">Detect Redis cluster memory degradation and execute automated mitigation runbook with 0 human intervention.</div>
          <div class="pitch-step-trigger">Launch Live Demo ➔</div>
        </div>
      </div>

      <!-- Commercial Pricing Models -->
      <div class="pitch-section-heading">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        Commercial Packaging & Pricing Tiers
      </div>
      <div class="pitch-tiers-grid">
        <div class="pitch-tier-card">
          <div class="pitch-tier-name">30-Day PoC Pilot</div>
          <div class="pitch-tier-price">$15,000 <span>one-time</span></div>
          <ul class="pitch-tier-bullets">
            <li>100% credited toward annual agreement</li>
            <li>Up to 2 custom enterprise connectors</li>
            <li>Dedicated Solutions Architect onboarding</li>
            <li>Guaranteed 3x minimum ROI threshold</li>
          </ul>
          <button class="btn btn-outline" onclick="OmniApp.closeModal(); OmniApp.showToast('Pitch Tip: Propose the 30-Day Pilot to eliminate client perceived risk.');">Pitch Pilot</button>
        </div>

        <div class="pitch-tier-card featured">
          <div class="pitch-tier-featured-pill">Recommended</div>
          <div class="pitch-tier-name">Enterprise Pro</div>
          <div class="pitch-tier-price">$4,500 <span>/ mo ($54k/yr)</span></div>
          <ul class="pitch-tier-bullets">
            <li>Up to 100,000 autonomous operations/mo</li>
            <li>All 6 Department Workspaces unlocked</li>
            <li>Hybrid Cloud or On-Prem deployment</li>
            <li>SLA: 99.9% uptime & 1-hr priority response</li>
          </ul>
          <button class="btn btn-primary" onclick="OmniApp.closeModal(); OmniApp.showToast('Target Enterprise Pro for standard mid-market contracts.');">Pitch Pro</button>
        </div>

        <div class="pitch-tier-card">
          <div class="pitch-tier-name">Sovereign Air-Gapped</div>
          <div class="pitch-tier-price">$95k - $180k <span>/ year</span></div>
          <ul class="pitch-tier-bullets">
            <li>Unlimited autonomous task throughput</li>
            <li>Zero cloud egress / 100% on-prem vLLM</li>
            <li>SOC 2 Type II, HIPAA, and ISO 27001 bundle</li>
            <li>Dedicated 24/7 mission-critical engineer</li>
          </ul>
          <button class="btn btn-outline" onclick="OmniApp.closeModal(); OmniApp.showToast('Pitch Sovereign for Banking, Defense, and Healthcare clients.');">Pitch Sovereign</button>
        </div>
      </div>

      <!-- Objection Battlecards Strip -->
      <div class="pitch-section-heading">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        Instant Objection Handling (Quick Reference for Presenter)
      </div>
      <div class="objection-card">
        <div class="objection-q">🔒 Client Objection: "Is our proprietary company data used to train public models?"</div>
        <div class="objection-a"><strong>Response:</strong> "Never. OmniFlow AI utilizes zero-retention enterprise enterprise endpoints and can be deployed 100% air-gapped on your own VPC or bare-metal servers using local open weights (Llama 3 / Mistral)."</div>
      </div>
      <div class="objection-card">
        <div class="objection-q">⚡ Client Objection: "How hard is it to integrate with our SAP, Salesforce, and Zendesk systems?"</div>
        <div class="objection-a"><strong>Response:</strong> "OmniFlow is API-first with bidirectional REST, GraphQL, and Webhook listeners. Typical integration takes 2 to 4 business days without rewriting any legacy workflows."</div>
      </div>
      <div class="objection-card">
        <div class="objection-q">🎯 Client Objection: "What happens if an AI model hallucinates on a financial figure?"</div>
        <div class="objection-a"><strong>Response:</strong> "Every transaction is scored with deterministic confidence bounds. Any task scoring below 95% is automatically gated into Human-in-the-Loop review, completely preventing rogue executions."</div>
      </div>
    `;

    modal.classList.add('active');
    this.updateROI();
  },

  updateROI() {
    const teamInput = document.getElementById('roiTeamInput');
    const rateInput = document.getElementById('roiRateInput');
    if (!teamInput || !rateInput) return;

    const teamSize = parseInt(teamInput.value, 10);
    const hourlyRate = parseInt(rateInput.value, 10);

    const teamVal = document.getElementById('roiTeamVal');
    const rateVal = document.getElementById('roiRateVal');
    if (teamVal) teamVal.textContent = `${teamSize} employees`;
    if (rateVal) rateVal.textContent = `$${hourlyRate} / hr`;

    // Calculation formulas
    // Average back-office employee spends ~25% of time on repetitive triage/manual entry = 42.5 hrs/mo
    const monthlyHoursSaved = Math.round(teamSize * 42.5);
    const grossAnnual = Math.round(monthlyHoursSaved * hourlyRate * 12);
    const platformAnnualCost = 54000; // Enterprise Pro annual
    const netSavings = Math.max(0, grossAnnual - platformAnnualCost);
    const paybackMonths = grossAnnual > 0 ? ((platformAnnualCost / (grossAnnual / 12))).toFixed(1) : '0';
    const roiPercent = platformAnnualCost > 0 ? Math.round((netSavings / platformAnnualCost) * 100) : 0;

    const hoursEl = document.getElementById('roiHoursSaved');
    const grossEl = document.getElementById('roiGrossSavings');
    const netEl = document.getElementById('roiNetSavings');
    const paybackEl = document.getElementById('roiPayback');

    if (hoursEl) hoursEl.textContent = `${monthlyHoursSaved.toLocaleString()} hrs`;
    if (grossEl) grossEl.textContent = `$${grossAnnual.toLocaleString()}`;
    if (netEl) netEl.textContent = `$${netSavings.toLocaleString()}`;
    if (paybackEl) paybackEl.textContent = `${paybackMonths} mos (${roiPercent}% ROI)`;
  },

  launchPitchDemo(step) {
    this.closeModal();
    SoundFX.executeStep();
    if (step === 1) {
      this.loadDatasetToModule('invoices', 'dataset_1a');
      this.showToast("Pitch Demo Step 1: Invoices AP 3-Way Match Loaded ($21,850.00)");
    } else if (step === 2) {
      this.loadDatasetToModule('emails', 'dataset_2a');
      this.showToast("Pitch Demo Step 2: Customer Support Escalation Loaded ($36,000 SLA)");
    } else if (step === 3) {
      this.loadDatasetToModule('documents', 'dataset_3a');
      this.showToast("Pitch Demo Step 3: Legal MSA Risk Redline Loaded (Uncapped Liability)");
    } else if (step === 4) {
      this.switchTab('itops');
      this.showToast("Pitch Demo Step 4: IT Operations Autonomous Self-Healing Mesh");
    }
  },

  setupKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Escape closes modals and copilot
      if (e.key === 'Escape') {
        this.closeModal();
        if (Copilot.isOpen) Copilot.toggle();
      }
      // Ctrl + / or Cmd + / opens Copilot
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        Copilot.toggle();
      }
    });
  }
};

window.OmniApp = OmniApp;

document.addEventListener('DOMContentLoaded', () => {
  OmniApp.init();
});
