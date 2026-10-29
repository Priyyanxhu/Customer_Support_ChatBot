"""
OmniFlow AI — Individual Task Reports PDF Generator
Generates dedicated publication-grade PDF reports for individual enterprise operations tasks:
1. Invoices & Accounts Payable (OmniFlow_Invoices_Task_Report.pdf)
2. Customer Support & Email Triage (OmniFlow_Customer_Emails_Task_Report.pdf)
3. Legal Documents & Contract Redline (OmniFlow_Legal_Documents_Task_Report.pdf)
4. Recruitment Screening & Onboarding (OmniFlow_Recruitment_Task_Report.pdf)
5. Finance Intelligence & Anomalies (OmniFlow_Finance_Intelligence_Task_Report.pdf)
6. IT Operations & Self-Healing Runbooks (OmniFlow_IT_Operations_Task_Report.pdf)
"""

import os
import shutil
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, HRFlowable
)
from reportlab.pdfgen import canvas

# Corporate Palette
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

class TaskNumberedCanvas(canvas.Canvas):
    """Two-pass canvas for page numbering and running headers/footers for individual task PDFs."""
    def __init__(self, *args, task_title="Task Report", **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []
        self.task_title = task_title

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
            self.drawString(36, 758, f"OmniFlow AI • {self.task_title}")
            self.drawRightString(576, 758, "ENTERPRISE OPERATIONS REPORT")
            self.setStrokeColor(C_BORDER)
            self.setLineWidth(0.6)
            self.line(36, 752, 576, 752)

        # Footer (All pages)
        self.setStrokeColor(C_BORDER)
        self.setLineWidth(0.6)
        self.line(36, 38, 576, 38)
        self.setFont("Helvetica", 8)
        self.drawString(36, 26, "OmniFlow AI • Autonomous Enterprise Multi-Agent Operations Mesh")
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(576, 26, page_str)
        self.restoreState()


def get_styles():
    styles = getSampleStyleSheet()
    custom_styles = {
        'TaskHeader': ParagraphStyle(
            'TaskHeader',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=22,
            leading=26,
            textColor=C_DARK,
            spaceAfter=4
        ),
        'TaskSub': ParagraphStyle(
            'TaskSub',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            leading=14,
            textColor=C_MUTED,
            spaceAfter=12
        ),
        'SectionH2': ParagraphStyle(
            'SectionH2',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=12,
            leading=16,
            textColor=C_PRIMARY,
            spaceBefore=10,
            spaceAfter=6
        ),
        'Body': ParagraphStyle(
            'Body',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=8.5,
            leading=12,
            textColor=C_TEXT
        ),
        'BodyBold': ParagraphStyle(
            'BodyBold',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=8.5,
            leading=12,
            textColor=C_DARK
        ),
        'Th': ParagraphStyle(
            'Th',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=8,
            leading=11,
            textColor=colors.white
        ),
        'TableCell': ParagraphStyle(
            'TableCell',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=8,
            leading=11,
            textColor=C_TEXT
        ),
        'TableCellBold': ParagraphStyle(
            'TableCellBold',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=8,
            leading=11,
            textColor=C_DARK
        ),
        'BadgeSuccess': ParagraphStyle(
            'BadgeSuccess',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=7.5,
            leading=10,
            textColor=C_SUCCESS
        ),
        'BadgeWarning': ParagraphStyle(
            'BadgeWarning',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=7.5,
            leading=10,
            textColor=C_WARNING
        ),
        'BadgeDanger': ParagraphStyle(
            'BadgeDanger',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=7.5,
            leading=10,
            textColor=C_DANGER
        ),
        'MonoSnippet': ParagraphStyle(
            'MonoSnippet',
            parent=styles['Normal'],
            fontName='Courier',
            fontSize=7.5,
            leading=10,
            textColor=C_DARK
        ),
        'KpiVal': ParagraphStyle(
            'KpiVal',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=15,
            leading=18,
            textColor=C_PRIMARY,
            alignment=1
        ),
        'KpiLbl': ParagraphStyle(
            'KpiLbl',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=7.5,
            leading=10,
            textColor=C_MUTED,
            alignment=1
        )
    }
    styles.byName.update(custom_styles)
    return styles

# ==============================================================================
# 1. INVOICES TASK REPORT
# ==============================================================================
def build_invoices_pdf(filename="OmniFlow_Invoices_Task_Report.pdf"):
    class InvoicesCanvas(TaskNumberedCanvas):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, task_title="Invoices & Accounts Payable Intelligence", **kwargs)

    doc = SimpleDocTemplate(
        filename, pagesize=letter, leftMargin=36, rightMargin=36, topMargin=44, bottomMargin=44
    )
    styles = get_styles()
    story = []

    # Title Banner
    story.append(Paragraph("OmniFlow AI • Invoices & Accounts Payable Task Report", styles['TaskHeader']))
    story.append(Paragraph("Autonomous Multi-Model OCR, 3-Way ERP Reconciliation & Anti-Fraud Security Audit", styles['TaskSub']))
    story.append(HRFlowable(width="100%", thickness=1.5, color=C_PRIMARY, spaceBefore=0, spaceAfter=12))

    # KPI Strip
    kpi_data = [
        [
            Paragraph("<b>$47,385.43</b>", styles['KpiVal']),
            Paragraph("<b>99.4%</b>", styles['KpiVal']),
            Paragraph("<b>0.41s</b>", styles['KpiVal']),
            Paragraph("<b>1 Flagged</b>", styles['KpiVal'])
        ],
        [
            Paragraph("Total Invoiced Value", styles['KpiLbl']),
            Paragraph("Extraction Accuracy", styles['KpiLbl']),
            Paragraph("Avg Decision Latency", styles['KpiLbl']),
            Paragraph("Fraud Quarantined", styles['KpiLbl'])
        ]
    ]
    t_kpi = Table(kpi_data, colWidths=[135, 135, 135, 135])
    t_kpi.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_kpi)
    story.append(Spacer(1, 14))

    # Section 1: Invoices Ledger Table
    story.append(Paragraph("1. Accounts Payable Verification Ledger", styles['SectionH2']))
    ledger_rows = [
        [
            Paragraph("Invoice ID", styles['Th']),
            Paragraph("Vendor & Category", styles['Th']),
            Paragraph("Due Date", styles['Th']),
            Paragraph("Amount (USD)", styles['Th']),
            Paragraph("3-Way Match", styles['Th']),
            Paragraph("Risk Rating", styles['Th']),
            Paragraph("Confidence", styles['Th'])
        ],
        [
            Paragraph("<b>INV-2026-7740</b>", styles['TableCellBold']),
            Paragraph("Nexus Cloud Infrastructure LLC<br/><font color='#64748B'>GPU Compute & Fabric</font>", styles['TableCell']),
            Paragraph("2026-11-23", styles['TableCell']),
            Paragraph("<b>$21,850.00</b>", styles['TableCellBold']),
            Paragraph("PO Matched (PO-9920)", styles['BadgeSuccess']),
            Paragraph("Low Risk (Verified)", styles['BadgeSuccess']),
            Paragraph("99.2%", styles['TableCell'])
        ],
        [
            Paragraph("<b>INV-2026-8491</b>", styles['TableCellBold']),
            Paragraph("Apex Cloud Infrastructure Inc.<br/><font color='#64748B'>SaaS & Cloud Hosting</font>", styles['TableCell']),
            Paragraph("2026-11-14", styles['TableCell']),
            Paragraph("<b>$14,250.00</b>", styles['TableCellBold']),
            Paragraph("PO Matched (PO-8849)", styles['BadgeSuccess']),
            Paragraph("Low Risk", styles['BadgeSuccess']),
            Paragraph("98.7%", styles['TableCell'])
        ],
        [
            Paragraph("<b>INV-2026-3190</b>", styles['TableCellBold']),
            Paragraph("Starlight Global Logistics<br/><font color='#64748B'>Freight & Customs</font>", styles['TableCell']),
            Paragraph("2026-11-04", styles['TableCell']),
            Paragraph("<b>$3,820.50</b>", styles['TableCellBold']),
            Paragraph("PO Matched (PO-7192)", styles['BadgeSuccess']),
            Paragraph("Medium Risk Flag", styles['BadgeWarning']),
            Paragraph("94.2%", styles['TableCell'])
        ],
        [
            Paragraph("<b>INV-2026-1048</b>", styles['TableCellBold']),
            Paragraph("Vertex Modern Workspace<br/><font color='#64748B'>Office & Facilities</font>", styles['TableCell']),
            Paragraph("2026-11-23", styles['TableCell']),
            Paragraph("<b>$914.93</b>", styles['TableCellBold']),
            Paragraph("PO Discrepancy", styles['BadgeDanger']),
            Paragraph("Low Risk", styles['BadgeSuccess']),
            Paragraph("96.5%", styles['TableCell'])
        ],
        [
            Paragraph("<b>INV-2026-9042</b>", styles['TableCellBold']),
            Paragraph("Sentinel Cyber Defense Inc.<br/><font color='#64748B'>Enterprise Security SLA</font>", styles['TableCell']),
            Paragraph("2026-11-15", styles['TableCell']),
            Paragraph("<b>$6,550.00</b>", styles['TableCellBold']),
            Paragraph("PO Matched (PO-9042)", styles['BadgeSuccess']),
            Paragraph("Low Risk", styles['BadgeSuccess']),
            Paragraph("99.5%", styles['TableCell'])
        ]
    ]
    t_ledger = Table(ledger_rows, colWidths=[65, 140, 60, 75, 85, 75, 40])
    t_ledger.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_ledger)
    story.append(Spacer(1, 14))

    # Section 2: Detailed Line-Item Breakdown (Nexus Cloud H100 Cluster)
    story.append(Paragraph("2. Line-Item Deep Extraction: Flagship GPU Compute Node (INV-2026-7740)", styles['SectionH2']))
    line_items = [
        [
            Paragraph("Line Description", styles['Th']),
            Paragraph("Qty", styles['Th']),
            Paragraph("Unit Price", styles['Th']),
            Paragraph("Total (USD)", styles['Th']),
            Paragraph("GL Account Mapping", styles['Th'])
        ],
        [
            Paragraph("Dedicated NVIDIA HGX H100 8-GPU Node (720 hrs)", styles['TableCell']),
            Paragraph("720", styles['TableCell']),
            Paragraph("$22.50", styles['TableCell']),
            Paragraph("<b>$16,200.00</b>", styles['TableCellBold']),
            Paragraph("GL-6100 (Cloud Hosting & GPU)", styles['TableCell'])
        ],
        [
            Paragraph("NVLink Multi-Node Interconnect Fabric (400 Gbps)", styles['TableCell']),
            Paragraph("1", styles['TableCell']),
            Paragraph("$2,400.00", styles['TableCell']),
            Paragraph("<b>$2,400.00</b>", styles['TableCellBold']),
            Paragraph("GL-6100 (Cloud Hosting & GPU)", styles['TableCell'])
        ],
        [
            Paragraph("Distributed Ceph Object Storage Cluster (50 TB)", styles['TableCell']),
            Paragraph("50", styles['TableCell']),
            Paragraph("$35.00", styles['TableCell']),
            Paragraph("<b>$1,750.00</b>", styles['TableCellBold']),
            Paragraph("GL-6100 (Cloud Hosting & Storage)", styles['TableCell'])
        ],
        [
            Paragraph("24/7 Enterprise Tier-1 Support SLA & Private Direct Connect", styles['TableCell']),
            Paragraph("1", styles['TableCell']),
            Paragraph("$1,500.00", styles['TableCell']),
            Paragraph("<b>$1,500.00</b>", styles['TableCellBold']),
            Paragraph("GL-6110 (Technical Support)", styles['TableCell'])
        ],
        [
            Paragraph("<b>TOTAL BALANCE VERIFIED</b>", styles['TableCellBold']),
            Paragraph("-", styles['TableCell']),
            Paragraph("-", styles['TableCell']),
            Paragraph("<b>$21,850.00</b>", styles['TableCellBold']),
            Paragraph("<b>Tax: $0.00 (Exempt)</b>", styles['BadgeSuccess'])
        ]
    ]
    t_lines = Table(line_items, colWidths=[200, 35, 65, 80, 160])
    t_lines.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_DARK),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-2), [colors.white, C_BG_LIGHT]),
        ('BACKGROUND', (0,-1), (-1,-1), C_PRIMARY_LIGHT),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_lines)
    story.append(Spacer(1, 14))

    # Section 3: Anti-Fraud & Compliance Audit
    story.append(Paragraph("3. Autonomous Anti-Fraud Heuristics & Audit Trail", styles['SectionH2']))
    fraud_card = [
        [
            Paragraph("<b>Wire Fraud Defense Check:</b>", styles['TableCellBold']),
            Paragraph("Vendor bank account details cross-referenced against Master ERP record. 4 of 5 invoices passed zero-touch. 1 invoice (Starlight Global #INV-2026-3190) held for secondary voice verification due to routing number modification 3 days prior.", styles['TableCell'])
        ],
        [
            Paragraph("<b>3-Way Match Rule:</b>", styles['TableCellBold']),
            Paragraph("Automated validation of Purchase Order (PO), Receiving Report (Goods Receipt), and Vendor Tax Invoice. Discrepancy detected on Vertex Modern Supplies (#INV-2026-1048) for $105.20 unapproved cable trays—routed for manager exception sign-off.", styles['TableCell'])
        ],
        [
            Paragraph("<b>Deterministic Safety Bound:</b>", styles['TableCellBold']),
            Paragraph("All invoices extracted above 98% confidence threshold are scheduled for automated payment release via ERP batch connector. Any document scoring below 95% is automatically gated into Human-in-the-Loop review.", styles['TableCell'])
        ]
    ]
    t_fraud = Table(fraud_card, colWidths=[140, 400])
    t_fraud.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_fraud)

    doc.build(story, canvasmaker=InvoicesCanvas)
    print(f"Generated: {filename} ({os.path.getsize(filename)} bytes)")

