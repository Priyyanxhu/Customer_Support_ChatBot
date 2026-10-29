"""
OmniFlow AI & Customer Support ChatBot — Dataset Download & Generation Suite
Creates comprehensive structured datasets (JSON, CSV, TXT) across all enterprise modules
and downloads public customer support benchmarks.
"""

import os
import json
import csv
import urllib.request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def ensure_dirs():
    for sub in [
        "customer_support",
        "invoices/raw_ocr",
        "contracts_legal/raw_documents",
        "recruitment/raw_resumes",
        "finance",
        "itops",
        "benchmark"
    ]:
        os.makedirs(os.path.join(BASE_DIR, sub), exist_ok=True)

# ==========================================
# 1. INVOICE DATASETS (ACCOUNTS PAYABLE)
# ==========================================
def create_invoice_datasets():
    invoices_data = [
        {
            "id": "INV-2026-7740",
            "vendor": "Nexus Cloud Infrastructure LLC",
            "vendorCategory": "GPU Cloud Compute & Networking",
            "vendorAddress": "100 Federal Street, 28th Floor, Boston, MA 02110",
            "taxId": "US-04-3910582",
            "invoiceNumber": "INV-2026-7740",
            "poNumber": "PO-9920-NEXUS",
            "poMatched": True,
            "issueDate": "2026-10-24",
            "dueDate": "2026-11-23",
            "paymentTerms": "Net 30",
            "currency": "USD",
            "subtotal": 21850.00,
            "taxRate": 0.0,
            "taxAmount": 0.00,
            "total": 21850.00,
            "fraudRisk": "Low Risk",
            "fraudNote": "Bank routing and PO reference fully verified with AP master record.",
            "confidenceScore": 99.2,
            "lineItems": [
                {"desc": "Dedicated NVIDIA HGX H100 8-GPU Node (720 hrs @ $22.50/hr)", "qty": 720, "unitPrice": 22.50, "amount": 16200.00, "glCode": "GL-6100 (Hosting)"},
                {"desc": "NVLink Multi-Node Interconnect Fabric (400 Gbps)", "qty": 1, "unitPrice": 2400.00, "amount": 2400.00, "glCode": "GL-6100 (Hosting)"},
                {"desc": "Distributed Ceph Object Storage Cluster (50 TB)", "qty": 50, "unitPrice": 35.00, "amount": 1750.00, "glCode": "GL-6100 (Hosting)"},
                {"desc": "24/7 Enterprise Tier-1 Support SLA", "qty": 1, "unitPrice": 1500.00, "amount": 1500.00, "glCode": "GL-6110 (Support)"}
            ],
            "remitDetails": "ACH: Silicon Valley Bank | Routing: 121140399 | Acct: 884920194",
            "rawText": (
                "NEXUS CLOUD INFRASTRUCTURE LLC\n"
                "100 Federal Street, 28th Floor, Boston, MA 02110\n"
                "Tax ID: US-04-3910582\n"
                "Invoice Number: INV-2026-7740\n"
                "Purchase Order: PO-9920-NEXUS\n"
                "Issue Date: 2026-10-24 | Due Date: 2026-11-23 | Terms: Net 30\n"
                "Billed to: OmniFlow Enterprise Operations Inc.\n\n"
                "Itemized Billing:\n"
                "1. Dedicated NVIDIA HGX H100 8-GPU Node (720 hrs @ $22.50/hr) = $16,200.00\n"
                "2. NVLink Multi-Node Interconnect Fabric (400 Gbps) = $2,400.00\n"
                "3. Distributed Ceph Object Storage Cluster (50 TB) = $1,750.00\n"
                "4. 24/7 Enterprise Tier-1 Support SLA = $1,500.00\n\n"
                "Subtotal: $21,850.00\n"
                "State Sales Tax (0.0% Exempt): $0.00\n"
                "Total Due: $21,850.00 USD\n"
                "Remit via ACH: Silicon Valley Bank | Routing: 121140399 | Acct: 884920194"
            )
        },
        {
            "id": "INV-2026-4412",
            "vendor": "Sentinel Defense Systems Inc.",
            "vendorCategory": "Cybersecurity & SaaS Licensing",
            "vendorAddress": "450 Lexington Ave, Suite 1200, New York, NY 10017",
            "taxId": "US-13-8829104",
            "invoiceNumber": "INV-2026-4412",
            "poNumber": "PO-3310-SENT",
            "poMatched": True,
            "issueDate": "2026-10-26",
            "dueDate": "2026-11-10",
            "paymentTerms": "Net 15",
            "currency": "USD",
            "subtotal": 16750.00,
            "taxRate": 0.0,
            "taxAmount": 0.00,
            "total": 16750.00,
            "fraudRisk": "Low Risk",
            "fraudNote": "Matching PO and vendor contract on file.",
            "confidenceScore": 98.9,
            "lineItems": [
                {"desc": "Enterprise Endpoint Detection & Response (500 agent seats @ $18.00/mo)", "qty": 500, "unitPrice": 18.00, "amount": 9000.00, "glCode": "GL-6200 (Security Software)"},
                {"desc": "Cloud Security Posture Management (CSPM) Core Scanner", "qty": 1, "unitPrice": 3500.00, "amount": 3500.00, "glCode": "GL-6200 (Security Software)"},
                {"desc": "24/7 Managed SOC Incident Monitoring Service", "qty": 1, "unitPrice": 4250.00, "amount": 4250.00, "glCode": "GL-6210 (Security Services)"}
            ],
            "remitDetails": "Wire Transfer: JPMorgan Chase | Routing: 021000021 | Acct: 994019283",
            "rawText": (
                "SENTINEL DEFENSE SYSTEMS INC.\n"
                "450 Lexington Ave, Suite 1200, New York, NY 10017\n"
                "Tax ID: US-13-8829104\n"
                "Invoice Number: INV-2026-4412\n"
                "Purchase Order: PO-3310-SENT\n"
                "Issue Date: 2026-10-26 | Due Date: 2026-11-10 | Terms: Net 15\n"
                "Billed to: OmniFlow Operations Dept.\n\n"
                "Line Items:\n"
                "- Enterprise Endpoint Detection & Response (500 agent seats @ $18.00/mo) = $9,000.00\n"
                "- Cloud Security Posture Management (CSPM) Core Scanner = $3,500.00\n"
                "- 24/7 Managed SOC Incident Monitoring Service = $4,250.00\n\n"
                "Subtotal: $16,750.00\n"
                "Tax: $0.00\n"
                "Total Amount Payable: $16,750.00 USD\n"
                "Wire Transfer: JPMorgan Chase | Routing: 021000021 | Acct: 994019283"
            )
        },
        {
            "id": "INV-2026-8491",
            "vendor": "Apex Cloud Infrastructure Inc.",
            "vendorCategory": "SaaS & Cloud Hosting",
            "vendorAddress": "500 Howard Street, Suite 400, San Francisco, CA 94105",
            "taxId": "US-84-9201948",
            "invoiceNumber": "INV-2026-8491",
            "poNumber": "PO-8849-APEX",
            "poMatched": True,
            "issueDate": "2026-10-15",
            "dueDate": "2026-11-14",
            "paymentTerms": "Net 30",
            "currency": "USD",
            "subtotal": 14250.00,
            "taxRate": 0.0,
            "taxAmount": 0.00,
            "total": 14250.00,
            "fraudRisk": "Low Risk",
            "fraudNote": "Bank account details match verified vendor master record.",
            "confidenceScore": 98.7,
            "lineItems": [
                {"desc": "Dedicated GPU Compute Cluster (8x NVIDIA H100) - Oct 2026", "qty": 744, "unitPrice": 14.50, "amount": 10788.00, "glCode": "GL-6100 (Hosting)"},
                {"desc": "High-Throughput NVMe Object Storage (40 TB)", "qty": 40, "unitPrice": 28.00, "amount": 1120.00, "glCode": "GL-6100 (Hosting)"},
                {"desc": "Enterprise SLA Support & Private VPC Direct Connect", "qty": 1, "unitPrice": 2342.00, "amount": 2342.00, "glCode": "GL-6110 (Support)"}
            ],
            "remitDetails": "ACH Wire: Bank of America | Routing: 121000358 | Acct: ****8849",
            "rawText": (
                "APEX CLOUD INFRASTRUCTURE INC.\n"
                "Invoice No: INV-2026-8491\n"
                "Date: October 15, 2026 | Due: November 14, 2026\n"
                "Purchase Order: PO-8849-APEX | Terms: Net 30\n"
                "Billed to: OmniFlow Global Enterprise Inc.\n\n"
                "Items:\n"
                "1. Dedicated GPU Compute Cluster (8x NVIDIA H100) - 744 hrs @ $14.50 = $10,788.00\n"
                "2. High-Throughput NVMe Object Storage (40 TB) - 40 units @ $28.00 = $1,120.00\n"
                "3. Enterprise SLA Support & Private VPC Direct Connect - 1 unit @ $2,342.00 = $2,342.00\n\n"
                "Subtotal: $14,250.00\n"
                "Tax: $0.00\n"
                "Total Due: $14,250.00\n"
                "ACH Wire: Bank of America | Routing: 121000358 | Acct: ****8849"
            )
        },
        {
            "id": "INV-2026-3190",
            "vendor": "Starlight Global Logistics & Freight",
            "vendorCategory": "Logistics & Supply Chain",
            "vendorAddress": "1200 Logistics Blvd, Atlanta, GA 30320",
            "taxId": "US-58-2940192",
            "invoiceNumber": "INV-2026-3190",
            "poNumber": "PO-7192-STAR",
            "poMatched": True,
            "issueDate": "2026-10-20",
            "dueDate": "2026-11-04",
            "paymentTerms": "Net 15",
            "currency": "USD",
            "subtotal": 3820.50,
            "taxRate": 0.0,
            "taxAmount": 0.00,
            "total": 3820.50,
            "fraudRisk": "Medium Risk Flag",
            "fraudNote": "Vendor routing number was recently updated in portal 3 days ago. Secondary verification advised.",
            "confidenceScore": 94.2,
            "lineItems": [
                {"desc": "Express Air Freight Consignment (Hong Kong to SFO Hub)", "qty": 2, "unitPrice": 1650.00, "amount": 3300.00, "glCode": "GL-5200 (Freight)"},
                {"desc": "Customs Clearing Brokerage & Airport Handling", "qty": 1, "unitPrice": 520.50, "amount": 520.50, "glCode": "GL-5210 (Customs)"}
            ],
            "remitDetails": "Remit to: Starlight Global Freight LLC | Banking changed Oct 2026",
            "rawText": (
                "STARLIGHT GLOBAL LOGISTICS & FREIGHT\n"
                "Invoice #: INV-2026-3190\n"
                "Issue Date: 2026-10-20 | Due Date: 2026-11-04\n"
                "PO Reference: PO-7192-STAR\n"
                "Remit to: Starlight Global Freight LLC\n\n"
                "Line Items:\n"
                "- Express Air Freight Consignment (HK -> SFO): 2 @ $1,650.00 = $3,300.00\n"
                "- Customs Clearing Brokerage & Airport Handling: 1 @ $520.50 = $520.50\n\n"
                "Total Amount: $3,820.50 USD\n"
                "Notice: Banking information changed effective Oct 2026."
            )
        },
        {
            "id": "INV-2026-1048",
            "vendor": "Vertex Modern Workspace Supplies",
            "vendorCategory": "Office & Facilities",
            "vendorAddress": "880 Industrial Way, Austin, TX 78701",
            "taxId": "US-74-1029481",
            "invoiceNumber": "INV-2026-1048",
            "poNumber": "PO-5510-VERT",
            "poMatched": False,
            "issueDate": "2026-10-24",
            "dueDate": "2026-11-23",
            "paymentTerms": "Net 30",
            "currency": "USD",
            "subtotal": 845.20,
            "taxRate": 8.25,
            "taxAmount": 69.73,
            "total": 914.93,
            "fraudRisk": "Low Risk",
            "fraudNote": "No PO found for item #2 in ERP system. Requires departmental manager sign-off.",
            "confidenceScore": 96.5,
            "lineItems": [
                {"desc": "Ergonomic Pneumatic Standing Desk Converters (Oak)", "qty": 4, "unitPrice": 185.00, "amount": 740.00, "glCode": "GL-7010 (Office Furniture)"},
                {"desc": "Recycled Heavy-Duty Desk Organizers & Cable Trays", "qty": 5, "unitPrice": 21.04, "amount": 105.20, "glCode": "GL-7020 (Office Supplies)"}
            ],
            "remitDetails": "Standard Check / ACH",
            "rawText": (
                "VERTEX MODERN WORKSPACE SUPPLIES\n"
                "INVOICE: INV-2026-1048\n"
                "Date: 10/24/2026 | Net 30\n"
                "Billed to: Enterprise Operations Group\n\n"
                "Items:\n"
                "- Ergonomic Pneumatic Standing Desk Converters (4x) = $740.00\n"
                "- Recycled Cable Management Trays (5x) = $105.20\n\n"
                "Subtotal: $845.20\n"
                "Sales Tax (8.25%): $69.73\n"
                "Total Balance Due: $914.93"
            )
        }
    ]

    # Save JSON
    json_path = os.path.join(BASE_DIR, "invoices", "invoices_test_suite.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(invoices_data, f, indent=2)

    # Save CSV Ledger
    csv_path = os.path.join(BASE_DIR, "invoices", "invoices_ledger.csv")
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["invoice_id", "vendor", "category", "issue_date", "due_date", "subtotal", "tax", "total", "po_matched", "fraud_risk", "confidence_score"])
        for inv in invoices_data:
            writer.writerow([
                inv["id"], inv["vendor"], inv["vendorCategory"],
                inv["issueDate"], inv["dueDate"], inv["subtotal"],
                inv["taxAmount"], inv["total"], inv["poMatched"],
                inv["fraudRisk"], inv["confidenceScore"]
            ])

    # Save Raw Text OCR files
    ocr_map = {
        "invoice_1_nexus_gpu_cloud.txt": invoices_data[0]["rawText"],
        "invoice_2_sentinel_cybersecurity.txt": invoices_data[1]["rawText"],
        "invoice_3_apex_cloud_infra.txt": invoices_data[2]["rawText"],
        "invoice_4_starlight_logistics.txt": invoices_data[3]["rawText"],
        "invoice_5_vertex_office_supplies.txt": invoices_data[4]["rawText"]
    }
    for filename, content in ocr_map.items():
        filepath = os.path.join(BASE_DIR, "invoices", "raw_ocr", filename)
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
    print(f"Created {len(invoices_data)} invoice test files.")

