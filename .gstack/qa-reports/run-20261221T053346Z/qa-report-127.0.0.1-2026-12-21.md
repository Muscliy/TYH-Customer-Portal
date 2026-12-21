# QA Report: bugtags-admin（Bugtags 客户门户）

| Field | Value |
|-------|-------|
| **Date** | 2026-12-21 (UTC) |
| **URL** | mock 预览 `http://127.0.0.1:4199/#/p/demo-project`；remote 预览 `http://127.0.0.1:4200/#/p/demo-project`（Playwright 路由拦截合成后端） |
| **Branch** | 非 Git 仓库（`git status` 返回 not a git repository） |
| **Commit** | N/A（未初始化 Git，无提交） |
| **PR** | — |
| **Tier** | Standard（修复 critical / high / medium） |
| **Scope** | Vue 客户门户业务流：项目链接与共用密钥、问题/需求列表、详情与截图、空/错/加载状态、移动布局、验收姓名与自动关闭反馈 |
| **Probe budget / guarded command time** | 未使用 gstack 计时守护；各探针命令使用显式超时（60–180s）。按 gstack /qa 的浏览器方法与本地隔离原则执行 |
| **Pages visited** | 缺少链接页、密钥入口、首页、问题列表、需求列表、问题详情、需求详情、验收未通过详情、流程说明、验收弹窗 |
| **Screenshots** | 29 张基线/修复后/拦截响应截图（`screenshots/`） |
| **Browser** | Google Chrome（Playwright `channel: chrome`）；1280×900、390×844、320×568、320×320 |

## Health Score: 95 → 100（provisional；Performance 未评分；仅限 mock / 拦截合成后端）

| Category | Before | After |
|----------|--------|-------|
| Console | 100 | 100 |
| Links | 100 | 100 |
| Visual | 92 | 100 |
| Functional | 92 | 100 |
| UX | 97 | 100 |
| Performance | not scored | not scored |
| Content | 97 | 100 |
| Accessibility | 92 | 100 |

计分说明：按 gstack 权重在已测试类别上归一（Console 15%、Links 10%、Visual 10%、Functional 20%、UX 15%、Content 5%、Accessibility 15%，合计 90%）；未测 Performance。修复后同一覆盖范围内无已知问题，故为 100（provisional）。不覆盖真实 OS 系统接口与真实截图读取。

## Top 3 Things to Fix（基线时）

1. **ISSUE-005**：详情页不展示上报截图，客户看不到问题/需求的可视证据（medium，functional）。
2. **ISSUE-002**：验收弹窗没有焦点陷阱和焦点恢复，键盘用户 Tab 可进入背景页面（medium，accessibility）。
3. **ISSUE-004**：320×320 短视口下验收弹窗顶部被裁切（`y=-20.19`）且不可滚动（medium，visual）。

## Console Health

| Error | Count | First seen |
|-------|-------|------------|
| 无（基线、修复后与 E2E 探针均为 0 条 console error / pageerror） | 0 | — |

## Summary

| Severity | Count |
|----------|-------|
| Critical | 0 |
| High | 0 |
| Medium | 3（ISSUE-002 / 004 / 005） |
| Low | 2（ISSUE-001 / 003） |
| **Total** | **5** |

| Fix Status | Count |
|------------|-------|
| verified | 4（ISSUE-001 / 002 / 003 / 004） |
| best-effort | 1（ISSUE-005：前端、mock 与拦截响应已验证；真实 OS 系统门户截图接口尚未实现） |
| reverted | 0 |
| deferred | 0 |

## 环境、状态与隔离

- **只读确认初始状态**：`/Users/leehu/Code/yabo/bugtags-admin` 不是 Git 仓库；本机没有运行中的 bugtags-admin dev/preview 服务（5173/4173 无监听）。本机当时已有 8071、18898、18901 等非本项目或他方服务在监听；本次未停止、修改或向其写入，未触碰真实客户数据、生产数据或其他仓库。
- **本次自有隔离**：QA 自建 mock 预览（4199）与 remote 预览（4200，仅在独立 QA 目录构建）；remote 接口全部由 Playwright 路由拦截为合成 JSON/图片响应（延迟、空、503、409、422、401、非关闭状态、截图 404/401 等）。
- **QA 结束清理**：自有 4199/4200/4173 服务已停止；自有临时 remote 构建目录已清理；原 8071/18898 服务保持监听（未操作）。本机未部署、未推送、未发送外部消息。
- **默认交付构建**：最终 `dist/` 已还原为 remote 生产构建，`grep demo-portal-key dist` 无命中。

