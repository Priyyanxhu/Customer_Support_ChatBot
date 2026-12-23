import os
import io
import win32com.client
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

# =============================================================================
# EXECUTIVE COLOR PALETTE
# =============================================================================
C_NAVY_DARK   = RGBColor(15, 23, 42)      # #0F172A - Deep slate for titles
C_SLATE_800   = RGBColor(30, 41, 59)      # #1E293B
C_SLATE_700   = RGBColor(51, 65, 85)      # #334155 - Body text
C_MUTED       = RGBColor(100, 116, 139)   # #64748B - Secondary / badges
C_INDIGO      = RGBColor(79, 70, 229)     # #4F46E5 - Brand primary
C_INDIGO_DARK = RGBColor(67, 56, 202)     # #4338CA
C_INDIGO_BG   = RGBColor(238, 242, 255)   # #EEF2FF
C_INDIGO_BD   = RGBColor(199, 210, 254)   # #C7D2FE
C_EMERALD     = RGBColor(5, 150, 105)     # #059669
C_EMERALD_BG  = RGBColor(236, 253, 245)   # #ECFDF5
C_EMERALD_BD  = RGBColor(167, 243, 208)   # #A7F3D0
C_AMBER       = RGBColor(217, 119, 6)     # #D97706
C_AMBER_DARK  = RGBColor(180, 83, 9)      # #B45309
C_AMBER_BG    = RGBColor(255, 251, 235)   # #FFFBEB
C_AMBER_BD    = RGBColor(253, 230, 138)   # #FDE68A
C_CARD_BG     = RGBColor(248, 250, 252)   # #F8FAFC
C_BORDER      = RGBColor(226, 232, 240)   # #E2E8F0
C_WHITE       = RGBColor(255, 255, 255)

def clear_shape_text(shape):
    if shape.has_text_frame:
        shape.text_frame.clear()

def add_card(slide, left, top, width, height, bg_color=C_CARD_BG, border_color=C_BORDER, border_width=1):
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    card.fill.solid()
    card.fill.fore_color.rgb = bg_color
    if border_color:
        card.line.color.rgb = border_color
        card.line.width = Pt(border_width)
    else:
        card.line.fill.background()
    return card

def add_bullet_with_bold_lead(tf, bold_txt, norm_txt, font_size=11, space_after=4, bullet_char="• "):
    p = tf.add_paragraph()
    p.space_after = Pt(space_after)
    
    r1 = p.add_run()
    r1.text = f"{bullet_char}{bold_txt} "
    r1.font.bold = True
    r1.font.size = Pt(font_size)
    r1.font.color.rgb = C_SLATE_800
    
    r2 = p.add_run()
    r2.text = norm_txt
    r2.font.bold = False
    r2.font.size = Pt(font_size)
    r2.font.color.rgb = C_SLATE_700

def set_slide_title(slide, title_text):
    for s in slide.shapes:
        if s.name == 'Title 17' and s.has_text_frame:
            tf = s.text_frame
            tf.clear()
            p = tf.paragraphs[0]
            p.text = title_text
            p.font.size = Pt(28)
            p.font.bold = True
            p.font.color.rgb = C_NAVY_DARK
            p.alignment = PP_ALIGN.CENTER
            return s
    txBox = slide.shapes.add_textbox(Inches(0.9), Inches(1.22), Inches(11.5), Inches(0.65))
    txBox.name = 'Title 17'
    tf = txBox.text_frame
    p = tf.paragraphs[0]
    p.text = title_text
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_DARK
    p.alignment = PP_ALIGN.CENTER
    return txBox

