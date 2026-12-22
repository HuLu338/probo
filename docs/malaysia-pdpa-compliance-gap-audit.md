# Malaysia PDPA Remaining Compliance Gap Audit

## Document status

- Audit date: 2026-08-25 (updated for 2026-12-22 internal-pilot candidate)
- Code baseline: fork `main` base `ea05eae9a748fe0690bf97ca029a5f9a8a7aa769` plus
  the `codex/malaysia-pdpa-internal-pilot` remediation candidate
- Repository: `HuLu338/probo`, branch `main`
- Scope: the Malaysia-specific DPO, breach, transfer, DPIA-screening, scanner,
  Console, GraphQL, MCP, CLI, and n8n implementation
- Legal status: engineering compliance mapping, not legal advice

This audit distinguishes product support from the controller's or processor's
legal responsibility. A stored date, warning, or recommendation is not proof
that a filing was accepted by the Commissioner.

## Executive result

The implemented MVP is suitable as a compliance-workspace pilot after the
listed manual controls are adopted and the final release gates pass.
It is not ready to be marketed as an end-to-end or guaranteed Malaysia PDPA
compliance solution.

The core DPO threshold assessment, breach harm/scale assessment, 21-day,
72-hour, seven-day, and three-year calculations, tenant authorization, evidence
provenance, API surfaces, and UI are implemented and tested. The remaining
open gaps are concentrated in minimum register content, retention, lifecycle
reminders, external submission, and broader Act 709 obligations outside the
MVP. The phased-information and regulator-confirmation defects identified by
this audit are resolved in the current release candidate.

Severity meanings:

- P0: correct before any production release that exposes the affected result.
- P1: must be closed or covered by an approved manual control before a
  compliance claim or general availability release.
- P2: planned capability or operational enhancement; document the limitation.

## Implemented evidence

| Area | Implemented support | Principal evidence |
| --- | --- | --- |
| DPO assessment | Strict `>20,000`, `>10,000`, and regular/systematic monitoring rules; assessor and rule provenance; appointment and 21-day due/overdue state | `pkg/malaysiapdpa/dpo_assessment.go`, `pkg/server/api/console/v1/types/malaysia_pdpa_profile.go` |
| Breach assessment | Significant-harm and significant-scale tests; 72-hour and seven-day deadlines; late reason/evidence; human decision; append-only status history | `pkg/malaysiapdpa/breach_assessment.go`, `pkg/probo/malaysia_pdpa_breach_service.go` |
| Cross-border transfer | Section 129 bases, destination and receiver, safeguards, approval evidence, rule provenance, and three-year TIA review date for the two TIA bases | `pkg/coredata/transfer_impact_assessment.go`, `pkg/malaysiapdpa/transfer.go` |
| DPIA screening | Quantitative and qualitative screening with server-owned recommendation, reasons, assessor, time, and rule provenance; explicit handoff to the existing DPIA | `pkg/malaysiapdpa/dpia_screening.go`, `MalaysiaPDPADPIAScreeningSection.tsx` |
| Scanner evidence | Idempotent, tenant-scoped ingestion; encrypted evidence; rule source/version; OpenList adapter excludes local filesystem paths | `pkg/probo/malaysia_pdpa_scanner_finding_service.go`, `pkg/malaysiapdpa/openlistscanner` |
| Interfaces | Console GraphQL, MCP, CLI, and n8n coverage for the Malaysia workflows; E2E coverage for tenant isolation and RBAC | `e2e/console/malaysia_pdpa_*`, `e2e/mcp/malaysia_pdpa_*` |

## Gap register

### MY-PDPA-GAP-001 — phased-information completion is conflated with confirmation

- Severity: P0
- Status: **Resolved in the 2026-08-25 internal-pilot candidate**
- Official requirement: missing information may be supplied in phases as soon
  as practicable and no later than 30 days after the initial notification. The
  Commissioner's confirmation notice is separately the evidence that the
  initial notification was submitted.
- Implemented remediation: the incident now records an independent
  `phasedInformationRequired` decision and, when required, the actual
  submission timestamp, reference, and evidence. The 30-day deadline starts
  only after the initial Commissioner notification and is complete only when
  `phasedInformationSubmittedAt` is recorded. Commissioner confirmation no
  longer starts or clears that deadline. Storage constraints and service
  validation prevent partial or chronologically invalid submission evidence.
- Verification evidence: domain boundary and service tests, Console and MCP
  type/API tests, CLI and n8n propagation, Console form/display tests, and
  Console/MCP E2E closure scenarios cover complete initial filings, required
  phased filings, overdue filings, and recorded submission evidence.