## Issues

### ISSUE-001: 需求详情误用“问题描述”标题

| Field | Value |
|-------|-------|
| **Severity** | low |
| **Category** | content |
| **URL** | `/#/p/demo-project/reports/104`、`/#/p/demo-project/reports/106` |
| **Fix Status** | verified |

**Description:** 需求记录（`report_type = request`）的描述区块标题显示“问题描述”，与记录类型“需求”不一致。预期需求显示“需求描述”，问题显示“问题描述”。

**Repro Steps:**

1. 使用 `demo-portal-key` 进入 `/#/p/demo-project`，打开需求 #104。
2. **Observe:** `.content-panel h2` 为 `["问题描述","处理结果"]`。
   ![基线需求详情](screenshots/baseline-008-detail-request.png)

**Fix:** `ReportDetailView.vue` 按 `report_type` 动态生成描述标题；修复后需求 #104 显示“需求描述”，问题 #103 显示“问题描述”。
**Before/After:** 基线 `baseline-observations.json.requestSectionHeadings` → 修复后 `after-observations.json.requestResult.sectionHeadings` = `["需求描述","处理结果"]`、`bugResult.sectionHeadings` = `["问题描述","处理结果"]`；`screenshots/after-002-request-detail-final.png`。
**Regression:** `tests/unit/reportDetail.regression-1.test.ts`（ISSUE-001）；`tests/e2e/qa-regressions.spec.ts` 第 1 项。

### ISSUE-002: 验收弹窗缺少焦点陷阱与焦点恢复

| Field | Value |
|-------|-------|
| **Severity** | medium |
| **Category** | accessibility |
| **URL** | `/#/p/demo-project/reports/103` → “验收通过”弹窗 |
| **Fix Status** | verified |

**Description:** 打开验收弹窗后，Tab 顺序在“确认验收通过”之后离开弹窗进入背景页面（BODY → 品牌链接 → 退出 → 首页）；Esc 关闭后焦点未回到触发按钮。弹窗打开时背景页面仍可滚动。

**Repro Steps:**

1. 进入 #103 详情，点击“验收通过”，输入框获得初始焦点。
2. 连续按 Tab。**Observe（基线）**：`取消 → 确认验收通过 → BODY → 品牌链接 → 退出 → 首页`；全部 `inDialog` 在第三次 Tab 后为 false（`baseline-observations.json.tabTrail`）。
   ![基线弹窗](screenshots/baseline-010-dialog.png)
3. 按 Esc 关闭。基线焦点落在背景“首页”或丢失，未回到“验收通过”按钮。

**Fix:** `AcceptanceDialog.vue` 增加焦点陷阱（Tab/Shift+Tab 在弹窗内循环）、关闭/取消/Esc 后焦点恢复到触发按钮；触发按钮被移除（验收成功）时回退聚焦 `<main>`（`PortalLayout.vue` 为 `main` 加 `tabindex="-1"`）；打开时锁定 `body` 滚动并在关闭/卸载时恢复；补充 `aria-describedby`。
**Before/After:** 基线 `tabTrail` 离开弹窗 → 修复后 `after-observations.json.trail` 全部 `inDialog: true`（`取消 → 确认验收通过 → 关闭 → 输入框`），`shiftWrap` 回到“确认验收通过”；`afterEscape` 焦点为 `BUTTON 验收通过` 且 `bodyOverflow: ""`；验收成功后 `afterAcceptFocus` 为 `MAIN.portal-main`。
**Regression:** `tests/unit/acceptanceDialog.regression-1.test.ts`（ISSUE-002，含焦点回退）；`tests/e2e/qa-regressions.spec.ts` 第 2 项。

### ISSUE-003: 编辑输入时旧错误提示未清除

| Field | Value |
|-------|-------|
| **Severity** | low |
| **Category** | ux |
| **URL** | `/#/p/demo-project`（密钥入口）；验收弹窗（422 后编辑姓名） |
| **Fix Status** | verified |