def create_presentation():
    diag_dir = r'd:\Customer _Support _ChatBot\assets\presentation_diagrams'
    os.makedirs(diag_dir, exist_ok=True)
    arch_diag_path = os.path.join(diag_dir, 'system_architecture_diagram.png')
    pipe_diag_path = os.path.join(diag_dir, 'workflow_pipeline_diagram.png')
    
    if not (os.path.exists(arch_diag_path) and os.path.exists(pipe_diag_path)):
        import generate_diagrams
        generate_diagrams.draw_system_architecture(arch_diag_path)
        generate_diagrams.draw_workflow_pipeline(pipe_diag_path)

    template_path = r'D:\Presentation TEMPLATE.pptx'
    prs = Presentation(template_path)

    slide2_ref = prs.slides[1]
    ugi_blob = [s for s in slide2_ref.shapes if s.name == 'Content Placeholder 4'][0].image.blob
    aktu_blob = [s for s in slide2_ref.shapes if s.name == 'Picture 20'][0].image.blob

    # =========================================================================
    # SLIDE 1: TITLE SLIDE
    # =========================================================================
    slide1 = prs.slides[0]
    for s in slide1.shapes:
        if s.name == 'Subtitle 7' and s.has_text_frame:
            tf = s.text_frame
            tf.clear()
            
            p0 = tf.paragraphs[0]
            p0.text = "Summer Training Presentation"
            p0.font.size = Pt(36)
            p0.font.bold = True
            p0.font.color.rgb = C_NAVY_DARK
            p0.alignment = PP_ALIGN.CENTER
            p0.space_after = Pt(6)
            
            p1 = tf.add_paragraph()
            p1.text = "OmniFlow AI"
            p1.font.size = Pt(46)
            p1.font.bold = True
            p1.font.color.rgb = C_INDIGO
            p1.alignment = PP_ALIGN.CENTER
            p1.space_after = Pt(4)
            
            p2 = tf.add_paragraph()
            p2.text = "Autonomous Multi-Agent Enterprise Operations Platform"
            p2.font.size = Pt(20)
            p2.font.bold = True
            p2.font.color.rgb = C_SLATE_700
            p2.alignment = PP_ALIGN.CENTER
            p2.space_after = Pt(4)

            p3 = tf.add_paragraph()
            p3.text = "Unified AP Invoices • Email Support Triage • Legal Contract Intel • Expense Anomalies • IT Ops"
            p3.font.size = Pt(13)
            p3.font.color.rgb = C_MUTED
            p3.alignment = PP_ALIGN.CENTER

        elif s.name == 'Rectangle 2' and s.has_text_frame:
            tf = s.text_frame
            tf.clear()
            p = tf.paragraphs[0]
            p.text = "Presented By:"
            p.font.size = Pt(13)
            p.font.bold = True
            p.font.color.rgb = C_MUTED
            p.space_after = Pt(3)
            
            p1 = tf.add_paragraph()
            p1.text = "Priyanshu Pandey"
            p1.font.size = Pt(19)
            p1.font.bold = True
            p1.font.color.rgb = C_INDIGO
            p1.space_after = Pt(3)
            
            p2 = tf.add_paragraph()
            p2.text = "B.Tech — Computer Science & Engineering"
            p2.font.size = Pt(13)
            p2.font.color.rgb = C_SLATE_700
            p2.space_after = Pt(2)
            
            p3 = tf.add_paragraph()
            p3.text = "United Group of Institutions, Greater Noida"
            p3.font.size = Pt(12)
            p3.font.color.rgb = C_MUTED

        elif s.name == 'Rectangle 3' and s.has_text_frame:
            tf = s.text_frame
            tf.clear()
            p = tf.paragraphs[0]
            p.text = "Academic Credentials:"
            p.font.size = Pt(13)
            p.font.bold = True
            p.font.color.rgb = C_MUTED
            p.space_after = Pt(3)
            
            p1 = tf.add_paragraph()
            p1.text = "AKTU Roll No: [Roll Number]"
            p1.font.size = Pt(19)
            p1.font.bold = True
            p1.font.color.rgb = C_INDIGO
            p1.space_after = Pt(3)
            
            p2 = tf.add_paragraph()
            p2.text = "Affiliated to Dr. A.P.J. Abdul Kalam Tech. Univ."
            p2.font.size = Pt(13)
            p2.font.color.rgb = C_SLATE_700
            p2.space_after = Pt(2)
            
            p3 = tf.add_paragraph()
            p3.text = "Academic Session: 2025 – 2026"
            p3.font.size = Pt(12)
            p3.font.color.rgb = C_MUTED

    # =========================================================================
    # SLIDE 2: OUTLINE
    # =========================================================================
    slide2 = prs.slides[1]
    set_slide_title(slide2, "Presentation Outline")
    for s in slide2.shapes:
        if s.name in ['Title 1', 'Content Placeholder 18']:
            clear_shape_text(s)

    agenda_items = [
        ("01", "Introduction & Motivation", "Enterprise operational tax, siloed SaaS tools, latency bottlenecks, and the OmniFlow vision."),
        ("02", "Project Objectives & Scope", "Core functional goals, sub-second latency targets, 99%+ OCR accuracy, and private edge execution."),
        ("03", "System Architecture & Mesh", "Multi-agent operations mesh, 4-tier design, dual OCR pipeline, and private VPC security (Diagram)."),
        ("04", "Verification Pipeline Flow", "End-to-end processing pipeline, 3-way reconciliation, and Human-in-the-Loop approval gate (Diagram)."),
        ("05", "Implementation & Modules", "6 production modules (AP Invoices, Support Triage, Legal Intel, Finance, HR, IT Ops) & Copilot."),
        ("06", "Results, ROI & References", "Empirical performance (99.4% accuracy, 0.4s response), $82k/mo cost savings, and academic citations.")
    ]

    start_x = Inches(0.9)
    start_y = Inches(2.05)
    card_w = Inches(3.68)
    card_h = Inches(2.15)
    gap_x = Inches(0.25)
    gap_y = Inches(0.25)

    for idx, (num, title, desc) in enumerate(agenda_items):
        r = idx // 3
        c = idx % 3
        cx = start_x + c * (card_w + gap_x)
        cy = start_y + r * (card_h + gap_y)
        
        card = add_card(slide2, cx, cy, card_w, card_h, C_CARD_BG, C_BORDER, 1.2)
        tf = card.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.22)
        tf.margin_right = Inches(0.22)
        tf.margin_top = Inches(0.18)
        tf.margin_bottom = Inches(0.18)
        
        p0 = tf.paragraphs[0]
        p0.text = f"SECTION {num}"
        p0.font.size = Pt(11)
        p0.font.bold = True
        p0.font.color.rgb = C_INDIGO
        p0.space_after = Pt(3)
        
        p1 = tf.add_paragraph()
        p1.text = title
        p1.font.size = Pt(15)
        p1.font.bold = True
        p1.font.color.rgb = C_NAVY_DARK
        p1.space_after = Pt(6)
        
        p2 = tf.add_paragraph()
        p2.text = desc
        p2.font.size = Pt(11.5)
        p2.font.color.rgb = C_SLATE_700

    # =========================================================================
    # SLIDE 3: INTRODUCTION
    # =========================================================================
    slide3 = prs.slides[2]
    set_slide_title(slide3, "Introduction: Problem vs. Solution")
    for s in slide3.shapes:
        if s.name in ['Title 1', 'Content Placeholder 18']:
            clear_shape_text(s)

    card_prob = add_card(slide3, Inches(0.9), Inches(1.95), Inches(5.65), Inches(4.1), C_AMBER_BG, C_AMBER_BD, 1.5)
    tf_p = card_prob.text_frame
    tf_p.word_wrap = True
    tf_p.margin_left = Inches(0.25)
    tf_p.margin_right = Inches(0.25)
    tf_p.margin_top = Inches(0.22)
    
    p = tf_p.paragraphs[0]
    p.text = "THE PROBLEM: The Invisible Enterprise Tax"
    p.font.size = Pt(15.5)
    p.font.bold = True
    p.font.color.rgb = C_AMBER_DARK
    p.space_after = Pt(8)

    prob_bullets = [
        ("Disjointed SaaS Silos:", "Enterprises operate across 20+ disconnected systems (Salesforce, NetSuite, Zendesk, Jira) with no cross-app intelligence layer."),
        ("Crushing Manual Workload:", "Knowledge workers spend 40%+ of their day reading PDFs, re-typing data, verifying purchase orders, and drafting routine emails."),
        ("Slow Latency & High Costs:", "Customer support response averages 4 hours; manual invoice review costs $14.20/invoice with error rates up to 3.8%."),
        ("Unchecked Contract Exposure:", "Uncapped liability and strict indemnity clauses slip past overburdened internal teams without redlining.")
    ]
    for bold_txt, norm_txt in prob_bullets:
        add_bullet_with_bold_lead(tf_p, bold_txt, norm_txt, font_size=11.5, space_after=6)

    card_sol = add_card(slide3, Inches(6.8), Inches(1.95), Inches(5.65), Inches(4.1), C_INDIGO_BG, C_INDIGO_BD, 1.5)
    tf_s = card_sol.text_frame
    tf_s.word_wrap = True
    tf_s.margin_left = Inches(0.25)
    tf_s.margin_right = Inches(0.25)
    tf_s.margin_top = Inches(0.22)
    
    p = tf_s.paragraphs[0]
    p.text = "THE SOLUTION: OmniFlow Autonomous AI Mesh"
    p.font.size = Pt(15.5)
    p.font.bold = True
    p.font.color.rgb = C_INDIGO_DARK
    p.space_after = Pt(8)

    sol_bullets = [
        ("Autonomous Specialist Mesh:", "Replaces repetitive manual workflows across Finance, Support, Legal, HR, and IT with cooperative AI agents."),
        ("Sub-Second Response Latency:", "Instant OCR extraction and contextual response drafting in 0.4s—slashing customer wait times by over 99%."),
        ("100% Client-Side Privacy:", "Tesseract.js WASM and PDF.js execute completely in-browser—confidential corporate data never leaves the host."),
        ("Human-in-the-Loop (HITL):", "Automated 3-way reconciliation and risk scoring with 1-click human verification gates for complete audit compliance.")
    ]
    for bold_txt, norm_txt in sol_bullets:
        add_bullet_with_bold_lead(tf_s, bold_txt, norm_txt, font_size=11.5, space_after=6)

    bottom_pills = [
        ("88% Cost Reduction", C_EMERALD_BG, C_EMERALD),
        ("0.4s Instant Latency", C_INDIGO_BG, C_INDIGO),
        ("99.4% Extraction Accuracy", C_CARD_BG, C_NAVY_DARK),
        ("100% Zero-Data Retention", C_CARD_BG, C_SLATE_700)
    ]
    pill_w = Inches(2.7)
    pill_h = Inches(0.65)
    pill_y = Inches(6.2)
    for idx, (label, bg, fg) in enumerate(bottom_pills):
        px = Inches(0.9) + idx * (pill_w + Inches(0.25))
        pill = add_card(slide3, px, pill_y, pill_w, pill_h, bg, fg, 1)
        ptf = pill.text_frame
        ptf.margin_top = Inches(0.12)
        pp = ptf.paragraphs[0]
        pp.text = label
        pp.font.size = Pt(12)
        pp.font.bold = True
        pp.font.color.rgb = fg
        pp.alignment = PP_ALIGN.CENTER

    # =========================================================================
    # SLIDE 4: OBJECTIVES
    # =========================================================================
    slide4 = prs.slides[3]
    set_slide_title(slide4, "Project Objectives & Scope")
    for s in slide4.shapes:
        if s.name in ['Title 1', 'Content Placeholder 18']:
            clear_shape_text(s)

    top_banner = add_card(slide4, Inches(0.9), Inches(1.95), Inches(11.55), Inches(0.85), C_INDIGO_BG, C_INDIGO_BD, 1.2)
    tbf = top_banner.text_frame
    tbf.word_wrap = True
    tbf.margin_left = Inches(0.22)
    tbf.margin_top = Inches(0.1)
    p = tbf.paragraphs[0]
    p.text = "CORE OBJECTIVE: Autonomous Enterprise Operations at Scale"
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = C_INDIGO
    p.space_after = Pt(2)
    p2 = tbf.add_paragraph()
    p2.text = "Design, develop, and benchmark an end-to-end multi-agent operational platform that reduces human operational workloads by 80%+, maintains 99%+ field extraction accuracy, and preserves enterprise privacy."
    p2.font.size = Pt(11)
    p2.font.color.rgb = C_SLATE_700

    obj_cards = [
        ("1. Automated Accounts Payable (AP)", C_EMERALD, [
            ("Client OCR Extraction:", "Ingest vector PDFs and scanned image invoices using PDF.js and Tesseract.js WASM."),
            ("Token-Level Semantic Parsing:", "Extract vendor names, tax IDs, invoice dates, PO numbers, and itemized line items."),
            ("3-Way PO Reconciliation:", "Automate cross-matching (Invoice vs. PO vs. Delivery Slips) with discrepancy alerts.")
        ]),
        ("2. Intelligent Customer Support & Email Triage", C_INDIGO, [
            ("Intent & Sentiment Scoring:", "Calculate customer sentiment polarity (-1.0 to +1.0) and identify underlying business intent."),
            ("SLA Priority Routing:", "Dynamically dispatch tickets into Tier-1, Tier-2, or Executive queues based on urgency."),
            ("Context-Aware Auto-Replies:", "Generate executive drafted replies with 1-click tone customization (Direct, Empathic, Executive).")
        ]),
        ("3. Legal Contract Redlining & Risk Scoring", C_AMBER_DARK, [
            ("Automated Risk Scoring:", "Compute comprehensive contract risk scores (0 to 100) across MSAs, NDAs, and SLAs."),
            ("High-Risk Clause Detection:", "Flag dangerous uncapped liability, one-sided indemnity, and confidentiality covenants."),
            ("Instant Counter-Proposals:", "Synthesize legally sound counter-proposal redline clauses for counsel sign-off.")
        ]),
        ("4. Corporate Finance, HR & IT Self-Healing", C_SLATE_800, [
            ("Expense Anomaly Auditing:", "Detect weekend expense spikes, duplicate vendor receipts, and budget variance violations."),
            ("Resume Skill-Gap Ranking:", "Parse candidate CVs, compute match scores against job specs, and synthesize interview questions."),
            ("IT Incident Self-Healing:", "Parse server error logs and trigger automated runbook remediation scripts to slash MTTR.")
        ])
    ]

    card_w = Inches(5.65)
    card_h = Inches(1.9)
    for idx, (title, color, items) in enumerate(obj_cards):
        r = idx // 2
        c = idx % 2
        cx = Inches(0.9) + c * (card_w + Inches(0.25))
        cy = Inches(2.95) + r * (card_h + Inches(0.2))
        
        crd = add_card(slide4, cx, cy, card_w, card_h, C_CARD_BG, C_BORDER, 1.2)
        tf = crd.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.2)
        tf.margin_right = Inches(0.2)
        tf.margin_top = Inches(0.15)
        
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = color
        p.space_after = Pt(4)
        
        for head, body in items:
            add_bullet_with_bold_lead(tf, head, body, font_size=10.5, space_after=2)

    # =========================================================================
    # SLIDE 5: METHODOLOGY - SYSTEM ARCHITECTURE (WITH FULL-CANVAS DIAGRAM)
    # =========================================================================
    slide5 = prs.slides[4]
    set_slide_title(slide5, "Methodology: System Architecture & Operations Mesh")
    for s in slide5.shapes:
        if s.name in ['Title 1', 'Content Placeholder 18']:
            clear_shape_text(s)

    slide5.shapes.add_picture(arch_diag_path, Inches(0.85), Inches(1.9), Inches(11.65), Inches(5.05))

    # =========================================================================
    # SLIDE 6: METHODOLOGY - PROCESSING & VERIFICATION PIPELINE DIAGRAM
    # =========================================================================
    slide6 = prs.slides[5]
    set_slide_title(slide6, "Methodology: End-to-End Processing & Verification Pipeline")
    for s in slide6.shapes:
        if s.name in ['Title 1', 'Content Placeholder 18']:
            clear_shape_text(s)

    slide6.shapes.add_picture(pipe_diag_path, Inches(0.85), Inches(1.9), Inches(11.65), Inches(5.05))

    # =========================================================================
    # SLIDE 7: TECHNICAL IMPLEMENTATION & PRODUCTION MODULES (CLONED SLIDE)
    # =========================================================================
    layout_s6 = prs.slides[5].slide_layout
    slide7 = prs.slides.add_slide(layout_s6)
    for s in list(slide7.shapes):
        if s.has_text_frame:
            clear_shape_text(s)

    # Add UGI logo
    slide7.shapes.add_picture(io.BytesIO(ugi_blob), Inches(0.315), Inches(0.324), Inches(2.5), Inches(0.8))
    # Add AKTU logo
    slide7.shapes.add_picture(io.BytesIO(aktu_blob), Inches(11.78), Inches(0.15), Inches(1.5), Inches(0.97))
    # Add line divider
    line = slide7.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(1.21), Inches(13.33), Inches(0.02))
    line.fill.solid()
    line.fill.fore_color.rgb = C_NAVY_DARK
    line.line.fill.background()

    set_slide_title(slide7, "Implementation: Production Modules & Tech Stack")

    # Top Tech Stack Strip
    stack_card = add_card(slide7, Inches(0.9), Inches(1.95), Inches(11.55), Inches(0.85), C_CARD_BG, C_BORDER, 1.2)
    stf = stack_card.text_frame
    stf.word_wrap = True
    stf.margin_left = Inches(0.22)
    stf.margin_top = Inches(0.1)
    p = stf.paragraphs[0]
    p.text = "TECHNOLOGY STACK & INTEGRATION ARCHITECTURE"
    p.font.size = Pt(11.5)
    p.font.bold = True
    p.font.color.rgb = C_INDIGO
    p.space_after = Pt(2)
    
    p2 = stf.add_paragraph()
    p2.text = "• Frontend: Vanilla JavaScript (ES6+ Modules), HTML5, Custom CSS Design System (Glassmorphism, Dual Themes)\n• Backend: Node.js HTTP Server, Python 3 ReportLab PDF Engine, JSON/CSV Benchmark Datastores\n• Client Engines: PDF.js (Vector PDFs), Tesseract.js (WASM OCR), Web Audio API (Synthesized Audio Cues)"
    p2.font.size = Pt(10)
    p2.font.color.rgb = C_SLATE_700

    modules = [
        ("01. Accounts Payable Invoices", "invoice-module.js", C_EMERALD, "Client OCR entity stream, GL code classification, PO 3-way matching, fraud and banking routing change alerts."),
        ("02. Customer Email & Support", "email-module.js", C_INDIGO, "Dynamic SLA urgency routing, sentiment analysis (-1 to +1), 1-click tone switching (Empathic, Direct, Executive)."),
        ("03. Legal Contract Redlining", "document-module.js", C_AMBER_DARK, "Contract risk scoring (0-100), high-risk clause audit (liability, indemnity), automated counter-proposals."),
        ("04. Corporate Finance Intel", "finance-module.js", C_SLATE_800, "Weekend expense spike detection, duplicate receipt hashing, budget variance audits, dual currency (USD/INR)."),
        ("05. Recruitment & People Ops", "recruitment-module.js", C_INDIGO, "Automated CV parsing, weighted candidate qualification scoring, and customized interview question generator."),
        ("06. IT Ops Self-Healing Bots", "itops-module.js", C_EMERALD, "Real-time incident log triage, automated remediation runbook triggers, MTTR tracking, and system health status.")
    ]

    mod_w = Inches(5.65)
    mod_h = Inches(1.05)
    for idx, (m_title, m_file, m_col, m_desc) in enumerate(modules):
        r = idx % 3
        c = idx // 3
        mx = Inches(0.9) + c * (mod_w + Inches(0.25))
        my = Inches(2.95) + r * (mod_h + Inches(0.15))
        
        mcrd = add_card(slide7, mx, my, mod_w, mod_h, C_CARD_BG, C_BORDER, 1)
        mtf = mcrd.text_frame
        mtf.word_wrap = True
        mtf.margin_left = Inches(0.2)
        mtf.margin_right = Inches(0.2)
        mtf.margin_top = Inches(0.1)
        
        p = mtf.paragraphs[0]
        r1 = p.add_run()
        r1.text = m_title + "  "
        r1.font.bold = True
        r1.font.size = Pt(12)
        r1.font.color.rgb = m_col
        
        r2 = p.add_run()
        r2.text = f"[{m_file}]"
        r2.font.bold = False
        r2.font.size = Pt(9.5)
        r2.font.color.rgb = C_MUTED
        p.space_after = Pt(2)
        
        p2 = mtf.add_paragraph()
        p2.text = m_desc
        p2.font.size = Pt(10)
        p2.font.color.rgb = C_SLATE_700

    bot_card = add_card(slide7, Inches(0.9), Inches(6.45), Inches(11.55), Inches(0.48), C_INDIGO_BG, C_INDIGO_BD, 1)
    btf = bot_card.text_frame
    btf.margin_top = Inches(0.06)
    p = btf.paragraphs[0]
    p.text = "⚡ Advanced Features: Operations Copilot (Ctrl + /) for natural language queries • Datasets Center with 48,550 benchmark tickets."
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = C_INDIGO
    p.alignment = PP_ALIGN.CENTER

    # =========================================================================
    # REORDER: Move newly appended Slide 7 (index -1) to position 6 (Slide 7)
    # =========================================================================
    sldIdLst = prs.slides._sldIdLst
    appended_slide_elem = sldIdLst[-1]
    sldIdLst.remove(appended_slide_elem)
    sldIdLst.insert(6, appended_slide_elem)

    # =========================================================================
    # SLIDE 8: CONCLUSION & PERFORMANCE ROI
    # =========================================================================
    # Now prs.slides[7] is Slide 8
    slide8 = prs.slides[7]
    set_slide_title(slide8, "Conclusion & Performance ROI")
    for s in slide8.shapes:
        if s.name in ['Title 1', 'Content Placeholder 18']:
            clear_shape_text(s)

    kpis = [
        ("88%", "Cost Reduction", "$14.20 to $1.15 / invoice", C_EMERALD_BG, C_EMERALD),
        ("0.4s", "Instant Latency", "Down from 4 hrs support wait", C_INDIGO_BG, C_INDIGO),
        ("99.4%", "Extraction Accuracy", "Validated on 48k+ benchmarks", C_CARD_BG, C_NAVY_DARK),
        ("$82k+", "Monthly Reclaimed ROI", "For standard 50-person ops", C_AMBER_BG, C_AMBER)
    ]
    kw = Inches(2.7)
    kh = Inches(1.1)
    for idx, (metric, label, sub, bg, col) in enumerate(kpis):
        kx = Inches(0.9) + idx * (kw + Inches(0.25))
        ky = Inches(1.95)
        kcrd = add_card(slide8, kx, ky, kw, kh, bg, col, 1.2)
        ktf = kcrd.text_frame
        ktf.word_wrap = True
        ktf.margin_top = Inches(0.08)
        
        p = ktf.paragraphs[0]
        p.text = metric
        p.font.size = Pt(24)
        p.font.bold = True
        p.font.color.rgb = col
        p.alignment = PP_ALIGN.CENTER
        
        p2 = ktf.add_paragraph()
        p2.text = label
        p2.font.size = Pt(11)
        p2.font.bold = True
        p2.font.color.rgb = C_NAVY_DARK
        p2.alignment = PP_ALIGN.CENTER
        
        p3 = ktf.add_paragraph()
        p3.text = sub
        p3.font.size = Pt(9.5)
        p3.font.color.rgb = C_MUTED
        p3.alignment = PP_ALIGN.CENTER

    lrn_card = add_card(slide8, Inches(0.9), Inches(3.25), Inches(5.65), Inches(3.6), C_CARD_BG, C_BORDER, 1.2)
    ltf = lrn_card.text_frame
    ltf.word_wrap = True
    ltf.margin_left = Inches(0.22)
    ltf.margin_right = Inches(0.22)
    ltf.margin_top = Inches(0.2)
    
    p = ltf.paragraphs[0]
    p.text = "Key Summer Training Outcomes"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = C_INDIGO
    p.space_after = Pt(6)

    lrn_pts = [
        ("Multi-Agent Architecture:", "Mastered event-driven pub/sub design and reactive state without bloated external libraries."),
        ("Edge-First Privacy Engineering:", "Successfully implemented client-side OCR (WASM) and NLP models to prevent enterprise data leakage."),
        ("Full-Stack Systems Engineering:", "Built complete lifecycle software from UI glassmorphism to automated Python PDF reporting."),
        ("Financial & Regulatory Rigor:", "Engineered 3-way reconciliation and audit logs adhering to corporate governance standards.")
    ]
    for h, b in lrn_pts:
        add_bullet_with_bold_lead(ltf, h, b, font_size=11, space_after=4)

    fut_card = add_card(slide8, Inches(6.8), Inches(3.25), Inches(5.65), Inches(3.6), C_CARD_BG, C_BORDER, 1.2)
    ftf = fut_card.text_frame
    ftf.word_wrap = True
    ftf.margin_left = Inches(0.22)
    ftf.margin_right = Inches(0.22)
    ftf.margin_top = Inches(0.2)
    
    p = ftf.paragraphs[0]
    p.text = "Future Scope & Platform Roadmap"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = C_EMERALD
    p.space_after = Pt(6)

    fut_pts = [
        ("Bi-Directional Enterprise Connectors:", "Direct webhook connectors for SAP S/4HANA, NetSuite, Salesforce, and Workday ERPs."),
        ("On-Device Small Language Models (SLMs):", "Integrate local 3B/7B parameter models via WebGPU & ONNX Runtime Web for offline reasoning."),
        ("Multi-Modal Document Parsing:", "Expand OCR pipeline to handle handwritten receipts, medical records, and engineering blueprints."),
        ("Autonomous Workflow Triggers:", "Enable fully hands-off auto-wire execution for verified POs under authorized risk thresholds.")
    ]
    for h, b in fut_pts:
        add_bullet_with_bold_lead(ftf, h, b, font_size=11, space_after=4)

    # =========================================================================
    # SLIDE 9: REFERENCES
    # =========================================================================
    # Now prs.slides[8] is Slide 9
    slide9 = prs.slides[8]
    set_slide_title(slide9, "References & Technical Citations")
    for s in slide9.shapes:
        if s.name in ['Title 1', 'Content Placeholder 18']:
            clear_shape_text(s)

    ref_cols = [
        ("Academic Research Papers", "Theory & NLP", C_INDIGO, [
            ("Vaswani, A., et al. (2017):", "\"Attention Is All You Need\", Advances in Neural Information Processing Systems (NeurIPS)."),
            ("Hutto, C.J. & Gilbert, E.E. (2014):", "\"VADER: A Parsimonious Rule-based Model for Sentiment Analysis of Social Media Text\", ICWSM."),
            ("Smith, Ray (2007):", "\"An Overview of the Tesseract OCR Engine\", IEEE ICDAR.")
        ]),
        ("Industry Standards & Engines", "Web & Protocols", C_EMERALD, [
            ("Mozilla Foundation (2024):", "\"PDF.js: Web Standards-Based PDF Parsing and Rendering Engine\"."),
            ("Gartner & IEEE Computer Society (2025):", "\"Autonomous Multi-Agent Enterprise Meshes & Operational Automation\"."),
            ("W3C WebAssembly Working Group (2024):", "\"WebAssembly Core & Web Audio API Specifications\".")
        ]),
        ("Project Repository & Docs", "OmniFlow AI Codebase", C_AMBER_DARK, [
            ("Priyanshu Pandey (2026):", "\"OmniFlow AI: Autonomous Enterprise Operations Platform\", GitHub Repository."),
            ("Master Closing Playbook:", "\"OmniFlow Enterprise Sales Pitch Kit & ROI Model\" (`SALES_PITCH_KIT.md`)."),
            ("Benchmark Datasets Suite:", "\"OmniFlow Enterprise Test Datasets Collection\" (`TEST_DATASETS.md`).")
        ])
    ]

    rw = Inches(3.68)
    rh = Inches(4.8)
    for idx, (title, tag, color, items) in enumerate(ref_cols):
        rx = Inches(0.9) + idx * (rw + Inches(0.25))
        ry = Inches(1.95)
        rcrd = add_card(slide9, rx, ry, rw, rh, C_CARD_BG, C_BORDER, 1.2)
        rtf = rcrd.text_frame
        rtf.word_wrap = True
        rtf.margin_left = Inches(0.22)
        rtf.margin_right = Inches(0.22)
        rtf.margin_top = Inches(0.18)
        
        p0 = rtf.paragraphs[0]
        p0.text = tag
        p0.font.size = Pt(11)
        p0.font.bold = True
        p0.font.color.rgb = color
        p0.space_after = Pt(2)
        
        p = rtf.add_paragraph()
        p.text = title
        p.font.size = Pt(15)
        p.font.bold = True
        p.font.color.rgb = C_NAVY_DARK
        p.space_after = Pt(8)
        
        for author, work in items:
            add_bullet_with_bold_lead(rtf, author, work, font_size=11, space_after=6)

    # Save presentations
    out_workspace = r'd:\Customer _Support _ChatBot\OmniFlow_Summer_Training_Presentation.pptx'
    out_d_drive = r'D:\OmniFlow_Summer_Training_Presentation.pptx'
    
    prs.save(out_workspace)
    print(f"Saved: {out_workspace}")
    
    try:
        prs.save(out_d_drive)
        print(f"Saved: {out_d_drive}")
    except Exception as e:
        print(f"Note on D: drive save: {e}")

    return out_workspace

