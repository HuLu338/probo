# Malaysia PDPA Internal Pilot Release

## Scope and authority

This runbook releases an attended internal pilot from the independent
`HuLu338/probo` fork. It does not publish a public Git tag, GitHub Release, npm
package, Homebrew formula, or upstream artifact. `getprobo` credentials and
approval are not required.

Only a reviewed commit already merged to fork `main` may be released. The
manual workflow rejects other repositories and refs. Its `release_id` uses
`YYYYMMDD.N` (for example `20260825.1`) and is an internal immutable artifact
identifier, not a public semantic version.

## Artifact repository

- Container: private `ghcr.io/hulu338/probo-malaysia-pdpa`
- Immutable tags: `pilot-<release_id>` and `sha-<full-commit-sha>` (the workflow
  queries existing GHCR package versions before build/push and aborts on any
  tag collision)
- Workflow artifacts: Linux AMD64 binary archive, checksum, and SBOM
- Supply-chain records: GitHub artifact attestation, local pre-publish Trivy
  SARIF scan (`CRITICAL,HIGH` blocking gate before GHCR push), and container
  provenance/SBOM

The workflow checks that the GHCR package is private before and after publish,
protects `pilot-<release_id>` and `sha-<full-commit-sha>` against overwrite,
and builds and scans the candidate image locally before pushing any tag to GHCR.
Because `HuLu338/probo` is a public fork, GitHub creates a brand-new
repository-linked GHCR package (`https://github.com/HuLu338/probo/pkgs/container/probo-malaysia-pdpa`)
with `public` visibility on its very first push and blocks
`Verify GHCR package visibility` until the package owner signs in and switches
`Package settings` (**Danger Zone → Change package visibility → Private**) once
in the GitHub Web UI. After that one-time change, dispatch a fresh `YYYYMMDD.N`
release ID on the latest `main` commit so both pre-publish and post-publish
`private` checks pass. Do not leave the package public for the pilot. Deploy by
image digest, not by a mutable label.

## Release procedure

1. Confirm the candidate PR is merged and fork `main` is green and clean.
2. Approve the manual controls, allowed claim boundary, and known limitations in
   [`malaysia-pdpa-pilot-known-limitations.md`](./malaysia-pdpa-pilot-known-limitations.md)
   and [`malaysia-pdpa-compliance-gap-audit.md`](./malaysia-pdpa-compliance-gap-audit.md);
   name product, engineering, security, operations, and compliance owners.
3. In GitHub Actions, open **Internal pilot release**, select
   **Run workflow** on `main`, and enter a new `YYYYMMDD.N` release ID.
4. Require every validation, build, attestation, visibility, and vulnerability
   step to pass. A failed job is not a released pilot; do not reuse its ID.
5. Record the commit SHA, archive checksum, image digest, SBOM, scan result,
   workflow URL, database-backup reference, and previous rollback digest.
6. Deploy the digest to one non-production pilot environment and complete the
   smoke and UI checks below before admitting pilot users.

## Pilot acceptance

- Database backup restore and forward migration are tested.
- Authenticated GraphQL and Console start without schema or migration errors.
- A complete initial filing creates no phased-information due date.
- After the initial Commissioner notification is recorded, a required phased
  filing shows the 30-day due date; an overdue unsubmitted filing uses the
  existing danger badge.
- Exact-deadline submission is on time; one second after is overdue.
- Commissioner notification without confirmation displays pending and cannot
  close; confirmation/reference clears pending.
- Required phased submission cannot close without timestamp, reference, and
  evidence; valid evidence allows closure.
- Tenant isolation and Console/MCP E2E suites pass.
- No notice, reminder, email, or SPDP filing is sent automatically.

## Rollback

Retain the preceding image digest and database backup. If the pilot fails,
stop admission, preserve all Malaysia records and evidence, deploy the previous
digest, and use a reviewed forward repair for database changes. Never remove an
applied migration, reuse a release ID, rewrite `main`, or force-push.
