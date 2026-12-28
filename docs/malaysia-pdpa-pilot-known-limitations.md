# Malaysia PDPA Internal Pilot — Known Limitations, Interim Controls, and Pre-Flight Runbook

## Document status

- Prepared: 2026-12-29
- Repository: `HuLu338/probo`, branch `main`
- Distribution scope: Option 1 — Attended internal pilot only (private GHCR image + attested binary archive; no public Git tag, GitHub Release, npm, or Homebrew publication)
- Legal status: Operational engineering control specification, not Malaysian legal advice

This document fulfills the Stage 1 pre-admission governance, known-limitations publication, target-environment pre-flight, historical-record review, and runtime-monitoring requirements referenced in [`malaysia-pdpa-release-readiness.md`](./malaysia-pdpa-release-readiness.md) and [`malaysia-pdpa-internal-pilot-release.md`](./malaysia-pdpa-internal-pilot-release.md).

---

## 1. Approved release claim boundary

### Allowed internal-pilot positioning

> Malaysia PDPA compliance workspace with DPO threshold assessment, breach
> decision support, deadline visibility, transfer/DPIA evidence, and scanner
> evidence ingestion. Regulatory submissions and legal decisions remain the
> customer's responsibility.

### Prohibited claims

Pilot invitations, onboarding decks, UI copy, and operator communications must **not** claim or imply:

- “full”, “complete”, “end-to-end”, or “guaranteed” Malaysia PDPA / Act 709 compliance;
- automated SPDP portal filing, automated Commissioner notification, or automated data-subject notification; or
- replacement of qualified Malaysian legal counsel or official SPDP filing receipts.

---

## 2. Published known-limitations note (open P1 and P2 gaps)

`MY-PDPA-GAP-001` (independent 30-day phased supplemental information decision, submission evidence triple, and deadline boundary) and `MY-PDPA-GAP-002` (pending Commissioner confirmation state and closure evidence enforcement) are resolved in `main`. All pilot operators and participating tenant owners must acknowledge the following open limitations before pilot admission:

| Gap ID | Severity | Area | Current pilot limitation | Required pilot operating control |
| --- | --- | --- | --- | --- |
| `MY-PDPA-GAP-003` | P1 | Breach register content, export & 2-year retention | Stores impact, affected counts/system, consequences, containment, notifications, confirmation, phased submission, and append-only status history, but lacks separate structured `rootCause`, `chronology`, and `recovery` fields, a one-click Commissioner export, and an automated 2-year deletion lock. | Maintain Control 3 (Breach Annex) for every incident and apply Control 5 (2-year retention hold from notification date). |
| `MY-PDPA-GAP-004` | P1 | DPO public contact & 14-day change update | Models DPO threshold assessment, internal assignee, appointment date, and initial 21-day SPDP notification due/overdue state, but does not track dedicated public business email, publication proof, or the 14-day SPDP change-update clock. | Maintain Control 4 (External DPO Contact & 14-Day Change Register). |
| `MY-PDPA-GAP-005` | P1 | DPIA 2-year validity, monitoring & retention | High-risk screening opens the generic Probo DPIA, which does not yet enforce a 2-year refresh expiry, processing-cessation timestamp, or deletion guard during the 2-year post-cessation retention window. | Maintain Control 5 (prohibit generic DPIA deletion) and Control 6 (2-year DPIA refresh & cessation calendar). |
| `MY-PDPA-GAP-006` | P1 | Cross-border TIA legal-change trigger & retention | Calculates the `<= 3`-year TIA review date on approval for Section 129 TIA bases, but has no overdue badge, foreign legal-change reassessment trigger, or deletion lock. | Maintain Control 5 (prohibit generic TIA deletion) and Control 6 (3-year TIA & foreign legal-change review log). |
| `MY-PDPA-GAP-007` | P1 (GA) / P2 (attended pilot) | Proactive deadline reminders & metrics | Deadlines and `Overdue` badges render accurately on read in Console, GraphQL, MCP, and CLI, but no background worker sends reminder emails, tasks, or webhooks when screens are unopened. | Maintain Control 1 (named owner business-day deadline inspection and manual pre-deadline escalation). |
| `MY-PDPA-GAP-008` | P1 (registrable classes) | Data-controller registration (SPDP) | Does not assess registrable data-controller classes under Act 709 / Commissioner's Circular No. 1/2026 or track registration certificates, fees, or renewals. | Maintain Control 7 (external onboarding registration applicability check & certificate archive). |
| `MY-PDPA-GAP-009` | P2 | Data portability | Generic `PORTABILITY` rights-request intake exists without Malaysia-specific technical format compatibility or direct controller-to-controller transmission evidence fields. | Use generic rights-request intake only and attach manual legal/technical handling notes when applicable. |
| `MY-PDPA-GAP-010` | P2 | Manual SPDP filing & CLI scanner scheduling | SPDP filings remain human-executed; OpenList scanner findings are imported on demand via `prb malaysia-pdpa scanner import-openlist` rather than an internal cron scheduler. | Maintain Control 2 (human SPDP filing SOP) and run scheduled CLI imports from an external operator runbook if scanner evidence is in scope. |
| `MY-PDPA-GAP-011` | P1 (broad claims) | Broader Act 709 & sector codes | Covers the Malaysia MVP workflows rather than a full statutory audit of all seven Data Protection Principles, direct processor security duties, biometric rules, or sector codes of practice. | Scope pilot participation to workspace decision support; require Malaysian legal counsel review for statutory interpretations. |

