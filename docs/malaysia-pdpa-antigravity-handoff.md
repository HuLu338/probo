# Probo Malaysia PDPA → Antigravity 交接

## 1. 从现有工作区接手

- WSL Ubuntu 仓库为 `/home/g5048/code/probo-malaysia-pdpa`，Windows 路径为 `\\wsl.localhost\Ubuntu\home\g5048\code\probo-malaysia-pdpa`。建议在 WSL 内使用 Linux Git、Go 和 Node。Windows Git 访问此 UNC 路径曾报 `dubious ownership`，切回 WSL Git 即可读取，无需调整全局配置。
- 本地分支为 `codex/malaysia-pdpa-internal-pilot`。`HEAD` 是 `ea05eae9a748fe0690bf97ca029a5f9a8a7aa769`（Fork PR #13，`Merge pull request #13 from HuLu338/codex/stabilize-release-validation`）。本地 `main` 和已有的 `origin/main` 跟踪引用也指向此提交。此交接没有联网刷新远端引用。
- 交接文档写入前有 28 个已跟踪文件修改、7 个未跟踪文件，暂存区为空。`git diff --shortstat` 当时显示 `28 files changed, 1740 insertions(+), 631 deletions(-)`，不含未跟踪文件。写入本文件后应多出一条未跟踪文档。新功能、迁移、工作流和审计文档都还在本地工作区，尚无本轮提交、推送、PR、标签或制品发布。单独从 GitHub 克隆仓库或仅切到这个分支得不到这些改动。
- 先读 `AGENTS.md` 和相关 `contrib/claude/` 指南，再检查 `git status --short --branch`、`git diff`、`git diff --cached`、`git ls-files --others --exclude-standard`。用 `git diff -w` 辅助审查 Go 字段对齐和 JSON 格式调整，但最终也要看常规 diff 和未跟踪文件。保留现有改动，禁止 `reset`、`checkout`、`clean`、`stash` 或丢弃文件。
- `origin` 是 `HuLu338/probo`，其 `main` 是 Fork 的审核及发布基准。`upstream` 是 `getprobo/probo`，只作为可选更新来源。`standalone` 是 `HuLu338/probo-malaysia-pdpa`，没有自动双推。当前试点无需合入上游、无需上游维护者审批。上游更新另开以 Fork `main` 为目标的同步 PR。

## 2. 已做的工作和行为约定

此前已合并的 Malaysia PDPA MVP 包含 DPO 评估、泄露事件、跨境转移/TIA、DPIA 筛查和扫描证据导入。DPO 个人资料的 21 天逾期警告和 `TestNewMalaysiaPDPAProfile_CommissionerNotificationOverdue` 已在当前基线内，此前 UI 已验收。本轮变化针对 **泄露事件** 的监管确认及 30 天分阶段补充。新 UI 的浏览器验收仍待执行。

| 场景 | 当前候选实现 |
| --- | --- |
| GAP-001，是否需要分阶段补充 | 独立的 `phasedInformationRequired`。监管通知适用且已记录初次通知时，只有选中补充才计算 30 天截止时间。关闭选项后 UI 清空三项补充提交记录。 |
| 分阶段补充的提交记录 | `phasedInformationSubmittedAt`、`phasedInformationSubmissionReference`、`phasedInformationSubmissionEvidence`。服务器要求三项成组，提交时间不得早于初次通知。证据字段存文本或引用。 |
| 逾期边界 | 以实际补充提交时间判断。未提交且已过截止时间为逾期，恰好在截止时间提交为按时，晚一秒为逾期。逾期沿用 `Badge variant="danger"`。监管确认不会清除补充逾期。 |
| GAP-002，监管确认 pending | 已记录初次通知、尚无确认时间时，`commissionerConfirmationPending` 为 `true`。UI 独立展示待确认或已确认状态和确认时间。72 小时逾期仍用初次通知时间判断。 |
| 关闭事件 | 进入 `CLOSED` 时，要求适用的监管通知、确认时间及引用、分阶段补充三项证据和适用的数据主体通知。关闭过渡的验证在服务端，缺失资料时拒绝。 |
| 历史行 | 新迁移为已有记录设置 `phased_information_required=false`，其余新列为空，不从监管确认倒推补充提交证据。试点有历史事件时，由操作员逐条核实是否需要补充。 |

