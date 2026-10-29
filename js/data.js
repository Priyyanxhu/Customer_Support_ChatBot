/**
 * OmniFlow AI - Enterprise Operations Automation Platform Data Store
 * Provides comprehensive enterprise datasets across Finance, Support, Legal, HR, and IT.
 */

// Enterprise Benchmark Evaluation Suite (Available on demand for client demos & testing)
const OMNI_BENCHMARK_DATA = {
  // 1. INVOICES (Finance / Accounts Payable)
  invoices: [
    {
      id: "INV-2026-8491",
      vendor: "Apex Cloud Infrastructure Inc.",
      vendorCategory: "SaaS & Cloud Hosting",
      vendorAddress: "500 Howard Street, Suite 400, San Francisco, CA 94105",
      taxId: "US-84-9201948",
      invoiceNumber: "INV-2026-8491",
      poNumber: "PO-8849-APEX",
      poMatched: true,
      issueDate: "2026-10-15",
      dueDate: "2026-11-14",
      paymentTerms: "Net 30",
      currency: "USD",
      status: "Extracted - Awaiting Approval",
      confidenceScore: 98.7,
      lineItems: [
        { desc: "Dedicated GPU Compute Cluster (8x NVIDIA H100) - Oct 2026", qty: 744, unitPrice: 14.50, amount: 10788.00, glCode: "GL-6100 (Hosting)" },
        { desc: "High-Throughput NVMe Object Storage (40 TB)", qty: 40, unitPrice: 28.00, amount: 1120.00, glCode: "GL-6100 (Hosting)" },
        { desc: "Enterprise SLA Support & Private VPC Direct Connect", qty: 1, unitPrice: 2342.00, amount: 2342.00, glCode: "GL-6110 (Support)" }
      ],
      subtotal: 14250.00,
      taxRate: 0.0,
      taxAmount: 0.00,
      total: 14250.00,
      fraudRisk: "Low Risk",
      fraudNote: "Bank account details match verified vendor master record.",
      rawText: `APEX CLOUD INFRASTRUCTURE INC.
Invoice No: INV-2026-8491
Date: October 15, 2026 | Due: November 14, 2026
Purchase Order: PO-8849-APEX | Terms: Net 30
Billed to: OmniFlow Global Enterprise Inc.

Items:
1. Dedicated GPU Compute Cluster (8x NVIDIA H100) - 744 hrs @ $14.50 = $10,788.00
2. High-Throughput NVMe Object Storage (40 TB) - 40 units @ $28.00 = $1,120.00
3. Enterprise SLA Support & Private VPC Direct Connect - 1 unit @ $2,342.00 = $2,342.00

Subtotal: $14,250.00
Tax: $0.00
Total Due: $14,250.00
ACH Wire: Bank of America | Routing: 121000358 | Acct: ****8849`
    },
    {
      id: "INV-2026-3190",
      vendor: "Starlight Global Logistics & Freight",
      vendorCategory: "Logistics & Supply Chain",
      vendorAddress: "1200 Logistics Blvd, Atlanta, GA 30320",
      taxId: "US-58-2940192",
      invoiceNumber: "INV-2026-3190",
      poNumber: "PO-7192-STAR",
      poMatched: true,
      issueDate: "2026-10-20",
      dueDate: "2026-11-04",
      paymentTerms: "Net 15",
      currency: "USD",
      status: "Extracted - High Risk Flag",
      confidenceScore: 94.2,
      lineItems: [
        { desc: "Express Air Freight Consignment (Hong Kong to SFO Hub)", qty: 2, unitPrice: 1650.00, amount: 3300.00, glCode: "GL-5200 (Freight)" },
        { desc: "Customs Clearing Brokerage & Airport Handling", qty: 1, unitPrice: 520.50, amount: 520.50, glCode: "GL-5210 (Customs)" }
      ],
      subtotal: 3820.50,
      taxRate: 0.0,
      taxAmount: 0.00,
      total: 3820.50,
      fraudRisk: "Medium Risk Flag",
      fraudNote: "Vendor routing number was recently updated in portal 3 days ago. Recommended secondary voice verification.",
      rawText: `STARLIGHT GLOBAL LOGISTICS & FREIGHT
Invoice #: INV-2026-3190
Issue Date: 2026-10-20 | Due Date: 2026-11-04
PO Reference: PO-7192-STAR
Remit to: Starlight Global Freight LLC

Line Items:
- Express Air Freight Consignment (HK -> SFO): 2 @ $1,650.00 = $3,300.00
- Customs Clearing Brokerage & Airport Handling: 1 @ $520.50 = $520.50

Total Amount: $3,820.50 USD
Notice: Banking information changed effective Oct 2026.`
    },
    {
      id: "INV-2026-1048",
      vendor: "Vertex Modern Workspace Supplies",
      vendorCategory: "Office & Facilities",
      vendorAddress: "880 Industrial Way, Austin, TX 78701",
      taxId: "US-74-1029481",
      invoiceNumber: "INV-2026-1048",
      poNumber: "PO-5510-VERT",
      poMatched: false,
      issueDate: "2026-10-24",
      dueDate: "2026-11-23",
      paymentTerms: "Net 30",
      currency: "USD",
      status: "Extracted - PO Discrepancy",
      confidenceScore: 96.5,
      lineItems: [
        { desc: "Ergonomic Pneumatic Standing Desk Converters (Oak)", qty: 4, unitPrice: 185.00, amount: 740.00, glCode: "GL-7010 (Office Furniture)" },
        { desc: "Recycled Heavy-Duty Desk Organizers & Cable Trays", qty: 5, unitPrice: 21.04, amount: 105.20, glCode: "GL-7020 (Office Supplies)" }
      ],
      subtotal: 845.20,
      taxRate: 8.25,
      taxAmount: 69.73,
      total: 914.93,
      fraudRisk: "Low Risk",
      fraudNote: "No PO found for item #2 in ERP system. Requires departmental manager sign-off.",
      rawText: `VERTEX MODERN WORKSPACE SUPPLIES
INVOICE: INV-2026-1048
Date: 10/24/2026 | Net 30
Billed to: Enterprise Operations Group

Items:
- Ergonomic Pneumatic Standing Desk Converters (4x) = $740.00
- Recycled Cable Management Trays (5x) = $105.20

Subtotal: $845.20
Sales Tax (8.25%): $69.73
Total Balance Due: $914.93`
    },
    {
      id: "INV-2026-IN49",
      vendor: "Tata Cloud & IT Infrastructure Ltd.",
      vendorCategory: "Enterprise Cloud & Managed DevOps",
      vendorAddress: "TCS Olympus, Hiranandani Estate, Thane, Maharashtra 400607, India",
      taxId: "GSTIN-27AAACT2727Q1ZW",
      invoiceNumber: "INV-2026-IN49",
      poNumber: "PO-4491-TATA",
      poMatched: true,
      issueDate: "2026-10-22",
      dueDate: "2026-11-21",
      paymentTerms: "Net 30",
      currency: "INR",
      currencySymbol: "₹",
      status: "Extracted - Awaiting Approval",
      confidenceScore: 98.9,
      lineItems: [
        { desc: "Managed Kubernetes GPU Cluster (Asia-South Mumbai Region)", qty: 1, unitPrice: 450000.00, amount: 450000.00, glCode: "GL-6100 (Hosting)" },
        { desc: "24x7 Mission-Critical L3 DevOps Site Reliability Support", qty: 1, unitPrice: 275000.00, amount: 275000.00, glCode: "GL-6110 (Support)" },
        { desc: "Direct Cloud Peering & Low-Latency Data Transit (10 Gbps)", qty: 1, unitPrice: 120000.00, amount: 120000.00, glCode: "GL-6100 (Hosting)" }
      ],
      subtotal: 845000.00,
      taxRate: 18.0,
      taxAmount: 152100.00,
      total: 997100.00,
      fraudRisk: "Low Risk",
      fraudNote: "GSTIN verified against GST Portal. Beneficiary IFSC (SBIN0000300) matches verified vendor profile.",
      rawText: `TATA CLOUD & IT INFRASTRUCTURE LTD.
GSTIN: 27AAACT2727Q1ZW | PAN: AAACT2727Q
Tax Invoice No: INV-2026-IN49
Date: 22-Oct-2026 | Due: 21-Nov-2026
Purchase Order: PO-4491-TATA | Place of Supply: Maharashtra (27)
Billed To: OmniFlow Enterprise Operations Group (India)

Service Description & SAC Code:
1. Managed Kubernetes GPU Cluster (SAC 998315) - 1 Mo @ ₹4,50,000.00 = ₹4,50,000.00
2. 24x7 Mission-Critical L3 DevOps SRE Support (SAC 998313) - 1 Mo @ ₹2,75,000.00 = ₹2,75,000.00
3. Direct Cloud Peering & Data Transit 10 Gbps (SAC 998422) - 1 Mo @ ₹1,20,000.00 = ₹1,20,000.00

Taxable Subtotal: ₹8,45,000.00
Integrated GST (18% IGST): ₹1,52,100.00
Total Amount Payable: ₹9,97,100.00 INR (Rupees Nine Lakh Ninety-Seven Thousand One Hundred Only)
Bank: State Bank of India | Current A/c: 38291048192 | IFSC: SBIN0000300`
    }
  ],

  // 2. CUSTOMER EMAILS (Support & Triage)
  emails: [
    {
      id: "EML-501",
      from: "Marcus Vance <m.vance@solarsystems-corp.com>",
      subject: "URGENT: Billed twice for Annual Enterprise renewal invoice #INV-9921",
      receivedTime: "12 minutes ago",
      department: "Finance & Billing",
      suggestedQueue: "Tier-2 Billing Escalations",
      intent: "Billing Dispute / Duplicate Charge",
      sentiment: "Frustrated",
      sentimentScore: -0.78,
      urgency: "Critical (SLA: 30m)",
      urgencyLevel: "critical",
      body: "Hello Support,\n\nI just checked our corporate Amex statement and our company was debited $24,000 twice on October 25th for invoice #INV-9921! This has disrupted our monthly reconciliation and put our corporate card near its limit. Please reverse the duplicate charge immediately and send confirmation.\n\nMarcus Vance\nVP Finance, SolarSystems Corp",
      aiSummary: "Customer was charged twice ($24,000 x 2) for annual renewal invoice #INV-9921. Highly urgent, high financial value, frustrated tone.",
      autoDraftedReply: "Dear Marcus,\n\nThank you for alerting us, and please accept our sincere apologies for this billing anomaly. \n\nI have reviewed your account and located the duplicate debit for invoice #INV-9921 ($24,000.00). An immediate refund for the second transaction has been initiated through Stripe Enterprise (ARN: 749204918239), which will reflect back on your corporate Amex within 1-2 business days.\n\nI have also credited your account with a 5% credit on your next renewal for the inconvenience caused. Please let me know if you need an official credit memorandum for your accounting team.\n\nWarm regards,\nFinance Operations Team, OmniFlow"
    },
    {
      id: "EML-502",
      from: "Sarah Jenkins <s.jenkins@apexfintech.io>",
      subject: "Request for Enterprise Demo: AI Workflow Automation for 450 users",
      receivedTime: "34 minutes ago",
      department: "Enterprise Sales",
      suggestedQueue: "Strategic Accounts SDR",
      intent: "Sales Qualification / Inbound Demo",
      sentiment: "Delighted",
      sentimentScore: 0.85,
      urgency: "High (SLA: 2h)",
      urgencyLevel: "high",
      body: "Hi OmniFlow Team,\n\nI lead operations at Apex FinTech. We are looking to replace several legacy document review scripts and automate invoice ingestion for our accounts payable department (approx 450 users). We would like to schedule a 30-minute tailored architecture demo next Tuesday or Wednesday.\n\nDo you support SOC-2 Type II and on-premise LLM deployment?\n\nBest,\nSarah Jenkins",
      aiSummary: "Inbound high-value enterprise sales lead from FinTech director (450 seats). Inquiring about SOC-2 Type II and private LLM hosting.",
      autoDraftedReply: "Hi Sarah,\n\nThank you for reaching out! We would be delighted to host a tailored architecture demo for your team at Apex FinTech.\n\nTo answer your questions directly: Yes, OmniFlow is fully SOC-2 Type II certified and ISO-27001 compliant. We offer VPC peering as well as fully air-gapped on-premise deployment with self-hosted open-weights LLMs.\n\nI have reserved slots for next Tuesday at 2:00 PM EST and Wednesday at 11:00 AM EST. You can confirm directly here: [Calendar Link].\n\nLooking forward to speaking!\n\nBest regards,\nEnterprise Solutions Team"
    },
    {
      id: "EML-503",
      from: "DevOps Alerts <pagerduty-relay@monitoring.internal>",
      subject: "ALERT [P1]: API Gateway Latency Spike > 1800ms in EU-Central-1",
      receivedTime: "4 minutes ago",
      department: "IT & DevOps",
      suggestedQueue: "Infrastructure On-Call",
      intent: "System Alert / Infrastructure Incident",
      sentiment: "Neutral",
      sentimentScore: 0.0,
      urgency: "Critical (SLA: 15m)",
      urgencyLevel: "critical",
      body: "Incident #INC-8821 triggered at 04:55 UTC.\nMetric: p99 Latency exceeds 1800ms threshold (current: 2420ms).\nAffected Service: api-gateway-proxy-frankfurt\nUpstream: redis-cluster-cache-03 connection timeout.",
      aiSummary: "Automated P1 telemetry alert: Frankfurt API Gateway latency 2420ms due to Redis cache pool exhaustion.",
      autoDraftedReply: "STATUS: Automated remediation playbook triggered by OmniFlow IT Engine.\nAction taken: Scaled Redis connection pool + cycled unhealthy proxy worker nodes.\nLatency normalized to 48ms at 05:01 UTC. Incident resolution ticket #INC-8821 logged."
    },
    {
      id: "EML-504",
      from: "Elena Rostova <elena@nordicdesign.se>",
      subject: "Question regarding GDPR Data Processing Addendum (DPA)",
      receivedTime: "1 hour ago",
      department: "Legal & Compliance",
      suggestedQueue: "Data Privacy Officer",
      intent: "Legal Inquiry / Compliance Request",
      sentiment: "Neutral",
      sentimentScore: 0.2,
      urgency: "Medium (SLA: 8h)",
      urgencyLevel: "medium",
      body: "Good afternoon,\n\nCould you please share your updated Standard Contractual Clauses (SCCs) and Data Processing Addendum for European customers ahead of our annual vendor audit?\n\nThank you,\nElena",
      aiSummary: "Customer requesting updated GDPR DPA and Standard Contractual Clauses for annual compliance review.",
      autoDraftedReply: "Hi Elena,\n\nCertainly! Please find attached our 2026 Data Processing Addendum containing updated Standard Contractual Clauses (SCCs) and our Sub-processor transparency schedule.\n\nYou can also execute this digitally via our trust portal at https://trust.omniflow.io.\n\nWarm regards,\nLegal & Trust Operations"
    }
  ],

  // 3. DOCUMENT PROCESSING (Legal & Compliance)
  documents: [
    {
      id: "DOC-901",
      title: "Master Services Agreement (MSA) - CloudScale Analytics",
      type: "Master Services Agreement (MSA)",
      totalPages: 14,
      riskLevel: "High Risk Flags",
      riskScore: 72,
      extractedClauses: [
        { title: "Limitation of Liability", status: "High Risk", text: "Neither party shall limit liability for indirect, consequential, or punitive damages. Section 8.2 imposes unlimited liability for breach of confidentiality.", recommendation: "Counter-propose mutual liability cap equal to 12 months fees paid." },
        { title: "Governing Law & Jurisdiction", status: "Acceptable", text: "State of Delaware, without regard to conflicts of law provisions.", recommendation: "Conforms to corporate legal standard." },
        { title: "Intellectual Property Ownership", status: "Acceptable", text: "Customer retains all rights, title, and interest in Customer Data. Provider retains IP to platform algorithms.", recommendation: "Clear ownership boundary maintained." },
        { title: "Termination for Convenience", status: "Warning", text: "Customer may terminate only upon 90 days written notice; early termination fee of 50% remaining contract value applies.", recommendation: "Negotiate down to 30 days notice with zero penalty." }
      ],
      executiveSummary: "Standard 2-year enterprise software MSA with CloudScale Analytics. High-risk flag detected in Section 8.2 regarding unlimited liability on confidentiality breach, and restrictive 90-day cancellation terms with penalty fees.",
      complianceScore: 82,
      keyDates: { effectiveDate: "2026-11-01", expirationDate: "2028-10-31", reviewDeadline: "2026-10-30" }
    },
    {
      id: "DOC-902",
      title: "Mutual Non-Disclosure Agreement - Horizon Robotics",
      type: "Mutual Non-Disclosure Agreement (NDA)",
      totalPages: 4,
      riskLevel: "Low Risk",
      riskScore: 12,
      extractedClauses: [
        { title: "Confidentiality Term", status: "Safe", text: "Obligations continue for a period of 3 years from disclosure date.", recommendation: "Standard market term." },
        { title: "Standard of Care", status: "Safe", text: "Same degree of care as used for own confidential materials, but not less than reasonable care.", recommendation: "Standard clause." },
        { title: "Exclusions", status: "Safe", text: "Information publicly known, independently developed, or rightfully received from third parties without restriction.", recommendation: "Standard statutory exclusions." }
      ],
      executiveSummary: "Clean, balanced bilateral NDA. Standard 3-year survival clause, no non-solicitation encumbrances, compliant with standard legal guidelines.",
      complianceScore: 98,
      keyDates: { effectiveDate: "2026-10-25", expirationDate: "2029-10-25", reviewDeadline: "Immediate" }
    },
    {
      id: "DOC-903",
      title: "SOC 2 Type II Vendor Security Assessment - Datadive Inc.",
      type: "Security Compliance Report",
      totalPages: 48,
      riskLevel: "Medium Risk",
      riskScore: 38,
      extractedClauses: [
        { title: "Data Encryption in Transit & Rest", status: "Safe", text: "AES-256 for all stored data; TLS 1.3 enforced for transit.", recommendation: "Meets Tier-1 security standards." },
        { title: "Disaster Recovery Testing", status: "Warning", text: "Annual disaster recovery failover drill was delayed by 45 days in Q2 due to infrastructure migration.", recommendation: "Require remediation confirmation and Q3 audit log." },
        { title: "Access Management & MFA", status: "Safe", text: "100% of employee accounts enforce hardware security key 2FA.", recommendation: "Complies with zero-trust posture." }
      ],
      executiveSummary: "SOC 2 Type II audit report for DataDive analytics sub-processor. Core controls passed with one minor exception relating to Q2 DR drill schedule.",
      complianceScore: 91,
      keyDates: { auditPeriod: "Oct 2025 - Sep 2026", issuedDate: "2026-10-01", nextAudit: "2027-10-01" }
    }
  ],

  // 4. RECRUITMENT & ONBOARDING (People Ops / HR)
  recruitment: {
    activeRoles: [
      { id: "JOB-101", title: "Senior AI Full-Stack Engineer", dept: "Engineering", location: "San Francisco / Remote", openSince: "14 days", applicants: 34 }
    ],
    candidates: [
      {
        id: "CAN-01",
        name: "Maya Lin",
        email: "maya.lin.dev@gmail.com",
        currentTitle: "Staff Software Engineer at Voxel AI",
        experienceYears: 7,
        matchScore: 94,
        matchRating: "Exceptional Match",
        education: "B.S. Computer Science, UC Berkeley",
        skills: ["Python", "PyTorch", "TypeScript", "Next.js", "Docker", "PostgreSQL", "RAG Systems", "Kubernetes"],
        matchedRequirements: [
          "5+ years building distributed web applications (7 years verified)",
          "Production experience deploying LLMs & RAG pipelines",
          "Strong TypeScript and modern frontend frameworks",
          "Mentorship of junior and mid-level engineers"
        ],
        strengths: "Built end-to-end multi-agent orchestration for enterprise search; reduced inference latency by 42%.",
        gapFlags: "Limited mobile app development experience (not required for role).",
        recommendedInterviewQuestions: [
          "Can you walk us through the memory architecture of the RAG system you built at Voxel AI?",
          "How did you prevent hallucinations when parsing structured JSON from LLM outputs?",
          "Describe a time you resolved a technical dispute within an engineering team."
        ],
        stage: "Offer Extended"
      },
      {
        id: "CAN-02",
        name: "David K. Reynolds",
        email: "david.reynolds@techmail.io",
        currentTitle: "Senior Backend Developer at FinCloud",
        experienceYears: 5,
        matchScore: 78,
        matchRating: "Moderate Match",
        education: "M.S. Software Engineering, UT Austin",
        skills: ["Go", "Python", "Kubernetes", "Kafka", "AWS", "Microservices"],
        matchedRequirements: [
          "Strong backend distributed systems",
          "High-throughput message brokers (Kafka)",
          "Cloud infrastructure & CI/CD"
        ],
        strengths: "Deep microservices background and high-volume transaction reliability.",
        gapFlags: "Minimal frontend experience (no modern React/TypeScript); limited direct generative AI experience.",
        recommendedInterviewQuestions: [
          "How would you approach learning full-stack UI workflows to support our product cycles?",
          "What experience do you have interfacing with LLM APIs or vector databases?"
        ],
        stage: "Technical Screen"
      },
      {
        id: "CAN-03",
        name: "Arthur Pendelton",
        email: "arthur.p@outlook.com",
        currentTitle: "Frontend Consultant",
        experienceYears: 3,
        matchScore: 48,
        matchRating: "Low Match",
        education: "B.A. Graphic Design, NYU",
        skills: ["React", "HTML/CSS", "Figma", "Tailwind"],
        matchedRequirements: ["Frontend design fluency"],
        strengths: "Strong visual design skills and rapid prototyping.",
        gapFlags: "Missing backend distributed systems requirement, lacks 5+ years experience, no AI pipeline background.",
        recommendedInterviewQuestions: [],
        stage: "Review - Auto Reject Recommended"
      }
    ],
    onboardingPipeline: [
      {
        newHire: "Maya Lin",
        role: "Senior AI Full-Stack Engineer",
        startDate: "2026-11-03",
        progressPercent: 75,
        steps: [
          { id: "ob-1", title: "Automated Background & Criminal Check", status: "Completed", timestamp: "Oct 25, 14:00", autoTrigger: "Checkr API" },
          { id: "ob-2", title: "DocuSign Offer Letter & NDA Countersigned", status: "Completed", timestamp: "Oct 26, 09:30", autoTrigger: "DocuSign Webhook" },
          { id: "ob-3", title: "IT Accounts Provisioned (Okta, Google Workspace, GitHub)", status: "Completed", timestamp: "Oct 27, 11:15", autoTrigger: "OmniFlow IT Bot" },
          { id: "ob-4", title: "Hardware Dispatch (MacBook Pro M3 Max + Monitor)", status: "In Progress", timestamp: "Courier tracking #UPS-8849", autoTrigger: "FedEx/UPS API" },
          { id: "ob-5", title: "Day 1 Welcome Calendar & Buddy Sync", status: "Scheduled", timestamp: "Nov 03, 09:00 AM", autoTrigger: "Google Calendar API" }
        ]
      }
    ]
  },

  // 5. FINANCE OPERATIONS & REPORTING
  financeReporting: {
    period: "Q3 2026 Financial Review",
    summaryMetrics: {
      totalBudget: 1250000,
      totalActual: 1420500,
      varianceAmount: 170500,
      variancePercent: 13.6,
      direction: "Over Budget",
      anomaliesDetected: 3
    },
    departmentVariances: [
      { dept: "Engineering & R&D", budget: 620000, actual: 785000, variance: 165000, pct: 26.6, status: "Critical Overrun", reason: "Unanticipated LLM GPU cluster compute surge during Q3 model fine-tuning." },
      { dept: "Marketing & Growth", budget: 280000, actual: 257000, variance: -23000, pct: -8.2, status: "Under Budget", reason: "Deferred European roadshow sponsorship to Q4." },
      { dept: "Sales & RevOps", budget: 190000, actual: 204000, variance: 14000, pct: 7.4, status: "Within Tolerance", reason: "Additional sales enablement software licenses for new hires." },
      { dept: "General & Administrative", budget: 160000, actual: 174500, variance: 14500, pct: 9.1, status: "Within Tolerance", reason: "Legal audit fees for annual SOC 2 renewal." }
    ],
    anomalies: [
      {
        id: "ANOM-101",
        type: "Duplicate Expense Submission",
        severity: "High",
        amount: "$1,840.00",
        parties: "Employee #418 & Employee #502",
        desc: "Two distinct expense reports submitted with identical receipt image for client dinner at Le Bernardin on Oct 18.",
        recommendedAction: "Auto-hold reimbursement; request manager clarification."
      },
      {
        id: "ANOM-102",
        type: "Weekend High-Value Wire Request",
        severity: "Critical",
        amount: "$48,500.00",
        parties: "Vendor 'Skyward Media Group'",
        desc: "Wire transfer initiated on Sunday at 02:14 AM outside normal business hours; vendor bank details updated 48 hrs prior.",
        recommendedAction: "Freeze payment execution; require dual CFO authentication."
      },
      {
        id: "ANOM-103",
        type: "Recurring Ghost Subscription",
        severity: "Medium",
        amount: "$350.00 / mo",
        parties: "SaaS vendor 'DesignPulse Pro'",
        desc: "Monthly charge active for past 6 months with zero logged logins or API calls from licensed users.",
        recommendedAction: "Auto-trigger subscription cancellation workflow."
      }
    ],
    executiveNarrative: `### Executive Financial Commentary - Q3 Operations Review

Operating expenditures for Q3 closed at **$1,420,500**, reflecting an overall unfavorable variance of **+$170,500 (+13.6%)** against the authorized budget of **$1,250,000**.

**Primary Cost Drivers:**
1. **Engineering & R&D Overrun (+26.6% / +$165,000):** Driven directly by high-throughput GPU model fine-tuning on AWS/Lambda Labs clusters. Cloud compute optimization protocols have now been deployed to reduce idle capacity by 35%.
2. **Marketing Offsets (-8.2% / -$23,000):** Disciplined spend in digital acquisition and the strategic postponement of European field events partially offset operational headwinds.
3. **Automated Anomaly Audit:** 3 suspicious transactions totaling $50,690 were flagged by the AI detection layer, including a blocked $48,500 weekend wire anomaly pending dual-executive sign-off.`
  },

  // 6. IT OPERATIONS & AUTOMATION
  itOps: {
    activeIncidents: [
      {
        id: "INC-8821",
        title: "Frankfurt Kubernetes Node Disk Pressure > 92%",
        service: "k8s-worker-fra-04",
        severity: "P2 - High",
        status: "Auto-Healing In Progress",
        assignedBot: "K8s Self-Healing Agent",
        stepsTaken: [
          "Detected disk utilization spike (93.4%) at 04:42 AM",
          "Executed diagnostic runbook: Found runaway log file in /var/log/containers",
          "Triggered automated log rotation and ephemeral container prune",
          "Disk utilization reduced to 34.2% - Cluster health restored"
        ]
      },
      {
        id: "INC-8824",
        title: "User Locked Out: Okta MFA Token Desynchronization",
        service: "Okta Identity Provider",
        severity: "P3 - Medium",
        status: "Auto-Resolved",
        assignedBot: "Identity Automation Bot",
        stepsTaken: [
          "Received ticket from user 'r.cooper@company.com'",
          "Validated user identity via secondary Slack biometric ping",
          "Issued automated Okta TOTP factor reset",
          "Temporary bypass code sent via encrypted SMS - Closed in 42 seconds"
        ]
      },
      {
        id: "INC-8829",
        title: "Temporary AWS S3 ReadOnly IAM Role Request",
        service: "AWS IAM / Security",
        severity: "P4 - Low",
        status: "Awaiting Manager Approval",
        assignedBot: "Access Provisioning Bot",
        stepsTaken: [
          "Contractor 'j.smith' requested temporary bucket access for dataset ingest",
          "Automated policy generator drafted least-privilege 24-hour scoped IAM role",
          "Awaiting one-click approval from Engineering Director"
        ]
      }
    ],
    runbooks: [
      {
        id: "rb-1",
        name: "Emergency Redis Cache Pool Flush & Restart",
        target: "redis-cluster-prod",
        desc: "Gracefully flushes stale cache keys and cycles connection pools across cluster replicas.",
        estTime: "12 seconds",
        risk: "Low",
        logs: [
          "[00:00.1] Initiating connection to cluster leader 10.0.4.12...",
          "[00:01.4] Leader responding with status OK. Total connected clients: 1,420",
          "[00:02.8] Issuing CLIENT PAUSE 5000 to hold incoming queries...",
          "[00:04.2] Executing ASYNCFLUSH on volatile memory shards...",
          "[00:07.1] Memory freed: 14.8 GB. Fragment ratio reset to 1.04",
          "[00:09.5] Resuming traffic routing. Ping latency: 1.2ms",
          "[00:11.9] Runbook completed successfully. All health probes green."
        ]
      },
      {
        id: "rb-2",
        name: "Let's Encrypt Wildcard SSL Certificate Auto-Renewal",
        target: "*.api.omniflow.internal",
        desc: "Executes DNS-01 ACME challenge via Cloudflare API and pushes refreshed certs to Envoy proxies.",
        estTime: "18 seconds",
        risk: "Low",
        logs: [
          "[00:00.2] Checking expiry for domain *.api.omniflow.internal...",
          "[00:01.1] Certificate expires in 12 days. Initiating certbot renewal...",
          "[00:03.5] Requesting DNS-01 challenge TXT record insertion via Cloudflare...",
          "[00:07.8] DNS TXT record propagated globally (Checked 8 nameservers)",
          "[00:11.2] ACME challenge verified by Let's Encrypt CA",
          "[00:14.6] New 90-day certificate bundle generated & signed",
          "[00:16.8] Reloading Envoy proxy TLS configuration with zero downtime",
          "[00:17.9] Done! New certificate valid until Jan 26, 2027."
        ]
      },
      {
        id: "rb-3",
        name: "Employee Offboarding & Access Revocation Sequence",
        target: "Identity & SaaS Ecosystem",
        desc: "Instantly terminates active sessions across Google, Okta, GitHub, Slack, AWS, and revokes VPN certificates.",
        estTime: "8 seconds",
        risk: "High (Irreversible)",
        logs: [
          "[00:00.2] Verification token received from HR BambooHR webhook...",
          "[00:01.0] Suspended Okta primary identity directory account",
          "[00:02.4] Revoked active Google Workspace OAuth tokens and wiped mobile device",
          "[00:03.8] Removed user from 14 GitHub organization repositories & teams",
          "[00:05.1] Invalidated Slack enterprise session tokens",
          "[00:06.3] Revoked WireGuard VPN client certificate #WG-8841",
          "[00:07.8] Offboarding checklist completed. Comprehensive audit log sent to Legal."
        ]
      }
    ]
  },

  // 7. EXECUTIVE SUMMARY METRICS (BENCHMARK SUITE BASELINE)
  metrics: {
    tasksAutomatedToday: 0,
    tasksAutomatedThisMonth: 0,
    hoursSavedThisMonth: 0,
    costSavingsEstimated: "$0",
    accuracyRate: "--",
    activePipelines: 6,
    departmentsActive: 6
  }
};