# ==============================================================================
# 2. CUSTOMER EMAILS TASK REPORT
# ==============================================================================
def build_emails_pdf(filename="OmniFlow_Customer_Emails_Task_Report.pdf"):
    class EmailsCanvas(TaskNumberedCanvas):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, task_title="Customer Support & SLA Email Triage", **kwargs)

    doc = SimpleDocTemplate(
        filename, pagesize=letter, leftMargin=36, rightMargin=36, topMargin=44, bottomMargin=44
    )
    styles = get_styles()
    story = []

    story.append(Paragraph("OmniFlow AI • Customer Support & Email Triage Task Report", styles['TaskHeader']))
    story.append(Paragraph("Automated Sentiment Scoring, SLA Priority Classification & Resolution Generation", styles['TaskSub']))
    story.append(HRFlowable(width="100%", thickness=1.5, color=C_PRIMARY, spaceBefore=0, spaceAfter=12))

    # KPI Strip
    kpi_data = [
        [
            Paragraph("<b>5 Tickets</b>", styles['KpiVal']),
            Paragraph("<b>18s</b>", styles['KpiVal']),
            Paragraph("<b>-0.92 to +0.85</b>", styles['KpiVal']),
            Paragraph("<b>100%</b>", styles['KpiVal'])
        ],
        [
            Paragraph("Triaged in Session", styles['KpiLbl']),
            Paragraph("Median Draft Time", styles['KpiLbl']),
            Paragraph("Sentiment Dynamic Range", styles['KpiLbl']),
            Paragraph("SLA Compliance Rate", styles['KpiLbl'])
        ]
    ]
    t_kpi = Table(kpi_data, colWidths=[135, 135, 135, 135])
    t_kpi.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_kpi)
    story.append(Spacer(1, 14))

    # Section 1: Email Triage Queue Table
    story.append(Paragraph("1. Triaged Inbound Customer Tickets", styles['SectionH2']))
    triage_rows = [
        [
            Paragraph("Ticket ID", styles['Th']),
            Paragraph("Customer & Organization", styles['Th']),
            Paragraph("Intent Category", styles['Th']),
            Paragraph("Sentiment Score", styles['Th']),
            Paragraph("SLA Urgency", styles['Th']),
            Paragraph("Suggested Queue", styles['Th'])
        ],
        [
            Paragraph("<b>EML-601</b>", styles['TableCellBold']),
            Paragraph("Jonathan Sterling<br/><font color='#64748B'>Vantage Logistics LLC</font>", styles['TableCell']),
            Paragraph("Billing Dispute ($36k Duplicate)", styles['TableCell']),
            Paragraph("Frustrated (-0.92)", styles['BadgeDanger']),
            Paragraph("Critical (30m)", styles['BadgeDanger']),
            Paragraph("Tier-2 Billing Escalation", styles['TableCellBold'])
        ],
        [
            Paragraph("<b>EML-501</b>", styles['TableCellBold']),
            Paragraph("Marcus Vance<br/><font color='#64748B'>SolarSystems Corp</font>", styles['TableCell']),
            Paragraph("Duplicate Charge ($24k Debit)", styles['TableCell']),
            Paragraph("Frustrated (-0.78)", styles['BadgeDanger']),
            Paragraph("Critical (30m)", styles['BadgeDanger']),
            Paragraph("Tier-2 Billing Escalation", styles['TableCellBold'])
        ],
        [
            Paragraph("<b>EML-502</b>", styles['TableCellBold']),
            Paragraph("Sarah Jenkins<br/><font color='#64748B'>Apex FinTech Inc.</font>", styles['TableCell']),
            Paragraph("Inbound RFP (450 Seats)", styles['TableCell']),
            Paragraph("Delighted (+0.85)", styles['BadgeSuccess']),
            Paragraph("High (2h)", styles['BadgeWarning']),
            Paragraph("Strategic SDR Accounts", styles['TableCellBold'])
        ],
        [
            Paragraph("<b>EML-503</b>", styles['TableCellBold']),
            Paragraph("DevOps Telemetry<br/><font color='#64748B'>Frankfurt API Gateway</font>", styles['TableCell']),
            Paragraph("P1 Latency Degradation (>1.8s)", styles['TableCell']),
            Paragraph("Neutral (0.00)", styles['TableCell']),
            Paragraph("Critical (15m)", styles['BadgeDanger']),
            Paragraph("Infrastructure On-Call", styles['TableCellBold'])
        ],
        [
            Paragraph("<b>EML-504</b>", styles['TableCellBold']),
            Paragraph("Elena Rostova<br/><font color='#64748B'>Nordic Design Studio</font>", styles['TableCell']),
            Paragraph("GDPR DPA & SCC Clauses", styles['TableCell']),
            Paragraph("Neutral (+0.20)", styles['TableCell']),
            Paragraph("Medium (8h)", styles['BadgeSuccess']),
            Paragraph("Legal & Trust Office", styles['TableCellBold'])
        ]
    ]
    t_triage = Table(triage_rows, colWidths=[55, 125, 120, 80, 75, 85])
    t_triage.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_triage)
    story.append(Spacer(1, 14))

    # Section 2: Case Study Deep Dive: $36k Vantage Logistics Escalation
    story.append(Paragraph("2. Critical Resolution Deep Dive: Ticket EML-601 ($36,000 Dispute)", styles['SectionH2']))
    case_table = [
        [
            Paragraph("<b>Inbound Body:</b>", styles['TableCellBold']),
            Paragraph("<i>'We just discovered that our account was debited $36,000 twice on October 26th for invoice #INV-8820. This has severely impacted our operating cash flow and we require an immediate refund today or we will pause all service contracts.'</i>", styles['TableCell'])
        ],
        [
            Paragraph("<b>AI Diagnosis:</b>", styles['TableCellBold']),
            Paragraph("<b>Root Cause:</b> Merchant gateway retry error during scheduled annual renewal. Double debit confirmed in gateway logs (Ref: ARN-8820-DUP). Churn risk: High. Immediate intervention needed.", styles['TableCell'])
        ],
        [
            Paragraph("<b>Autonomous Auto-Reply:</b>", styles['TableCellBold']),
            Paragraph("<i>'Dear Jonathan, Please accept our apologies for this duplicate debit on invoice #INV-8820. An immediate refund of $36,000.00 has been initiated through our merchant gateway (Transaction Ref: #RF-994021). You will see the funds back in your corporate account within 1-2 business days. Furthermore, we have credited your account with $1,500 towards next month's platform fees and attached a complete root cause analysis (RCA).'</i>", styles['TableCell'])
        ],
        [
            Paragraph("<b>Automated Next Steps:</b>", styles['TableCellBold']),
            Paragraph("1. Initiated refund webhook to Stripe Enterprise.<br/>2. Updated CRM ticket status to 'Resolved - Pending Bank Clearing'.<br/>3. Dispatched high-priority Slack notification to Account Executive.", styles['TableCell'])
        ]
    ]
    t_case = Table(case_table, colWidths=[120, 420])
    t_case.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(t_case)

    doc.build(story, canvasmaker=EmailsCanvas)
    print(f"Generated: {filename} ({os.path.getsize(filename)} bytes)")