**Description:** 密钥错误后输入新密钥，错误提示“访问密钥无效或已失效，请重新输入。”仍保留到再次提交；验收弹窗服务端校验失败后编辑姓名，错误“验收人姓名不符合要求，请检查后重试。”同样保留到再次提交。

**Repro Steps:**

1. 密钥入口输入 `bad-key` 提交，出现错误；改为输入 `demo-portal-key`。**Observe（基线）**：`#portal-access-error` 仍存在（`baseline-observations.json.staleAccessErrorAfterTyping`，`screenshots/baseline-003-access-stale-error.png`）。
2. remote 合成后端让 `POST .../acceptance` 返回 422，弹窗显示错误后把姓名改为“李四”。**Observe（基线）**：`#acceptance-dialog-error` 仍显示旧错误（`baseline-remote-observations.json.acceptValidationStale.stale`，`screenshots/baseline-remote-008-accept-validation-stale.png`）。

**Fix:** `AccessView.vue` 与 `AcceptanceDialog.vue` 在用户修改输入时发出 `clear-error`；`PortalLayout.vue` / `ReportDetailView.vue` 清除对应错误状态。
**Before/After:** 修复后 `afterTypingErrorVisible: false`；remote 探针 `dialogErrorCleared.errorAfterTyping: 0` 且弹窗保持打开。
**Regression:** `tests/unit/accessView.regression-1.test.ts`、`tests/unit/acceptanceDialog.regression-1.test.ts`（ISSUE-003）；`tests/e2e/qa-regressions.spec.ts` 第 3 项。

### ISSUE-004: 短视口下验收弹窗顶部被裁切且不可滚动

| Field | Value |
|-------|-------|
| **Severity** | medium |
| **Category** | visual |
| **URL** | `/#/p/demo-project/reports/103`，视口 320×320 |
| **Fix Status** | verified |

**Description:** 320×320 视口打开验收弹窗时，固定居中布局使弹窗顶部超出视口（基线 boundingBox `y=-20.19`，高度 `360.39`），标题区域被裁切且背景层不可滚动，底部操作在更小视口下存在不可达风险。

**Repro Steps:**

1. 将视口设为 320×320，打开 #103 详情的“验收通过”弹窗。
2. **Observe（基线）**：弹窗 `y=-20.19`，顶部标题被裁切（`baseline-observations.json.dialogBoxSmall`，`screenshots/baseline-015-mobile320x320-dialog.png`）。

**Fix:** `AcceptanceDialog.vue` 样式改为背景层 `overflow-y: auto` + 弹窗 `margin: auto`，超出视口时从顶部留白处开始并可滚动到底部操作。
**Before/After:** 修复后 320×320 初始 `boxInitial = {x:16, y:16, width:288, height:360.39}`（顶部未被裁切），背景 `scrollHeight:392 > clientHeight:320`，滚动到底后“取消”按钮 `y=241.39, 底部=283.39` 完整可见；页面无横向溢出（`overflow320Dialog: 0`）。`screenshots/after-007-short-dialog-final.png`。
**Regression:** `tests/e2e/qa-regressions.spec.ts` 第 2 项；320px 详情无溢出继续由 `after-probe` 与既有 `portal.spec.ts` 移动端用例覆盖。

### ISSUE-005: 详情页缺少上报截图展示

| Field | Value |
|-------|-------|
| **Severity** | medium |
| **Category** | functional |
| **URL** | `/#/p/demo-project/reports/103`、`/#/p/demo-project/reports/104` |
| **Fix Status** | best-effort（真实服务端接口未实现） |

**Description:** QA 范围包含“详情与截图”，但基线详情页 `.report-detail img` 数量为 0，页面无“截图”区域，API 客户端也没有截图方法。现有 OS 系统内部截图接口使用员工登录鉴权，项目共用密钥无法调用；服务端尚无门户截图接口。

**Repro Steps:**

1. 打开问题 #103 或需求 #104 详情。
2. **Observe（基线）**：无截图区域、无图片（`baseline-observations.json.detailSelectors`，`screenshots/baseline-006-detail-bug.png`、`baseline-008-detail-request.png`）。