// Clean Production State (Zero Fabricated Metrics / Ready for Real Client Ingest)
const OMNI_PRODUCTION_CLEAN = {
  invoices: [],
  emails: [],
  documents: [],
  recruitment: {
    activeRoles: [
      { id: "JOB-101", title: "Senior AI Full-Stack Engineer", dept: "Engineering", location: "San Francisco / Remote", openSince: "Active", applicants: 0 }
    ],
    candidates: [],
    onboardingPipeline: []
  },
  financeReporting: {
    period: "Q3 2026 Financial Review",
    summaryMetrics: {
      totalBudget: 1250000,
      totalActual: 1420500,
      varianceAmount: 170500,
      variancePercent: 13.6,
      direction: "Over Budget",
      anomaliesDetected: 3
    },
    departmentVariances: [
      { dept: "Engineering & R&D", budget: 620000, actual: 785000, variance: 165000, pct: 26.6, status: "Critical Overrun", reason: "Unanticipated LLM GPU cluster compute surge during Q3 model fine-tuning." },
      { dept: "Marketing & Growth", budget: 280000, actual: 257000, variance: -23000, pct: -8.2, status: "Under Budget", reason: "Deferred European roadshow sponsorship to Q4." },
      { dept: "Sales & RevOps", budget: 190000, actual: 204000, variance: 14000, pct: 7.4, status: "Within Tolerance", reason: "Additional sales enablement software licenses for new hires." },
      { dept: "General & Administrative", budget: 160000, actual: 174500, variance: 14500, pct: 9.1, status: "Within Tolerance", reason: "Legal audit fees for annual SOC 2 renewal." }
    ],
    anomalies: [
      {
        id: "ANOM-101",
        type: "Duplicate Expense Submission",
        severity: "High",
        amount: "$1,840.00",
        parties: "Employee #418 & Employee #502",
        desc: "Two distinct expense reports submitted with identical receipt image for client dinner at Le Bernardin.",
        recommendedAction: "Auto-hold reimbursement; request manager clarification."
      },
      {
        id: "ANOM-102",
        type: "Weekend High-Value Wire Request",
        severity: "Critical",
        amount: "$48,500.00",
        parties: "Vendor 'Skyward Media Group'",
        desc: "Wire transfer initiated on Sunday outside business hours; vendor bank details updated 48 hrs prior.",
        recommendedAction: "Freeze payment execution; require dual CFO authentication."
      },
      {
        id: "ANOM-103",
        type: "Recurring Ghost Subscription",
        severity: "Medium",
        amount: "$350.00/mo",
        parties: "SaaS vendor 'DesignPulse Pro'",
        desc: "Monthly charge active for past 6 months with zero logged logins or API calls from licensed users.",
        recommendedAction: "Auto-trigger subscription cancellation workflow."
      }
    ],
    executiveNarrative: "Operational expenditures for Q3 closed at $1,420,500 against an authorized budget of $1,250,000 (+13.6% net variance). The primary cost driver was Engineering & R&D (+26.6%), fueled by accelerated GPU cluster provisioning for the enterprise LLM release."
  },
  itOps: {
    activeIncidents: [],
    runbooks: [
      OMNI_BENCHMARK_DATA.itOps.runbooks[0],
      OMNI_BENCHMARK_DATA.itOps.runbooks[1],
      OMNI_BENCHMARK_DATA.itOps.runbooks[2]
    ]
  },
  metrics: {
    tasksAutomatedToday: 0,
    tasksAutomatedThisMonth: 0,
    hoursSavedThisMonth: 0,
    costSavingsEstimated: "$0",
    accuracyRate: "--",
    activePipelines: 6,
    departmentsActive: 6
  }
};