# ==============================================================================
# 3. LEGAL DOCUMENTS TASK REPORT
# ==============================================================================
def build_documents_pdf(filename="OmniFlow_Legal_Documents_Task_Report.pdf"):
    class DocsCanvas(TaskNumberedCanvas):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, task_title="Legal Documents & Contract Risk Redlining", **kwargs)

    doc = SimpleDocTemplate(
        filename, pagesize=letter, leftMargin=36, rightMargin=36, topMargin=44, bottomMargin=44
    )
    styles = get_styles()
    story = []

    story.append(Paragraph("OmniFlow AI • Legal Documents & Contract Redline Task Report", styles['TaskHeader']))
    story.append(Paragraph("Automated Clause Extraction, Uncapped Liability Detection & Counter-Proposal Drafting", styles['TaskSub']))
    story.append(HRFlowable(width="100%", thickness=1.5, color=C_PRIMARY, spaceBefore=0, spaceAfter=12))

    # KPI Strip
    kpi_data = [
        [
            Paragraph("<b>3 Contracts</b>", styles['KpiVal']),
            Paragraph("<b>66 Pages</b>", styles['KpiVal']),
            Paragraph("<b>2 Critical Flags</b>", styles['KpiVal']),
            Paragraph("<b>8.4 Mins</b>", styles['KpiVal'])
        ],
        [
            Paragraph("Audited in Batch", styles['KpiLbl']),
            Paragraph("Processed Volume", styles['KpiLbl']),
            Paragraph("Risk Clauses Intercepted", styles['KpiLbl']),
            Paragraph("Review Turnaround", styles['KpiLbl'])
        ]
    ]
    t_kpi = Table(kpi_data, colWidths=[135, 135, 135, 135])
    t_kpi.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_kpi)
    story.append(Spacer(1, 14))

    # Section 1: Contracts Compliance Overview
    story.append(Paragraph("1. Enterprise Contract Audit Portfolio", styles['SectionH2']))
    contracts_rows = [
        [
            Paragraph("Contract Name", styles['Th']),
            Paragraph("Type", styles['Th']),
            Paragraph("Pages", styles['Th']),
            Paragraph("Risk Score", styles['Th']),
            Paragraph("Compliance", styles['Th']),
            Paragraph("Key Finding", styles['Th'])
        ],
        [
            Paragraph("<b>Master Services Agreement (MSA)</b><br/>CloudScale Analytics", styles['TableCellBold']),
            Paragraph("Commercial MSA", styles['TableCell']),
            Paragraph("14", styles['TableCell']),
            Paragraph("72 / 100", styles['BadgeDanger']),
            Paragraph("82%", styles['TableCell']),
            Paragraph("Section 8.2 imposes unlimited liability for confidentiality breach; 90-day penalty cancel.", styles['TableCell'])
        ],
        [
            Paragraph("<b>Mutual NDA</b><br/>Horizon Robotics Inc.", styles['TableCellBold']),
            Paragraph("Bilateral NDA", styles['TableCell']),
            Paragraph("4", styles['TableCell']),
            Paragraph("12 / 100", styles['BadgeSuccess']),
            Paragraph("98%", styles['TableCell']),
            Paragraph("Standard 3-year survival clause; standard statutory carve-outs; safe to execute.", styles['TableCell'])
        ],
        [
            Paragraph("<b>SOC 2 Type II Assessment</b><br/>DataDive Analytics Inc.", styles['TableCellBold']),
            Paragraph("Security Audit", styles['TableCell']),
            Paragraph("48", styles['TableCell']),
            Paragraph("38 / 100", styles['BadgeWarning']),
            Paragraph("91%", styles['TableCell']),
            Paragraph("1 exception noted in Q2 disaster recovery failover testing. Corrected in Q3.", styles['TableCell'])
        ]
    ]
    t_contracts = Table(contracts_rows, colWidths=[130, 75, 35, 55, 55, 190])
    t_contracts.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_DARK),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_contracts)
    story.append(Spacer(1, 14))

    # Section 2: Flagship MSA Redline Analysis (CloudScale Analytics)
    story.append(Paragraph("2. Deep Clause Redline Analysis: CloudScale Analytics MSA", styles['SectionH2']))
    redline_rows = [
        [
            Paragraph("Section & Clause", styles['Th']),
            Paragraph("Extracted Contract Language", styles['Th']),
            Paragraph("Risk Rating", styles['Th']),
            Paragraph("OmniFlow AI Mitigation Counter-Proposal", styles['Th'])
        ],
        [
            Paragraph("<b>Section 8.2</b><br/>Limitation of Liability", styles['TableCellBold']),
            Paragraph("'Neither party shall limit liability for indirect, consequential, or punitive damages. Section 8.2 imposes unlimited liability for breach of confidentiality.'", styles['TableCell']),
            Paragraph("HIGH RISK", styles['BadgeDanger']),
            Paragraph("<b>Strike unlimited liability.</b> Counter-propose mutual liability cap equal to 12 months fees paid under applicable order form.", styles['TableCell'])
        ],
        [
            Paragraph("<b>Section 11.4</b><br/>Termination for Convenience", styles['TableCellBold']),
            Paragraph("'Customer may terminate only upon 90 days written notice; early termination fee equal to 50% remaining contract value applies.'", styles['TableCell']),
            Paragraph("WARNING", styles['BadgeWarning']),
            Paragraph("<b>Negotiate fee removal.</b> Propose standard 30-day notice with zero early termination fee penalty.", styles['TableCell'])
        ],
        [
            Paragraph("<b>Section 14.1</b><br/>Governing Law & Jurisdiction", styles['TableCellBold']),
            Paragraph("'State of Delaware, without regard to conflicts of law provisions. Venue in Wilmington, DE.'", styles['TableCell']),
            Paragraph("ACCEPTABLE", styles['BadgeSuccess']),
            Paragraph("<b>Conforms</b> to corporate standard template guidelines. No modification required.", styles['TableCell'])
        ],
        [
            Paragraph("<b>Section 6.3</b><br/>Intellectual Property Rights", styles['TableCellBold']),
            Paragraph("'Customer retains all right, title, and interest in Customer Data. Provider retains underlying platform IP.'", styles['TableCell']),
            Paragraph("SAFE", styles['BadgeSuccess']),
            Paragraph("<b>Clean ownership boundary</b> established. Sub-processor access governed by Exhibit B.", styles['TableCell'])
        ]
    ]
    t_redline = Table(redline_rows, colWidths=[90, 160, 60, 230])
    t_redline.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_redline)

    doc.build(story, canvasmaker=DocsCanvas)
    print(f"Generated: {filename} ({os.path.getsize(filename)} bytes)")

