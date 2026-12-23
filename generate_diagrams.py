import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import os
import textwrap

def draw_system_architecture(output_path):
    fig, ax = plt.subplots(figsize=(14, 8), dpi=220)
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 8)
    ax.axis('off')
    
    fig.patch.set_facecolor('#FFFFFF')
    ax.set_facecolor('#FFFFFF')
    
    c_indigo = '#4F46E5'
    c_indigo_light = '#EEF2FF'
    c_indigo_border = '#C7D2FE'
    
    c_slate_dark = '#0F172A'
    c_slate_card = '#F8FAFC'
    c_slate_border = '#CBD5E1'
    c_text_dark = '#1E293B'
    c_text_muted = '#64748B'
    
    c_emerald = '#059669'
    c_emerald_light = '#ECFDF5'
    c_emerald_border = '#A7F3D0'
    
    c_amber = '#D97706'
    c_amber_light = '#FFFBEB'
    c_amber_border = '#FDE68A'

    # Title Box
    title_box = FancyBboxPatch((0.5, 7.1), 13.0, 0.75, boxstyle="round,pad=0.1,rounding_size=0.15",
                               fc='#0F172A', ec='#334155', lw=1.5)
    ax.add_patch(title_box)
    ax.text(7.0, 7.55, "OmniFlow AI • Autonomous Enterprise Operations Mesh Architecture", 
            ha='center', va='center', fontsize=14, fontweight='bold', color='#FFFFFF')
    ax.text(7.0, 7.25, "Client-Side Edge Intelligence • Decoupled Multi-Agent Systems • Zero External Data Egress", 
            ha='center', va='center', fontsize=9.5, color='#94A3B8')

    # Layer 1: Client Presentation Layer
    l1_box = FancyBboxPatch((0.5, 5.9), 13.0, 0.95, boxstyle="round,pad=0.1,rounding_size=0.12",
                            fc='#F8FAFC', ec='#CBD5E1', lw=1.2)
    ax.add_patch(l1_box)
    ax.text(0.7, 6.6, "LAYER 1: CLIENT PRESENTATION & DASHBOARD LAYER (Vanilla JS SPA)", 
            fontsize=9.5, fontweight='bold', color=c_indigo)
    
    ui_chips = [
        ("Executive KPI Monitor", 0.7, 6.05, 2.7, 0.4),
        ("Dual Theme (Light / Dark)", 3.6, 6.05, 2.7, 0.4),
        ("Web Audio Synthesized FX", 6.5, 6.05, 2.8, 0.4),
        ("Datasets Center (48k records)", 9.5, 6.05, 3.8, 0.4)
    ]
    for text, cx, cy, cw, ch in ui_chips:
        chip = FancyBboxPatch((cx, cy), cw, ch, boxstyle="round,pad=0.05,rounding_size=0.08",
                              fc='#FFFFFF', ec='#E2E8F0', lw=1)
        ax.add_patch(chip)
        ax.text(cx + cw/2, cy + ch/2, text, ha='center', va='center', fontsize=8.5, fontweight='bold', color=c_text_dark)

    # Down Arrow 1
    arrow1 = FancyArrowPatch((7.0, 5.9), (7.0, 5.35), arrowstyle='simple,head_width=8,head_length=8',
                             facecolor=c_indigo, edgecolor='none')
    ax.add_patch(arrow1)
    ax.text(7.15, 5.6, "Event Dispatch & Pub/Sub Signals", fontsize=8, color=c_text_muted, va='center')

    # Layer 2: Centralized Operations Bus
    l2_box = FancyBboxPatch((0.5, 4.45), 13.0, 0.85, boxstyle="round,pad=0.1,rounding_size=0.12",
                            fc=c_indigo_light, ec=c_indigo_border, lw=1.5)
    ax.add_patch(l2_box)
    ax.text(7.0, 5.05, "LAYER 2: CENTRALIZED OPERATIONS MESH & SHARED STATE BUS (app.js)", 
            ha='center', fontsize=10.5, fontweight='bold', color=c_indigo)
    ax.text(7.0, 4.65, "Event-Driven Message Bus  •  Real-Time Telemetry & Metric Aggregator  •  Operations Copilot (`Ctrl + /`) Engine", 
            ha='center', fontsize=9, color=c_slate_dark)

    # Down Arrow 2
    arrow2 = FancyArrowPatch((7.0, 4.45), (7.0, 3.9), arrowstyle='simple,head_width=8,head_length=8',
                             facecolor=c_indigo, edgecolor='none')
    ax.add_patch(arrow2)
    ax.text(7.15, 4.15, "Bi-Directional Agent Interconnect", fontsize=8, color=c_text_muted, va='center')

    # Layer 3: 6 Autonomous Specialist Agents
    l3_box = FancyBboxPatch((0.5, 1.8), 13.0, 2.05, boxstyle="round,pad=0.1,rounding_size=0.12",
                            fc='#F8FAFC', ec='#CBD5E1', lw=1.2)
    ax.add_patch(l3_box)
    ax.text(0.7, 3.6, "LAYER 3: DECOUPLED SPECIALIST AGENT MESH", 
            fontsize=9.5, fontweight='bold', color=c_slate_dark)

    agents = [
        ("Finance AP Agent", "invoice-module.js", "• Tesseract.js / PDF.js OCR\n• 3-Way PO Matching\n• GL Code Classification", 0.7, 1.95, 3.8, 1.45, c_emerald, c_emerald_light, c_emerald_border),
        ("Support Triage Agent", "email-module.js", "• Intent & Sentiment (-1 to +1)\n• Dynamic SLA Queue Routing\n• Tone-Adaptive Auto-Replies", 4.7, 1.95, 4.6, 1.45, c_indigo, c_indigo_light, c_indigo_border),
        ("Legal Contract Agent", "document-module.js", "• Contract Risk Score (0-100)\n• Uncapped Liability Flag\n• Auto Redline Counter-Proposals", 9.5, 1.95, 3.8, 1.45, c_amber, c_amber_light, c_amber_border),
    ]
    for title, mod, pts, ax_pos, ay_pos, aw, ah, col, bg, bd in agents:
        ag_box = FancyBboxPatch((ax_pos, ay_pos), aw, ah, boxstyle="round,pad=0.08,rounding_size=0.1",
                                fc=bg, ec=bd, lw=1.2)
        ax.add_patch(ag_box)
        ax.text(ax_pos + 0.15, ay_pos + ah - 0.22, title, fontsize=9.5, fontweight='bold', color=col)
        ax.text(ax_pos + aw - 0.15, ay_pos + ah - 0.22, f"[{mod}]", ha='right', fontsize=7.5, color=c_text_muted)
        ax.text(ax_pos + 0.15, ay_pos + ah - 0.8, pts, fontsize=8, color=c_text_dark, va='top', linespacing=1.3)

    # Down Arrow 3
    arrow3 = FancyArrowPatch((7.0, 1.8), (7.0, 1.25), arrowstyle='simple,head_width=8,head_length=8',
                             facecolor=c_emerald, edgecolor='none')
    ax.add_patch(arrow3)

    # Layer 4: Sovereign Edge Security & Verification
    l4_box = FancyBboxPatch((0.5, 0.2), 13.0, 1.0, boxstyle="round,pad=0.1,rounding_size=0.12",
                            fc=c_emerald_light, ec=c_emerald_border, lw=1.5)
    ax.add_patch(l4_box)
    ax.text(7.0, 0.95, "LAYER 4: SOVEREIGN EDGE SECURITY, 3-WAY RECONCILIATION & AUDIT COMPLIANCE", 
            ha='center', fontsize=10.5, fontweight='bold', color=c_emerald)
    ax.text(7.0, 0.55, "100% Client-Side In-Browser Execution (Zero Cloud Data Retention)  •  3-Way Match Verification  •  Human-in-the-Loop Gate  •  Immutable Audit Trail", 
            ha='center', fontsize=8.5, color=c_slate_dark)

    plt.tight_layout()
    plt.savefig(output_path, dpi=220, bbox_inches='tight', facecolor='#FFFFFF')
    plt.close()
    print(f"Generated Architecture Diagram: {output_path}")