# ==========================================
# 2. CUSTOMER SUPPORT & EMAIL TRIAGE
# ==========================================
def create_customer_support_datasets():
    emails_data = [
        {
            "id": "EML-601",
            "from": "Jonathan Sterling <j.sterling@vantage-logistics.com>",
            "subject": "CRITICAL: Double billed $36,000 and service disrupted during annual renewal",
            "receivedTime": "8 minutes ago",
            "department": "Finance & Billing",
            "suggestedQueue": "Tier-2 Billing Escalations",
            "intent": "Billing Dispute / Duplicate Charge",
            "sentiment": "Frustrated",
            "sentimentScore": -0.92,
            "urgency": "Critical (SLA: 30m)",
            "urgencyLevel": "critical",
            "body": (
                "Hello Support and Executive Team,\n\n"
                "We just reviewed our corporate banking records and discovered that our account was debited $36,000 twice on October 26th for invoice #INV-8820. "
                "To make matters worse, our API rate limit was throttled yesterday causing 3 hours of customer-facing downtime during our quarterly product launch.\n\n"
                "This is completely unacceptable for an enterprise SLA contract. We require an immediate refund of the duplicate $36,000 debit today, "
                "plus an official root-cause incident analysis and service credit for yesterday's downtime. If this is not resolved within 2 hours, we will escalate to our legal counsel and freeze our contract renewal.\n\n"
                "Jonathan Sterling\nChief Technology Officer, Vantage Global Logistics"
            ),
            "aiSummary": "Critical SLA escalation: duplicate $36k debit and 3h downtime during product launch. Demanding immediate refund and incident RCA.",
            "autoDraftedReply": (
                "Dear Jonathan,\n\n"
                "Thank you for contacting us, and please accept our direct apologies for the duplicate charge and API throttling during your launch window.\n\n"
                "1. Immediate Refund: A full refund of $36,000.00 for the duplicate charge on invoice #INV-8820 has been executed through our merchant banking gateway (Refund Ref: RF-9920148). "
                "You should see the credit reflected on your corporate statement within 24 hours.\n\n"
                "2. SLA Credit & RCA: Our VP of Infrastructure is personally authoring the Post-Mortem Root Cause Analysis for yesterday's rate limit anomaly, "
                "which will be in your inbox by 12:00 PM EST today, accompanied by a 15% SLA breach service credit on your current annual term.\n\n"
                "I am monitoring your account personally. Please let me know if you would like to jump on a direct bridge with our engineering leadership.\n\n"
                "Sincerely,\nDirector of Enterprise Support & Customer Operations"
            )
        },
        {
            "id": "EML-602",
            "from": "Dr. Rachel Vance <rachel.vance@horizonhealth.org>",
            "subject": "Inbound RFP: Enterprise AI Operations Platform for 1,200 Global Users",
            "receivedTime": "22 minutes ago",
            "department": "Enterprise Sales",
            "suggestedQueue": "Strategic Accounts SDR",
            "intent": "Sales Qualification / Inbound Demo",
            "sentiment": "Delighted",
            "sentimentScore": 0.88,
            "urgency": "High (SLA: 2h)",
            "urgencyLevel": "high",
            "body": (
                "Hi OmniFlow Team,\n\n"
                "I lead Global IT and Shared Services at Horizon Health Systems. We are actively evaluating modern workflow automation suites to replace our legacy ServiceNow and UiPath installations across our 1,200 operations staff.\n\n"
                "We are specifically impressed by your autonomous multi-agent mesh and zero-touch IT runbook execution. Could you arrange a 45-minute technical demo with your solutions architecture team next Wednesday or Thursday? "
                "Please also confirm if you provide HIPAA Business Associate Agreements (BAA) and private on-premise container deployment.\n\n"
                "Best regards,\nDr. Rachel Vance\nVP of Enterprise Technology, Horizon Health Systems"
            ),
            "aiSummary": "High-value enterprise sales opportunity: Horizon Health Systems evaluating 1,200 user deployment. Requesting 45min demo, HIPAA BAA and on-premise container confirmation.",
            "autoDraftedReply": (
                "Dear Dr. Vance,\n\n"
                "Thank you for your interest in OmniFlow AI! We would be delighted to host a tailored technical architecture demo for your leadership team at Horizon Health Systems.\n\n"
                "To address your specific compliance requirements:\n"
                "• HIPAA Compliance & BAA: Yes, we provide full HIPAA Business Associate Agreements and comprehensive audit logging for all patient data handling.\n"
                "• Deployment: We offer air-gapped on-premise Kubernetes container deployments as well as private VPC peering on AWS/Azure/GCP.\n\n"
                "I have reserved Wednesday at 2:00 PM EST and Thursday at 11:00 AM EST for your team. You can confirm your preferred time directly here: [Calendar Link].\n\n"
                "Looking forward to partnering with Horizon Health!\n\n"
                "Best regards,\nEnterprise Solutions Architecture Team"
            )
        },
        {
            "id": "EML-603",
            "from": "Michael Thorne <m.thorne@barclay-capital.com>",
            "subject": "Annual Vendor Security Audit: Request for updated SOC-2 Type II and ISO 27001",
            "receivedTime": "45 minutes ago",
            "department": "Legal & Compliance",
            "suggestedQueue": "Data Privacy Officer",
            "intent": "Legal Inquiry / Compliance Request",
            "sentiment": "Neutral",
            "sentimentScore": 0.15,
            "urgency": "Medium (SLA: 8h)",
            "urgencyLevel": "medium",
            "body": (
                "Dear Security and Privacy Team,\n\n"
                "In accordance with our vendor governance framework, our Information Security office is conducting its annual third-party risk review for OmniFlow.\n\n"
                "Please provide your most recent SOC-2 Type II audit report covering the period through Q3 2026, along with your ISO/IEC 27001:2022 certificate and updated Sub-processor list. "
                "Please submit these documents to our vendor portal by November 15, 2026.\n\n"
                "Thank you,\nMichael Thorne\nSenior IT Auditor, Barclay Capital Partners"
            ),
            "aiSummary": "Annual security audit compliance inquiry from financial customer requesting SOC-2 Type II report, ISO 27001 certificate, and sub-processor schedule.",
            "autoDraftedReply": (
                "Dear Michael,\n\n"
                "Thank you for reaching out. We have uploaded our latest compliance artifact bundle to your vendor governance portal:\n\n"
                "1. SOC 2 Type II Audit Report (Period: Oct 1, 2025 - Sep 30, 2026, issued with zero exceptions)\n"
                "2. ISO/IEC 27001:2022 Certificate of Registration\n"
                "3. Updated Sub-processor Transparency Schedule & Data Transfer Assessment\n\n"
                "You can also access live real-time compliance status anytime at https://trust.omniflow.io.\n\n"
                "Best regards,\nInformation Security & Compliance Office"
            )
        },
        {
            "id": "EML-501",
            "from": "Marcus Vance <m.vance@solarsystems-corp.com>",
            "subject": "URGENT: Billed twice for Annual Enterprise renewal invoice #INV-9921",
            "receivedTime": "12 minutes ago",
            "department": "Finance & Billing",
            "suggestedQueue": "Tier-2 Billing Escalations",
            "intent": "Billing Dispute / Duplicate Charge",
            "sentiment": "Frustrated",
            "sentimentScore": -0.78,
            "urgency": "Critical (SLA: 30m)",
            "urgencyLevel": "critical",
            "body": (
                "Hello Support,\n\n"
                "I just checked our corporate Amex statement and our company was debited $24,000 twice on October 25th for invoice #INV-9921! "
                "This has disrupted our monthly reconciliation and put our corporate card near its limit. Please reverse the duplicate charge immediately and send confirmation.\n\n"
                "Marcus Vance\nVP Finance, SolarSystems Corp"
            ),
            "aiSummary": "Customer was charged twice ($24,000 x 2) for annual renewal invoice #INV-9921. Highly urgent, high financial value, frustrated tone.",
            "autoDraftedReply": (
                "Dear Marcus,\n\n"
                "Thank you for alerting us, and please accept our sincere apologies for this billing anomaly.\n\n"
                "I have reviewed your account and located the duplicate debit for invoice #INV-9921 ($24,000.00). An immediate refund for the second transaction has been initiated through Stripe Enterprise (ARN: 749204918239), which will reflect back on your corporate Amex within 1-2 business days.\n\n"
                "I have also credited your account with a 5% credit on your next renewal for the inconvenience caused. Please let me know if you need an official credit memorandum for your accounting team.\n\n"
                "Warm regards,\nFinance Operations Team, OmniFlow"
            )
        },
        {
            "id": "EML-502",
            "from": "Sarah Jenkins <s.jenkins@apexfintech.io>",
            "subject": "Request for Enterprise Demo: AI Workflow Automation for 450 users",
            "receivedTime": "34 minutes ago",
            "department": "Enterprise Sales",
            "suggestedQueue": "Strategic Accounts SDR",
            "intent": "Sales Qualification / Inbound Demo",
            "sentiment": "Delighted",
            "sentimentScore": 0.85,
            "urgency": "High (SLA: 2h)",
            "urgencyLevel": "high",
            "body": (
                "Hi OmniFlow Team,\n\n"
                "I lead operations at Apex FinTech. We are looking to replace several legacy document review scripts and automate invoice ingestion for our accounts payable department (approx 450 users). We would like to schedule a 30-minute tailored architecture demo next Tuesday or Wednesday.\n\n"
                "Do you support SOC-2 Type II and on-premise LLM deployment?\n\n"
                "Best,\nSarah Jenkins"
            ),
            "aiSummary": "Inbound high-value enterprise sales lead from FinTech director (450 seats). Inquiring about SOC-2 Type II and private LLM hosting.",
            "autoDraftedReply": (
                "Hi Sarah,\n\n"
                "Thank you for reaching out! We would be delighted to host a tailored architecture demo for your team at Apex FinTech.\n\n"
                "To answer your questions directly: Yes, OmniFlow is fully SOC-2 Type II certified and ISO-27001 compliant. We offer VPC peering as well as fully air-gapped on-premise deployment with self-hosted open-weights LLMs.\n\n"
                "I have reserved slots for next Tuesday at 2:00 PM EST and Wednesday at 11:00 AM EST. You can confirm directly here: [Calendar Link].\n\n"
                "Looking forward to speaking!\n\n"
                "Best regards,\nEnterprise Solutions Team"
            )
        }
    ]

    # Save JSON
    json_path = os.path.join(BASE_DIR, "customer_support", "support_tickets_enterprise.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(emails_data, f, indent=2)

    # Save CSV
    csv_path = os.path.join(BASE_DIR, "customer_support", "support_tickets_enterprise.csv")
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["ticket_id", "from_contact", "subject", "received_time", "department", "suggested_queue", "intent", "sentiment", "sentiment_score", "urgency", "sla_status", "body_preview"])
        for eml in emails_data:
            writer.writerow([
                eml["id"], eml["from"], eml["subject"], eml["receivedTime"],
                eml["department"], eml["suggestedQueue"], eml["intent"],
                eml["sentiment"], eml["sentimentScore"], eml["urgency"],
                eml["urgencyLevel"], eml["body"][:120].replace("\n", " ") + "..."
            ])

    # Chatbot Intents Dataset (For Customer Support Chatbot engine)
    chatbot_intents = {
        "intents": [
            {
                "tag": "track_order",
                "patterns": [
                    "Where is my package?",
                    "Track my order ORD-9824",
                    "When will my shipment arrive?",
                    "Check delivery status",
                    "Status of my recent purchase"
                ],
                "responses": [
                    "I can help track your order! Please enter your 4-digit Order ID (e.g., ORD-9824).",
                    "Here is the live transit tracking for your order:"
                ],
                "context": ["order_tracking"]
            },
            {
                "tag": "return_refund",
                "patterns": [
                    "I want a refund",
                    "How do I return an item?",
                    "Item is defective, can I get my money back?",
                    "Start a return process",
                    "Refund policy details"
                ],
                "responses": [
                    "We offer a 30-day hassle-free return window! Would you like me to generate a prepaid return shipping label?",
                    "I can initiate your return request right away. What is your order number?"
                ],
                "context": ["returns"]
            },
            {
                "tag": "billing_issue",
                "patterns": [
                    "I was billed twice",
                    "Why was I charged extra?",
                    "Cancel recurring charge",
                    "Need invoice copy",
                    "Payment method failed"
                ],
                "responses": [
                    "I understand your concern about billing. Let me check your account transactions immediately.",
                    "Our billing reconciliation agent has been notified and can issue an immediate correction or credit."
                ],
                "context": ["billing"]
            },
            {
                "tag": "product_inquiry",
                "patterns": [
                    "Do you have wireless noise cancelling headphones?",
                    "What are the specs on the Aura Smartwatch?",
                    "Tell me about mechanical keyboard switches",
                    "Recommend a study desk lamp",
                    "In stock items"
                ],
                "responses": [
                    "We carry top-rated audio, wearables, and productivity essentials with 2-day priority dispatch!",
                    "Here are the product specifications and verified reviews:"
                ],
                "context": ["catalog"]
            },
            {
                "tag": "human_escalation",
                "patterns": [
                    "Talk to a human",
                    "Speak with live agent",
                    "Operator please",
                    "Escalate to manager",
                    "I want to talk to customer service representative"
                ],
                "responses": [
                    "Connecting you with our next available Tier-2 Support Specialist. Average wait time is under 2 minutes.",
                    "I have flagged this ticket for immediate human agent escalation with full conversational history attached."
                ],
                "context": ["live_support"]
            }
        ]
    }
    intents_path = os.path.join(BASE_DIR, "customer_support", "customer_support_intents.json")
    with open(intents_path, "w", encoding="utf-8") as f:
        json.dump(chatbot_intents, f, indent=2)

    # Conversational dialogues test cases
    dialogues = [
        {
            "conversation_id": "CONV-001",
            "customer_name": "David Miller",
            "turns": [
                {"role": "user", "text": "Hi, where is my order ORD-9824? It was supposed to be delivered yesterday."},
                {"role": "assistant", "text": "Hello David! Let me look up order ORD-9824 for you right now."},
                {"role": "system", "action": "Lookup order ORD-9824", "status": "Out for Delivery (Courier: FedEx, Tracking: 7894019283)"},
                {"role": "assistant", "text": "Your order #ORD-9824 contains the Aura ANC Wireless Headphones. It is currently Out for Delivery with FedEx and scheduled to arrive today by 4:30 PM."},
                {"role": "user", "text": "Great, thanks! Can I change the drop-off to the back porch?"},
                {"role": "assistant", "text": "I've added delivery instruction 'Leave at back porch' directly to the FedEx courier dispatch note for you!"}
            ]
        },
        {
            "conversation_id": "CONV-002",
            "customer_name": "Samantha Wu",
            "turns": [
                {"role": "user", "text": "I opened the box and the mechanical keyboard has a broken spacebar switch. I want to exchange it."},
                {"role": "assistant", "text": "I'm so sorry to hear that! Defective items are covered under our 100% Free Replacement Guarantee."},
                {"role": "assistant", "text": "I have created warranty replacement RMA #RMA-8491. A prepaid USPS return label has been emailed to you, and a brand new replacement unit has been queued for shipment today."}
            ]
        }
    ]
    dialogues_path = os.path.join(BASE_DIR, "customer_support", "customer_support_dialogues.json")
    with open(dialogues_path, "w", encoding="utf-8") as f:
        json.dump(dialogues, f, indent=2)

    print("Created customer support tickets, intents, and dialogue datasets.")

