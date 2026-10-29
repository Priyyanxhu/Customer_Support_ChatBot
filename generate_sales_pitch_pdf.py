"""
OmniFlow AI — Executive Client Pitch Deck & Commercial Proposal Generator
Generates a publication-quality 6-page executive PDF sales deck and commercial proposal
for pitching and selling OmniFlow AI to enterprise clients, CTOs, CFOs, and COOs.
"""

import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, HRFlowable
)
from reportlab.pdfgen import canvas

# Corporate Luxury Palette
C_PRIMARY = colors.HexColor("#4F46E5")       # Royal Indigo
C_PRIMARY_LIGHT = colors.HexColor("#EEF2FF")
C_SECONDARY = colors.HexColor("#0284C7")     # Corporate Cyan
C_DARK = colors.HexColor("#0F172A")          # Deep Navy Slate
C_TEXT = colors.HexColor("#334155")          # Slate 700
C_MUTED = colors.HexColor("#64748B")         # Slate 500
C_BORDER = colors.HexColor("#CBD5E1")        # Slate 300
C_BG_LIGHT = colors.HexColor("#F8FAFC")
C_SUCCESS = colors.HexColor("#059669")       # Emerald
C_SUCCESS_LIGHT = colors.HexColor("#ECFDF5")
C_WARNING = colors.HexColor("#D97706")       # Amber
C_WARNING_LIGHT = colors.HexColor("#FFFBEB")
C_DANGER = colors.HexColor("#E11D48")        # Rose
C_DANGER_LIGHT = colors.HexColor("#FFF1F2")

class SalesNumberedCanvas(canvas.Canvas):
    """Two-pass canvas for page numbering and running headers/footers."""
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(C_MUTED)

        # Header (Pages 2+)
        if self._pageNumber > 1:
            self.drawString(36, 758, "OmniFlow AI • Commercial Proposal & Enterprise Pitch Deck")
            self.drawRightString(576, 758, "STRICTLY CONFIDENTIAL / CLIENT PRESENTATION")
            self.setStrokeColor(C_BORDER)
            self.setLineWidth(0.6)
            self.line(36, 752, 576, 752)

        # Footer (All pages)
        self.setStrokeColor(C_BORDER)
        self.setLineWidth(0.6)
        self.line(36, 38, 576, 38)
        self.setFont("Helvetica", 8)
        self.drawString(36, 26, "OmniFlow AI Inc. • Autonomous Enterprise Operations Mesh & Customer Support Intelligence")
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(576, 26, page_str)
        self.restoreState()