**Fix:**
- 前端：新增 `useReportScreenshot` 组合式函数与 `ReportScreenshot.vue`，详情页展示截图，覆盖加载、失败提示、重试、未授权退出、在新窗口查看大图与卸载时释放 Blob URL；替代文本区分“问题截图/需求截图”。
- Mock：`createMockPortal` 按上报生成带“本地模拟截图 · 未连接 OS 系统”标识的合成 SVG，遵守密钥与项目隔离。
- Remote：在拟定契约中新增 `GET /customer_bugtags/portal/v1/projects/{project_code}/reports/{report_id}/screenshot`（Bearer 鉴权、图片二进制、内容类型与 8 MiB 上限校验）；文档标注为**待服务端实现/未真实联调**。
- 真实 OS 系统门户截图接口尚未实现，因此按 gstack 规则记录为 **best-effort**，不声称完成真实截图联调。

**Before/After（mock 与拦截合成响应）:**
- mock 浏览器：图片加载成功 `naturalWidth=960`，alt 为“问题截图：扫码上料后工单状态未刷新”/“需求截图：希望支持按班次汇总不良品数量”，`src=blob:`；`screenshots/after-002-request-detail-final.png`、`after-003-bug-detail.png`、`after-006-mobile320-detail.png`。
- remote 拦截：`GET .../reports/103/screenshot` 携带 Bearer 请求并成功展示（`naturalWidth=480`）；404 `screenshot_not_found` 显示“未找到该记录的截图。”且重试恢复；401 清空密钥回到入口；`screenshots/after-remote-001-screenshot-ready.png`、`after-remote-002-screenshot-missing.png`。
- remote 生产构建不包含 mock 代码与演示密钥。
**Regression:** `tests/unit/reportDetail.regression-1.test.ts`（5 项）、`tests/unit/mockPortal.regression-1.test.ts`（2 项）、`tests/unit/remotePortal.regression-1.test.ts`（3 项）；`tests/e2e/qa-regressions.spec.ts` 第 1 项。

## Fixes Applied

| Issue | Fix Status | Commit | Files Changed |
|-------|-----------|--------|---------------|
| ISSUE-001 | verified | N/A（非 Git 仓库） | `src/views/ReportDetailView.vue`, `tests/unit/reportDetail.regression-1.test.ts`, `tests/e2e/qa-regressions.spec.ts` |
| ISSUE-002 | verified | N/A | `src/components/AcceptanceDialog.vue`, `src/components/PortalLayout.vue`, `tests/unit/acceptanceDialog.regression-1.test.ts`, `tests/e2e/qa-regressions.spec.ts` |
| ISSUE-003 | verified | N/A | `src/components/AccessView.vue`, `src/components/AcceptanceDialog.vue`, `src/components/PortalLayout.vue`, `src/views/ReportDetailView.vue`, `tests/unit/accessView.regression-1.test.ts`, `tests/unit/acceptanceDialog.regression-1.test.ts`, `tests/e2e/qa-regressions.spec.ts` |
| ISSUE-004 | verified | N/A | `src/components/AcceptanceDialog.vue`, `tests/e2e/qa-regressions.spec.ts` |
| ISSUE-005 | best-effort | N/A | `src/api/types.ts`, `src/api/remotePortal.ts`, `src/api/errorMessages.ts`, `src/mock/mockPortal.ts`, `src/composables/useReportScreenshot.ts`, `src/components/ReportScreenshot.vue`, `src/views/ReportDetailView.vue`, 3 个对应单元回归测试, `tests/e2e/qa-regressions.spec.ts`, `docs/API_INTEGRATION.md`, `README.md` |

其他配套：`eslint.config.js` 忽略 `.gstack/**`；`tests/unit/testUtils.ts` 增加 jsdom 下 `URL.createObjectURL/revokeObjectURL` 测试替身；`README.md` 与 `docs/API_INTEGRATION.md` 更新截图与 QA 说明。

## Regression Test Record

**前置失败（修复前）**：`npm test` → 11 个测试文件中 5 个新回归文件失败、14 项失败、原有 64 项通过；失败原因分别对应 5 个问题的实际缺陷（错误标题、缺少截图区域/接口、焦点未回到 main、无 clear-error 事件等）。E2E 命令因 `build:mock` 内含类型检查且新回归测试引用了待实现的截图接口而在修复前无法启动；浏览器层缺陷由基线探针 `baseline-probe.log` / `baseline-remote-probe.log` 与截图复现确认。