# ==============================================================================
# 4. RECRUITMENT TASK REPORT
# ==============================================================================
def build_recruitment_pdf(filename="OmniFlow_Recruitment_Task_Report.pdf"):
    class RecCanvas(TaskNumberedCanvas):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, task_title="Recruitment Screening & Talent Operations", **kwargs)

    doc = SimpleDocTemplate(
        filename, pagesize=letter, leftMargin=36, rightMargin=36, topMargin=44, bottomMargin=44
    )
    styles = get_styles()
    story = []

    story.append(Paragraph("OmniFlow AI • Recruitment & Talent Screening Task Report", styles['TaskHeader']))
    story.append(Paragraph("Autonomous Resume Parsing, Competency Verification & Automated Onboarding", styles['TaskSub']))
    story.append(HRFlowable(width="100%", thickness=1.5, color=C_PRIMARY, spaceBefore=0, spaceAfter=12))

    # KPI Strip
    kpi_data = [
        [
            Paragraph("<b>4 Candidates</b>", styles['KpiVal']),
            Paragraph("<b>94% Top Match</b>", styles['KpiVal']),
            Paragraph("<b>75% Onboarded</b>", styles['KpiVal']),
            Paragraph("<b>14 Days Saved</b>", styles['KpiVal'])
        ],
        [
            Paragraph("Evaluated for AI Role", styles['KpiLbl']),
            Paragraph("Staff AI Competency", styles['KpiLbl']),
            Paragraph("New Hire Pipeline", styles['KpiLbl']),
            Paragraph("Time-to-Hire Savings", styles['KpiLbl'])
        ]
    ]
    t_kpi = Table(kpi_data, colWidths=[135, 135, 135, 135])
    t_kpi.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_kpi)
    story.append(Spacer(1, 14))

    # Section 1: Candidate Evaluations Table
    story.append(Paragraph("1. Candidate Evaluation Ledger: Senior AI Full-Stack Engineer (JOB-101)", styles['SectionH2']))
    cand_rows = [
        [
            Paragraph("Candidate", styles['Th']),
            Paragraph("Current Role & Exp", styles['Th']),
            Paragraph("Education", styles['Th']),
            Paragraph("Match Score", styles['Th']),
            Paragraph("Core Strengths", styles['Th']),
            Paragraph("Hiring Stage", styles['Th'])
        ],
        [
            Paragraph("<b>Elena Rostova</b>", styles['TableCellBold']),
            Paragraph("Staff AI Platform Eng.<br/>8 Years Experience", styles['TableCell']),
            Paragraph("M.S. CS, Stanford", styles['TableCell']),
            Paragraph("<b>94%</b>", styles['BadgeSuccess']),
            Paragraph("Reduced GPU inference costs 38% via vLLM batching; 12k req/min RAG pipelines.", styles['TableCell']),
            Paragraph("Offer Extended", styles['BadgeSuccess'])
        ],
        [
            Paragraph("<b>Maya Lin</b>", styles['TableCellBold']),
            Paragraph("Staff Software Engineer<br/>7 Years Experience", styles['TableCell']),
            Paragraph("B.S. CS, UC Berkeley", styles['TableCell']),
            Paragraph("<b>94%</b>", styles['BadgeSuccess']),
            Paragraph("Multi-agent orchestration; reduced inference latency 42%; PyTorch + TypeScript.", styles['TableCell']),
            Paragraph("Offer Accepted", styles['BadgeSuccess'])
        ],
        [
            Paragraph("<b>David K. Reynolds</b>", styles['TableCellBold']),
            Paragraph("Senior Backend Dev<br/>5 Years Experience", styles['TableCell']),
            Paragraph("M.S. SE, UT Austin", styles['TableCell']),
            Paragraph("<b>78%</b>", styles['BadgeWarning']),
            Paragraph("High-throughput Kafka streaming & Go microservices. Limited GenAI background.", styles['TableCell']),
            Paragraph("Technical Screen", styles['TableCell'])
        ],
        [
            Paragraph("<b>Arthur Pendelton</b>", styles['TableCellBold']),
            Paragraph("Frontend Consultant<br/>3 Years Experience", styles['TableCell']),
            Paragraph("B.A. Design, NYU", styles['TableCell']),
            Paragraph("<b>48%</b>", styles['BadgeDanger']),
            Paragraph("Strong UI/UX design. Lacks distributed systems and Python/LLM pipeline experience.", styles['TableCell']),
            Paragraph("Auto-Reject Rec.", styles['BadgeDanger'])
        ]
    ]
    t_cand = Table(cand_rows, colWidths=[75, 95, 80, 50, 165, 75])
    t_cand.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_cand)
    story.append(Spacer(1, 14))

    # Section 2: Autonomous Onboarding Sequence (Maya Lin)
    story.append(Paragraph("2. Autonomous People Ops Onboarding Execution: Maya Lin (75% Complete)", styles['SectionH2']))
    onboard_rows = [
        [
            Paragraph("Step #", styles['Th']),
            Paragraph("Milestone Description", styles['Th']),
            Paragraph("Status", styles['Th']),
            Paragraph("Timestamp", styles['Th']),
            Paragraph("Integrated Enterprise System", styles['Th'])
        ],
        [
            Paragraph("Step 1", styles['TableCellBold']),
            Paragraph("Automated Background & Criminal Record Verification", styles['TableCell']),
            Paragraph("COMPLETED", styles['BadgeSuccess']),
            Paragraph("Oct 25, 14:00", styles['TableCell']),
            Paragraph("Checkr Enterprise API", styles['TableCell'])
        ],
        [
            Paragraph("Step 2", styles['TableCellBold']),
            Paragraph("DocuSign Offer Letter & Intellectual Property NDA", styles['TableCell']),
            Paragraph("COMPLETED", styles['BadgeSuccess']),
            Paragraph("Oct 26, 09:30", styles['TableCell']),
            Paragraph("DocuSign Webhook Listener", styles['TableCell'])
        ],
        [
            Paragraph("Step 3", styles['TableCellBold']),
            Paragraph("IT Account Provisioning (Okta, Google Workspace, GitHub Org)", styles['TableCell']),
            Paragraph("COMPLETED", styles['BadgeSuccess']),
            Paragraph("Oct 27, 11:15", styles['TableCell']),
            Paragraph("OmniFlow IT IAM Orchestrator", styles['TableCell'])
        ],
        [
            Paragraph("Step 4", styles['TableCellBold']),
            Paragraph("Engineering Hardware Dispatch (MacBook Pro M3 Max + 32\" 4K)", styles['TableCell']),
            Paragraph("IN TRANSIT", styles['BadgeWarning']),
            Paragraph("Tracking #UPS-8849", styles['TableCell']),
            Paragraph("FedEx / UPS Corporate API", styles['TableCell'])
        ],
        [
            Paragraph("Step 5", styles['TableCellBold']),
            Paragraph("Day 1 Welcome Schedule, Team Sync & Senior Buddy Match", styles['TableCell']),
            Paragraph("SCHEDULED", styles['TableCell']),
            Paragraph("Nov 03, 09:00 AM", styles['TableCell']),
            Paragraph("Google Calendar & Slack Bot", styles['TableCell'])
        ]
    ]
    t_onboard = Table(onboard_rows, colWidths=[40, 180, 70, 90, 160])
    t_onboard.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_DARK),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_onboard)

    doc.build(story, canvasmaker=RecCanvas)
    print(f"Generated: {filename} ({os.path.getsize(filename)} bytes)")