# ==========================================
# 3. CONTRACTS & LEGAL INTELLIGENCE
# ==========================================
def create_contract_datasets():
    contracts_data = [
        {
            "id": "DOC-901",
            "title": "Master Services Agreement (MSA) - CloudScale Analytics",
            "type": "Master Services Agreement (MSA)",
            "parties": ["OmniFlow Inc.", "CloudScale Analytics Inc."],
            "totalPages": 14,
            "riskLevel": "High Risk Flags",
            "riskScore": 72,
            "complianceScore": 82,
            "keyDates": {"effectiveDate": "2026-11-01", "expirationDate": "2028-10-31", "reviewDeadline": "2026-10-30"},
            "extractedClauses": [
                {"title": "Limitation of Liability", "status": "High Risk", "text": "Neither party shall limit liability for indirect, consequential, or punitive damages. Section 8.2 imposes unlimited liability for breach of confidentiality.", "recommendation": "Counter-propose mutual liability cap equal to 12 months fees paid."},
                {"title": "Governing Law & Jurisdiction", "status": "Acceptable", "text": "State of Delaware, without regard to conflicts of law provisions.", "recommendation": "Conforms to corporate legal standard."},
                {"title": "Intellectual Property Ownership", "status": "Acceptable", "text": "Customer retains all rights, title, and interest in Customer Data. Provider retains IP to platform algorithms.", "recommendation": "Clear ownership boundary maintained."},
                {"title": "Termination for Convenience", "status": "Warning", "text": "Customer may terminate only upon 90 days written notice; early termination fee of 50% remaining contract value applies.", "recommendation": "Negotiate down to 30 days notice with zero penalty."}
            ],
            "rawText": (
                "MASTER SERVICES AGREEMENT (MSA) - CLOUDSCALE ANALYTICS\n\n"
                "SECTION 8: LIMITATION OF LIABILITY AND INDEMNIFICATION\n"
                "8.1 Direct Damages: Except for breaches of Section 6 (Confidentiality) and Section 9 (Intellectual Property), "
                "each party's aggregate liability under this Agreement shall not exceed the total fees paid in the preceding twelve (12) months.\n"
                "8.2 Uncapped Liability: NOTWITHSTANDING ANYTHING TO THE CONTRARY, NEITHER PARTY SHALL BE SUBJECT TO ANY MONETARY LIMITATION OF LIABILITY WHATSOEVER "
                "FOR ANY BREACH OF CONFIDENTIAL INFORMATION, DATA PRIVACY OBLIGATIONS, OR REPUTATIONAL HARM.\n"
                "8.3 Governing Law: This Agreement shall be governed in all respects by the laws of the State of Delaware, without reference to conflict of laws principles.\n"
                "8.4 Cancellation for Convenience: Customer may terminate this agreement upon 90 days prior written notice subject to a 50% early termination fee of all remaining contract term value."
            )
        },
        {
            "id": "DOC-902",
            "title": "Mutual Non-Disclosure Agreement - Aurora BioTech Ltd.",
            "type": "Mutual Non-Disclosure Agreement (NDA)",
            "parties": ["OmniFlow Inc.", "Aurora BioTech Ltd."],
            "totalPages": 4,
            "riskLevel": "Low Risk",
            "riskScore": 12,
            "complianceScore": 98,
            "keyDates": {"effectiveDate": "2026-10-25", "expirationDate": "2029-10-25", "reviewDeadline": "Immediate"},
            "extractedClauses": [
                {"title": "Confidentiality Term", "status": "Safe", "text": "Obligations continue for a period of 3 years from disclosure date.", "recommendation": "Standard market term."},
                {"title": "Standard of Care", "status": "Safe", "text": "Same degree of care as used for own confidential materials, but not less than reasonable care.", "recommendation": "Standard clause."},
                {"title": "Exclusions", "status": "Safe", "text": "Information publicly known, independently developed, or rightfully received from third parties without restriction.", "recommendation": "Standard statutory exclusions."}
            ],
            "rawText": (
                "BILATERAL CONFIDENTIALITY AGREEMENT - AURORA BIOTECH LTD.\n\n"
                "SECTION 1: DEFINITIONS AND STANDARD OF CARE\n"
                "\"Confidential Information\" refers to all proprietary technical data, trade secrets, software architecture, and financial models disclosed by Disclosing Party to Receiving Party.\n\n"
                "SECTION 2: OBLIGATIONS OF CONFIDENTIALITY\n"
                "The Receiving Party agrees to protect the Confidential Information using the same degree of care it uses for its own confidential materials, "
                "but not less than reasonable care. Confidential Information shall not be disclosed to any third party except employees with a legitimate need-to-know.\n\n"
                "SECTION 3: TERM AND SURVIVAL\n"
                "The confidentiality obligations under this Agreement shall survive for a period of three (3) years from the date of final disclosure."
            )
        },
        {
            "id": "DOC-903",
            "title": "SOC 2 Type II Vendor Security Assessment - Datadive Inc.",
            "type": "Security Compliance Report",
            "parties": ["Datadive Inc.", "OmniFlow Security Office"],
            "totalPages": 48,
            "riskLevel": "Medium Risk",
            "riskScore": 38,
            "complianceScore": 91,
            "keyDates": {"auditPeriod": "Oct 2025 - Sep 2026", "issuedDate": "2026-10-01", "nextAudit": "2027-10-01"},
            "extractedClauses": [
                {"title": "Data Encryption in Transit & Rest", "status": "Safe", "text": "AES-256 for all stored data; TLS 1.3 enforced for transit.", "recommendation": "Meets Tier-1 security standards."},
                {"title": "Disaster Recovery Testing", "status": "Warning", "text": "Annual disaster recovery failover drill was delayed by 45 days in Q2 due to infrastructure migration.", "recommendation": "Require remediation confirmation and Q3 audit log."},
                {"title": "Access Management & MFA", "status": "Safe", "text": "100% of employee accounts enforce hardware security key 2FA.", "recommendation": "Complies with zero-trust posture."}
            ],
            "rawText": (
                "SOC 2 TYPE II VENDOR SECURITY ASSESSMENT REPORT - DATADIVE INC.\n"
                "Audit Scope: Security, Confidentiality, and Availability Trust Services Criteria\n"
                "Audit Period: October 1, 2025 through September 30, 2026\n\n"
                "SECTION III: MANAGEMENT ASSERTION AND SERVICE ORGANIZATION CONTROLS\n"
                "- Control CC6.1 (Logical Access): Hardware token MFA enforced for 100% of internal workforce.\n"
                "- Control CC6.6 (Data Protection): TLS 1.3 enforced on all external endpoints; customer database partitions encrypted with AES-256 with monthly KMS key rotation.\n"
                "- Control A1.2 (Availability & Disaster Recovery): Annual disaster recovery failover drill was delayed by 45 days in Q2 due to cloud provider region migration. Drill was subsequently conducted with recovery time objective (RTO) under 15 minutes."
            )
        }
    ]

    json_path = os.path.join(BASE_DIR, "contracts_legal", "contracts_test_suite.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(contracts_data, f, indent=2)

    # Save raw docs
    doc_map = {
        "msa_cloudscale_analytics.txt": contracts_data[0]["rawText"],
        "nda_aurora_biotech.txt": contracts_data[1]["rawText"],
        "soc2_datadive_compliance_audit.txt": contracts_data[2]["rawText"]
    }
    for filename, content in doc_map.items():
        filepath = os.path.join(BASE_DIR, "contracts_legal", "raw_documents", filename)
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
    print("Created legal contracts datasets.")

# ==========================================
# 4. RECRUITMENT & HR CANDIDATES
# ==========================================
def create_recruitment_datasets():
    candidates_data = [
        {
            "id": "CAN-01",
            "name": "Elena Rostova",
            "email": "elena.rostova@ai-research.org",
            "targetRole": "Senior AI Platform & Distributed Systems Engineer",
            "experienceYears": 8,
            "matchScore": 94,
            "matchRating": "Exceptional Match (>90%)",
            "education": "M.S. in Computer Science, Stanford University (GPA 3.9); B.S. in EECS, University of Michigan",
            "skills": ["Python", "PyTorch", "TypeScript", "Go", "FastAPI", "Ray", "vLLM", "Kubernetes", "Docker", "Kafka", "PostgreSQL", "pgvector", "Qdrant"],
            "strengths": "Operated multi-agent RAG workflow handling 12,000 req/min with p99 < 180ms. Cut GPU inference expenses by 38% via vLLM dynamic batching.",
            "gapFlags": "None identified for senior staff engineering requirements.",
            "recommendedInterviewQuestions": [
                "How did you design cache invalidation and vector indexing for the 12k req/min RAG architecture?",
                "Can you walk through your INT8 dynamic quantization implementation in vLLM?",
                "Describe your experience leading a distributed team across San Francisco and London."
            ],
            "stage": "Offer Extended",
            "rawResume": (
                "PROFESSIONAL SUMMARY:\n"
                "Senior AI Infrastructure Engineer with 8 years of experience building distributed model training clusters, real-time RAG pipelines, and autonomous agent orchestration systems.\n\n"
                "TECHNICAL EXPERTISE:\n"
                "- Languages & Frameworks: Python, PyTorch, TypeScript, Go, FastAPI, Next.js, C++\n"
                "- Distributed Systems & AI: Ray, vLLM, LangChain, LlamaIndex, Triton Inference Server, Kubernetes, Docker, Kafka\n"
                "- Cloud & Databases: AWS (EKS, EC2 H100), GCP, PostgreSQL, pgvector, Qdrant, Redis\n\n"
                "EXPERIENCE:\n"
                "Staff AI Platform Engineer | Cerebrum AI Labs (2022 - Present)\n"
                "- Designed and operated a multi-agent RAG workflow handling 12,000 requests/minute with p99 latency < 180ms.\n"
                "- Decreased GPU inference compute expenses by 38% through vLLM dynamic batching and INT8 quantization.\n"
                "- Mentored a distributed team of 9 engineers across San Francisco and London.\n\n"
                "Senior Backend Engineer | Apex FinTech Solutions (2018 - 2022)\n"
                "- Built event-driven transaction ledger processing $45M daily volume using Go and Apache Kafka.\n\n"
                "EDUCATION:\n"
                "M.S. in Computer Science | Stanford University (GPA 3.9)\n"
                "B.S. in Electrical Engineering & CS | University of Michigan"
            )
        },
        {
            "id": "CAN-02",
            "name": "Lucas Bennett",
            "email": "lucas.bennett.web@gmail.com",
            "targetRole": "Senior AI Platform Engineer",
            "experienceYears": 1.5,
            "matchScore": 48,
            "matchRating": "Low Match (~50% — Gap Analysis Test)",
            "education": "Associate Degree in Digital Media & Web Design, Portland Community College",
            "skills": ["HTML5", "CSS3", "JavaScript", "React basics", "Git", "Figma", "WordPress", "Bootstrap"],
            "strengths": "Responsive marketing landing pages and Figma-to-HTML conversion.",
            "gapFlags": "Missing 5+ years experience requirement; no distributed systems or Python/PyTorch background; no cloud infrastructure.",
            "recommendedInterviewQuestions": [
                "What backend or API technologies have you explored outside of client-side web development?",
                "Are you open to junior frontend web roles instead of the senior AI platform opening?"
            ],
            "stage": "Review - Auto Reject Recommended",
            "rawResume": (
                "OBJECTIVE:\n"
                "Enthusiastic Junior Web Developer with 1.5 years experience seeking to transition into full-stack and modern web engineering.\n\n"
                "SKILLS:\n"
                "HTML5, CSS3, Tailwind, JavaScript, React basics, Git, Figma, WordPress, Bootstrap.\n\n"
                "EXPERIENCE:\n"
                "Junior Frontend Developer | Horizon Creative Studio (2025 - Present)\n"
                "- Developed responsive marketing landing pages and converted Figma UI designs into interactive React templates.\n"
                "- Optimized image assets and improved Google Lighthouse performance scores from 65 to 92.\n\n"
                "Freelance Web Designer (2024 - 2025)\n"
                "- Designed branding collateral and small business Shopify websites.\n\n"
                "EDUCATION:\n"
                "Associate Degree in Digital Media & Web Design | Portland Community College"
            )
        },
        {
            "id": "CAN-03",
            "name": "Maya Lin",
            "email": "maya.lin.dev@gmail.com",
            "targetRole": "Senior AI Full-Stack Engineer",
            "experienceYears": 7,
            "matchScore": 96,
            "matchRating": "Exceptional Match",
            "education": "B.S. Computer Science, UC Berkeley",
            "skills": ["Python", "PyTorch", "TypeScript", "Next.js", "Docker", "PostgreSQL", "RAG Systems", "Kubernetes"],
            "strengths": "Built end-to-end multi-agent orchestration for enterprise search; reduced inference latency by 42%.",
            "gapFlags": "Limited mobile app development experience (not required for role).",
            "recommendedInterviewQuestions": [
                "Can you walk us through the memory architecture of the RAG system you built at Voxel AI?",
                "How did you prevent hallucinations when parsing structured JSON from LLM outputs?"
            ],
            "stage": "Offer Extended",
            "rawResume": (
                "MAYA LIN — Full-Stack AI Engineer\n"
                "Email: maya.lin.dev@gmail.com | Portfolio: mayalin.ai\n\n"
                "SUMMARY:\n"
                "7 years of experience engineering high-performance web applications and enterprise LLM pipelines.\n\n"
                "CORE SKILLS:\n"
                "TypeScript, Next.js, Python, PyTorch, LangChain, PostgreSQL, Redis, Kubernetes, Docker, AWS.\n\n"
                "PROFESSIONAL EXPERIENCE:\n"
                "Staff Software Engineer | Voxel AI (2022 - Present)\n"
                "- Engineered multi-agent AI search mesh used by 45,000 monthly active enterprise users.\n"
                "- Reduced end-to-end latency by 42% through streaming server-sent events (SSE) and token caching.\n"
                "Senior Frontend Engineer | DataCraft Labs (2019 - 2022)\n"
                "- Built data visualization workbench using React, D3.js, and WebGL.\n\n"
                "EDUCATION:\n"
                "B.S. in Computer Science | University of California, Berkeley"
            )
        }
    ]

    json_path = os.path.join(BASE_DIR, "recruitment", "candidates_test_suite.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(candidates_data, f, indent=2)

    res_map = {
        "resume_elena_rostova_senior_ai.txt": candidates_data[0]["rawResume"],
        "resume_lucas_bennett_junior_web.txt": candidates_data[1]["rawResume"],
        "resume_maya_lin_staff_ai.txt": candidates_data[2]["rawResume"]
    }
    for filename, content in res_map.items():
        filepath = os.path.join(BASE_DIR, "recruitment", "raw_resumes", filename)
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
    print("Created recruitment candidates datasets.")

# ==========================================
# 5. FINANCE ANOMALIES & LEDGER
# ==========================================
def create_finance_datasets():
    finance_data = {
        "period": "Q3 2026 Financial Operations Review",
        "summaryMetrics": {
            "totalBudget": 1250000,
            "totalActual": 1420500,
            "varianceAmount": 170500,
            "variancePercent": 13.6,
            "direction": "Over Budget",
            "anomaliesDetected": 3
        },
        "departmentVariances": [
            {"dept": "Engineering & R&D", "budget": 620000, "actual": 785000, "variance": 165000, "pct": 26.6, "status": "Critical Overrun", "reason": "Unanticipated LLM GPU cluster compute surge during Q3 model fine-tuning."},
            {"dept": "Marketing & Growth", "budget": 280000, "actual": 257000, "variance": -23000, "pct": -8.2, "status": "Under Budget", "reason": "Deferred European roadshow sponsorship to Q4."},
            {"dept": "Sales & RevOps", "budget": 190000, "actual": 204000, "variance": 14000, "pct": 7.4, "status": "Within Tolerance", "reason": "Additional sales enablement software licenses for new hires."},
            {"dept": "General & Administrative", "budget": 160000, "actual": 174500, "variance": 14500, "pct": 9.1, "status": "Within Tolerance", "reason": "Legal audit fees for annual SOC 2 renewal."}
        ],
        "anomalies": [
            {
                "id": "ANOM-101",
                "type": "Duplicate Expense Submission",
                "severity": "High",
                "amount": 1840.00,
                "parties": "Employee #418 & Employee #502",
                "date": "2026-10-18",
                "desc": "Two distinct expense reports submitted with identical receipt image for client dinner at Le Bernardin.",
                "recommendedAction": "Auto-hold reimbursement; request manager clarification."
            },
            {
                "id": "ANOM-102",
                "type": "Weekend High-Value Wire Request",
                "severity": "Critical",
                "amount": 48500.00,
                "parties": "Vendor 'Skyward Media Group'",
                "date": "2026-10-25 02:14 AM",
                "desc": "Wire transfer initiated on Sunday outside business hours; vendor bank details updated 48 hrs prior.",
                "recommendedAction": "Freeze payment execution; require dual CFO authentication."
            },
            {
                "id": "ANOM-103",
                "type": "Recurring Ghost Subscription",
                "severity": "Medium",
                "amount": 350.00,
                "parties": "SaaS vendor 'DesignPulse Pro'",
                "date": "Monthly Active (6 mos)",
                "desc": "Monthly charge active for past 6 months with zero logged logins or API calls from licensed users.",
                "recommendedAction": "Auto-trigger subscription cancellation workflow."
            }
        ]
    }

    json_path = os.path.join(BASE_DIR, "finance", "finance_reporting_test_suite.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(finance_data, f, indent=2)

    csv_path = os.path.join(BASE_DIR, "finance", "corporate_expense_anomalies.csv")
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["anomaly_id", "type", "severity", "amount", "parties_involved", "date_detected", "description", "action_taken"])
        for a in finance_data["anomalies"]:
            writer.writerow([a["id"], a["type"], a["severity"], a["amount"], a["parties"], a["date"], a["desc"], a["recommendedAction"]])

    print("Created finance anomalies & reporting datasets.")

# ==========================================
# 6. IT OPS & AUTO-HEALING RUNBOOKS
# ==========================================
def create_itops_datasets():
    itops_data = {
        "activeIncidents": [
            {
                "id": "INC-8821",
                "title": "Frankfurt Kubernetes Node Disk Pressure > 92%",
                "service": "k8s-worker-fra-04",
                "severity": "P2 - High",
                "status": "Auto-Healing In Progress",
                "assignedBot": "K8s Self-Healing Agent",
                "stepsTaken": [
                    "Detected disk utilization spike (93.4%) at 04:42 AM",
                    "Executed diagnostic runbook: Found runaway log file in /var/log/containers",
                    "Triggered automated log rotation and ephemeral container prune",
                    "Disk utilization reduced to 34.2% - Cluster health restored"
                ]
            },
            {
                "id": "INC-8824",
                "title": "User Locked Out: Okta MFA Token Desynchronization",
                "service": "Okta Identity Provider",
                "severity": "P3 - Medium",
                "status": "Auto-Resolved",
                "assignedBot": "Identity Automation Bot",
                "stepsTaken": [
                    "Received ticket from user 'r.cooper@company.com'",
                    "Validated user identity via secondary Slack biometric ping",
                    "Issued automated Okta TOTP factor reset",
                    "Temporary bypass code sent via encrypted SMS - Closed in 42 seconds"
                ]
            },
            {
                "id": "INC-8829",
                "title": "Temporary AWS S3 ReadOnly IAM Role Request",
                "service": "AWS IAM / Security",
                "severity": "P4 - Low",
                "status": "Awaiting Manager Approval",
                "assignedBot": "Access Provisioning Bot",
                "stepsTaken": [
                    "Contractor 'j.smith' requested temporary bucket access for dataset ingest",
                    "Automated policy generator drafted least-privilege 24-hour scoped IAM role",
                    "Awaiting one-click approval from Engineering Director"
                ]
            }
        ],
        "runbooks": [
            {
                "id": "rb-1",
                "name": "Emergency Redis Cache Pool Flush & Restart",
                "target": "redis-cluster-prod",
                "desc": "Gracefully flushes stale cache keys and cycles connection pools across cluster replicas.",
                "estTime": "12 seconds",
                "risk": "Low"
            },
            {
                "id": "rb-2",
                "name": "Let's Encrypt Wildcard SSL Certificate Auto-Renewal",
                "target": "*.api.omniflow.internal",
                "desc": "Executes DNS-01 ACME challenge via Cloudflare API and pushes refreshed certs to Envoy proxies.",
                "estTime": "18 seconds",
                "risk": "Low"
            },
            {
                "id": "rb-3",
                "name": "Employee Offboarding & Access Revocation Sequence",
                "target": "Identity & SaaS Ecosystem",
                "desc": "Instantly terminates active sessions across Google, Okta, GitHub, Slack, AWS, and revokes VPN certificates.",
                "estTime": "8 seconds",
                "risk": "High (Irreversible)"
            }
        ]
    }

    json_path = os.path.join(BASE_DIR, "itops", "itops_incidents_runbooks.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(itops_data, f, indent=2)
    print("Created IT ops incidents & runbook datasets.")

# ==========================================
# 7. MASTER CONSOLIDATED TEST SUITE (1-CLICK LOAD)
# ==========================================
def create_master_suite():
    master_path = os.path.join(BASE_DIR, "omniflow_master_test_suite.json")
    with open(os.path.join(BASE_DIR, "invoices", "invoices_test_suite.json"), "r", encoding="utf-8") as f:
        invoices = json.load(f)
    with open(os.path.join(BASE_DIR, "customer_support", "support_tickets_enterprise.json"), "r", encoding="utf-8") as f:
        emails = json.load(f)
    with open(os.path.join(BASE_DIR, "contracts_legal", "contracts_test_suite.json"), "r", encoding="utf-8") as f:
        contracts = json.load(f)
    with open(os.path.join(BASE_DIR, "recruitment", "candidates_test_suite.json"), "r", encoding="utf-8") as f:
        candidates = json.load(f)
    with open(os.path.join(BASE_DIR, "finance", "finance_reporting_test_suite.json"), "r", encoding="utf-8") as f:
        finance = json.load(f)
    with open(os.path.join(BASE_DIR, "itops", "itops_incidents_runbooks.json"), "r", encoding="utf-8") as f:
        itops = json.load(f)

    master = {
        "version": "4.2.0",
        "description": "OmniFlow AI Enterprise Test Datasets Collection",
        "generatedAt": "2026-10-29",
        "datasets": {
            "invoices": invoices,
            "emails": emails,
            "contracts": contracts,
            "candidates": candidates,
            "financeReporting": finance,
            "itops": itops
        }
    }
    with open(master_path, "w", encoding="utf-8") as f:
        json.dump(master, f, indent=2)
    print("Created master consolidated dataset bundle: omniflow_master_test_suite.json")

# ==========================================
# 8. BENCHMARK SAMPLE EXTRACTION
# ==========================================
def create_benchmark_sample():
    full_csv = os.path.join(BASE_DIR, "benchmark", "all_support_tickets_benchmark.csv")
    sample_csv = os.path.join(BASE_DIR, "benchmark", "support_tickets_sample_500.csv")
    sample_json = os.path.join(BASE_DIR, "benchmark", "support_tickets_sample_500.json")

    if os.path.exists(full_csv):
        sample_rows = []
        with open(full_csv, "r", encoding="utf-8", errors="ignore") as f:
            reader = csv.DictReader(f)
            for i, row in enumerate(reader):
                if i >= 500:
                    break
                sample_rows.append(row)

        if sample_rows:
            # Write sample CSV
            with open(sample_csv, "w", newline="", encoding="utf-8") as f:
                writer = csv.DictWriter(f, fieldnames=sample_rows[0].keys())
                writer.writeheader()
                writer.writerows(sample_rows)

            # Write sample JSON
            with open(sample_json, "w", encoding="utf-8") as f:
                json.dump(sample_rows, f, indent=2)
            print(f"Extracted 500-ticket benchmark sample (CSV + JSON).")

if __name__ == "__main__":
    print("Initializing dataset creation...")
    ensure_dirs()
    create_invoice_datasets()
    create_customer_support_datasets()
    create_contract_datasets()
    create_recruitment_datasets()
    create_finance_datasets()
    create_itops_datasets()
    create_master_suite()
    create_benchmark_sample()
    print("All test datasets generated successfully!")
