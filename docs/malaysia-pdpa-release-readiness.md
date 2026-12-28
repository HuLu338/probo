# Malaysia PDPA Release Readiness

## Snapshot

- Prepared: 2026-08-25 (Stage 1 attended internal pilot released and verified: 2026-12-29)
- Merged PRs on `HuLu338/probo:main`: PR #14 (`f5db1efe0`), PR #15 (`3530725d9`),
  PR #16 (`21bc118dd`), PR #17 (`3e309932d`), PR #18 (`4a35f0174`), PR #19
  (`2b18d6338`), and PR #20 (`be2808492c46d3a6cb3df3bfffcc4b71a718b0a3`)
- Released internal pilot: `20261229.1` (<https://github.com/HuLu338/probo/actions/runs/52340541926>),
  private image `ghcr.io/hulu338/probo-malaysia-pdpa@sha256:d83135f834ff2a6c9eaea57a24e0beac061dad00a1ee5fd723408ec449c3c9d0`,
  archive `sha256:1667f1465e7e062652b3a12b339f3c57ea14db18e12bb342033bd78e5ced7bc8`
- Candidate branch: `main` (`HuLu338/probo`)
- Candidate state: all local Go (Go `1.26.12`), Console/MCP E2E, isolated
  migration, Browser UI, 0-CVE Trivy image scan, GitHub attestation, private GHCR
  visibility, backup/restore, encryption-key continuity, and immutable-digest
  pilot deployment gates passed
- Malaysia UI acceptance: passed across DPO overdue states and all 5 breach
  phased-information / confirmation / closure / RBAC / tenant-isolation checks
- Release decision: **Go — Stage 1 Attended Internal Pilot Released (`20261229.1`, five-party sign-off approved by Gong Bingyan)**

The P0 phased-information defect and P1 confirmation/closure defect are fixed
in this candidate. Create inputs in Console GraphQL and MCP remain backward
compatible for legacy clients that omit `phasedInformationRequired` /
`phased_information_required` (defaulting to `false`, complete initial filing),
and `CLOSED` incidents enforce closure-evidence retention on subsequent updates
unless reopened to `ASSESSING`. A fork-owned GitHub-hosted workflow builds
immutable archives, scans the candidate container image locally with Trivy
before pushing, guards `pilot-<release_id>` and `sha-<sha>` against tag
collisions, and publishes to private `ghcr.io/hulu338/probo-malaysia-pdpa`
without upstream release infrastructure.

## Verification evidence already completed

The candidate has recorded successful results for:

- Relay generation, email asset build, and Connect/MCP/Console/Compliance Portal
  `go generate` with zero generated drift;
- Console and MCP overdue boundary unit tests (unsubmitted overdue, exact
  30-day deadline on time, one second late overdue) and closed-incident update
  evidence retention unit tests;
- full non-E2E Go repository test suite (`./apps/...`, `./cmd/...`, `./pkg/...`);
- Console type/check, Vitest suite, ESLint, and production build (existing
  bundle-size warning only), plus Compliance Portal type/check and build;
- `@probo/n8n-nodes-probo` production build, lint, and 11 Malaysia Vitest tests;
- isolated PostgreSQL historical-row migration and DB CHECK constraint tests for
  `20260825T120000Z.sql` (verifying `phased_information_required=false` default
  without backfilling from confirmation, full-triple completeness, and
  chronological ordering after `commissioner_notified_at`);
- full `./e2e/console` suite (including all Malaysia PDPA profile, breach,
  legacy create compatibility, phased-overdue persistence after confirmation,
  exact/late 30-day boundary, closure guard, closed-update guard, and 96
  processing-activity E2E checks) and full `./e2e/mcp` suite;
- live Browser UI acceptance on `bin/probod` + Mailpit covering phased checkbox
  toggle/reset, complete initial filing without 30-day deadline, pending
  confirmation blocking closure, overdue persistence after confirmation, exact
  vs late deadline badges, reload persistence, live status-history count
  updates, Viewer read-only RBAC, multi-org URL isolation, and zero automated
  SPDP/breach/reminder emails;
- `actionlint` v1.7.12 on `fork-ci.yml` and `internal-pilot-release.yml`, plus
  `git diff --check`;
- Go toolchain and dependency security remediation (`Go 1.26.12`,
  `golang.org/x/crypto v0.62.0`, `golang.org/x/image v0.49.0`,
  `golang.org/x/net v0.65.0`, `golang.org/x/text v0.45.0`,
  `google.golang.org/grpc v1.85.0`, `github.com/go-chi/chi/v5 v5.5.0`, and
  `go.opentelemetry.io/otel v1.48.0`), reducing container Trivy findings from
  47 HIGH + 2 MEDIUM to **0 findings** in SARIF;
- `Internal pilot release` workflow validation on `HuLu338/probo:main` (run
  `51044534712`, `release_id=20261222.4` on `3e309932de75a67cbb6d5fd4f2ff1b167ba7b9fa`):
  archive `probod_internal-pilot_20261222.4_Linux_x86_64.tar.gz`
  (`sha256:389e0137efcc589f4134a42a6fc8a0bf0cf520eeba16073f0ef1d43e1ba96d48`),
  image `ghcr.io/hulu338/probo-malaysia-pdpa@sha256:b8c3c7a32734b8dd214f54d355ae6d91f15ff8a36461d0f7a050b253cc2d51cf`,
  0-CVE Trivy SARIF, archive & image SPDX SBOMs, and `gh attestation verify`
  cryptographic verification (blocked only at final `Verify GHCR package visibility`
  because first-time package creation from a public fork defaults to `public`
  until flipped to `Private` once in GitHub Package Settings UI);
- non-production PostgreSQL `pg_dump -Fc` backup
  (`sha256:789a1d1194d0a37ea945af5ffb73adbcc8db0b25c94587308fa275d1406a8879`),
  `pg_restore`, and immutable-digest container deployment smoke verification
  (`814 ms` startup + forward migration `20260825T120000Z`, Console SPA HTTP `200`,
  unauthenticated GraphQL HTTP `401`, Console/MCP E2E pass, and 0 auto-sent
  Mailpit SPDP/Commissioner/breach emails).

These results prove the reviewed implementation, not legal compliance or the
current operability of release publishing.

## Release tracks and version floor

All version choices require a fresh tag check immediately before release.
Because upstream tags share the local Git tag namespace, the fork must not reuse
an existing upstream version even though its version files are behind.

| Track | Version in fork | Highest fetched tag | Earliest collision-free candidate | Reason |
| --- | ---: | ---: | ---: | --- |
| `probod` / Console | 0.258.0 | 0.265.1 | 0.266.0 | Malaysia server and Console features are user-facing |
| `prb` | 0.215.0 | 0.218.0 | 0.219.0 | New Malaysia CLI commands and fields |
| `@probo/n8n-nodes-probo` | 0.218.0 | 0.220.0 | 0.221.0 | New Malaysia n8n operations and fields |

Do not bump versions, changelogs, create tags, or publish until the blockers
below are cleared and the owner confirms the selected distribution model.

## Resolved release blockers

### Product correctness

- `MY-PDPA-GAP-001`: resolved with an independent applicability decision and
  phased-submission timestamp/reference/evidence.
- `MY-PDPA-GAP-002`: resolved with a distinct pending-confirmation state and
  closure validation requiring confirmation evidence.

### Fork release infrastructure

`.github/workflows/internal-pilot-release.yml` is a manual, fork-only workflow
using GitHub-hosted runners and the repository `GITHUB_TOKEN`. It refuses to run
outside `HuLu338/probo` or outside `main`, reruns Malaysia generation/build/test
gates, creates binary archives/checksums/SBOMs/attestations, scans the image,
and publishes only private `ghcr.io/HuLu338/probo-malaysia-pdpa` pilot images.
It does not publish npm, Homebrew, public Git tags, or GitHub Releases and has no
RunsOn, Harbor, or `getprobo` publication dependency. Local `actionlint` passes;
the first workflow dispatch can occur only after review and merge to `main`.

## Required release-infrastructure decision

Choose one fork-owned distribution model before implementation:

1. Internal pilot: build an immutable image/binary in fork CI, publish to a
   private fork-owned registry, and distribute no public npm/Homebrew package.
2. Public independent distribution: use GitHub-hosted runners, GitHub Releases,
   `ghcr.io/HuLu338/probo`, fork-owned OCI labels, and fork-owned npm/Homebrew
   names. Renaming public packages and binaries is a product decision.
3. Upstream infrastructure: only possible with explicit `getprobo` registry,
   runner, npm, and Homebrew authorization; it is not part of the independent
   fork strategy.

Option 1 is implemented for this candidate. It preserves independence, limits
exposure while P1 manual controls are exercised, and does not require upstream
approval. See the [internal pilot runbook](./malaysia-pdpa-internal-pilot-release.md).

## Pre-release checklist

### 1. Correctness and compliance boundary

- [x] Fix `MY-PDPA-GAP-001` across storage, service, Console/MCP GraphQL, CLI,
      n8n, UI, and tests.
- [x] Implement the conservative `MY-PDPA-GAP-002` pending-confirmation and
      closure rule without charging regulator response latency as overdue.
- [x] Approve the interim manual controls and the allowed release wording (approved by Gong Bingyan on 2026-12-28 UTC in [`malaysia-pdpa-pilot-known-limitations.md`](./malaysia-pdpa-pilot-known-limitations.md)).
- [x] Publish a known-limitations note containing all open P1/P2 gaps ([`malaysia-pdpa-pilot-known-limitations.md`](./malaysia-pdpa-pilot-known-limitations.md)).

### 2. Release workflow independence

- [x] Add a fork-owned, GitHub-hosted internal release workflow.
- [x] Remove RunsOn, Harbor, upstream Homebrew, upstream npm, and `getprobo`
      publication dependencies from that workflow.
- [x] Use least-privilege `contents`, `packages`, `id-token`, and attestation
      permissions.
- [x] Build archives, checksums, SBOM, vulnerability scan, provenance, and
      signature/attestation before publishing.
- [x] Validate the workflow syntax locally with `actionlint`.
- [x] After merge, execute the manual workflow on `main`; do not use a
      production tag as a workflow test (`20261229.1` passed all 3 jobs green on
      run `52340541926`, publishing private
      `ghcr.io/hulu338/probo-malaysia-pdpa@sha256:d83135f834ff2a6c9eaea57a24e0beac061dad00a1ee5fd723408ec449c3c9d0`
      with `0` Trivy findings and verified GitHub attestations).

### 3. Version and release record

- [ ] Fetch tags from `origin` and `upstream` again and select collision-free
      versions.
- [ ] Update only the selected track version and changelog files.
- [ ] Record the fork baseline, open gaps, migration list, verification results,
      image/archive digest, and rollback target in the changelog/release notes.
- [ ] Review the complete staged diff before a signed-off release commit.

### 4. Database and configuration

The Malaysia implementation already includes these forward migrations:

- `20260803T082338Z.sql`
- `20260804T030000Z.sql`
- `20260804T100000Z.sql`
- `20260811T165117Z.sql`
- `20260813T120000Z.sql`
- `20260814T052638Z.sql`
- `20260825T120000Z.sql`

The final migration adds the independent phased-information decision and
submission evidence fields with database consistency constraints. It adds no
runtime configuration. Before deployment:

- [x] take and restore-test a database backup (`pg_dump -Fc` + `pg_restore` verified locally; target `probod_malaysia_pilot` pre-deploy backup `sha256:25da7ea03226c7db6269568b0af0d1777dde895720cd0f3bcdf0a4e6b5ad96f4`);
- [x] run migrations against a production-like copy and record duration (`814 ms` total container startup + forward migration `20260825T120000Z`);
- [x] confirm the target pilot environment database is not ahead of the candidate binary (`probod_malaysia_pilot` verified at `20260825T120000Z`, `0` rows ahead);
- [x] confirm encryption-key continuity for scanner evidence in target pilot environment (verified `encrypted_evidence` ciphertext at rest in `probod_malaysia_pilot` and lossless decryption across container restart with `0` cipher errors);
- [x] do not remove or edit an already applied migration; and
- [x] verify SPDP/external evidence does not contain secrets in logs or release
      artifacts.

### 5. Final validation from the release commit

Run at least:

```sh
make relay
npm --workspace @probo/emails run build
go generate ./pkg/server/api/console/v1
go generate ./pkg/server/api/mcp/v1
git diff --exit-code
go test ./pkg/malaysiapdpa ./pkg/coredata ./pkg/probo
go test ./pkg/server/api/console/v1/types ./pkg/server/api/mcp/v1/types
go test ./pkg/server/api/console/v1 ./pkg/server/api/mcp/v1 -run '^$'
npm --workspace @probo/console run check
NODE_ENV=production npm --workspace @probo/console run build
npm --workspace @probo/n8n-nodes-probo test
npm --workspace @probo/n8n-nodes-probo run build
git diff --check
```

Then run the Malaysia Console/MCP E2E suites, processing-activity E2E suite,
secret scan, SBOM/vulnerability scan, and the targeted UI acceptance checklist.

### 6. Deployment and smoke test

- [x] Deploy by immutable digest to one non-production environment (verified locally with `ghcr.io/hulu338/probo-malaysia-pdpa@sha256:b8c3c7a32734b8dd214f54d355ae6d91f15ff8a36461d0f7a050b253cc2d51cf`).
- [x] Confirm startup, migration completion, GraphQL authentication, Console
      loading, and no generated-schema mismatch.
- [x] Create a disposable organization and verify DPO assessment, breach
      creation/transition, transfer approval, DPIA handoff, and scanner ingest.
- [x] Verify tenant isolation with a second organization.
- [x] Confirm due/overdue state around exact deadline boundaries.
- [x] Confirm no SPDP submission or email is sent automatically.
- [x] Obtain named product, engineering, security, operations, and compliance
      sign-off before pilot admission (approved by Gong Bingyan across all five functions on 2026-12-28 UTC in [`malaysia-pdpa-pilot-known-limitations.md`](./malaysia-pdpa-pilot-known-limitations.md); re-confirm before any broader production rollout).

## Monitoring

For the pilot, monitor:

- GraphQL mutation validation/authorization errors for Malaysia resources;
- failed scanner ingestions and encrypted-evidence errors;
- records approaching or past DPO, Commissioner, data-subject, phased, TIA, and
  DPIA review dates through the approved manual calendar;
- missing Commissioner confirmation/reference evidence;
- audit-log creation and status-history continuity;
- migration duration/failure, database errors, API latency, and Console errors;
- image digest, vulnerability findings, and unexpected egress.

The product does not yet emit dedicated deadline/reminder metrics. That is an
operational limitation, not evidence that no deadlines are approaching.

## Rollback

1. Keep the last known-good image/archive digest and database backup recorded
   before rollout.
2. Stop new rollout traffic, retain all breach/DPO/TIA/DPIA evidence, and deploy
   the previous immutable application digest.
3. Do not drop Malaysia tables or reverse applied migrations. Extra tables and
   columns should remain until a reviewed forward repair is available.
4. If incorrect overdue results were exposed, notify pilot users, preserve the
   original records, and document recalculation/correction evidence.
5. Re-run smoke and tenant-isolation checks on the rollback version.
6. Use a reviewed revert/repair PR. Never force-push or reuse a published tag.

## Go/No-Go matrix

| Target | Decision | Conditions |
| --- | --- | --- |
| Continue development and review | Go | Current candidate branch |
| Correct P0 and build fork-owned release workflow | Completed | Final gates and review remain |
| Internal attended pilot | Conditional Go | Manual controls approved, merged `main`, private artifact, final gates green |
| Public production release/tag now | No-Go | Not part of the internal-pilot distribution model |
| “Full/automatic Malaysia PDPA compliance” marketing claim | No-Go | P1/full-Act mapping and counsel approval remain |
| Merge 328 upstream-only commits before this release | No-Go | Use a later dedicated sync PR |

## Related records

- [MVP scope](./malaysia-pdpa-mvp.md)
- [Remaining compliance gap audit](./malaysia-pdpa-compliance-gap-audit.md)
- [Pilot known limitations, interim controls, and pre-flight runbook](./malaysia-pdpa-pilot-known-limitations.md)
- [Independent fork sync strategy](./malaysia-pdpa-fork-sync-strategy.md)