def export_slides_to_images(ppt_path, output_dir):
    os.makedirs(output_dir, exist_ok=True)
    abs_ppt = os.path.abspath(ppt_path)
    abs_out = os.path.abspath(output_dir)
    
    powerpoint = win32com.client.Dispatch("PowerPoint.Application")
    presentation = powerpoint.Presentations.Open(abs_ppt, WithWindow=False)
    
    num_slides = presentation.Slides.Count
    print(f"Exporting {num_slides} slides to PNG...")
    exported_images = []
    
    for i in range(1, num_slides + 1):
        slide = presentation.Slides(i)
        img_file = os.path.join(abs_out, f"slide_{i}.png")
        slide.Export(img_file, "PNG", 1920, 1080)
        exported_images.append(img_file)
        print(f"  Exported Slide {i} -> {img_file}")
        
    pdf_path = abs_ppt.replace(".pptx", ".pdf")
    presentation.SaveAs(pdf_path, 32)
    print(f"Saved PDF to: {pdf_path}")
    
    try:
        pdf_d = r'D:\OmniFlow_Summer_Training_Presentation.pdf'
        presentation.SaveAs(pdf_d, 32)
        print(f"Saved PDF to: {pdf_d}")
    except Exception as e:
        print(f"Note on PDF D: save: {e}")
        
    presentation.Close()
    powerpoint.Quit()
    return exported_images, pdf_path

if __name__ == "__main__":
    ppt_file = create_presentation()
    out_img_dir = r'd:\Customer _Support _ChatBot\assets\presentation_slides'
    images, pdf = export_slides_to_images(ppt_file, out_img_dir)
    print("\nALL PRESENTATION ARTIFACTS RE-GENERATED SUCCESSFULLY WITH PROPER SLIDE ORDER & DIAGRAMS!")
