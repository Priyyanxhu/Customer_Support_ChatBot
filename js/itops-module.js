/**
 * OmniFlow AI - IT Operations & Infrastructure Automation Module
 * Automates IT service desk triage, self-healing runbooks, zero-touch user access provisioning,
 * and live terminal remediation execution.
 */

const ITOpsModule = {
  currentRunbook: null,
  isRunning: false,

  init() {
    const data = OmniStorage.getData();
    this.currentRunbook = data.itOps.runbooks[0];
    this.render();
  },

  selectRunbook(rbId) {
    const data = OmniStorage.getData();
    const found = data.itOps.runbooks.find(r => r.id === rbId);
    if (found) {
      this.currentRunbook = found;
      this.render();
      SoundFX.tick();
    }
  },

  render() {
    const container = document.getElementById('itOpsModuleContainer');
    if (!container) return;

    const data = OmniStorage.getData();
    const it = data.itOps;
    const rb = this.currentRunbook;

    container.innerHTML = `
      <div class="module-header-row">
        <div>
          <h2>Autonomous IT Operations & Infrastructure Remediation</h2>
          <p class="subtitle">AI incident triage, self-healing cluster runbooks, access provisioning bots, and zero-touch ticket resolution.</p>
        </div>
        <div class="module-actions">
          <button class="btn btn-outline" title="Download IT Operations Task Report PDF" onclick="OmniApp.downloadDatasetFile('OmniFlow_IT_Operations_Task_Report.pdf', 'OmniFlow_IT_Operations_Task_Report.pdf')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            Task PDF
          </button>
          <button class="btn btn-outline" onclick="ITOpsModule.simulateNewIncident()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            Trigger Synthetic Telemetry Alert
          </button>
          <button class="btn btn-primary" onclick="ITOpsModule.runAllPending()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            Auto-Resolve All P3/P4 Incidents
          </button>
        </div>
      </div>

      <!-- Main Layout: Active Incidents vs Live Terminal Runbook -->
      <div class="split-workspace-grid">
        <!-- Active IT Incidents Queue -->
        <div class="workspace-card">
          <div class="card-header">
            <div class="card-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
              Live Incident Triage & Self-Healing Pipeline
            </div>
            <span class="badge badge-accent">${it.activeIncidents.length} Active Workflows</span>
          </div>

          <div class="incidents-stack">
            ${it.activeIncidents.length === 0 ? `
              <div class="enterprise-empty-state" style="padding: 32px 20px; margin: 0; border: 1px dashed var(--border-color); background: var(--bg-secondary);">
                <div class="empty-icon-circle" style="width: 54px; height: 54px; margin-bottom: 14px;">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                </div>
                <h4 style="font-size: 16px; font-weight: 700; color: var(--text-bright); margin-bottom: 6px;">All Infrastructure Systems Nominal</h4>
                <p style="font-size: 12.5px; color: var(--text-muted); line-height: 1.5; margin-bottom: 18px; max-width: 380px;">
                  Zero active cluster incidents or provisioning tickets pending. Trigger a synthetic alert or load the benchmark suite to evaluate self-healing runbook orchestration.
                </p>
                <div style="display: flex; gap: 8px; flex-wrap: wrap; justify-content: center;">
                  <button class="btn btn-sm btn-primary" onclick="ITOpsModule.simulateNewIncident()">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
                    Trigger Telemetry Alert
                  </button>
                  <button class="btn btn-sm btn-outline" onclick="OmniApp.loadBenchmarkSuite(); ITOpsModule.init();">
                    Load Benchmark Incidents
                  </button>
                </div>
              </div>
            ` : it.activeIncidents.map(inc => `
              <div class="incident-card ${inc.severity.includes('P2') ? 'inc-p2' : inc.severity.includes('P3') ? 'inc-p3' : 'inc-p4'}">
                <div class="inc-header">
                  <div class="inc-title-group">
                    <span class="inc-id">${inc.id}</span>
                    <strong class="inc-title">${inc.title}</strong>
                  </div>
                  <span class="badge ${inc.severity.includes('P2') ? 'badge-danger' : inc.severity.includes('P3') ? 'badge-warning' : 'badge-neutral'}">
                    ${inc.severity}
                  </span>
                </div>

                <div class="inc-meta-row">
                  <span>Target: <code>${inc.service}</code></span>
                  <span>Bot: <strong>${inc.assignedBot}</strong></span>
                  <span class="status-tag ${inc.status.includes('Auto-Resolved') ? 'tag-success' : 'tag-warning'}">
                    ${inc.status}
                  </span>
                </div>

                <!-- Remediation Steps Log -->
                <div class="inc-steps-box">
                  <label>Self-Healing Sequence Logs:</label>
                  <ul class="inc-steps-list">
                    ${inc.stepsTaken.map(st => `
                      <li>
                        <span class="step-check">✓</span>
                        <span>${st}</span>
                      </li>
                    `).join('')}
                  </ul>
                </div>

                <div class="inc-footer-actions">
                  ${inc.status.includes('Approval') ? `
                    <button class="btn btn-sm btn-success" onclick="ITOpsModule.approveAccess('${inc.id}')">
                      Approve 24-hr IAM Role
                    </button>
                  ` : `
                    <button class="btn btn-sm btn-outline" onclick="ITOpsModule.viewFullAudit('${inc.id}')">
                      View Syslog Telemetry
                    </button>
                  `}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Live Terminal Automation Runbook Runner -->
        <div class="workspace-card">
          <div class="card-header">
            <div class="card-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
              Live Remediation Runbook Console
            </div>
            <span class="badge badge-accent">Host: ${rb.target}</span>
          </div>

          <!-- Runbook Switcher Pills -->
          <div class="sample-pills-bar no-margin">
            ${it.runbooks.map(r => `
              <button class="pill-btn ${r.id === rb.id ? 'active' : ''}" onclick="ITOpsModule.selectRunbook('${r.id}')">
                <strong>${r.name.split(' ')[0]} ${r.name.split(' ')[1]}</strong>
              </button>
            `).join('')}
          </div>

          <div class="runbook-overview-box">
            <div class="rb-details-row">
              <div>
                <h4>${rb.name}</h4>
                <p class="rb-desc">${rb.desc}</p>
              </div>
              <div class="rb-stats">
                <span class="badge badge-neutral">Est: ${rb.estTime}</span>
                <span class="badge ${rb.risk.includes('High') ? 'badge-danger' : 'badge-success'}">${rb.risk} Risk</span>
              </div>
            </div>

            <!-- Terminal Output Console -->
            <div class="terminal-container">
              <div class="terminal-bar">
                <div class="term-dots">
                  <span class="dot dot-red"></span>
                  <span class="dot dot-yellow"></span>
                  <span class="dot dot-green"></span>
                </div>
                <span class="term-title">omniflow-agent@node-fra-04:~/${rb.id}.sh</span>
              </div>
              <div id="terminalScreen" class="terminal-screen">
                <div class="term-line text-muted"># OmniFlow Autonomous Runbook v4.2</div>
                <div class="term-line text-muted"># Ready to execute: ${rb.name}</div>
                <div class="term-line text-accent">> Target node: ${rb.target}</div>
                <div class="term-line prompt-line">$ _</div>
              </div>
            </div>

            <div class="card-action-footer">
              <button id="runbookExecBtn" class="btn btn-primary" onclick="ITOpsModule.executeRunbook()">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                Execute Automation Runbook
              </button>
              <button class="btn btn-outline" onclick="ITOpsModule.clearTerminal()">
                Clear Console
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  executeRunbook() {
    if (this.isRunning) return;
    this.isRunning = true;

    const btn = document.getElementById('runbookExecBtn');
    const screen = document.getElementById('terminalScreen');
    if (!screen) return;

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Executing Playbook...";
    }

    screen.innerHTML = `
      <div class="term-line text-muted"># Initializing SSH bastion tunnel...</div>
      <div class="term-line text-accent">> Validating zero-trust cryptographic signature... Verified.</div>
    `;

    const logs = this.currentRunbook.logs;
    let idx = 0;

    const interval = setInterval(() => {
      if (idx < logs.length) {
        const line = document.createElement('div');
        line.className = 'term-line';
        if (logs[idx].includes('success') || logs[idx].includes('Done')) {
          line.className += ' text-success';
        } else if (logs[idx].includes('PAUSE') || logs[idx].includes('expires')) {
          line.className += ' text-warning';
        }
        line.textContent = logs[idx];
        screen.appendChild(line);
        screen.scrollTop = screen.scrollHeight;
        SoundFX.executeStep();
        idx++;
      } else {
        clearInterval(interval);
        this.isRunning = false;
        if (btn) {
          btn.disabled = false;
          btn.textContent = "Execute Automation Runbook";
        }
        const doneLine = document.createElement('div');
        doneLine.className = 'term-line text-success';
        doneLine.textContent = `[OK] Task exit code: 0 (SUCCESS). Health check passing.`;
        screen.appendChild(doneLine);
        screen.scrollTop = screen.scrollHeight;
        SoundFX.success();
        OmniApp.showToast(`Runbook "${this.currentRunbook.name}" executed successfully!`);
        OmniApp.logActivity("IT Ops", `Executed runbook "${this.currentRunbook.name}" on ${this.currentRunbook.target}`, "Runbook Execution");
        OmniApp.incrementAutomations();
      }
    }, 450);
  },

  clearTerminal() {
    const screen = document.getElementById('terminalScreen');
    if (screen) {
      screen.innerHTML = `
        <div class="term-line text-muted"># Console cleared. Ready.</div>
        <div class="term-line prompt-line">$ _</div>
      `;
      SoundFX.tick();
    }
  },

  approveAccess(incId) {
    SoundFX.success();
    OmniApp.showToast(`Approved: 24-hr IAM role provisioned for ${incId}!`);
    const data = OmniStorage.getData();
    const inc = data.itOps.activeIncidents.find(i => i.id === incId);
    if (inc) {
      inc.status = "Auto-Resolved (Role Provisioned)";
      inc.stepsTaken.push("Manager approved via OmniFlow console", "IAM Role arn:aws:iam::8849:role/S3ReadOnly granted for 24 hours");
      OmniStorage.saveData(data);
      this.render();
      OmniApp.incrementAutomations();
    }
  },

  viewFullAudit(incId) {
    SoundFX.tick();
    const esc = (v) => String(v === undefined || v === null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const data = OmniStorage.getData();
    const inc = ((data.itOps && data.itOps.activeIncidents) || []).find(i => i.id === incId);
    if (!inc) {
      OmniApp.showToast(`Incident ${incId} not found.`);
      return;
    }
    const modal = document.getElementById('customInputModal');
    const title = document.getElementById('customModalTitle');
    const body = document.getElementById('customModalBody');
    if (!modal || !title || !body) {
      OmniApp.showToast(`Telemetry for ${inc.id}: ${inc.stepsTaken.length} step(s) recorded.`);
      return;
    }
    title.textContent = `Telemetry Audit — ${inc.id}`;
    const steps = (inc.stepsTaken || [])
      .map((s, idx) => `<li>${idx + 1}. ${esc(s)}</li>`)
      .join('');
    const rawLog = (inc.stepsTaken || [])
      .map((s, idx) => `[${idx + 1}] ${s}`)
      .join('\n');
    body.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px;">
        <div><strong>Incident</strong><div style="color: var(--text-muted); font-size: 13px;">${esc(inc.id)} — ${esc(inc.title)}</div></div>
        <div><strong>Severity</strong><div style="color: var(--text-muted); font-size: 13px;">${esc(inc.severity)}</div></div>
        <div><strong>Target Service</strong><div style="color: var(--text-muted); font-size: 13px;"><code>${esc(inc.service)}</code></div></div>
        <div><strong>Assigned Bot</strong><div style="color: var(--text-muted); font-size: 13px;">${esc(inc.assignedBot)}</div></div>
        <div><strong>Status</strong><div style="color: var(--text-muted); font-size: 13px;">${esc(inc.status)}</div></div>
        <div><strong>Remediation Steps</strong><div style="color: var(--text-muted); font-size: 13px;">${(inc.stepsTaken || []).length} recorded</div></div>
      </div>
      <strong>Self-Healing Sequence</strong>
      <ol style="margin: 8px 0 14px 18px; font-size: 13px; line-height: 1.7;">${steps}</ol>
      <strong>Raw Telemetry Log</strong>
      <pre style="margin-top: 8px; padding: 12px; border-radius: 8px; background: var(--bg-surface-elevated); border: 1px solid var(--border-light); font-size: 12px; white-space: pre-wrap; max-height: 260px; overflow: auto;">${esc(rawLog)}</pre>
      <div style="margin-top: 14px; display: flex; justify-content: flex-end;">
        <button class="btn btn-outline" onclick="OmniApp.closeModal()">Close</button>
      </div>
    `;
    modal.classList.add('active');
  },

  simulateNewIncident() {
    SoundFX.alert();
    const newInc = {
      id: `INC-${Math.floor(8900 + Math.random() * 900)}`,
      title: "Elevated 5xx Gateway Errors on Checkout Service",
      service: "payment-gateway-us-east",
      severity: "P2 - High",
      status: "Auto-Healing In Progress",
      assignedBot: "K8s Envoy Traffic Shifter",
      stepsTaken: [
        "Synthetic telemetry detected 2.4% error rate on US-East checkout ingress",
        "AI Agent routed 100% of transaction traffic to warm standby in US-West",
        "Cycled 6 unhealthy pods in default namespace",
        "Error rate restored to 0.01% - Closed in 18 seconds"
      ]
    };
    const data = OmniStorage.getData();
    data.itOps.activeIncidents.unshift(newInc);
    OmniStorage.saveData(data);
    this.render();
    OmniApp.showToast(`New incident ${newInc.id} detected and mitigated automatically!`);
    OmniApp.incrementAutomations();
  },

  runAllPending() {
    const data = OmniStorage.getData();
    const incidents = (data.itOps && data.itOps.activeIncidents) || [];
    const pending = incidents.filter(inc =>
      /\bP[34]\b/.test(inc.severity || '') && !String(inc.status || '').includes('Auto-Resolved')
    );
    if (pending.length === 0) {
      SoundFX.tick();
      OmniApp.showToast('No pending P3/P4 incidents to auto-resolve.');
      return;
    }
    pending.forEach(inc => {
      inc.status = 'Auto-Resolved (Batch Low/Medium Priority)';
      inc.stepsTaken.push(
        'Batch auto-resolve executed from OmniFlow IT Ops console',
        'Post-remediation health check passing — ticket closed by automation'
      );
    });
    OmniStorage.saveData(data);
    this.render();
    SoundFX.success();
    OmniApp.showToast(`Auto-resolved ${pending.length} P3/P4 incident(s) across fleets.`);
    OmniApp.logActivity("IT Ops", `Batch auto-resolved ${pending.length} P3/P4 incident(s)`, "Batch Remediation");
    OmniApp.incrementAutomations(pending.length);
  }
};

window.ITOpsModule = ITOpsModule;
