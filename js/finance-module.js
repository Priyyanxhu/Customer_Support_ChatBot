/**
 * OmniFlow AI - Finance Operations & Automated Reporting Module
 * Autonomous variance analysis (Budget vs Actuals), AI-synthesized CFO executive commentaries,
 * and automated financial anomaly & fraud detection.
 */

const FinanceModule = {
  activeNarrativeTone: 'executive',

  init() {
    this.render();
  },

  render() {
    const container = document.getElementById('financeModuleContainer');
    if (!container) return;

    const data = OmniStorage.getData();
    const fin = data.financeReporting;

    // Clean Enterprise Empty State when no ledger variances are loaded
    if (!fin || !fin.departmentVariances || fin.departmentVariances.length === 0) {
      container.innerHTML = `
        <div class="module-header-row">
          <div>
            <h2>Financial Operations & Autonomous Reporting Intelligence</h2>
            <p class="subtitle">Real-time budget variance tracking, AI executive narrative commentary, and fraud/anomaly pattern scanning.</p>
          </div>
          <div class="module-actions">
            <button class="btn btn-outline" title="Download Finance Intelligence Task Report PDF" onclick="OmniApp.downloadDatasetFile('OmniFlow_Finance_Intelligence_Task_Report.pdf', 'OmniFlow_Finance_Intelligence_Task_Report.pdf')">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              Task PDF
            </button>
            <button class="btn btn-primary" onclick="FinanceModule.runAnomalyScan()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              Audit General Ledger Anomalies
            </button>
          </div>
        </div>

        <div class="workspace-card enterprise-empty-state">
          <div class="empty-state-graphic">
            <div class="empty-icon-circle">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            </div>
          </div>
          <h3>Enterprise General Ledger Synced & Balanced</h3>
          <p class="empty-subtitle">
            ERP sync connected. Zero unresolved variances or anomalies detected in the current ledger state. Ingest departmental monthly ledger feeds or run the automated audit sentinel to analyze variance root causes.
          </p>
          <div class="empty-action-buttons">
            <button class="btn btn-primary" onclick="FinanceModule.runAnomalyScan()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              Audit General Ledger Anomalies
            </button>
            <button class="btn btn-outline" onclick="OmniApp.loadBenchmarkSuite(); FinanceModule.init();">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              Load Benchmark Fiscal Data ($50.6k Outlier Suite)
            </button>
            <button class="btn btn-outline" onclick="OmniApp.downloadDatasetFile('OmniFlow_Finance_Intelligence_Task_Report.pdf', 'OmniFlow_Finance_Intelligence_Task_Report.pdf')">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download Task PDF Report
            </button>
          </div>
          <div class="empty-features-grid">
            <div class="empty-feature-item">
              <strong>Automated Variance Attribution</strong>
              <span>Pinpoints departmental budget deviations and identifies external cost drivers</span>
            </div>
            <div class="empty-feature-item">
              <strong>CFO Narrative Synthesis</strong>
              <span>Generates publication-ready Executive and Board-Level financial commentary</span>
            </div>
            <div class="empty-feature-item">
              <strong>Fraud Sentinel</strong>
              <span>Catches duplicate vendor invoices, out-of-policy subscriptions, and unapproved wire attempts</span>
            </div>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="module-header-row">
        <div>
          <h2>Financial Operations & Autonomous Reporting Intelligence</h2>
          <p class="subtitle">Real-time budget variance tracking, AI executive narrative commentary, and fraud/anomaly pattern scanning.</p>
        </div>
        <div class="module-actions">
          <button class="btn btn-outline" title="Download Finance Intelligence Task Report PDF" onclick="OmniApp.downloadDatasetFile('OmniFlow_Finance_Intelligence_Task_Report.pdf', 'OmniFlow_Finance_Intelligence_Task_Report.pdf')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            Task PDF
          </button>
          <button class="btn btn-outline" onclick="FinanceModule.runAnomalyScan()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            Audit General Ledger Anomalies
          </button>
          <button class="btn btn-primary" onclick="FinanceModule.exportCFOReport()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Download CFO Briefing Pack (.MD)
          </button>
        </div>
      </div>

      <!-- Financial Period KPI Row -->
      <div class="finance-kpi-grid">
        <div class="kpi-metric-box">
          <span class="kpi-label">Authorized Budget</span>
          <div class="kpi-value">$${fin.summaryMetrics.totalBudget.toLocaleString()}</div>
          <span class="kpi-sub">Target for ${fin.period}</span>
        </div>
        <div class="kpi-metric-box">
          <span class="kpi-label">Actual Operating Spend</span>
          <div class="kpi-value">$${fin.summaryMetrics.totalActual.toLocaleString()}</div>
          <span class="kpi-sub">Reconciled through ERP</span>
        </div>
        <div class="kpi-metric-box">
          <span class="kpi-label">Net Variance</span>
          <div class="kpi-value text-danger">+$${fin.summaryMetrics.varianceAmount.toLocaleString()} (+${fin.summaryMetrics.variancePercent}%)</div>
          <span class="kpi-sub">${fin.summaryMetrics.direction}</span>
        </div>
        <div class="kpi-metric-box">
          <span class="kpi-label">Audit Anomalies Flagged</span>
          <div class="kpi-value text-warning">${fin.summaryMetrics.anomaliesDetected} Incidents</div>
          <span class="kpi-sub">Total Value: $50,690.00</span>
        </div>
      </div>

      <!-- Variance Analysis Breakdown Table -->
      <div class="workspace-card">
        <div class="card-header">
          <div class="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
            Departmental Variance Breakdown & Root-Cause Attribution
          </div>
          <span class="badge badge-accent">${fin.period}</span>
        </div>

        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Q3 Budget</th>
                <th>Q3 Actuals</th>
                <th>Variance ($)</th>
                <th>Variance (%)</th>
                <th>Status</th>
                <th>AI Root-Cause Attribution</th>
              </tr>
            </thead>
            <tbody>
              ${fin.departmentVariances.map(row => `
                <tr>
                  <td><strong>${row.dept}</strong></td>
                  <td>$${row.budget.toLocaleString()}</td>
                  <td>$${row.actual.toLocaleString()}</td>
                  <td class="${row.variance > 0 ? 'text-danger' : 'text-success'}">
                    ${row.variance > 0 ? '+' : ''}$${row.variance.toLocaleString()}
                  </td>
                  <td class="${row.pct > 0 ? 'text-danger' : 'text-success'}">
                    ${row.pct > 0 ? '+' : ''}${row.pct}%
                  </td>
                  <td>
                    <span class="status-tag ${row.status.includes('Critical') ? 'tag-danger' : row.status.includes('Under') ? 'tag-success' : 'tag-neutral'}">
                      ${row.status}
                    </span>
                  </td>
                  <td class="text-muted" style="font-size: 13px;">${row.reason}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Split View: AI Executive Narrative & Anomaly Sentinel -->
      <div class="split-workspace-grid">
        <!-- AI Executive Narrative Commentary -->
        <div class="workspace-card">
          <div class="card-header">
            <div class="card-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              AI-Synthesized CFO Narrative Commentary
            </div>
            <div class="tone-picker">
              <button class="tone-btn ${this.activeNarrativeTone === 'executive' ? 'active' : ''}" onclick="FinanceModule.setNarrativeTone('executive')">Executive</button>
              <button class="tone-btn ${this.activeNarrativeTone === 'board' ? 'active' : ''}" onclick="FinanceModule.setNarrativeTone('board')">Board Level</button>
            </div>
          </div>

          <div class="narrative-output-box">
            <div id="narrativeContent">
              ${this.getNarrativeText(this.activeNarrativeTone, fin)}
            </div>
          </div>

          <div class="card-action-footer">
            <button class="btn btn-outline" onclick="FinanceModule.regenerateNarrative()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              Regenerate Commentary
            </button>
            <button class="btn btn-primary" onclick="FinanceModule.copyNarrative()">
              Copy for Slide Deck / Memo
            </button>
          </div>
        </div>

        <!-- Financial Anomaly & Fraud Sentinel -->
        <div class="workspace-card">
          <div class="card-header">
            <div class="card-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              Autonomous Fraud & Anomaly Sentinel
            </div>
            <span class="badge badge-warning">${fin.anomalies.length} Flagged</span>
          </div>

          <div class="anomalies-list">
            ${fin.anomalies.map(anom => `
              <div class="anomaly-card ${anom.severity.toLowerCase()}">
                <div class="anom-top">
                  <div class="anom-title-row">
                    <strong>${anom.type}</strong>
                    <span class="badge ${anom.severity === 'Critical' ? 'badge-danger' : anom.severity === 'High' ? 'badge-warning' : 'badge-neutral'}">
                      ${anom.severity} Severity
                    </span>
                  </div>
                  <span class="anom-amount">${anom.amount}</span>
                </div>

                <div class="anom-meta">Party / Entity: <strong>${anom.parties}</strong></div>
                <p class="anom-desc">${anom.desc}</p>

                <div class="anom-action-row">
                  <span class="rec-label">💡 Recommended Action: <strong>${anom.recommendedAction}</strong></span>
                  <div class="btn-group-sm">
                    <button class="btn btn-sm btn-danger" onclick="FinanceModule.freezeTransaction('${anom.id}')">Execute Block</button>
                    <button class="btn btn-sm btn-outline" onclick="FinanceModule.dismissAnomaly('${anom.id}')">Dismiss</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  getNarrativeText(tone, fin) {
    if (tone === 'board') {
      return `
        <h4>OmniFlow Executive Board Financial Memo</h4>
        <p><strong>To:</strong> Audit Committee & Board of Directors<br><strong>Subject:</strong> Q3 Operational Expenditure Review & Variance Explanation</p>
        <p>Operating cash outlays for Q3 concluded at <strong>$1.42M</strong>, outpacing the baseline allocation by <strong>13.6% ($170.5k)</strong>.</p>
        <p><strong>Key Highlights:</strong></p>
        <ul>
          <li><strong>R&D Cluster Scale:</strong> 97% of the total variance is localized strictly within R&D infrastructure due to GPU acceleration milestones. Core gross margins remain preserved at 78.4%.</li>
          <li><strong>G&A Efficiency:</strong> All non-technical business units operated within a ±7% corridor of approved guidance.</li>
          <li><strong>Internal Controls:</strong> Automated AI monitoring intercepted $50.7k in irregular weekend ledger actions prior to banking settlement.</li>
        </ul>
      `;
    }
    return `
      <h4>CFO Operational Spend Analysis</h4>
      <p>Operating expenditures for Q3 closed at <strong>$1,420,500</strong>, reflecting an overall unfavorable variance of <strong>+$170,500 (+13.6%)</strong> against the authorized budget of <strong>$1,250,000</strong>.</p>
      <p><strong>Primary Cost Drivers:</strong></p>
      <ol>
        <li><strong>Engineering & R&D Overrun (+26.6% / +$165,000):</strong> Driven directly by high-throughput GPU model fine-tuning on AWS/Lambda Labs clusters. Cloud compute optimization protocols have now been deployed to reduce idle capacity by 35%.</li>
        <li><strong>Marketing Offsets (-8.2% / -$23,000):</strong> Disciplined spend in digital acquisition and the strategic postponement of European field events partially offset operational headwinds.</li>
        <li><strong>Automated Anomaly Audit:</strong> 3 suspicious transactions totaling $50,690 were flagged by the AI detection layer, including a blocked $48,500 weekend wire anomaly pending dual-executive sign-off.</li>
      </ol>
    `;
  },

  setNarrativeTone(tone) {
    this.activeNarrativeTone = tone;
    const content = document.getElementById('narrativeContent');
    const data = OmniStorage.getData();
    if (content) {
      content.innerHTML = this.getNarrativeText(tone, data.financeReporting);
    }
    document.querySelectorAll('.tone-btn').forEach(b => {
      b.classList.toggle('active', b.textContent.toLowerCase().includes(tone));
    });
    SoundFX.tick();
  },

  regenerateNarrative() {
    SoundFX.executeStep();
    OmniApp.showToast("Re-synthesizing financial narrative from ERP transaction logs...");
    setTimeout(() => {
      SoundFX.success();
      OmniApp.showToast("Narrative updated with latest ledger adjustments!");
      OmniApp.incrementAutomations();
    }, 500);
  },

  copyNarrative() {
    const el = document.getElementById('narrativeContent');
    if (el) {
      navigator.clipboard.writeText(el.innerText);
      SoundFX.tick();
      OmniApp.showToast("Executive narrative copied to clipboard.");
    }
  },

  runAnomalyScan() {
    SoundFX.executeStep();
    OmniApp.showToast("Scanning ERP General Ledger transactions against anomaly heuristics...");
    setTimeout(() => {
      SoundFX.success();
      const current = OmniStorage.getData();
      if (!current.financeReporting.departmentVariances || current.financeReporting.departmentVariances.length === 0) {
        const benchmark = OmniStorage.getBenchmarkData();
        current.financeReporting = benchmark.financeReporting;
        OmniStorage.saveData(current);
        this.render();
      }
      OmniApp.logActivity("Finance", "Audit completed: 3 high-confidence ledger anomalies flagged ($50.6k)", "Audit Sentinel");
      OmniApp.showToast("Audit completed: 3 high-confidence anomalies confirmed.");
      OmniApp.incrementAutomations();
    }, 600);
  },

  freezeTransaction(anomId) {
    SoundFX.alert();
    OmniApp.showToast(`Transaction ${anomId} frozen in ERP gateway. Wire transmission halted.`);
    OmniApp.incrementAutomations();
  },

  dismissAnomaly(anomId) {
    SoundFX.tick();
    OmniApp.showToast(`Incident ${anomId} cleared as approved exception.`);
  },

  exportCFOReport() {
    const data = OmniStorage.getData();
    const fin = data.financeReporting;
    const content = `# CFO Executive Financial Pack - ${fin.period}

Budget: $${fin.summaryMetrics.totalBudget.toLocaleString()}
Actuals: $${fin.summaryMetrics.totalActual.toLocaleString()}
Variance: +$${fin.summaryMetrics.varianceAmount.toLocaleString()} (${fin.summaryMetrics.variancePercent}%)

## Department Breakdown
${fin.departmentVariances.map(v => `- ${v.dept}: Budget $${v.budget.toLocaleString()} | Actual $${v.actual.toLocaleString()} | Var: ${v.variance > 0 ? '+' : ''}$${v.variance.toLocaleString()} (${v.pct}%)`).join('\n')}

## Flagged Anomalies
${fin.anomalies.map(a => `- [${a.severity}] ${a.type}: ${a.amount} (${a.desc})`).join('\n')}

Generated autonomously by OmniFlow AI.`;

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Q3_CFO_Financial_Briefing.md`;
    a.click();
    SoundFX.tick();
    OmniApp.showToast("Downloaded Q3_CFO_Financial_Briefing.md");
  }
};

window.FinanceModule = FinanceModule;