### MY-PDPA-GAP-002 — initial notification can be treated as complete without confirmation

- Severity: P1
- Status: **Resolved in the 2026-08-25 internal-pilot candidate**
- Official requirement: the guideline says a notification is not considered
  submitted without the Commissioner's confirmation notice.
- Implemented remediation: `commissionerConfirmationPending` is a server-owned,
  non-null API state when the notification is recorded but confirmation is
  absent. The Console displays that state independently from the 72-hour and
  30-day deadlines. Closure requires the confirmation timestamp and reference
  whenever Commissioner notification is required; required phased-information
  submission evidence is a separate closure condition.
- Deadline interpretation: the 72-hour filing deadline still completes at the
  recorded submission time. Commissioner response latency is represented as a
  pending confirmation state and is not reported as controller lateness.

### MY-PDPA-GAP-003 — breach register does not structure all minimum content

- Severity: P1
- Official requirement: the breach register must include root-cause analysis,
  chronology, containment and recovery measures, consequences, affected data,
  notifications, and justification for non-notification, and must be available
  to the Commissioner. It must be kept for at least two years.
- Current behavior: description, dates, impact, affected counts and system,
  consequences, containment, decision rationale/evidence, notifications, and
  status history exist. There are no distinct root-cause, event chronology, or
  recovery fields, no Commissioner-ready register export, and no explicit
  retention lock/policy.
- Risk: a record may be operationally useful but incomplete when requested by
  the Commissioner.
- Required remediation: add the missing structured content and an auditable
  export. Define retention from the notification date and prevent premature
  deletion through organization/data-lifecycle procedures.

### MY-PDPA-GAP-004 — DPO lifecycle controls stop at appointment notification

- Severity: P1
- Official requirement: notify the appointment within 21 days through SPDP,
  update appointment or business-contact changes within 14 days, provide a
  dedicated monitored business email, and publish the DPO business contact.
- Current behavior: the profile stores an internal DPO profile, appointment
  date, initial notification date/reference, and overdue state. It does not
  model dedicated/public contact details, publication evidence, change dates,
  or the 14-day update obligation.
- Required remediation: add a DPO contact/publication and change register, or
  maintain an approved external register and recurring review until the product
  supports it.

### MY-PDPA-GAP-005 — DPIA validity, monitoring, and retention are not enforced

- Severity: P1
- Official requirement: the 2026 DPIA guideline specifies a two-year validity
  period, continuous monitoring/periodic review, and retention of the DPIA and
  supporting records for at least two years after processing ceases.
- Current behavior: screening records an assessment time and can open a generic
  DPIA. The generic DPIA has no completion/expiry/refresh date or processing
  cessation date, and can be deleted through Console, MCP, CLI, and n8n.
- Risk: a required DPIA can become stale or be deleted before the prescribed
  record-keeping period.
- Required remediation: add completion, refresh, cessation, retention-until,
  monitoring, and senior-management decision evidence. Add deletion guards and
  tests.

### MY-PDPA-GAP-006 — transfer review reacts only to the three-year clock

- Severity: P1
- Official requirement: TIA findings for the substantially-similar-law and
  adequate-protection bases are valid for no more than three years, and relevant
  legal changes require an earlier review. Receiver and Section 129 evidence
  must be maintained.
- Current behavior: approved records receive a three-year review date and store
  receiver, destination, categories, purpose, safeguards, and free-text review
  evidence. There is no legal-change trigger, reminder worker, overdue state,
  or retention guard; a TIA can be deleted.
- Required remediation: add review status/overdue presentation, change-triggered
  reassessment, retention controls, and a documented legal-update owner.

### MY-PDPA-GAP-007 — deadline visibility is not proactive notification

- Severity: P1 for unattended operations; P2 for an attended pilot
- Current behavior: the UI and APIs display due dates and point-in-time overdue
  booleans. There is no scheduled email, task, webhook, or escalation worker.
- Risk: nobody opening the relevant screen means no warning is observed.
- Required remediation: before an attended pilot, assign an owner and daily
  deadline review. Before general availability, implement an auditable reminder
  and escalation mechanism without allowing it to submit legal notices.

### MY-PDPA-GAP-008 — data-controller registration is outside the MVP

- Severity: P1 for an organization within a registrable class
- Official requirement: the Commissioner's current registration material and
  2026 circular require applicable data-controller classes to register and
  maintain their certificate through SPDP.