# ==============================================================================
# 5. FINANCE INTELLIGENCE TASK REPORT
# ==============================================================================
def build_finance_pdf(filename="OmniFlow_Finance_Intelligence_Task_Report.pdf"):
    class FinCanvas(TaskNumberedCanvas):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, task_title="Finance Operations & Anomaly Intelligence", **kwargs)

    doc = SimpleDocTemplate(
        filename, pagesize=letter, leftMargin=36, rightMargin=36, topMargin=44, bottomMargin=44
    )
    styles = get_styles()
    story = []

    story.append(Paragraph("OmniFlow AI • Finance Operations & Anomaly Intelligence Task Report", styles['TaskHeader']))
    story.append(Paragraph("Q3 Budget Variance Decomposition, Wire Fraud Interception & Expense Audits", styles['TaskSub']))
    story.append(HRFlowable(width="100%", thickness=1.5, color=C_PRIMARY, spaceBefore=0, spaceAfter=12))

    # KPI Strip
    kpi_data = [
        [
            Paragraph("<b>$1,420,500</b>", styles['KpiVal']),
            Paragraph("<b>+$170,500</b>", styles['KpiVal']),
            Paragraph("<b>$48,500</b>", styles['KpiVal']),
            Paragraph("<b>3 Flags</b>", styles['KpiVal'])
        ],
        [
            Paragraph("Q3 Operating Actuals", styles['KpiLbl']),
            Paragraph("Budget Variance (+13.6%)", styles['KpiLbl']),
            Paragraph("Fraud Wire Intercepted", styles['KpiLbl']),
            Paragraph("Detected Anomalies", styles['KpiLbl'])
        ]
    ]
    t_kpi = Table(kpi_data, colWidths=[135, 135, 135, 135])
    t_kpi.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_kpi)
    story.append(Spacer(1, 14))

    # Section 1: Departmental Budget Variances
    story.append(Paragraph("1. Departmental Operating Spend & Variance Breakdown", styles['SectionH2']))
    variance_rows = [
        [
            Paragraph("Operating Department", styles['Th']),
            Paragraph("Budget (USD)", styles['Th']),
            Paragraph("Actuals (USD)", styles['Th']),
            Paragraph("Variance ($)", styles['Th']),
            Paragraph("Variance (%)", styles['Th']),
            Paragraph("Primary Driver / Commentary", styles['Th'])
        ],
        [
            Paragraph("<b>Engineering & R&D</b>", styles['TableCellBold']),
            Paragraph("$620,000", styles['TableCell']),
            Paragraph("$785,000", styles['TableCell']),
            Paragraph("+$165,000", styles['BadgeDanger']),
            Paragraph("+26.6%", styles['BadgeDanger']),
            Paragraph("Unplanned GPU cluster burst compute during model fine-tuning; mitigations active.", styles['TableCell'])
        ],
        [
            Paragraph("<b>Marketing & Growth</b>", styles['TableCellBold']),
            Paragraph("$280,000", styles['TableCell']),
            Paragraph("$257,000", styles['TableCell']),
            Paragraph("-$23,000", styles['BadgeSuccess']),
            Paragraph("-8.2%", styles['BadgeSuccess']),
            Paragraph("Deferred European conference sponsorship to Q4; disciplined digital ads.", styles['TableCell'])
        ],
        [
            Paragraph("<b>Sales & RevOps</b>", styles['TableCellBold']),
            Paragraph("$190,000", styles['TableCell']),
            Paragraph("$204,000", styles['TableCell']),
            Paragraph("+$14,000", styles['BadgeWarning']),
            Paragraph("+7.4%", styles['BadgeWarning']),
            Paragraph("Incremental CRM and outbound sales intelligence seats for Q3 hires.", styles['TableCell'])
        ],
        [
            Paragraph("<b>General & Admin</b>", styles['TableCellBold']),
            Paragraph("$160,000", styles['TableCell']),
            Paragraph("$174,500", styles['TableCell']),
            Paragraph("+$14,500", styles['TableCell']),
            Paragraph("+9.1%", styles['TableCell']),
            Paragraph("External legal and accounting fees associated with annual SOC 2 renewal audit.", styles['TableCell'])
        ],
        [
            Paragraph("<b>CONSOLIDATED TOTAL</b>", styles['TableCellBold']),
            Paragraph("<b>$1,250,000</b>", styles['TableCellBold']),
            Paragraph("<b>$1,420,500</b>", styles['TableCellBold']),
            Paragraph("<b>+$170,500</b>", styles['BadgeDanger']),
            Paragraph("<b>+13.6%</b>", styles['BadgeDanger']),
            Paragraph("<b>Net unfavorable variance. GPU autoscale throttles deployed for Q4.</b>", styles['TableCellBold'])
        ]
    ]
    t_var = Table(variance_rows, colWidths=[105, 65, 65, 65, 60, 180])
    t_var.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-2), [colors.white, C_BG_LIGHT]),
        ('BACKGROUND', (0,-1), (-1,-1), C_PRIMARY_LIGHT),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_var)
    story.append(Spacer(1, 14))

    # Section 2: Anomaly Detection Audit
    story.append(Paragraph("2. Autonomous Anomaly Detection & Fraud Interceptions", styles['SectionH2']))
    anomaly_rows = [
        [
            Paragraph("Incident ID", styles['Th']),
            Paragraph("Anomaly Type", styles['Th']),
            Paragraph("Amount", styles['Th']),
            Paragraph("Severity", styles['Th']),
            Paragraph("Detection Description", styles['Th']),
            Paragraph("Automated Action Taken", styles['Th'])
        ],
        [
            Paragraph("<b>ANOM-102</b>", styles['TableCellBold']),
            Paragraph("Weekend High-Value Wire", styles['TableCell']),
            Paragraph("<b>$48,500.00</b>", styles['TableCellBold']),
            Paragraph("CRITICAL", styles['BadgeDanger']),
            Paragraph("Wire transfer triggered Sunday at 02:14 AM to vendor 'Skyward Media' whose routing info was changed 48h prior.", styles['TableCell']),
            Paragraph("<b>Payment Frozen.</b> Dual CFO hardware token sign-off required.", styles['BadgeDanger'])
        ],
        [
            Paragraph("<b>ANOM-101</b>", styles['TableCellBold']),
            Paragraph("Duplicate Meal Expense", styles['TableCell']),
            Paragraph("<b>$1,840.00</b>", styles['TableCellBold']),
            Paragraph("HIGH", styles['BadgeWarning']),
            Paragraph("Two employees submitted identical receipt photograph from Le Bernardin on October 18.", styles['TableCell']),
            Paragraph("<b>Auto-hold reimbursement;</b> clarification requested from managers.", styles['BadgeWarning'])
        ],
        [
            Paragraph("<b>ANOM-103</b>", styles['TableCellBold']),
            Paragraph("Ghost SaaS Subscription", styles['TableCell']),
            Paragraph("<b>$350.00/mo</b>", styles['TableCellBold']),
            Paragraph("MEDIUM", styles['TableCell']),
            Paragraph("Active recurring subscription to 'DesignPulse Pro' with 0 logins or API requests over past 6 months.", styles['TableCell']),
            Paragraph("<b>Triggered vendor cancellation</b> sequence to reclaim $4,200/yr.", styles['BadgeSuccess'])
        ]
    ]
    t_anom = Table(anomaly_rows, colWidths=[55, 95, 65, 55, 140, 130])
    t_anom.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_DARK),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_anom)

    doc.build(story, canvasmaker=FinCanvas)
    print(f"Generated: {filename} ({os.path.getsize(filename)} bytes)")