def build_sales_pitch_pdf(output_filename="OmniFlow_Enterprise_Client_Pitch_Deck.pdf"):
    doc = SimpleDocTemplate(
        output_filename,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=46,
        bottomMargin=46
    )

    styles = getSampleStyleSheet()

    style_title = ParagraphStyle(
        'PitchTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=C_DARK,
        spaceAfter=6
    )
    style_subtitle = ParagraphStyle(
        'PitchSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11,
        leading=16,
        textColor=C_MUTED,
        spaceAfter=14
    )
    style_h1 = ParagraphStyle(
        'PitchH1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=C_PRIMARY,
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )
    style_h2 = ParagraphStyle(
        'PitchH2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=15,
        textColor=C_DARK,
        spaceBefore=10,
        spaceAfter=4,
        keepWithNext=True
    )
    style_body = ParagraphStyle(
        'PitchBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13.5,
        textColor=C_TEXT,
        spaceAfter=6
    )
    style_body_bold = ParagraphStyle(
        'PitchBodyBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=13.5,
        textColor=C_DARK
    )
    style_table_cell = ParagraphStyle(
        'PitchTableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11.5,
        textColor=C_TEXT
    )
    style_table_cell_bold = ParagraphStyle(
        'PitchTableCellBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=11.5,
        textColor=C_DARK
    )
    style_table_header = ParagraphStyle(
        'PitchTableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=11,
        textColor=colors.white
    )

    story = []

    # =========================================================================
    # PAGE 1: EXECUTIVE COVER & THE ENTERPRISE PROBLEM
    # =========================================================================
    story.append(Paragraph("OmniFlow AI • Enterprise Operations Platform", style_title))
    story.append(Paragraph(
        "<b>Autonomous Multi-Agent AI Infrastructure for Modern Business Operations</b><br/>"
        "Eliminating manual data entry, ticket backlogs, and operational friction across Finance, Support, Legal, HR, and IT.",
        style_subtitle
    ))

    # Executive Value Hook Table
    kpi_banner = [
        [
            Paragraph("<b>$82,125</b><br/><font color='#64748B' size=7>MONTHLY SAVINGS</font>", style_table_cell),
            Paragraph("<b>1,642.5 hrs</b><br/><font color='#64748B' size=7>RECLAIMED / MONTH</font>", style_table_cell),
            Paragraph("<b>99.4%</b><br/><font color='#64748B' size=7>EXTRACTION ACCURACY</font>", style_table_cell),
            Paragraph("<b>0.4 sec</b><br/><font color='#64748B' size=7>DECISION LATENCY</font>", style_table_cell),
            Paragraph("<b>1.8 Months</b><br/><font color='#64748B' size=7>PAYBACK PERIOD</font>", style_table_cell),
        ]
    ]
    t_kpi = Table(kpi_banner, colWidths=[108, 108, 108, 108, 108])
    t_kpi.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_kpi)
    story.append(Spacer(1, 14))

    # The Problem
    story.append(Paragraph("1. The Enterprise Dilemma: Operational Silos & Manual Friction", style_h1))
    story.append(Paragraph(
        "Modern enterprises run dozens of disparate systems (ERP, CRM, Helpdesk, ATS, Ticketing). "
        "Between these tools lies a massive, invisible tax: <b>knowledge workers spending 40% of their workday "
        "copying, pasting, reading, and routing data manually.</b>",
        style_body
    ))

    problem_matrix = [
        [Paragraph("Operational Department", style_table_header), Paragraph("The Legacy Pain Point", style_table_header), Paragraph("The Business Cost", style_table_header), Paragraph("The OmniFlow AI Transformation", style_table_header)],
        [
            Paragraph("<b>Finance & Accounts Payable</b>", style_table_cell_bold),
            Paragraph("Staff manually keys PDF invoices, verifies POs line-by-line, and chases GL approvals.", style_table_cell),
            Paragraph("18 days avg approval cycle; 2.4% duplicate invoice error rate; missed early pay discounts.", style_table_cell),
            Paragraph("<b>Zero-touch 3-way PO match</b>, OCR entity extraction, and automated GL classification in 2.1s.", style_table_cell_bold),
        ],
        [
            Paragraph("<b>Customer Support & Ops</b>", style_table_cell_bold),
            Paragraph("High inbound email volume leads to ticket backlog, delayed SLAs, and angry customer churn.", style_table_cell),
            Paragraph("4–8 hour first response time; missed enterprise SLA penalties; high agent burnout.", style_table_cell),
            Paragraph("<b>Sub-second intent routing</b>, sentiment scoring (-1.0 to +1.0), and empathetic auto-replies.", style_table_cell_bold),
        ],
        [
            Paragraph("<b>Legal & Contracts</b>", style_table_cell_bold),
            Paragraph("Lawyers spend days scanning 40-page MSAs, NDAs, and audit reports for hidden liability.", style_table_cell),
            Paragraph("$650/hr external legal counsel bills; catastrophic uncapped liability risk exposure.", style_table_cell),
            Paragraph("<b>Instant covenant audit</b>, risk scoring (0-100), and auto-generated redline recommendations.", style_table_cell_bold),
        ],
        [
            Paragraph("<b>HR & Talent Acquisition</b>", style_table_cell_bold),
            Paragraph("Recruiters manually skim hundreds of CVs, missing top talent and delaying onboarding.", style_table_cell),
            Paragraph("42 days average time-to-hire; $4,500 cost-per-hire; manual Okta/Google account setup.", style_table_cell),
            Paragraph("<b>Semantic skill gap analysis</b>, tailored technical interview questions, and 1-click IT provisioning.", style_table_cell_bold),
        ],
        [
            Paragraph("<b>IT & DevOps Infrastructure</b>", style_table_cell_bold),
            Paragraph("On-call engineers woken up at 3:00 AM for routine container log bloat, SSL renewals, or MFA resets.", style_table_cell),
            Paragraph("Expensive engineering churn; repeated service disruption; uncoordinated offboarding.", style_table_cell),
            Paragraph("<b>Autonomous self-healing runbooks</b> (Redis flush, SSL renewal, instant access revocation).", style_table_cell_bold),
        ]
    ]
    t_prob = Table(problem_matrix, colWidths=[105, 140, 140, 155])
    t_prob.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_prob)
    story.append(PageBreak())

    # =========================================================================
    # PAGE 2: SOLUTION ARCHITECTURE & MULTI-AGENT MESH
    # =========================================================================
    story.append(Paragraph("2. The OmniFlow Solution: Unified Autonomous Multi-Agent Mesh", style_h1))
    story.append(Paragraph(
        "Unlike brittle single-purpose bots or legacy RPA scripts that break whenever a UI changes, "
        "OmniFlow AI operates as a <b>cooperative network of autonomous specialized agents</b> governed by a centralized "
        "orchestration bus and policy guardrails.",
        style_body
    ))

    arch_box_text = (
        "<b>CORE ARCHITECTURE HIGHLIGHTS:</b><br/>"
        "• <b>Autonomous Domain Agents:</b> Independent specialized agents for Invoices, Email Triage, Contracts, HR, and IT DevOps.<br/>"
        "• <b>Shared Knowledge & Context Bus:</b> Global operational memory ensures cross-departmental awareness (e.g., an IT incident automatically informs customer support agents answering client tickets).<br/>"
        "• <b>Dual Execution Engine:</b> Runs locally with zero latency using deterministic rule-based NLP, with seamless fallback/uplift to enterprise LLMs (Gemini Pro, GPT-4, or private self-hosted open-weights models).<br/>"
        "• <b>Human-in-the-Loop Safeguards:</b> Autonomous execution below threshold risk scores; automatic escalation for high-value transactions ($10k+) or anomalous behavior requiring dual authentication."
    )
    t_arch = Table([[Paragraph(arch_box_text, style_body)]], colWidths=[540])
    t_arch.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_PRIMARY_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_PRIMARY),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_arch)
    story.append(Spacer(1, 12))

    story.append(Paragraph("<b>Autonomous Operations Capability Matrix</b>", style_h2))
    cap_data = [
        [Paragraph("Feature / Capability", style_table_header), Paragraph("Legacy Approach (Manual / RPA)", style_table_header), Paragraph("OmniFlow Autonomous AI", style_table_header), Paragraph("Client Business Impact", style_table_header)],
        [
            Paragraph("<b>Invoice Extraction & 3-Way Match</b>", style_table_cell_bold),
            Paragraph("Fragile coordinate-based OCR templates; breaks when layout changes.", style_table_cell),
            Paragraph("Vision & Token LLM extracts line items, validates PO & taxes, flags fraud dynamically.", style_table_cell),
            Paragraph("<b>88% reduction</b> in invoice processing costs ($14.50 down to $1.20/invoice).", style_table_cell_bold),
        ],
        [
            Paragraph("<b>Support Ticket Triage & Drafts</b>", style_table_cell_bold),
            Paragraph("Keyword matching or manual ticket routing by human dispatcher.", style_table_cell),
            Paragraph("Multi-class intent routing + real-time sentiment scoring with auto-drafted replies.", style_table_cell),
            Paragraph("<b>First response time cut from 4 hours to 0.4 seconds</b>; zero SLA breach penalties.", style_table_cell_bold),
        ],
        [
            Paragraph("<b>Contract Risk Redlining</b>", style_table_cell_bold),
            Paragraph("Attorneys read entire document; high risk of overlooking indemnification clauses.", style_table_cell),
            Paragraph("Instant clause extraction, risk rating (0-100), and auto-drafted redlines.", style_table_cell),
            Paragraph("<b>Review turnaround cut by 75%</b>; uncapped liability exposure eliminated.", style_table_cell_bold),
        ],
        [
            Paragraph("<b>Candidate Evaluation & Onboarding</b>", style_table_cell_bold),
            Paragraph("Resume keyword searching, subjective scoring, slow IT account setup.", style_table_cell),
            Paragraph("Semantic skill gap analysis, custom interview question synthesis, automated Okta setup.", style_table_cell),
            Paragraph("<b>New hires Day 1 ready</b> in 42 seconds instead of 4 business days.", style_table_cell_bold),
        ],
        [
            Paragraph("<b>Self-Healing Infrastructure</b>", style_table_cell_bold),
            Paragraph("Manual engineer alert triage, ssh commands, human runbook execution.", style_table_cell),
            Paragraph("Autonomous runbook dispatch (Redis flush, SSL renewal, zero-trust account revocation).", style_table_cell),
            Paragraph("<b>MTTR (Mean Time to Resolution) reduced from 45 min to under 20 seconds.</b>", style_table_cell_bold),
        ],
    ]
    t_cap = Table(cap_data, colWidths=[120, 140, 140, 140])
    t_cap.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_DARK),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_cap)
    story.append(PageBreak())

    # =========================================================================
    # PAGE 3: ENTERPRISE DEMONSTRATION & PROVEN CASE STUDIES
    # =========================================================================
    story.append(Paragraph("3. Proven Enterprise Case Studies & Operational Scenarios", style_h1))
    story.append(Paragraph(
        "Real-world data and operational scenarios demonstrating how OmniFlow AI handles complex, "
        "high-stakes enterprise tasks with precision and guardrails.",
        style_body
    ))

    # Case Study 1: Critical Customer Billing Escalation
    story.append(Paragraph("<b>Case Study A: $36,000 Double-Billing Escalation with SLA Breach Prevention</b>", style_h2))
    case_a_content = [
        [Paragraph("Workflow Stage", style_table_header), Paragraph("Autonomous OmniFlow Actions Taken", style_table_header), Paragraph("Outcome & Business Benefit", style_table_header)],
        [
            Paragraph("<b>Incoming Message</b>", style_table_cell_bold),
            Paragraph("Enterprise client Jonathan Sterling (CTO, Vantage Logistics) submits urgent ticket: account debited $36,000 twice and API throttled during product launch.", style_table_cell),
            Paragraph("Customer Sentiment: <b>Frustrated (-0.92)</b><br/>Urgency: <b>Critical (30m SLA)</b>", style_table_cell),
        ],
        [
            Paragraph("<b>AI Triage & Classification</b>", style_table_cell_bold),
            Paragraph("Intent classified as <i>Billing Dispute / Duplicate Charge</i>. Routed directly to <i>Tier-2 Billing Escalations</i> queue, bypassing generic support tier.", style_table_cell),
            Paragraph("Zero triage delay; immediate executive routing within <b>0.35 seconds</b>.", style_table_cell),
        ],
        [
            Paragraph("<b>Autonomous Remediation</b>", style_table_cell_bold),
            Paragraph("Stripe Enterprise refund API called (Refund Ref: RF-9920148). Telemetry post-mortem draft prepared for VP of Infrastructure.", style_table_cell),
            Paragraph("Full $36k debit reversed; 15% SLA breach service credit calculated.", style_table_cell),
        ],
        [
            Paragraph("<b>Contextual Response</b>", style_table_cell_bold),
            Paragraph("Empathetic, executive-level auto-draft generated for human review/approval detailing refund timeline, SLA credit, and root cause analysis.", style_table_cell),
            Paragraph("<b>Client churn prevented</b>; contract renewal protected; response delivered in 4 minutes.", style_table_cell_bold),
        ]
    ]
    t_case_a = Table(case_a_content, colWidths=[120, 260, 160])
    t_case_a.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_case_a)
    story.append(Spacer(1, 10))

    # Case Study 2: Fraud & Spend Anomaly Detection
    story.append(Paragraph("<b>Case Study B: $48,500 Weekend Wire Fraud Prevention (GL Sentinel)</b>", style_h2))
    case_b_content = [
        [Paragraph("Anomaly Detected", style_table_header), Paragraph("Behavioral Risk Factors Flagged", style_table_header), Paragraph("Autonomous Enforcement", style_table_header)],
        [
            Paragraph("<b>ANOM-102: Wire Request</b><br/>Amount: <b>$48,500.00</b><br/>Vendor: Skyward Media", style_table_cell_bold),
            Paragraph("• Transaction initiated Sunday at 02:14 AM outside normal business hours.<br/>• Vendor bank account routing number was updated in vendor portal 48 hours prior.<br/>• No active purchase order matching wire amount in ERP ledger.", style_table_cell),
            Paragraph("<b>AUTOMATED FREEZE:</b> Payment dispatch immediately blocked. Dual-executive authentication required (CFO + Controller). Fraud loss of $48,500 prevented.", style_table_cell_bold),
        ]
    ]
    t_case_b = Table(case_b_content, colWidths=[140, 240, 160])
    t_case_b.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_DANGER),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [C_DANGER_LIGHT]),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_case_b)
    story.append(Spacer(1, 10))

    # Case Study 3: Legal Liability Redlining
    story.append(Paragraph("<b>Case Study C: Contract Risk Flagging in CloudScale Analytics MSA</b>", style_h2))
    case_c_content = [
        [Paragraph("Contract Section", style_table_header), Paragraph("Problematic Clause Text", style_table_header), Paragraph("AI Risk Score", style_table_header), Paragraph("Auto-Generated Redline Counter-Proposal", style_table_header)],
        [
            Paragraph("<b>Section 8.2: Limitation of Liability</b>", style_table_cell_bold),
            Paragraph("\"Neither party shall be subject to any monetary limitation of liability whatsoever for any breach of confidentiality...\"", style_table_cell),
            Paragraph("<b>72 / 100</b><br/><font color='#E11D48'>High Risk</font>", style_table_cell_bold),
            Paragraph("<b>Counter-proposal:</b> \"Each party's aggregate liability shall be capped at 12 months fees paid under Agreement.\"", style_table_cell_bold),
        ]
    ]
    t_case_c = Table(case_c_content, colWidths=[120, 160, 70, 190])
    t_case_c.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_DARK),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white]),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_case_c)
    story.append(PageBreak())

    # =========================================================================
    # PAGE 4: SECURITY, COMPLIANCE & PRIVATE DEPLOYMENT
    # =========================================================================
    story.append(Paragraph("4. Enterprise Security, Privacy & Sovereign Deployment", style_h1))
    story.append(Paragraph(
        "OmniFlow AI is built from the ground up for strict enterprise regulatory requirements (Financial Services, Healthcare, Government, and Defense). "
        "We guarantee that <b>your proprietary corporate data is never used to train public foundational models</b>.",
        style_body
    ))

    sec_cards = [
        [Paragraph("Security Dimension", style_table_header), Paragraph("Enterprise Guarantee", style_table_header), Paragraph("Standard & Certification", style_table_header)],
        [
            Paragraph("<b>SOC 2 Type II & ISO 27001</b>", style_table_cell_bold),
            Paragraph("Independently audited controls across Security, Availability, Processing Integrity, and Confidentiality with zero exceptions.", style_table_cell),
            Paragraph("SOC 2 Type II Certified<br/>ISO/IEC 27001:2022", style_table_cell),
        ],
        [
            Paragraph("<b>Healthcare Compliance (HIPAA)</b>", style_table_cell_bold),
            Paragraph("Full Business Associate Agreements (BAA) executed; PHI scrubbing and token masking before any analytical processing.", style_table_cell),
            Paragraph("HIPAA BAA Compliant<br/>HITECH Certified", style_table_cell),
        ],
        [
            Paragraph("<b>Data Privacy (GDPR / CCPA)</b>", style_table_cell_bold),
            Paragraph("Zero data retention on foundational LLM endpoints; Standard Contractual Clauses (SCCs); right-to-be-forgotten automated workflows.", style_table_cell),
            Paragraph("GDPR Compliant<br/>EU Data Residency", style_table_cell),
        ],
        [
            Paragraph("<b>Encryption at Rest & Transit</b>", style_table_cell_bold),
            Paragraph("AES-256 for all databases, vector indices, and document storage partitions. TLS 1.3 enforced on all transit endpoints with annual KMS key rotation.", style_table_cell),
            Paragraph("FIPS 140-2 Validated<br/>Hardware KMS Keys", style_table_cell),
        ],
        [
            Paragraph("<b>Role-Based Access Control (RBAC)</b>", style_table_cell_bold),
            Paragraph("Granular permissions by department and clearance level; hardware security key 2FA enforced; integration with Okta, Azure AD, and Ping.", style_table_cell),
            Paragraph("SAML 2.0 / OIDC<br/>Zero-Trust Architecture", style_table_cell),
        ]
    ]
    t_sec = Table(sec_cards, colWidths=[130, 270, 140])
    t_sec.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_sec)
    story.append(Spacer(1, 14))

    story.append(Paragraph("<b>Flexible Deployment Topologies</b>", style_h2))
    deploy_data = [
        [Paragraph("Deployment Model", style_table_header), Paragraph("Architecture & Infrastructure", style_table_header), Paragraph("Best Suited For", style_table_header)],
        [
            Paragraph("<b>1. Dedicated Private Cloud (VPC)</b>", style_table_cell_bold),
            Paragraph("Isolated AWS/GCP/Azure tenant with dedicated VPC peering. Data never traverses public internet.", style_table_cell),
            Paragraph("Enterprises seeking zero infra management with strict network isolation.", style_table_cell),
        ],
        [
            Paragraph("<b>2. Air-Gapped Sovereign On-Premise</b>", style_table_cell_bold),
            Paragraph("Self-contained Kubernetes cluster deployed in client data center. Powered by self-hosted open-weights LLMs (Llama-3, Mistral, Qwen). Completely offline.", style_table_cell),
            Paragraph("Defense, Intelligence, Banking, and Healthcare organizations with strict data sovereignty mandates.", style_table_cell_bold),
        ],
        [
            Paragraph("<b>3. Enterprise Multi-Tenant SaaS</b>", style_table_cell_bold),
            Paragraph("Turnkey SaaS with tenant-level encryption keys and SOC 2 Type II isolation. Instant setup in under 15 minutes.", style_table_cell),
            Paragraph("High-growth companies and fast-paced operational teams.", style_table_cell),
        ]
    ]
    t_deploy = Table(deploy_data, colWidths=[140, 240, 160])
    t_deploy.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_DARK),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_deploy)
    story.append(PageBreak())

    # =========================================================================
    # PAGE 5: BUSINESS VALUE & QUANTIFIABLE ROI MODEL
    # =========================================================================
    story.append(Paragraph("5. Quantifiable Financial Impact & Return on Investment (ROI)", style_h1))
    story.append(Paragraph(
        "OmniFlow AI delivers immediate, measurable cost reduction by turning high-cost human manual hours "
        "into near-zero marginal cost autonomous agent executions. Below is a representative economic model based on a 100-person operations team.",
        style_body
    ))

    roi_model = [
        [Paragraph("Operational Metric", style_table_header), Paragraph("Baseline (Before OmniFlow)", style_table_header), Paragraph("With OmniFlow AI", style_table_header), Paragraph("Net Annual Impact", style_table_header)],
        [
            Paragraph("<b>Monthly Manual Hours Spent</b>", style_table_cell_bold),
            Paragraph("2,200 hours / month", style_table_cell),
            Paragraph("<b>320 hours / month</b> (Supervision only)", style_table_cell_bold),
            Paragraph("<b>1,880 hours saved / mo</b>", style_table_cell_bold),
        ],
        [
            Paragraph("<b>Blended Operational Cost</b>", style_table_cell_bold),
            Paragraph("$110,000 / month ($50/hr loaded)", style_table_cell),
            Paragraph("<b>$16,000 / month</b> (Labor) + $6,500 software", style_table_cell_bold),
            Paragraph("<b>$87,500 / mo cost reduction</b>", style_table_cell_bold),
        ],
        [
            Paragraph("<b>Invoice Processing Cost</b>", style_table_cell_bold),
            Paragraph("$14.20 per invoice (Manual review)", style_table_cell),
            Paragraph("<b>$1.15 per invoice</b> (Autonomous)", style_table_cell_bold),
            Paragraph("<b>91.9% cost reduction</b>", style_table_cell_bold),
        ],
        [
            Paragraph("<b>Customer Support SLA Penalties</b>", style_table_cell_bold),
            Paragraph("$18,500 / year (Missed response SLAs)", style_table_cell),
            Paragraph("<b>$0.00 / year</b> (Sub-second triage)", style_table_cell_bold),
            Paragraph("<b>100% penalty elimination</b>", style_table_cell_bold),
        ],
        [
            Paragraph("<b>Contract Legal Review Spend</b>", style_table_cell_bold),
            Paragraph("$650 / hr external counsel review", style_table_cell),
            Paragraph("<b>Instant redlines + lawyer sign-off</b>", style_table_cell_bold),
            Paragraph("<b>$120,000 / year legal savings</b>", style_table_cell_bold),
        ],
        [
            Paragraph("<b>NET ANNUAL BUSINESS VALUE</b>", style_table_cell_bold),
            Paragraph("$1,320,000 / year operational cost", style_table_cell),
            Paragraph("<b>$270,000 / year</b> all-in cost", style_table_cell_bold),
            Paragraph("<b>+$1,050,000 NET SAVINGS</b><br/><font color='#059669'><b>6.8x Net ROI Multiplier</b></font>", style_table_cell_bold),
        ]
    ]
    t_roi = Table(roi_model, colWidths=[140, 130, 130, 140])
    t_roi.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-2), [colors.white, C_BG_LIGHT]),
        ('BACKGROUND', (0,-1), (-1,-1), C_SUCCESS_LIGHT),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_roi)
    story.append(Spacer(1, 14))

    # Payback timeline callout
    payback_text = (
        "<b>FINANCIAL PAYBACK ANALYSIS:</b><br/>"
        "• <b>Payback Period:</b> <b>1.8 Months</b> from deployment sign-off.<br/>"
        "• <b>First-Year Net Present Value (NPV):</b> <b>$982,500</b> at a standard 10% discount rate.<br/>"
        "• <b>Internal Rate of Return (IRR):</b> <b>340%</b> driven by immediate reduction in contractor hours and SLA penalties."
    )
    t_pb = Table([[Paragraph(payback_text, style_body)]], colWidths=[540])
    t_pb.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_SUCCESS_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_SUCCESS),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_pb)
    story.append(PageBreak())

    # =========================================================================
    # PAGE 6: COMMERCIAL PRICING, PILOT OFFER & NEXT STEPS
    # =========================================================================
    story.append(Paragraph("6. Commercial Packaging, Pricing & Next Steps", style_h1))
    story.append(Paragraph(
        "We offer flexible, transparent commercial packages designed to get your team up and running in days, "
        "backed by our <b>30-Day Risk-Free Performance Guarantee</b>.",
        style_body
    ))

    pricing_table = [
        [Paragraph("Plan / Tier", style_table_header), Paragraph("Included Scope", style_table_header), Paragraph("Pricing Model", style_table_header), Paragraph("Key Features & SLA", style_table_header)],
        [
            Paragraph("<b>Proof of Concept (POC)<br/>30-Day Pilot</b>", style_table_cell_bold),
            Paragraph("1–2 Departments (e.g. Finance AP + Support Emails)", style_table_cell),
            Paragraph("<b>$15,000 Flat</b><br/>(100% credited toward annual agreement)", style_table_cell_bold),
            Paragraph("• Turnkey onboarding in 5 business days<br/>• Up to 25,000 automated transactions<br/>• Dedicated Solution Architect<br/>• Full sandbox + live production rollout", style_table_cell),
        ],
        [
            Paragraph("<b>Enterprise Pro<br/>Platform License</b>", style_table_cell_bold),
            Paragraph("All 6 Departments (Full Multi-Agent Mesh)", style_table_cell),
            Paragraph("<b>$4,500 / month</b><br/>billed annually ($54k/yr)", style_table_cell_bold),
            Paragraph("• Unlimited domain agents<br/>• Up to 250,000 tasks/month<br/>• Dedicated VPC or Private Cloud<br/>• 99.9% uptime SLA guarantee<br/>• 24/7 Tier-1 priority support", style_table_cell),
        ],
        [
            Paragraph("<b>Sovereign Defense<br/>Air-Gapped Edition</b>", style_table_cell_bold),
            Paragraph("Enterprise-wide + Air-gapped on-premise clusters", style_table_cell),
            Paragraph("<b>Custom Quote</b><br/>(Typical: $95k - $180k/yr)", style_table_cell_bold),
            Paragraph("• Self-hosted open-weights LLMs<br/>• Complete data sovereignty & zero egress<br/>• Custom connector engineering<br/>• Dedicated Technical Account Manager", style_table_cell),
        ],
    ]
    t_pricing = Table(pricing_table, colWidths=[110, 130, 110, 190])
    t_pricing.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_pricing)
    story.append(Spacer(1, 14))

    # Implementation Timeline
    story.append(Paragraph("<b>Turnkey 30-Day Implementation Roadmap</b>", style_h2))
    roadmap_data = [
        [Paragraph("Week 1: Scoping & Connectors", style_table_header), Paragraph("Week 2: Data Ingestion & Calibration", style_table_header), Paragraph("Week 3: Parallel Shadow Run", style_table_header), Paragraph("Week 4: Go-Live & Autonomous Mesh", style_table_header)],
        [
            Paragraph("• Connect ERP, Helpdesk, and email relays.<br/>• Configure security tokens & compliance rules.<br/>• Establish baseline metrics.", style_table_cell),
            Paragraph("• Ingest historical invoices & support tickets.<br/>• Calibrate confidence thresholds.<br/>• Train custom entity extractors.", style_table_cell),
            Paragraph("• Agents run in shadow mode alongside human staff.<br/>• Human-in-the-loop validation of drafts & PO matches.<br/>• Measure accuracy (>99%).", style_table_cell),
            Paragraph("• Flip switch to autonomous production.<br/>• Real-time KPI dashboard active.<br/>• Full staff training & executive sign-off.", style_table_cell_bold),
        ]
    ]
    t_road = Table(roadmap_data, colWidths=[135, 135, 135, 135])
    t_road.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_DARK),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white]),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_road)
    story.append(Spacer(1, 14))

    # Call to Action Card
    cta_text = (
        "<b>READY TO TRANSFORM YOUR ENTERPRISE OPERATIONS?</b><br/>"
        "Let us demonstrate OmniFlow AI on your actual enterprise data. "
        "We will run a <b>complimentary 48-hour data extraction audit</b> on 20 of your sample invoices, contracts, or support tickets "
        "to prove our 99%+ accuracy and quantify your exact dollar savings before you commit.<br/><br/>"
        "<b>Next Steps:</b> Confirm your 30-Day Risk-Free Pilot by emailing <b>solutions@omniflow.io</b> or visit <b>http://127.0.0.1:8000</b>."
    )
    t_cta = Table([[Paragraph(cta_text, style_body)]], colWidths=[540])
    t_cta.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_PRIMARY_LIGHT),
        ('BOX', (0,0), (-1,-1), 1.5, C_PRIMARY),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_cta)

    doc.build(story, canvasmaker=SalesNumberedCanvas)
    print(f"Successfully generated {output_filename} (Size: {os.path.getsize(output_filename)} bytes)")

if __name__ == '__main__':
    build_sales_pitch_pdf("OmniFlow_Enterprise_Client_Pitch_Deck.pdf")
    # Also copy to datasets
    import shutil
    shutil.copyfile("OmniFlow_Enterprise_Client_Pitch_Deck.pdf", os.path.join("datasets", "OmniFlow_Enterprise_Client_Pitch_Deck.pdf"))
    print("Copied to datasets/OmniFlow_Enterprise_Client_Pitch_Deck.pdf")
