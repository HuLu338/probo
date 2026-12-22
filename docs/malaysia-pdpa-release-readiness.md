# Malaysia PDPA Release Readiness

## Snapshot

- Prepared: 2026-08-25 (final local verification completed: 2026-12-22)
- Candidate base: `ea05eae9a748fe0690bf97ca029a5f9a8a7aa769`
- Candidate branch: `codex/malaysia-pdpa-internal-pilot`
- Candidate state: all local Go, Console/MCP E2E, isolated migration, workflow,
  and live Browser UI acceptance gates passed
- Malaysia UI acceptance: passed across DPO overdue states and all 5 breach
  phased-information / confirmation / closure / RBAC / tenant-isolation checks
- Release decision: **Conditional Go for an attended internal pilot only**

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
  `git diff --check`.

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
- [ ] Approve the interim manual controls and the allowed release wording.
- [ ] Publish a known-limitations note containing all open P1/P2 gaps.

### 2. Release workflow independence

- [x] Add a fork-owned, GitHub-hosted internal release workflow.
- [x] Remove RunsOn, Harbor, upstream Homebrew, upstream npm, and `getprobo`
      publication dependencies from that workflow.
- [x] Use least-privilege `contents`, `packages`, `id-token`, and attestation
      permissions.
- [x] Build archives, checksums, SBOM, vulnerability scan, provenance, and
      signature/attestation before publishing.
- [x] Validate the workflow syntax locally with `actionlint`.
- [ ] After merge, execute the manual workflow on `main`; do not use a
      production tag as a workflow test.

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

- [ ] take and restore-test a database backup;
- [ ] run migrations against a production-like copy and record duration;
- [ ] confirm the target database is not ahead of the candidate binary;
- [ ] confirm encryption-key continuity for scanner evidence;
- [ ] do not remove or edit an already applied migration; and
- [ ] verify SPDP/external evidence does not contain secrets in logs or release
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

- [ ] Deploy by immutable digest to one non-production environment.
- [ ] Confirm startup, migration completion, GraphQL authentication, Console
      loading, and no generated-schema mismatch.
- [ ] Create a disposable organization and verify DPO assessment, breach
      creation/transition, transfer approval, DPIA handoff, and scanner ingest.
- [ ] Verify tenant isolation with a second organization.
- [ ] Confirm due/overdue state around exact deadline boundaries.
- [ ] Confirm no SPDP submission or email is sent automatically.
- [ ] Obtain named product, engineering, security, operations, and compliance
      sign-off before production rollout.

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
- [Independent fork sync strategy](./malaysia-pdpa-fork-sync-strategy.md)
