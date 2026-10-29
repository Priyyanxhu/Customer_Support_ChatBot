# OmniFlow AI — Enterprise Test Datasets Collection

Use these ready-to-copy test datasets or downloaded files to test the interactive AI extraction, classification, and scoring features across all OmniFlow AI modules.

> [!TIP]
> **Datasets Download Center is Live in the Web App!**
> You can download any dataset file directly (JSON, CSV, TXT) or load them with 1 click into your active workspace by clicking the **"Datasets"** button in the top navigation header or opening **Test Datasets Center** from the Overview tab.
>
> All dataset files are also saved locally in the [`datasets/`](file:///d:/Customer%20_Support%20_ChatBot/datasets/) directory.

### Quick File Links:
* **Datasets PDF Report:** [`OmniFlow_Test_Datasets_Report.pdf`](file:///d:/Customer%20_Support%20_ChatBot/OmniFlow_Test_Datasets_Report.pdf) (Complete 5-page publication-grade PDF specification)
* **Consolidated Master Suite:** [`datasets/omniflow_master_test_suite.json`](file:///d:/Customer%20_Support%20_ChatBot/datasets/omniflow_master_test_suite.json) (All modules, 40 KB)
* **Large Public Benchmark:** [`datasets/benchmark/all_support_tickets_benchmark.csv`](file:///d:/Customer%20_Support%20_ChatBot/datasets/benchmark/all_support_tickets_benchmark.csv) (48,550 real support tickets, 14.98 MB)
* **Curated Benchmark Sample:** [`datasets/benchmark/support_tickets_sample_500.csv`](file:///d:/Customer%20_Support%20_ChatBot/datasets/benchmark/support_tickets_sample_500.csv) (500 tickets, 144 KB)
* **Customer Support Chatbot Intents:** [`datasets/customer_support/customer_support_intents.json`](file:///d:/Customer%20_Support%20_ChatBot/datasets/customer_support/customer_support_intents.json)
* **Customer Support Tickets:** [`datasets/customer_support/support_tickets_enterprise.csv`](file:///d:/Customer%20_Support%20_ChatBot/datasets/customer_support/support_tickets_enterprise.csv)
* **Invoices Ledger:** [`datasets/invoices/invoices_ledger.csv`](file:///d:/Customer%20_Support%20_ChatBot/datasets/invoices/invoices_ledger.csv)
* **Legal Contracts:** [`datasets/contracts_legal/contracts_test_suite.json`](file:///d:/Customer%20_Support%20_ChatBot/datasets/contracts_legal/contracts_test_suite.json)
* **Candidate Resumes:** [`datasets/recruitment/candidates_test_suite.json`](file:///d:/Customer%20_Support%20_ChatBot/datasets/recruitment/candidates_test_suite.json)
* **Corporate Finance Anomalies:** [`datasets/finance/corporate_expense_anomalies.csv`](file:///d:/Customer%20_Support%20_ChatBot/datasets/finance/corporate_expense_anomalies.csv)
* **IT Ops Incidents & Runbooks:** [`datasets/itops/itops_incidents_runbooks.json`](file:///d:/Customer%20_Support%20_ChatBot/datasets/itops/itops_incidents_runbooks.json)
* **Downloader Script:** [`datasets/download_datasets.py`](file:///d:/Customer%20_Support%20_ChatBot/datasets/download_datasets.py)
* **Full Datasets Guide:** [`datasets/README.md`](file:///d:/Customer%20_Support%20_ChatBot/datasets/README.md)

---

## 1. 🧾 Invoices & AP Automation Datasets
*(Use in: **Invoices** tab -> click **"Paste / Upload Raw Invoice"**)*

### Dataset 1A: Enterprise GPU Cloud Compute & Networking
```text
NEXUS CLOUD INFRASTRUCTURE LLC
100 Federal Street, 28th Floor, Boston, MA 02110
Tax ID: US-04-3910582
Invoice Number: INV-2026-7740
Purchase Order: PO-9920-NEXUS
Issue Date: 2026-10-24 | Due Date: 2026-11-23 | Terms: Net 30
Billed to: OmniFlow Enterprise Operations Inc.

Itemized Billing:
1. Dedicated NVIDIA HGX H100 8-GPU Node (720 hrs @ $22.50/hr) = $16,200.00
2. NVLink Multi-Node Interconnect Fabric (400 Gbps) = $2,400.00
3. Distributed Ceph Object Storage Cluster (50 TB) = $1,750.00
4. 24/7 Enterprise Tier-1 Support SLA = $1,500.00

Subtotal: $21,850.00
State Sales Tax (0.0% Exempt): $0.00
Total Due: $21,850.00 USD
Remit via ACH: Silicon Valley Bank | Routing: 121140399 | Acct: 884920194
```

### Dataset 1B: Cybersecurity & SaaS Platform Licensing
```text
SENTINEL DEFENSE SYSTEMS INC.
450 Lexington Ave, Suite 1200, New York, NY 10017
Tax ID: US-13-8829104
Invoice Number: INV-2026-4412
Purchase Order: PO-3310-SENT
Issue Date: 2026-10-26 | Due Date: 2026-11-10 | Terms: Net 15
Billed to: OmniFlow Operations Dept.

Line Items:
- Enterprise Endpoint Detection & Response (500 agent seats @ $18.00/mo) = $9,000.00
- Cloud Security Posture Management (CSPM) Core Scanner = $3,500.00
- 24/7 Managed SOC Incident Monitoring Service = $4,250.00

Subtotal: $16,750.00
Tax: $0.00
Total Amount Payable: $16,750.00 USD
Wire Transfer: JPMorgan Chase | Routing: 021000021 | Acct: 994019283
```

---

## 2. ✉️ Customer Support & Email Triage Datasets
*(Use in: **Emails** tab -> click **"Classify Custom Email"**)*

### Dataset 2A: Urgent Billing Dispute & SLA Breach (Triggers Critical SLA & Frustrated Sentiment)
* **Subject:**
```text
CRITICAL: Double billed $36,000 and service disrupted during annual renewal
```
* **Body:**
```text
Hello Support and Executive Team,

We just reviewed our corporate banking records and discovered that our account was debited $36,000 twice on October 26th for invoice #INV-8820. To make matters worse, our API rate limit was throttled yesterday causing 3 hours of customer-facing downtime during our quarterly product launch.

This is completely unacceptable for an enterprise SLA contract. We require an immediate refund of the duplicate $36,000 debit today, plus an official root-cause incident analysis and service credit for yesterday's downtime. If this is not resolved within 2 hours, we will escalate to our legal counsel and freeze our contract renewal.

Jonathan Sterling
Chief Technology Officer, Vantage Global Logistics
```

### Dataset 2B: High-Value Enterprise Sales Demo (Triggers Delighted Sentiment & High SLA)
* **Subject:**
```text
Inbound RFP: Enterprise AI Operations Platform for 1,200 Global Users
```
* **Body:**
```text
Hi OmniFlow Team,

I lead Global IT and Shared Services at Horizon Health Systems. We are actively evaluating modern workflow automation suites to replace our legacy ServiceNow and UiPath installations across our 1,200 operations staff.

We are specifically impressed by your autonomous multi-agent mesh and zero-touch IT runbook execution. Could you arrange a 45-minute technical demo with your solutions architecture team next Wednesday or Thursday? Please also confirm if you provide HIPAA Business Associate Agreements (BAA) and private on-premise container deployment.

Best regards,
Dr. Rachel Vance
VP of Enterprise Technology, Horizon Health Systems
```

### Dataset 2C: Security & GDPR Compliance Request (Triggers Legal & Compliance Queue)
* **Subject:**
```text
Annual Vendor Security Audit: Request for updated SOC-2 Type II and ISO 27001
```
* **Body:**
```text
Dear Security and Privacy Team,

In accordance with our vendor governance framework, our Information Security office is conducting its annual third-party risk review for OmniFlow. 

Please provide your most recent SOC-2 Type II audit report covering the period through Q3 2026, along with your ISO/IEC 27001:2022 certificate and updated Sub-processor list. Please submit these documents to our vendor portal by November 15, 2026.

Thank you,
Michael Thorne
Senior IT Auditor, Barclay Capital Partners
```

---

## 3. 📄 Contract Intelligence & Document Datasets
*(Use in: **Documents** tab -> click **"Ingest Custom Document"**)*

### Dataset 3A: Master Services Agreement with High-Risk Liability Clause
* **Document Title:**
```text
Enterprise Cloud MSA - VectorWave Analytics Inc.
```
* **Contract Content:**
```text
SECTION 8: LIMITATION OF LIABILITY AND INDEMNIFICATION
8.1 Direct Damages: Except for breaches of Section 6 (Confidentiality) and Section 9 (Intellectual Property), each party's aggregate liability under this Agreement shall not exceed the total fees paid in the preceding twelve (12) months.
8.2 Uncapped Liability: NOTWITHSTANDING ANYTHING TO THE CONTRARY, NEITHER PARTY SHALL BE SUBJECT TO ANY MONETARY LIMITATION OF LIABILITY WHATSOEVER FOR ANY BREACH OF CONFIDENTIAL INFORMATION, DATA PRIVACY OBLIGATIONS, OR REPUTATIONAL HARM.
8.3 Governing Law: This Agreement shall be governed in all respects by the laws of the State of Delaware, without reference to conflict of laws principles.
8.4 Cancellation for Convenience: Customer may terminate this agreement upon 90 days prior written notice subject to a 50% early termination fee of all remaining contract term value.
```

### Dataset 3B: Mutual Non-Disclosure Agreement (Standard Low Risk)
* **Document Title:**
```text
Bilateral Confidentiality Agreement - Aurora BioTech Ltd.
```
* **Contract Content:**
```text
SECTION 1: DEFINITIONS AND STANDARD OF CARE
"Confidential Information" refers to all proprietary technical data, trade secrets, software architecture, and financial models disclosed by Disclosing Party to Receiving Party.
SECTION 2: OBLIGATIONS OF CONFIDENTIALITY
The Receiving Party agrees to protect the Confidential Information using the same degree of care it uses for its own confidential materials, but not less than reasonable care. Confidential Information shall not be disclosed to any third party except employees with a legitimate need-to-know.
SECTION 3: TERM AND SURVIVAL
The confidentiality obligations under this Agreement shall survive for a period of three (3) years from the date of final disclosure.
```

---

## 4. 👥 Candidate Resume Datasets (People Ops / HR)
*(Use in: **Recruitment** tab -> click **"Ingest Custom Resume"**)*

### Dataset 4A: Senior AI Platform & Distributed Systems Engineer (High Match >90%)
* **Candidate Name:**
```text
Elena Rostova
```
* **Resume Content:**
```text
PROFESSIONAL SUMMARY:
Senior AI Infrastructure Engineer with 8 years of experience building distributed model training clusters, real-time RAG pipelines, and autonomous agent orchestration systems.

TECHNICAL EXPERTISE:
- Languages & Frameworks: Python, PyTorch, TypeScript, Go, FastAPI, Next.js, C++
- Distributed Systems & AI: Ray, vLLM, LangChain, LlamaIndex, Triton Inference Server, Kubernetes, Docker, Kafka
- Cloud & Databases: AWS (EKS, EC2 H100), GCP, PostgreSQL, pgvector, Qdrant, Redis

EXPERIENCE:
Staff AI Platform Engineer | Cerebrum AI Labs (2022 - Present)
- Designed and operated a multi-agent RAG workflow handling 12,000 requests/minute with p99 latency < 180ms.
- Decreased GPU inference compute expenses by 38% through vLLM dynamic batching and INT8 quantization.
- Mentored a distributed team of 9 engineers across San Francisco and London.

Senior Backend Engineer | Apex FinTech Solutions (2018 - 2022)
- Built event-driven transaction ledger processing $45M daily volume using Go and Apache Kafka.

EDUCATION:
M.S. in Computer Science | Stanford University (GPA 3.9)
B.S. in Electrical Engineering & CS | University of Michigan
```

### Dataset 4B: Junior Web Developer (Low Match ~50% — Tests Gap Analysis)
* **Candidate Name:**
```text
Lucas Bennett
```
* **Resume Content:**
```text
OBJECTIVE:
Enthusiastic Junior Web Developer with 1.5 years experience seeking to transition into full-stack and modern web engineering.

SKILLS:
HTML5, CSS3, Tailwind, JavaScript, React basics, Git, Figma, WordPress, Bootstrap.

EXPERIENCE:
Junior Frontend Developer | Horizon Creative Studio (2025 - Present)
- Developed responsive marketing landing pages and converted Figma UI designs into interactive React templates.
- Optimized image assets and improved Google Lighthouse performance scores from 65 to 92.

Freelance Web Designer (2024 - 2025)
- Designed branding collateral and small business Shopify websites.

EDUCATION:
Associate Degree in Digital Media & Web Design | Portland Community College
```

---

## 5. 🤖 OmniFlow Copilot Natural Language Prompts
*(Open Copilot with <kbd>Ctrl</kbd> + <kbd>/</kbd> and paste any of these)*

1. `"Extract invoice for Apex Cloud and verify 3-way PO match"`
2. `"Classify urgent billing dispute email from Marcus Vance"`
3. `"Audit high risk contract clauses in CloudScale MSA"`
4. `"Screen candidate Maya Lin and check onboarding stage"`
5. `"What are our top financial anomalies and budget variances?"`
6. `"Execute emergency Redis cache pool flush runbook"`
7. `"How many tasks have we automated and what are our hours saved?"`