已接通 DB → Go domain/service → Console GraphQL/MCP → Console Relay/UI、CLI 和 n8n。GraphQL/MCP 的 `commissionerConfirmationPending` 和 `phasedInformationRequired` 始终输出布尔值。创建输入当前要求显式传 `phasedInformationRequired`，两套服务和仓库内调用方均已调整。更新使用可选字段，支持显式清空补充提交。外部集成若仍使用旧创建输入会受影响，需要在试点兼容性审查中确认。

主要代码入口均相对于仓库根目录：

| 层 | 路径 |
| --- | --- |
| 数据与迁移 | `pkg/coredata/malaysia_pdpa_breach_incident.go`、`pkg/coredata/migrations/20260825T120000Z.sql` |
| 规则与服务 | `pkg/malaysiapdpa/breach_assessment.go`、`pkg/probo/malaysia_pdpa_breach_service.go` 及同目录的测试 |
| Console API | `pkg/server/api/console/v1/graphql/malaysia_pdpa_breach.graphql`、`malaysia_pdpa_breach_resolvers.go`、`types/malaysia_pdpa_breach*.go` |
| MCP | `pkg/server/api/mcp/v1/specification.yaml`、`schema.resolvers.go`、`types/malaysia_pdpa_breach*.go` |
| Console UI | `apps/console/src/pages/organizations/data-breaches/` 下的表单、`MalaysiaPDPABreachSummarySection.tsx`、`_lib/breachForm*.ts`、英文和法语 locale |
| CLI / n8n | `pkg/cmd/malaysiapdpa/breach/breach.go`、`packages/n8n-node/nodes/Probo/actions/malaysiaPDPABreach/` 及 n8n 测试 |
| 真实调用链测试 | `e2e/console/malaysia_pdpa_breach_test.go`、`e2e/mcp/malaysia_pdpa_test.go` |
| CI 与试点 | `.github/workflows/fork-ci.yml`、`.github/workflows/internal-pilot-release.yml` |

GraphQL 和 Relay 的主要生成产物被 Git 忽略。保留源码、schema、MCP specification 和有实际修改的 resolver，并通过仓库生成命令重建产物。

## 3. 实际验证结果

| 验证 | 结果 |
| --- | --- |
| `make relay`、邮件资源构建、Connect/MCP/Console/Compliance Portal `go generate` | 已通过（2026-12-22 全部重新生成并确认无生成物漂移）。 |
| 全仓非 E2E Go 包与 Malaysia/CLI/API 单测 | 已通过，含补充截止边界、pending、证据校验、closure 及 `CLOSED` 状态更新禁止清空证据单测。 |
| 真实 E2E（Console 全套、MCP 全套、Processing Activity） | 已通过：针对性 `TestMalaysiaPDPA*`、`TestMCP_MalaysiaPDPA*`、`TestProcessingActivity_*` 以及完整 `./e2e/console`、`./e2e/mcp`、`./e2e/internal/...` 全部通过（含旧客户端省略 `phasedInformationRequired` 向后兼容、监管确认不清除补充逾期、恰好 30 天与晚 1 秒边界、已关闭记录禁止剥离证据）。`./e2e/trust` 因 WSL2/Docker Desktop 跨层 HTTP-01 回连限制单独保留说明（与 `contrib/claude/e2e.md` 一致）。 |
| Console / Compliance Portal / ESLint / Vitest | 已通过：`@probo/console` check、test（8/8）、生产构建，`@probo/compliance-portal` check、生产构建，全仓 `npm run lint` 通过。 |
| n8n 构建、lint 和 Vitest | 已通过：构建、lint、11 项测试全部通过。 |
| 隔离库历史迁移与真实浏览器 UI 验收 | 已通过：克隆隔离库验证 `20260825T120000Z.sql` 旧行默认值与两项 CHECK 约束；真实浏览器验收全部 5 项清单与 Mailpit 零自动外发验证通过，并修复了同一用户跨组织 URL 归属校验与状态历史实时 `totalCount` 同步。 |
| `actionlint`、`git diff --check` 与发布工作流加固 | 已通过 `actionlint` v1.7.12 与 `git diff --check`；`internal-pilot-release.yml` 已修复为先本地构建并通过 Trivy 扫描后才推送 GHCR，且拦截重复的 `pilot-<release_id>` 与 `sha-<sha>` 不可变标签。 |

