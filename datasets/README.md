# OmniFlow AI & Customer Support ChatBot — Test Datasets Suite

This directory contains comprehensive, ready-to-use test datasets, real-world benchmarks, and raw input files for testing the **OmniFlow AI Autonomous Operations Platform** and **Customer Support AI Chatbot**.

---

## 📂 Dataset Directory Structure

```text
datasets/
├── OmniFlow_Test_Datasets_Report.pdf          # 5-page publication-grade PDF report specification
├── README.md                                  # This documentation guide
├── download_datasets.py                       # Automated script to download & regenerate datasets
├── omniflow_master_test_suite.json            # Consolidated JSON test suite for 1-click importing
│
├── customer_support/                          # Customer Support & Chatbot Datasets
│   ├── customer_support_intents.json          # Chatbot intents, pattern phrases, and bot responses
│   ├── customer_support_dialogues.json        # Multi-turn customer service dialogues (order tracking, exchanges)
│   ├── support_tickets_enterprise.json        # Enterprise support emails & tickets with sentiment & SLA
│   └── support_tickets_enterprise.csv         # Tabular export of enterprise tickets with routing queues
│
├── invoices/                                  # Accounts Payable & Invoice Datasets
│   ├── invoices_test_suite.json               # Full structured invoices (items, tax, GL codes, PO match)
│   ├── invoices_ledger.csv                    # Financial AP ledger export (CSV)
│   └── raw_ocr/                               # Raw unformatted OCR text files for testing ingestion
│       ├── invoice_1_nexus_gpu_cloud.txt      # Enterprise GPU compute cluster invoice ($21,850.00)
│       ├── invoice_2_sentinel_cybersecurity.txt# Endpoint detection & SOC monitoring ($16,750.00)
│       ├── invoice_3_apex_cloud_infra.txt     # Dedicated H100 GPU compute invoice ($14,250.00)
│       ├── invoice_4_starlight_logistics.txt  # Air freight invoice with flagged bank changes ($3,820.50)
│       └── invoice_5_vertex_office_supplies.txt# Facilities invoice with PO mismatch ($914.93)
│
├── contracts_legal/                           # Legal & Document Intelligence Datasets
│   ├── contracts_test_suite.json              # Extracted covenants, risk scores (12-72), redlines
│   └── raw_documents/                         # Full contract raw text files
│       ├── msa_cloudscale_analytics.txt       # MSA with High-Risk uncapped liability in Section 8.2
│       ├── nda_aurora_biotech.txt             # Mutual Non-Disclosure Agreement (Low Risk)
│       └── soc2_datadive_compliance_audit.txt # SOC 2 Type II Vendor Audit Report (Medium Risk)
│
├── recruitment/                               # HR & Candidate Screening Datasets
│   ├── candidates_test_suite.json             # Profiles, skills, match scores, generated interview Qs
│   └── raw_resumes/                           # Raw candidate resume text files
│       ├── resume_elena_rostova_senior_ai.txt # Staff AI Platform Engineer (Match: 94%)
│       ├── resume_lucas_bennett_junior_web.txt# Junior Web Developer (Match: 48% — tests gap detection)
│       └── resume_maya_lin_staff_ai.txt       # Senior Full-Stack AI Engineer (Match: 96%)
│
├── finance/                                   # Financial Reporting & Anomaly Detection Datasets
│   ├── finance_reporting_test_suite.json      # Budget vs Actuals ($1.42M actual vs $1.25M budget)
│   └── corporate_expense_anomalies.csv        # Flagged fraudulent / suspicious corporate transactions
│
├── itops/                                     # IT Operations & Auto-Healing Runbooks Datasets
│   └── itops_incidents_runbooks.json          # P1-P4 incidents, self-healing execution logs & runbooks
│
└── benchmark/                                 # Public Open-Source Benchmark Datasets
    ├── all_support_tickets_benchmark.csv      # 48,550 real IT support tickets (Microsoft/Endava NLP dataset, 14.98 MB)
    ├── support_tickets_sample_500.csv         # Curated 500-ticket benchmark sample (CSV)
    ├── support_tickets_sample_500.json        # Curated 500-ticket benchmark sample (JSON)
    └── customer_support_queries.csv           # 20 standard customer service queries
```

---

## 🚀 How to Use the Datasets

### Method 1: Using the Web App UI (Interactive)
1. Run `start.bat` or `npm run dev` to start the local web server at `http://127.0.0.1:8000`.
2. Open the **Datasets** modal from the header:
   - Click any **"Download"** button to export the JSON or CSV file to your local computer.
   - Click **"Load into Workspace"** to test live parsing, sentiment analysis, risk scoring, or candidate matching immediately in the UI.

### Method 2: Testing via Python
Run the automated downloader/refresh script at any time:
```bash
python datasets/download_datasets.py
```

### Method 3: Ingesting into NLP / ML Models
- **Intent Classification & Chatbots**: Load `datasets/customer_support/customer_support_intents.json` or `datasets/benchmark/all_support_tickets_benchmark.csv` into Pandas:
```python
import pandas as pd

df = pd.read_csv("datasets/benchmark/support_tickets_sample_500.csv")
print(df.head())
```

- **OCR & Document Extraction**:
Load raw files from `datasets/invoices/raw_ocr/` or `datasets/contracts_legal/raw_documents/` directly into OCR pipelines or prompt LLMs to extract JSON entities.