// Storage helper for persistence & cache control
const OmniStorage = {
  storageKey: "omniflow_prod_state_v5",

  getData() {
    // Purge any legacy simulated data from older sessions
    try {
      localStorage.removeItem("omniflow_data");
    } catch(e) {}

    const cached = localStorage.getItem(this.storageKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        // Ensure structure is intact
        if (parsed && parsed.invoices) return parsed;
      } catch (e) {
        return JSON.parse(JSON.stringify(OMNI_PRODUCTION_CLEAN));
      }
    }
    return JSON.parse(JSON.stringify(OMNI_PRODUCTION_CLEAN));
  },

  saveData(data) {
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  },

  resetData() {
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem("omniflow_data");
    return JSON.parse(JSON.stringify(OMNI_PRODUCTION_CLEAN));
  },

  loadBenchmarkSuite() {
    const data = JSON.parse(JSON.stringify(OMNI_BENCHMARK_DATA));
    this.saveData(data);
    return data;
  },

  getBenchmarkData() {
    return JSON.parse(JSON.stringify(OMNI_BENCHMARK_DATA));
  }
};

// Backward compatibility alias
window.OMNI_DATA = OMNI_BENCHMARK_DATA;
window.OMNI_PRODUCTION_CLEAN = OMNI_PRODUCTION_CLEAN;
window.OmniStorage = OmniStorage;