## 4. 按此顺序继续

### A. 搭建真实 E2E 环境并验证

从 WSL 仓库根目录执行。检查 Docker、PostgreSQL、Mailpit 和 step-ca。测试 harness 使用 `probod_test`，并使用固定监听端口。先排除与本地 UI 服务的冲突，串行跑各 E2E 包。按 [`contrib/claude/e2e.md`](../contrib/claude/e2e.md) 验证本地 step-ca 根证书信任。现有 `bin/probod` 可能来自较早版本，须先重建。已有 `node_modules` 可继续使用，缺依赖时按仓库版本执行 `npm ci`。

```bash
cd /home/g5048/code/probo-malaysia-pdpa
git status --short --branch
make stack-up
npm --workspace @probo/emails run build
make relay
go generate ./pkg/server/api/connect/v1
go generate ./pkg/server/api/mcp/v1
go generate ./pkg/server/api/console/v1
go generate ./pkg/server/api/complianceportal/v1
NODE_ENV=production npm --workspace @probo/console run build
NODE_ENV=production npm --workspace @probo/compliance-portal run build
make bin/probod bin/probod-bootstrap

PROBO_E2E_BINARY="$PWD/bin/probod" go test ./e2e/console -run '^TestMalaysiaPDPA' -count=1
PROBO_E2E_BINARY="$PWD/bin/probod" go test ./e2e/mcp -run '^TestMCP_MalaysiaPDPA' -count=1
PROBO_E2E_BINARY="$PWD/bin/probod" go test ./e2e/console -run '^TestProcessingActivity_' -count=1
```

优先看 `TestMalaysiaPDPABreach_PhasedInformationOverdue`、`TestMalaysiaPDPABreach_ClosureRequiresConfirmationAndPhasedSubmission` 和 `TestMCP_MalaysiaPDPABreach_Lifecycle`。针对性场景绿后再跑完整 E2E。当前 `make test-e2e` 的实际范围是 Console 和 E2E internal，MCP 和 Trust 要各自显式运行，按 `contrib/claude/e2e.md` 检查各自所需的本地服务。若需要一次汇总全仓测试，可在 E2E 环境就绪后用 `PROBO_E2E_BINARY="$PWD/bin/probod" go test -p 1 ./... -count=1`，避免并行启动多个固定端口的 server。单独的非 E2E Go 验证可走 `make test`。

### B. 补完整前端、迁移及 UI 门禁

```bash
npm --workspace @probo/console test
npm --workspace @probo/console run check
npm --workspace @probo/compliance-portal run check
npm --workspace @probo/n8n-nodes-probo run build
npm --workspace @probo/n8n-nodes-probo run lint
npm --workspace @probo/n8n-nodes-probo test
actionlint .github/workflows/fork-ci.yml .github/workflows/internal-pilot-release.yml
git diff --check
```

在可丢弃的组织和测试数据库中用新版二进制验收迁移与 UI。涉及旧数据时用隔离副本验证旧行默认值、三字段成组、提交时间早于初次通知时被拦截，及应用回退时保留已应用迁移。UI 逐项确认：

1. 未选中分阶段补充时，三项补充字段隐藏，详情无 30 天截止或红色逾期。选中后显示三个字段。
2. 已记录初次监管通知、补充到期未提交，补充卡显示红色 `Overdue`。仅填写监管确认后，待确认状态消失，补充 `Overdue` 仍保留。
3. 初次通知后未收到确认，确认卡显示 `Pending`，尝试关闭被拒绝。填写确认时间和引用后显示 `Confirmed`，并展示确认时间。
4. 补充适用时缺时间、引用或证据，保存或关闭被拒绝。完整填写后可关闭，状态历史有记录。验证恰好在截止时间与晚一秒两个边界，及刷新后读取到相同状态。
5. 检查旧记录、只读/RBAC、租户范围以及应用未自动发送监管通知、邮件或提醒。