---

## 3. Mandatory interim operating controls (attended pilot SOP)

1. **Control 1 — Daily Business-Day Deadline Review (`GAP-007`)**
   - A named compliance/DPO operator inspects every pilot organization each business day across:
     - Malaysia PDPA Profile: 21-day initial DPO appointment notification deadline and any pending 14-day DPO change updates;
     - Data Breaches: 72-hour Commissioner initial notification deadline, `commissionerConfirmationPending` incidents awaiting SPDP confirmation receipts, 7-day data-subject notification deadline, and 30-day phased supplemental information deadline;
     - Transfer & DPIA calendars: upcoming 3-year TIA reviews and 2-year DPIA refreshes.
   - Pre-deadline escalation thresholds: escalate immediately (`<= 24h` elapsed) for unsubmitted notifiable breaches, `>= 5` calendar days before 21-day/14-day/30-day deadlines, and `>= 30` calendar days before 2-year/3-year assessment expiries.
2. **Control 2 — Human-Controlled SPDP Filing & Separate Evidence Capture (`GAP-001`, `GAP-002`, `GAP-010`)**
   - Authorized human operators submit initial breach notifications, phased supplemental filings, and DPO registrations directly in SPDP (<https://spdp.pdp.gov.my>).
   - Record the initial filing timestamp in `commissionerNotifiedAt`, then record the official SPDP confirmation timestamp and reference in `commissionerConfirmedAt` / `commissionerConfirmationReference`.
   - When `phasedInformationRequired = true`, record the supplemental filing separately in `phasedInformationSubmittedAt`, `phasedInformationSubmissionReference`, and `phasedInformationSubmissionEvidence`. Never copy initial confirmation references into phased submission fields unless a distinct supplemental filing was actually accepted.
3. **Control 3 — Breach Register Supplemental Annex (`GAP-003`)**
   - For every Malaysia breach incident, attach or link an immutable evidence document containing: (a) incident GID and organization name, (b) structured root-cause analysis, (c) timestamped event chronology (UTC and `Asia/Kuala_Lumpur`), (d) containment vs long-term recovery measures, and (e) an exportable PDF/CSV summary ready for Commissioner inspection.
4. **Control 4 — External DPO Contact & 14-Day Change Register (`GAP-004`)**
   - Maintain a controlled register per pilot organization recording: dedicated monitored DPO business email, public publication URL(s) (privacy notice / website footer / corporate registry), publication verification date, any change in DPO identity or business contact details, the `change_date + 14 days` SPDP update deadline, and the SPDP update reference.
5. **Control 5 — Two-Year Statutory Retention Hold (`GAP-003`, `GAP-005`, `GAP-006`)**
   - Breach records must be retained for at least **2 years** from notification/recording.
   - DPIA records and supporting screening evidence must be retained for at least **2 years after the underlying processing activity ceases**.
   - Operators and automation scripts are prohibited from invoking generic DPIA or TIA delete mutations/commands on records linked to Malaysia PDPA compliance. Restrict destructive roles to designated owners briefed on this hold.
6. **Control 6 — Two-Year DPIA Refresh & Three-Year / Event-Driven TIA Review Calendar (`GAP-005`, `GAP-006`)**
   - Log every Malaysia-screened DPIA with `completed_at`, `refresh_due_at = completed_at + 2 years`, `processing_ceased_at`, `retention_until = processing_ceased_at + 2 years`, and senior-management sign-off reference.
   - Log every Malaysia TIA with its server-calculated `<= 3`-year review date and trigger an immediate out-of-cycle reassessment whenever destination-jurisdiction data-protection laws, adequacy/equivalence guidance, or transfer safeguards materially change.
7. **Control 7 — Data-Controller Registration Onboarding Gate (`GAP-008`)**
   - Before onboarding a pilot organization, record whether the customer falls within a registrable data-controller class under Act 709 and Commissioner's Circular No. 1/2026, together with its SPDP registration certificate number and renewal expiry date where applicable.

---

## 4. Target pilot environment pre-flight, historical audit, and monitoring

### 4.1 Pre-flight database & encryption-key checks (before deploying a new digest)

1. **Take and verify a database backup**:
   ```sh
   pg_dump -Fc -f pre_pilot_$(date -u +%Y%m%dT%H%M%SZ).dump "$PROBOD_PG_DATABASE"
   sha256sum pre_pilot_*.dump
   ```
2. **Confirm target database schema is not ahead of the candidate binary** (highest Malaysia migration in `main` is `20260825T120000Z`):
   ```sql
   SELECT version, executed_at
   FROM public.schema_versions
   WHERE version > '20260825T120000Z'
   ORDER BY version ASC;
   ```
   Expect **0 rows**. If any row is returned, stop deployment and inspect the binary/database version mismatch.
3. **Confirm `PROBOD_ENCRYPTION_KEY` continuity for encrypted scanner evidence**:
   - Ensure the target environment secret store retains the exact base64 32-byte `PROBOD_ENCRYPTION_KEY` used when any existing `malaysia_pdpa_scanner_findings` rows were ingested.
   - After startup, query `malaysiaPDPAScannerFindings` via authenticated GraphQL or `prb` CLI on an existing organization (or run an idempotent `import-openlist` smoke finding and read it back) to confirm zero ciphertext decryption errors.
4. **Audit pre-existing historical Malaysia breach rows** (`20260825T120000Z.sql` defaults legacy rows to `phased_information_required = false`):
   ```sql
   SELECT id,
          organization_id,
          title,
          status,
          commissioner_notification_required,
          commissioner_notified_at,
          commissioner_confirmed_at,
          phased_information_required,
          phased_information_submitted_at
   FROM public.malaysia_pdpa_breach_incidents
   ORDER BY created_at ASC;
   ```
   For every pre-existing row where `commissioner_notification_required = true`, an operator must confirm whether the initial SPDP filing was complete or phased, and update `phasedInformationRequired` plus the phased submission triple where applicable.

### 4.2 Pilot runtime monitoring checklist

During the attended pilot, monitor:

- **Application & migration health**: `probod` startup logs (`environment: "prod"`, `version: "pilot-<release_id>-<sha12>"`), `public.schema_versions` presence of `20260825T120000Z`, and Prometheus metrics endpoint (`PROBOD_METRICS_ADDR`, `/metrics`).
- **Malaysia GraphQL & MCP errors**: structured error logs on `upsertMalaysiaPDPAProfile`, `createMalaysiaPDPABreachIncident`, `updateMalaysiaPDPABreachIncident`, `transitionMalaysiaPDPABreachIncidentStatus`, and scanner ingestion endpoints.
- **Evidence & audit continuity**: append-only `malaysia_pdpa_breach_status_histories` growth matching incident status transitions, and zero `cipher: message authentication failed` decryption errors on scanner findings.
- **No unexpected external egress**: confirm `probod` makes zero outbound connections to `pdp.gov.my` / `spdp.pdp.gov.my` and emits zero automated regulator or data-subject breach notification emails.

### 4.3 Verified local non-production pilot environment baseline & official release ledger (2026-12-29)

- **Official green pilot release ID**: `20261229.1`
- **Workflow run URL**: <https://github.com/HuLu338/probo/actions/runs/52340541926> (all 3 jobs green, including pre-publish and post-publish `Private` GHCR visibility gates)
- **Released `main` commit SHA**: `be2808492c46d3a6cb3df3bfffcc4b71a718b0a3`
- **Linux AMD64 archive & checksum**: `probod_internal-pilot_20261229.1_Linux_x86_64.tar.gz` (`sha256:1667f1465e7e062652b3a12b339f3c57ea14db18e12bb342033bd78e5ced7bc8`, `gh attestation verify` passed)
- **Private GHCR immutable image digest**: `ghcr.io/hulu338/probo-malaysia-pdpa@sha256:d83135f834ff2a6c9eaea57a24e0beac061dad00a1ee5fd723408ec449c3c9d0` (tags `pilot-20261229.1` and `sha-be2808492c46d3a6cb3df3bfffcc4b71a718b0a3`, visibility `private`, Trivy SARIF `0` findings, SPDX SBOM + GitHub provenance/SBOM attestations published)
- **Preceding rollback digest**: `ghcr.io/hulu338/probo-malaysia-pdpa@sha256:b8c3c7a32734b8dd214f54d355ae6d91f15ff8a36461d0f7a050b253cc2d51cf`
- **Target database**: `probod_malaysia_pilot` (pre-deploy backup `sha256:25da7ea03226c7db6269568b0af0d1777dde895720cd0f3bcdf0a4e6b5ad96f4`; highest schema version `20260825T120000Z`, `0` migrations ahead of binary; `0` unreviewed historical breach rows).
- **Deployed container**: `probod-malaysia-pdpa-pilot` (`http://localhost:8080`, metrics `http://127.0.0.1:18081/metrics`) upgraded to `version: pilot-20261229.1-be2808492c46`.
- **Encryption-key & runtime monitoring check**: verified `encrypted_evidence` ciphertext at rest in `public.malaysia_pdpa_scanner_findings` (`pilot-smoke:tls-8443`), lossless GraphQL readback after upgrading to `20261229.1` under identical `PROBOD_ENCRYPTION_KEY`, Console SPA HTTP `200`, unauthenticated GraphQL HTTP `401`, Prometheus `/metrics` HTTP `200` (146 lines), and `0` `ERROR` lines in structured JSON container logs.

---

## 5. Five-party pilot admission sign-off register

Record named owners and approval timestamps below before admitting external or live customer pilot users into the deployed non-production pilot environment:

| Function | Accountable scope | Named owner | Approval status | Signed date (UTC) |
| --- | --- | --- | --- | --- |
| **Product** | Pilot scope, allowed claim wording, known-limitations note (`GAP-003`–`GAP-011`) | Gong Bingyan | Approved | 2026-12-28 |
| **Engineering** | Go `1.26.12` / Console / MCP / CLI / n8n gates, migration `20260825T120000Z`, rollback digest | Gong Bingyan | Approved | 2026-12-28 |
| **Security** | Private GHCR package visibility, 0-CVE Trivy SARIF, GitHub attestations, `PROBOD_ENCRYPTION_KEY` continuity | Gong Bingyan | Approved | 2026-12-28 |
| **Operations** | Pre-deploy `pg_dump` restore test, immutable `@sha256` deployment, `/metrics` & log monitoring | Gong Bingyan | Approved | 2026-12-28 |
| **Compliance / DPO** | Adoption of Interim Operating Controls 1–7, daily deadline review calendar, controller-registration check | Gong Bingyan | Approved | 2026-12-28 |
