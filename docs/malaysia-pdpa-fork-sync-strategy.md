# Malaysia PDPA Independent Fork Sync Strategy

## Purpose

This repository is developed and released as an independent fork. `getprobo`
is not an approval authority for the fork. Its `main` branch is an optional
source of upstream security fixes, dependency updates, and product changes.
Syncing upstream code does not restore upstream governance over the fork.

## Authority model

| Remote/ref | Role | May drive a fork release? |
| --- | --- | --- |
| `origin/main` (`HuLu338/probo`) | Authoritative reviewed branch | Yes |
| `origin/codex/*` | Review/integration branches | No, until merged |
| `upstream/main` (`getprobo/probo`) | Optional vendor-source feed | No |
| `standalone` (`HuLu338/probo-malaysia-pdpa`) | Secondary repository/mirror, if intentionally maintained | No automatic dual-push |

All production tags and release attestations must resolve to a commit already
reviewed on `origin/main`. Never create a release directly from
`upstream/main`, a local-only commit, or the secondary remote.

## Snapshot on 2026-08-25

- Fork: `origin/main` at `ea05eae9a748fe0690bf97ca029a5f9a8a7aa769`
- Upstream: `upstream/main` at `50e672b3092b56d447fef188ec99ce9b9336e27d`
- Merge base: `d6e9dc8a13425a26bf6766414b5df6aba12bf7f9`
- Fork-only commits: 33
- Upstream-only commits: 328
- Fork delta from merge base: 194 files, 24,223 insertions, 372 deletions
- Upstream delta from merge base: 1,030 files, 90,432 insertions, 17,217 deletions
- Files modified on both sides: 20

The overlap includes `GNUmakefile`, workflow files, Console locales/routes,
processing-activity UI and hooks, E2E infrastructure, entity registration,
GraphQL organization schema/resolvers, MCP schema/resolvers/specification, and
the n8n package manifest. A pre-release direct merge would invalidate the
tested baseline and is therefore rejected.

## Policy

1. Release the reviewed fork baseline independently; do not couple a Malaysia
   release to upstream synchronization.
2. Review upstream monthly and immediately for relevant security advisories,
   data-loss fixes, required dependency/runtime support, or regulatory-impacting
   changes.
3. Import only changes with a stated fork benefit. “Upstream has moved” is not
   sufficient justification.
4. Use a dedicated sync PR. Preserve both histories with a merge; do not rebase
   the shared fork branch and never force-push.
5. Keep Malaysia migrations and entity IDs stable. Resolve generated-file
   conflicts from source schemas, then regenerate; never hand-merge generated
   artifacts as the source of truth.
6. A sync PR must pass the same or stronger gates as a feature PR and repeat
   UI acceptance for affected Malaysia screens.

## Full-sync procedure

Use this only after the current release is complete or intentionally cancelled:

```sh
git status --short
git remote get-url upstream >/dev/null 2>&1 \
  || git remote add upstream https://github.com/getprobo/probo.git
git fetch origin
git fetch upstream
git switch -c codex/sync-upstream-YYYYMMDD origin/main
git merge --no-ff upstream/main
```

Before resolving conflicts, save the conflict list in the PR notes. Resolve
source files first in this order:

1. migrations, entity types, and tenant scoping;
2. domain/service behavior and validation;
3. GraphQL source schemas and resolvers;
4. MCP specification source and n8n/CLI clients;
5. Console Relay fragments, routes, and locales;
6. tests and workflows;
7. generated files via repository generation commands.

Required generation and validation after resolution:

```sh
npm --workspace @probo/emails run build
make relay
go generate ./pkg/server/api/connect/v1
go generate ./pkg/server/api/mcp/v1
go generate ./pkg/server/api/console/v1
go generate ./pkg/server/api/complianceportal/v1
git diff --exit-code
go test ./pkg/malaysiapdpa ./pkg/coredata ./pkg/probo
go test ./pkg/server/api/console/v1/types ./pkg/server/api/mcp/v1/types
go test ./pkg/server/api/console/v1 ./pkg/server/api/mcp/v1 -run '^$'
npm --workspace @probo/console run check
NODE_ENV=production npm --workspace @probo/console run build
npm --workspace @probo/compliance-portal run check
NODE_ENV=production npm --workspace @probo/compliance-portal run build
git diff --check
```

Run the Malaysia Console/MCP E2E suites and the processing-activity E2E suite
in the normal test environment. Manually recheck DPO due/overdue states,
breach deadlines/history, transfer approval/review, DPIA screening/handoff, and
scanner evidence display.

Push only the integration branch and open a PR into the fork:

```sh
git push -u origin codex/sync-upstream-YYYYMMDD
gh pr create --repo HuLu338/probo --base main --head codex/sync-upstream-YYYYMMDD
```

Do not push the merge to `main` directly. Do not open the PR against
`getprobo/probo` unless upstream contribution is a separate, explicit goal.

## Selective import

For a small urgent fix, prefer a minimal backport PR over absorbing hundreds of
unrelated commits. Record the upstream commit, reason, license/provenance, and
adaptation in the PR. A backport still requires all affected gates and must not
silently omit prerequisite commits.

## Conflict hot spots

- GraphQL/MCP: source schemas and generators changed on both sides. Confirm all
  non-null Malaysia fields are populated after regeneration.
- Entity/migrations: never renumber Malaysia entity IDs or reorder applied
  migrations. Inspect foreign keys and tenant scope before accepting upstream
  structural changes.
- Processing activities: transfer and DPIA localization overlap upstream UI,
  hooks, resolvers, and E2E changes.
- Console routing/locales: keep Malaysia settings and breach routes registered
  while adopting upstream layout changes.
- Workflows/package versions: retain `fork-ci` and
  `internal-pilot-release.yml`; do not reintroduce dependencies on unavailable
  upstream runners, registries, secrets, or package scopes. The internal
  workflow and private `ghcr.io/HuLu338/probo-malaysia-pdpa` package are
  fork-owned release infrastructure and must survive sync conflict resolution.

## Acceptance and rollback

A sync PR is rejected if it changes Malaysia conclusions without a rule-source
update and tests, drops a tenant/RBAC check, leaves generated drift, requires
upstream infrastructure, or cannot complete the UI acceptance checklist.

After merge, rollback is a normal reviewed revert PR of the sync merge. Do not
rewrite `main`, delete published tags, or force-push. Database changes require a
forward repair migration; never remove an applied migration from history.