**修复后**：

| 检查 | 命令 | 结果 |
|-------|------|------|
| 单元/组件测试 | `npm test` | 11 个测试文件、78 项全部通过 |
| ESLint | `npm run lint` | 通过 |
| 类型检查 | `npm run typecheck` | 通过 |
| remote 生产构建 | `npm run build` | 通过；`dist` 不含 `demo-portal-key` |
| mock 构建 | `npm run build:mock` | 通过 |
| 真实浏览器 E2E | `npx playwright test` | 6 项通过（原有 3 项 + QA 回归 3 项），控制台/页面错误 0 |
| 基线/修复后浏览器探针 | 自有 mock 预览 + Playwright 拦截 remote 合成后端 | 所有修复点复验通过；`after-observations.json` / `after-remote-observations.json` |
| 依赖审计 | `npm audit --omit=dev` | 0 漏洞（沿用前次验证，本次未新增依赖） |

**回归测试价值记录（Value cards）：**
- ISSUE-001：protects=需求详情标题与类型一致；fails_when=描述标题硬编码为“问题描述”；why_new=原有详情测试只覆盖问题；seam=none；no_claim=仅前端文案，不代表真实数据字段映射（mock/固定 fixture）。
- ISSUE-002：protects=弹窗焦点陷阱、关闭恢复与背景滚动锁定；fails_when=移除焦点循环、恢复或滚动锁定；why_new=原有 E2E 只验证 Esc 关闭不验证焦点；seam=none；no_claim=未覆盖所有屏幕阅读器组合（jsdom + Chrome 验证）。
- ISSUE-003：protects=编辑输入清除旧错误；fails_when=移除 clear-error 事件/处理；why_new=原有测试只覆盖提交后错误展示；seam=none；no_claim=仅验证客户端提示清除，不验证服务端错误文案（mock/拦截响应）。
- ISSUE-004：protects=320×320 短视口弹窗初始不越界且可滚动到操作；fails_when=恢复居中固定布局或无滚动容器；why_new=原移动端测试仅 390×844；seam=none；no_claim=仅 Chrome 320×320 视口，不含真实移动软键盘（浏览器模拟视口）。
- ISSUE-005：protects=详情截图加载/失败重试/未授权/主键隔离与 remote 请求契约；fails_when=移除截图方法、Blob URL 处理或端点；why_new=原有详情测试未覆盖截图；seam=none；no_claim=真实 OS 系统截图接口与真实 OSS 截图（mock SVG + Playwright 拦截合成 image/svg+xml；仅单测验证 image/png 响应解析）。

## 覆盖结果

**已覆盖并通过：**
- 项目专属链接、共用密钥入口（空值、错误密钥、显示切换、会话恢复、退出清理、失效/401 自动退回、项目 A/B 密钥隔离）。
- 首页入口与数量、问题/需求筛选、流程说明。
- 详情：进度（含验收未通过）、修复人、描述（问题/需求标题区分）、处理结果、验收状态、验收人/时间、刷新、截图。
- 验收：姓名必填/去空白/长度限制、防重复提交（仅 1 次 POST）、提交中状态、Esc/取消/焦点恢复、服务端返回非关闭状态如实展示、409 冲突提示并自动刷新、422 保留输入并在编辑时清错、截图 401 退回。
- 状态：加载（项目校验、列表、截图）、空列表/空首页、错误重试、未找到记录/无效编号。
- 移动布局：390px 与 320px 无横向溢出，320×320 短视口弹窗可滚动；控制台 0 错误。
- 截图弹窗视觉：`after-007-short-dialog-final.png`、`after-008/009-mobile390-*.png`。

**未覆盖 / 限制：**
- 未接 OS 系统真实门户接口（服务端尚未实现项目密钥管理、门户列表/详情/验收/截图接口）；所有 remote 结果来自 Playwright 路由拦截的合成响应，不是真实联调。
- 未验证真实 OSS 截图、真实 CORS/HTTPS/反向代理、真实验收自动关单与数据库落库/内外同步。
- 未测 Performance 类别；未使用自动化无障碍扫描器（仅人工/键盘/语义检查）。
- 未初始化 Git，因此未创建 QA 提交；未部署、未推送、未发送外部消息。