def draw_workflow_pipeline(output_path):
    fig, ax = plt.subplots(figsize=(14, 7.5), dpi=220)
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 7.5)
    ax.axis('off')
    
    fig.patch.set_facecolor('#FFFFFF')
    ax.set_facecolor('#FFFFFF')
    
    c_indigo = '#4F46E5'
    c_indigo_light = '#EEF2FF'
    c_indigo_border = '#C7D2FE'
    
    c_slate_dark = '#0F172A'
    c_slate_card = '#F8FAFC'
    c_slate_border = '#CBD5E1'
    c_text_dark = '#1E293B'
    c_text_muted = '#64748B'
    
    c_emerald = '#059669'
    c_emerald_light = '#ECFDF5'
    c_emerald_border = '#A7F3D0'
    
    c_amber = '#D97706'
    c_amber_light = '#FFFBEB'
    c_amber_border = '#FDE68A'

    # Title Box
    title_box = FancyBboxPatch((0.5, 6.6), 13.0, 0.72, boxstyle="round,pad=0.1,rounding_size=0.15",
                               fc='#0F172A', ec='#334155', lw=1.5)
    ax.add_patch(title_box)
    ax.text(7.0, 7.02, "OmniFlow AI • End-to-End Processing & Verification Pipeline", 
            ha='center', va='center', fontsize=13.5, fontweight='bold', color='#FFFFFF')
    ax.text(7.0, 6.75, "From Raw Document Ingestion to Automated 3-Way Reconciliation & Human-in-the-Loop Sign-Off", 
            ha='center', va='center', fontsize=9, color='#94A3B8')

    # Pipeline Steps across horizontal axis
    steps = [
        ("Step 1: Ingestion", "Raw Unstructured Input", "• Scanned Invoices (PNG/JPG)\n• Vector PDFs (Invoices/MSAs)\n• Inbound Customer Emails\n• Corporate Receipts & Logs", 0.5, 3.2, 2.3, 3.1, '#334155', '#F8FAFC', '#CBD5E1'),
        ("Step 2: Dual OCR", "Local Client Extraction", "• PDF.js Vector Text Decoder\n• Tesseract.js WASM Pixel OCR\n• Token stream generation\n• Zero data egress to cloud", 3.1, 3.2, 2.3, 3.1, c_indigo, c_indigo_light, c_indigo_border),
        ("Step 3: Semantic NLP", "Intent & Risk Scoring", "• Regex Token Matching\n• Sentiment Polarity (-1 to +1)\n• SLA Queue Priority Mapping\n• Contract Risk Score (0-100)", 5.7, 3.2, 2.4, 3.1, '#0284C7', '#F0F9FF', '#BAE6FD'),
        ("Step 4: Verification", "3-Way Reconciliation", "• Cross-Check Invoice vs PO\n• Warehouse Receiving Slip\n• Z-score Expense Anomaly\n• Duplicate Receipt Hash", 8.4, 3.2, 2.4, 3.1, c_amber, c_amber_light, c_amber_border),
    ]

    for title, sub, pts, sx, sy, sw, sh, col, bg, bd in steps:
        box = FancyBboxPatch((sx, sy), sw, sh, boxstyle="round,pad=0.08,rounding_size=0.1",
                             fc=bg, ec=bd, lw=1.2)
        ax.add_patch(box)
        ax.text(sx + sw/2, sy + sh - 0.25, title, ha='center', fontsize=9.5, fontweight='bold', color=col)
        ax.text(sx + sw/2, sy + sh - 0.5, sub, ha='center', fontsize=8, color=c_text_muted)
        ax.text(sx + 0.15, sy + sh - 0.8, pts, fontsize=8, color=c_text_dark, va='top', linespacing=1.35)

    # Connecting horizontal arrows between Steps 1, 2, 3, 4
    for ax_start in [2.85, 5.45, 8.15]:
        arr = FancyArrowPatch((ax_start, 4.75), (ax_start + 0.2, 4.75), arrowstyle='simple,head_width=7,head_length=7',
                              facecolor=c_indigo, edgecolor='none')
        ax.add_patch(arr)

    # Branch A: High Confidence Automated Execution (Top)
    auto_box = FancyBboxPatch((11.2, 4.85), 2.3, 1.45, boxstyle="round,pad=0.08,rounding_size=0.1",
                              fc=c_emerald_light, ec=c_emerald_border, lw=1.4)
    ax.add_patch(auto_box)
    ax.text(12.35, 6.05, "Confidence >= 99%", ha='center', fontsize=8.5, fontweight='bold', color=c_emerald)
    ax.text(12.35, 5.8, "AUTOMATED EXECUTION", ha='center', fontsize=8, fontweight='bold', color=c_text_dark)
    ax.text(12.35, 5.2, "• Instant GL Export\n• Auto-Refund Wire Dispatch\n• 0.4s Ticket Auto-Reply", 
            ha='center', fontsize=7.5, color=c_text_dark, linespacing=1.25)

    # Branch B: Discrepancy / Risk Detected -> Human-in-the-Loop (Bottom)
    hitl_box = FancyBboxPatch((11.2, 3.2), 2.3, 1.45, boxstyle="round,pad=0.08,rounding_size=0.1",
                             fc=c_amber_light, ec=c_amber_border, lw=1.4)
    ax.add_patch(hitl_box)
    ax.text(12.35, 4.4, "Risk Flag / PO Mismatch", ha='center', fontsize=8.5, fontweight='bold', color=c_amber)
    ax.text(12.35, 4.15, "HUMAN-IN-THE-LOOP GATE", ha='center', fontsize=8, fontweight='bold', color=c_text_dark)
    ax.text(12.35, 3.55, "• 1-Click Manager Sign-Off\n• Counsel Redline Approval\n• Tier-2 Billing Escalation", 
            ha='center', fontsize=7.5, color=c_text_dark, linespacing=1.25)

    # Arrows leading to Branch A and Branch B
    arr_up = FancyArrowPatch((10.9, 4.75), (11.18, 5.5), arrowstyle='simple,head_width=6,head_length=6',
                             facecolor=c_emerald, edgecolor='none')
    ax.add_patch(arr_up)
    arr_down = FancyArrowPatch((10.9, 4.75), (11.18, 4.0), arrowstyle='simple,head_width=6,head_length=6',
                               facecolor=c_amber, edgecolor='none')
    ax.add_patch(arr_down)

    # Bottom Cards: 4 distinct governance chips with wrapped text!
    gov_cards = [
        ("Sub-Second Latency (0.4s)", "Instant token extraction &\nreply generation across 48k\nbenchmarked records.", c_indigo, c_indigo_light, c_indigo_border),
        ("3-Way Match Verification", "Cross-references line item\nquantities & unit prices within\n+/-0.01 tolerance.", c_emerald, c_emerald_light, c_emerald_border),
        ("Immutable Audit Log", "Every token, click, and tone\nswitch is cryptographically\nstored with ISO timestamps.", c_slate_dark, '#F8FAFC', '#CBD5E1'),
        ("100% Zero Data Egress", "Client-side WASM execution\ncomplies with GDPR, HIPAA,\nand SOC-2 standards.", c_amber, c_amber_light, c_amber_border)
    ]
    
    gw = 2.95
    gh = 1.35
    gy = 1.55
    for idx, (title, desc, col, bg, bd) in enumerate(gov_cards):
        gx = 0.5 + idx * (gw + 0.35)
        gc_box = FancyBboxPatch((gx, gy), gw, gh, boxstyle="round,pad=0.08,rounding_size=0.1",
                               fc=bg, ec=bd, lw=1.1)
        ax.add_patch(gc_box)
        ax.text(gx + gw/2, gy + gh - 0.28, title, ha='center', fontsize=8.5, fontweight='bold', color=col)
        ax.text(gx + 0.2, gy + gh - 0.55, desc, fontsize=7.5, color=c_text_dark, va='top', linespacing=1.3)

    # Bottom status bar
    stat_box = FancyBboxPatch((0.5, 0.4), 13.0, 0.85, boxstyle="round,pad=0.08,rounding_size=0.1",
                              fc='#0F172A', ec='#334155', lw=1.2)
    ax.add_patch(stat_box)
    ax.text(7.0, 0.95, "OPERATIONAL EXCELLENCE & RESILIENCE METRICS", ha='center', fontsize=9.5, fontweight='bold', color='#FFFFFF')
    ax.text(7.0, 0.65, "99.4% Extraction Precision  •  88% Cost Reduction ($14.20 -> $1.15)  •  1,600+ Operational Hours Saved Monthly", 
            ha='center', fontsize=8.5, color='#94A3B8')

    plt.tight_layout()
    plt.savefig(output_path, dpi=220, bbox_inches='tight', facecolor='#FFFFFF')
    plt.close()
    print(f"Generated Workflow Pipeline Diagram: {output_path}")

if __name__ == '__main__':
    out_dir = r'd:\Customer _Support _ChatBot\assets\presentation_diagrams'
    os.makedirs(out_dir, exist_ok=True)
    draw_system_architecture(os.path.join(out_dir, 'system_architecture_diagram.png'))
    draw_workflow_pipeline(os.path.join(out_dir, 'workflow_pipeline_diagram.png'))