本地 UI 曾遇到 `bind :443: permission denied`，如复现就确认已有 `.env` 使用 `PROBOD_TRUST_CENTER_HTTPS_ADDR=:8443` 并重新生成开发配置。保留 `.env` 其他项，别整文件覆盖。基线已修正 `. .env` 的 shell 路径问题。未登录访问本地 Console GraphQL 返回 `401` 可以作为服务可达的信号，端到端验收还需要已认证调用。

### C. 完整 review 与发布前复核

- 检查所有 tracked 和 untracked diff，尤其是 API 创建字段兼容性、CLI/n8n 的更新和清空行为、迁移前后的历史记录，以及现有已关闭事件更新时是否仍满足约定。当前 closure 校验发生在进入 `CLOSED` 的过渡。如果希望已关闭记录持续强制保留证据，需明确规则并补回归测试。
- 候选发布工作流的 Actions 显示名是 `Internal pilot release`。它限定 `HuLu338/probo` 的 `main` 手动 dispatch，使用 GitHub-hosted runner 和 `GITHUB_TOKEN`。目标是私有 `ghcr.io/hulu338/probo-malaysia-pdpa`，候选流程会打包 AMD64 二进制、校验和、SBOM 及 attestation，发布镜像并扫描。尚未验证线上包访问、制品可见性、attestation、SARIF 权限或实际发布。
- 重点核对发布顺序。当前 YAML 先推 GHCR，再执行 Trivy。若 Trivy 失败，镜像可能已存在，红色工作流不能证明没有发布。若要求制品通过扫描后才可分发，应先验证并扫描待发布制品，再发布可部署标签。
- Runbook 将 `pilot-<release_id>` 和 `sha-<sha>` 写作不可变标签，但当前工作流没有检查标签是否已存在。核对重复 dispatch 和失败重跑的行为，增加冲突保护或明确标签策略。部署应记录并使用镜像 digest。
- 运行手册和 readiness 清单含部分候选计划与历史验收数据。将其更新为本轮实际 Go/E2E/UI 和 GitHub 门禁结果，明确安全扫描、数据库备份恢复和回退 digest。`git diff --exit-code` 的 clean checkout 检查应在干净候选提交上做，当前工作区本身预期有 diff。

### D. PR、试点和后续迭代

本地门禁通过后，向项目方交付实际 diff、测试结果、兼容性结论及建议的 `YYYYMMDD.N` 内部试点编号。提交、推送、创建/合并 PR、触发发布或部署按项目方对本轮的授权执行，不沿用旧 PR 的授权。PR 目标是 `HuLu338/probo:main`。内部 pilot 不需要公共 SemVer bump 或公共 tag。候选合并且 Fork CI 通过后，按运行手册从 `main` dispatch，记录 workflow URL、SHA、扫描/证明结果、归档校验和、镜像 digest、迁移备份和回退目标，再进入单一非生产环境试点。现有 release 轨道的历史版本表不能直接当作当前公共版本建议。

剩余产品缺口按审计优先级推进。优先是泄露登记最小字段/导出/保留、DPO 联系方式和变更管理、DPIA 刷新与留存、TIA 法律变化复查，再按实际试点需要决定提醒和后续范围。监管申报继续人工执行。采用独立同步 PR 吸收确有价值的上游变更，试点前不做全量上游合并。

## 5. 配套记录

- [Malaysia PDPA MVP](./malaysia-pdpa-mvp.md)
- [合规缺口审计](./malaysia-pdpa-compliance-gap-audit.md)
- [独立 Fork 同步策略](./malaysia-pdpa-fork-sync-strategy.md)
- [发布就绪清单](./malaysia-pdpa-release-readiness.md)
- [内部试点运行手册](./malaysia-pdpa-internal-pilot-release.md)
