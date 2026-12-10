export const KNOWLEDGE_BASE_DOCUMENTS = [
  {
    id: "leave-remote-policy",
    sidebarLabel: "1. Leave & Remote Work Policy",
    title: "NovaTech Leave & Hybrid Work Policy (2026)",
    category: "People & Operations",
    lastUpdated: "January 15, 2026",
    owner: "People Operations (people-ops@novatech.internal)",
    content: `NovaTech Systems — Leave & Hybrid Work Policy (2026 Edition)
Policy ID: NT-POL-HR-2026 | Effective: January 1, 2026

1. Flexi-Leave Entitlement
All full-time employees at NovaTech Systems receive 22 days of paid Flexi-Leave per calendar year. Flexi-Leave combines annual vacation, personal time, and planned wellness days into a single unified balance. Leave accrues monthly at 1.83 days per month, though employees may borrow up to 5 days ahead of accrual with manager approval. Up to 5 unused Flexi-Leave days may carry over into Q1 (January–March) of the following calendar year; any remaining unused balance expires on March 31.

2. Advance Notice & Approval Rules
- Leaves longer than 3 consecutive business days (> 3 days) require a mandatory 14-day advance notice submitted through the NovaPeople portal so project squads can plan sprint handovers.
- Leaves of 1 to 3 days require at least 48 hours of advance notice in NovaPeople.
- Unplanned sick or emergency leave must be reported to the direct manager via Slack before 10:00 AM IST on the day of absence. Medical documentation is only requested for absences exceeding 4 consecutive working days.
- Additional statutory and company leaves include 10 days of paid bereavement leave, 26 weeks of primary caregiver leave, 4 weeks of secondary caregiver leave, and 2 paid Volunteer Impact Days per year.

3. Hybrid Work Model & Core Collaboration Hours
NovaTech operates a 3-day hybrid schedule for employees living within 35 km of our Bengaluru (Indiranagar) or Pune (Baner) hubs. In-office anchor days are Tuesday, Wednesday, and Thursday. Mondays and Fridays are designated remote-flexible workdays. Employees outside the 35 km radius may work fully remote with quarterly hub visits.
All full-time team members must observe Core Collaboration Hours from 10:30 AM to 3:30 PM IST Monday through Friday, ensuring overlapping availability for design reviews, pairing, and cross-team syncs.

4. Quiet Fridays
To protect deep-focus engineering and technical writing time, NovaTech enforces "Quiet Fridays": no internal recurring or ad-hoc meetings may be scheduled after 1:00 PM IST on Fridays. External customer escalations and Sev-1 incident war rooms are the only permitted exceptions.`,
  },
  {
    id: "engineering-deployment-guide",
    sidebarLabel: "2. Engineering & Deployment Standards",
    title: "Project Phoenix Deployment & Engineering Guide",
    category: "Engineering & SRE",
    lastUpdated: "February 10, 2026",
    owner: "Platform Reliability Team (sre-phoenix@novatech.internal)",
    content: `NovaTech Systems — Project Phoenix Deployment & Engineering Guide
Document ID: NT-ENG-PHX-42 | Target Cluster: phoenix-prod-ap-south

1. Pull Request & Production Approval Rules
Every production deployment to Project Phoenix requires a minimum of 2 peer approvals on GitHub before merging to the release branch. At least one of those 2 approvals must come from a designated CODEOWNER in the @novatech/phoenix-maintainers group. Automated CI pipeline checks (phx-ci-verify, unit tests, SAST security scan, and container image signing) must all pass with zero high-severity CVEs.

2. Red Freeze Window
To safeguard weekend stability, zero production deployments are permitted during the "Red Freeze Window", which runs every week from Friday after 4:00 PM IST until Monday 9:00 AM IST. Any hotfix proposed during the Red Freeze Window requires dual emergency override sign-off from both the VP of Engineering and the active On-Call Lead in #phoenix-releases.

3. Mandatory Canary Rollout Strategy
All Project Phoenix service releases must follow progressive delivery via Argo Rollouts:
- Stage 1 (Canary): Route exactly 10% of production traffic to the new release for a mandatory 30-minute observation window.
- Automated Promotion Gates: During the 30-minute canary window, p99 API latency must stay under 240 ms and HTTP 5xx error rate must remain below 0.05%. If error budget burn exceeds 2% within 10 minutes, Argo triggers an automatic rollback to the previous stable revision.
- Stage 2 (Full Rollout): Only after the 30-minute canary passes all SLO checks may traffic shift to 100%.

4. Project Phoenix Error Codes & Troubleshooting
- ERR_PHX_409: Database schema lock conflict encountered during a zero-downtime PostgreSQL migration. Cause: long-running analytical query blocking an ALTER TABLE lock. Resolution: inspect pg_stat_activity and terminate stale blockers or run "phx-ctl db unlock --tx <pid>" before retrying migration.
- ERR_PHX_512: Redis session ring desynchronization across availability zones; resolve by running "phx-ctl cache resync --zone ap-south-1b".
- ERR_PHX_703: Edge Gateway feature-flag manifest checksum mismatch; re-trigger the LaunchPad config sync job.`,
  },
  {
    id: "stipends-travel-policy",
    sidebarLabel: "3. Home-Office & Travel Stipends",
    title: "Equipment, Learning & Travel Stipends",
    category: "Finance & Benefits",
    lastUpdated: "January 28, 2026",
    owner: "Finance & Workplace Experience (finops@novatech.internal)",
    content: `NovaTech Systems — Equipment, Learning & Travel Stipends Policy
Policy ID: NT-FIN-BEN-2026 | Portal: NovaSpend (spend.novatech.internal)

1. Home-Office Setup Stipend
New full-time employees receive a one-time Home-Office Setup Stipend of ₹45,000 (INR) to furnish an ergonomic remote workspace. Eligible items include ergonomic office chairs, height-adjustable standing desks, external 4K/QHD monitors, mechanical keyboards, surge protectors, and active noise-canceling headsets. Employees become eligible after completing 30 days of tenure. If an employee voluntarily departs within 12 months of claiming the stipend, purchased hardware must either be returned or prorated.

2. Annual Learning & Certification Wallet
Every employee is granted an ₹18,000 annual Learning & Certification Wallet per fiscal year (April 1 to March 31). Approved expenses include cloud certifications (GCP, AWS, Kubernetes), technical books, O'Reilly or Frontend Masters subscriptions, and conference tickets. Unused wallet balances do not roll over to the next fiscal year.

3. Reimbursement Submission & Receipt Requirements
All stipend and travel reimbursement claims must be submitted within 15 calendar days of the purchase or trip completion date through the NovaSpend portal. Every claim requires an itemized GST tax invoice or official merchant receipt displaying the vendor name, GSTIN (where applicable), transaction date, and itemized line items. Standalone credit card charge slips or UPI screenshots without an itemized invoice are automatically rejected by FinOps. Claims submitted past the 15-day window require VP Finance exception approval.

4. Business Travel & Per Diem Rules
- Rail Travel: Employees may book AC 2-Tier (2A) or Executive Chair Car (Vande Bharat / Shatabdi) for intercity rail journeys under 6 hours.
- Air Travel: Domestic flights under 5 hours must be booked in Economy class only, selecting the lowest logical fare at least 7 days in advance through NovaSpend Travel.
- Accommodation & Meals: Hotel caps are ₹6,500 per night in Tier-1 cities (Bengaluru, Mumbai, Delhi NCR, Hyderabad) and ₹4,500 per night in Tier-2 cities. Daily meal reimbursement is capped at ₹1,800 per day with itemized receipts (alcohol is strictly non-reimbursable).`,
  },
  {
    id: "security-incident-protocol",
    sidebarLabel: "4. Incident Response & Security Protocol",
    title: "Security & Incident Response Protocol",
    category: "Security & Compliance",
    lastUpdated: "March 1, 2026",
    owner: "Information Security & Compliance (secops@novatech.internal)",
    content: `NovaTech Systems — Security & Incident Response Protocol
Document ID: NT-SEC-IRP-09 | Classification: Internal Confidential

1. Incident Severity & Escalation SLAs
- Sev-1 (Critical Production Outage, Active Breach, or Customer Data Exposure): Engineers must page the on-call lead within 10 minutes of detection via PagerDuty and immediately open or join the dedicated Slack channel #inc-war-room. An Incident Commander (IC) and Communications Lead must be assigned within 15 minutes, with stakeholder status updates posted every 20 minutes until mitigation.
- Sev-2 (Major Feature Degradation without Data Loss): Requires a 30-minute acknowledgement SLA and coordination inside #inc-triage.
- Post-Incident Reviews: Every Sev-1 incident requires a blameless Root Cause Analysis (RCA) document published in Confluence within 48 hours of resolution, including preventive action items with assigned owners.

2. Credential, API Key & Access Hygiene
- Mandatory 90-Day Rotation: All production API keys, service account tokens, webhook secrets, and third-party integration credentials must rotate every 90 days using NovaVault ("nv-rotate --scope prod"). Keys older than 90 days are automatically flagged and revoked by the SecOps Compliance Daemon.
- Hardware MFA: FIDO2 hardware security keys (YubiKey) are strictly mandatory for access to production cloud consoles, GitHub Enterprise, and NovaVault. SMS-based 2FA is prohibited for engineering systems.
- Zero Secrets in Source Control: Hardcoded credentials trigger an immediate pre-commit block and automatic secret revocation.

3. Customer PII & Data Governance
Any export, ad-hoc query dump, or staging copy containing Customer PII (Personally Identifiable Information such as email addresses, phone numbers, government IDs, or billing records) requires formal written sign-off from NovaTech's Data Protection Officer (DPO) at sec-dpo@novatech.internal prior to extraction. Approved PII datasets must be encrypted with AES-256, stored only in designated compliance buckets, and automatically purged within 72 hours of ticket closure.`,
  },
];