# ==============================================================================
# 6. IT OPERATIONS TASK REPORT
# ==============================================================================
def build_itops_pdf(filename="OmniFlow_IT_Operations_Task_Report.pdf"):
    class ITOpsCanvas(TaskNumberedCanvas):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, task_title="IT Operations & Autonomous Self-Healing Mesh", **kwargs)

    doc = SimpleDocTemplate(
        filename, pagesize=letter, leftMargin=36, rightMargin=36, topMargin=44, bottomMargin=44
    )
    styles = get_styles()
    story = []

    story.append(Paragraph("OmniFlow AI • IT Operations & Autonomous Self-Healing Task Report", styles['TaskHeader']))
    story.append(Paragraph("Cluster Disk Pressure Remediation, Biometric MFA Synchronization & Zero-Downtime SSL", styles['TaskSub']))
    story.append(HRFlowable(width="100%", thickness=1.5, color=C_PRIMARY, spaceBefore=0, spaceAfter=12))

    # KPI Strip
    kpi_data = [
        [
            Paragraph("<b>3 Incidents</b>", styles['KpiVal']),
            Paragraph("<b>42 Seconds</b>", styles['KpiVal']),
            Paragraph("<b>14.8 GB</b>", styles['KpiVal']),
            Paragraph("<b>99.98%</b>", styles['KpiVal'])
        ],
        [
            Paragraph("Auto-Healed Today", styles['KpiLbl']),
            Paragraph("Median MTTR", styles['KpiLbl']),
            Paragraph("Memory Reclaimed", styles['KpiLbl']),
            Paragraph("System Uptime SLA", styles['KpiLbl'])
        ]
    ]
    t_kpi = Table(kpi_data, colWidths=[135, 135, 135, 135])
    t_kpi.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), C_BG_LIGHT),
        ('BOX', (0,0), (-1,-1), 1, C_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_kpi)
    story.append(Spacer(1, 14))

    # Section 1: Incident Remediation Log
    story.append(Paragraph("1. Incident Remediation & Telemetry Log", styles['SectionH2']))
    inc_rows = [
        [
            Paragraph("Incident ID", styles['Th']),
            Paragraph("Service & Node", styles['Th']),
            Paragraph("Severity", styles['Th']),
            Paragraph("Status", styles['Th']),
            Paragraph("Assigned Agent", styles['Th']),
            Paragraph("Remediation Actions Taken", styles['Th'])
        ],
        [
            Paragraph("<b>INC-8821</b>", styles['TableCellBold']),
            Paragraph("k8s-worker-fra-04<br/>(Frankfurt Node)", styles['TableCell']),
            Paragraph("P2 - High", styles['BadgeWarning']),
            Paragraph("AUTO-HEALED", styles['BadgeSuccess']),
            Paragraph("K8s Disk Self-Healing Agent", styles['TableCellBold']),
            Paragraph("Disk reached 93.4%. Triggered log rotation, pruned dead Docker containers, restored utilization to 34.2%.", styles['TableCell'])
        ],
        [
            Paragraph("<b>INC-8824</b>", styles['TableCellBold']),
            Paragraph("Okta Identity Provider<br/>(User Access)", styles['TableCell']),
            Paragraph("P3 - Medium", styles['BadgeWarning']),
            Paragraph("RESOLVED (42s)", styles['BadgeSuccess']),
            Paragraph("Identity Automation Bot", styles['TableCellBold']),
            Paragraph("MFA token desync for employee. Authenticated via Slack biometric ping; generated temporary TOTP bypass.", styles['TableCell'])
        ],
        [
            Paragraph("<b>INC-8829</b>", styles['TableCellBold']),
            Paragraph("AWS IAM Security<br/>(Dataset Ingestion)", styles['TableCell']),
            Paragraph("P4 - Low", styles['TableCell']),
            Paragraph("PENDING SIGN-OFF", styles['TableCell']),
            Paragraph("Access Provisioning Bot", styles['TableCellBold']),
            Paragraph("Contractor requested S3 read-only access. Auto-generated least-privilege 24-hr scoped IAM policy.", styles['TableCell'])
        ]
    ]
    t_inc = Table(inc_rows, colWidths=[55, 95, 55, 65, 105, 165])
    t_inc.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_PRIMARY),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_inc)
    story.append(Spacer(1, 14))

    # Section 2: Mission-Critical Runbook Execution Logs
    story.append(Paragraph("2. Zero-Touch Runbook Automation Console", styles['SectionH2']))
    rb_rows = [
        [
            Paragraph("Runbook Name", styles['Th']),
            Paragraph("Target Subsystem", styles['Th']),
            Paragraph("Est. Runtime", styles['Th']),
            Paragraph("Risk", styles['Th']),
            Paragraph("Execution Telemetry & Terminal Output", styles['Th'])
        ],
        [
            Paragraph("<b>Emergency Redis Cache Flush</b><br/>(rb-1)", styles['TableCellBold']),
            Paragraph("redis-cluster-prod", styles['TableCell']),
            Paragraph("12 seconds", styles['TableCell']),
            Paragraph("Low", styles['BadgeSuccess']),
            Paragraph("Connected to leader 10.0.4.12; executed CLIENT PAUSE 5000; async flush volatile shards; <b>14.8 GB freed;</b> fragment ratio reset to 1.04; probes green.", styles['TableCell'])
        ],
        [
            Paragraph("<b>Let's Encrypt Wildcard Renewal</b><br/>(rb-2)", styles['TableCellBold']),
            Paragraph("*.api.omniflow.internal", styles['TableCell']),
            Paragraph("18 seconds", styles['TableCell']),
            Paragraph("Low", styles['BadgeSuccess']),
            Paragraph("DNS-01 ACME challenge verified via Cloudflare; 90-day cert bundle signed; zero-downtime Envoy TLS reload; cert valid Jan 2027.", styles['TableCell'])
        ],
        [
            Paragraph("<b>Employee Offboarding Sequence</b><br/>(rb-3)", styles['TableCellBold']),
            Paragraph("Identity & SaaS Mesh", styles['TableCell']),
            Paragraph("8 seconds", styles['TableCell']),
            Paragraph("High (Irrev.)", styles['BadgeDanger']),
            Paragraph("BambooHR webhook received; suspended Okta; revoked Google OAuth; removed from 14 GitHub repos; revoked WireGuard VPN #WG-8841.", styles['TableCell'])
        ]
    ]
    t_rb = Table(rb_rows, colWidths=[120, 85, 55, 45, 235])
    t_rb.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), C_DARK),
        ('GRID', (0,0), (-1,-1), 0.5, C_BORDER),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, C_BG_LIGHT]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_rb)

    doc.build(story, canvasmaker=ITOpsCanvas)
    print(f"Generated: {filename} ({os.path.getsize(filename)} bytes)")