- Current behavior: no Malaysia-specific controller-class assessment,
  certificate, expiry, renewal, display, or fee evidence workflow exists.
- Required remediation: treat this as an external onboarding control now;
  obtain Malaysian counsel confirmation of applicability before building rules.

### MY-PDPA-GAP-009 — data portability is only generically supported

- Severity: P2, subject to applicable prescribed rules
- Current behavior: the existing rights-request workflow supports a
  `PORTABILITY` request type, deadline, status, and action text. It does not
  implement Malaysia-specific validation, export format/compatibility evidence,
  or direct controller-to-controller transmission evidence.
- Required remediation: retain the generic workflow as intake only and add a
  Malaysia operating procedure until the prescribed requirements are mapped.

### MY-PDPA-GAP-010 — regulator submission and scanner scheduling remain manual

- Severity: P2
- Current behavior: SPDP DPO registration and DBN filing are external human
  actions. OpenList evidence is imported by an explicit CLI operation; scanning
  and import are not scheduled by Probo.
- Decision: this remains a valid MVP boundary if the UI and release material
  state it clearly and operating runbooks name the accountable person.

### MY-PDPA-GAP-011 — this is not a full Act 709 or sector-code audit

- Severity: P1 before any broad compliance claim
- The amendment also covers direct data-processor Security Principle duties,
  biometric data as sensitive data, data portability, and cross-border changes.
  Act 709's notice/choice, disclosure, security, retention, integrity, access,
  registration, sector codes, and other requirements are broader than this MVP.
- Required remediation: obtain counsel-approved applicability and control
  mapping per customer sector. Existing Probo policies, risks, processing
  activities, rights requests, and evidence can host that work but do not prove
  statutory compliance by themselves.

## Interim operating controls

Until the P1 items are productized, an approved pilot runbook must require:

1. A named DPO/compliance owner to review all Malaysia deadlines every business
   day and escalate at defined pre-deadline intervals.
2. SPDP submissions to remain human-controlled; save the initial submission
   reference and confirmation separately from the dedicated phased-information
   submission timestamp, reference, and evidence fields.
3. A separate breach annex for root cause, full chronology, recovery actions,
   and Commissioner-ready export.
4. A DPO contact register covering dedicated email, publication channels,
   appointment/contact changes, the 14-day update, and SPDP evidence.
5. A retention hold for breach, TIA, and DPIA evidence; do not use the generic
   TIA/DPIA delete operations for Malaysia records under retention.
6. A two-year DPIA refresh calendar, processing-cessation log, three-year TIA
   review calendar, and event-driven legal-change review.
7. A current controller-registration applicability decision and certificate
   record where required.

## Release claim boundary

Allowed for an attended internal pilot after final gates and approval of
interim controls:

> Malaysia PDPA compliance workspace with DPO threshold assessment, breach
> decision support, deadline visibility, transfer/DPIA evidence, and scanner
> evidence ingestion. Regulatory submissions and legal decisions remain the
> customer's responsibility.

Not allowed:

- “fully compliant”, “guaranteed compliance”, or “automatically files”; or
- any claim that the product replaces Malaysian legal advice or SPDP evidence.

## Official sources

- [Personal Data Protection (Amendment) Act 2024](https://www.pdp.gov.my/ppdpv1/wp-content/uploads/2024/11/Act-A1727.pdf)
- [Appointment of dates of coming into operation](https://www.pdp.gov.my/ppdpv1/wp-content/uploads/2024/12/PENETAPAN-TARIKH-PERMULAAN-KUAT-KUASA.pdf)
- [DPO appointment guideline](https://www.pdp.gov.my/ppdpv1/wp-content/uploads/2025/08/GP_DPO_ENG.pdf)
- [Data breach notification guideline](https://www.pdp.gov.my/ppdpv1/wp-content/uploads/2025/08/GP_DBN_ENG.pdf)
- [Cross-border transfer guideline](https://www.pdp.gov.my/ppdpv1/wp-content/uploads/2025/08/GP_CBPDT_EN-1.pdf)
- [DPIA guideline](https://www.pdp.gov.my/ppdpv1/wp-content/uploads/2026/04/Data-Protection-Impact-Assessment-Guideline-DPIA.pdf)
- [Data-controller registration guidance](https://www.pdp.gov.my/ppdpv1/en/registration-of-data-controller/)
- [Commissioner's Circular No. 1/2026 landing page](https://www.pdp.gov.my/ppdpv1/en/akta/personal-data-protection-commissioners-circular-no-1-2026-registration-of-data-controllers/)