# ==============================================================================
# MAIN RUNNER: GENERATE ALL INDIVIDUAL TASK REPORTS
# ==============================================================================
def main():
    print("=" * 60)
    print("Generating Individual Task Reports for OmniFlow AI...")
    print("=" * 60)

    task_files = [
        ("OmniFlow_Invoices_Task_Report.pdf", build_invoices_pdf, "datasets/invoices/"),
        ("OmniFlow_Customer_Emails_Task_Report.pdf", build_emails_pdf, "datasets/customer_support/"),
        ("OmniFlow_Legal_Documents_Task_Report.pdf", build_documents_pdf, "datasets/contracts_legal/"),
        ("OmniFlow_Recruitment_Task_Report.pdf", build_recruitment_pdf, "datasets/recruitment/"),
        ("OmniFlow_Finance_Intelligence_Task_Report.pdf", build_finance_pdf, "datasets/finance/"),
        ("OmniFlow_IT_Operations_Task_Report.pdf", build_itops_pdf, "datasets/itops/")
    ]

    for fname, builder, target_dir in task_files:
        builder(fname)
        # Also copy into datasets/ and specific department folder
        shutil.copy(fname, os.path.join("datasets", fname))
        if os.path.exists(target_dir):
            shutil.copy(fname, os.path.join(target_dir, fname))

    print("=" * 60)
    print("All 6 Individual Task PDFs successfully generated and synchronized!")
    print("=" * 60)

if __name__ == "__main__":
    main()
