# Baseline QA findings — bugtags-admin

Date: 2026-12-21 (UTC)
Target: `/Users/leehu/Code/yabo/bugtags-admin`
Surfaces: browser (Vue 3 SPA), mock build served at `http://127.0.0.1:4199` (owned preview process), remote build served at `http://127.0.0.1:4200` with Playwright route interception as an isolated synthetic backend (no real OS 系统 calls).
Pre-QA state: project is not a Git repository (`git status` → not a git repo); no bugtags-admin dev/preview server was running. Existing local services on 8071/18898/18901 were not touched or stopped. The QA mock/remote preview servers and the synthetic route fixtures were owned by this run only.

## Surfaces & isolation

- Browser driver: installed Google Chrome through Playwright (`channel: chrome`), desktop 1280×900 and narrow 390×844 / 320×568 / 320×320.
- Project-key verification, report list, report detail and acceptance POST were exercised only against (a) the mock portal in the browser or (b) Playwright-intercepted synthetic API responses against the remote build. No real OS 系统 service, real customer data or production data was used.
- Evidence: `screenshots/`, `baseline-observations.json`, `baseline-remote-observations.json`, `baseline-probe.log`, `baseline-remote-probe.log`.

## Baseline observations that passed

- Project-specific link `/#/p/<code>` and shared key gate: empty key rejected locally; wrong key shows “访问密钥无效或已失效，请重新输入。”; valid key enters only its project; project A key rejected on project B; session key stored per project in `sessionStorage`; stored key auto-restores on reload; logout clears key.
- Home: project name, total count, pending-acceptance callout, 问题/需求/流程说明 entries.
- Lists: issue/request filtering, empty state, error state with retry, loading state (verified against slow intercepted responses).
- Detail: progress timeline (including failed acceptance state), fixer, description, resolution, acceptance status, acceptance person/time; refresh; server-returned non-closed status respected; conflict 409 triggers refresh; invalid/unknown report id not-found state.
- Acceptance: name required, whitespace trimmed, max length 120, double-submit guarded (1 POST only), loading disables buttons, no console/page errors.
- Narrow layouts 390px and 320px: no horizontal page overflow on home/issues/detail.
- Remote mode error handling: 401 on detail expires session and clears stored key; project 404 shows “项目不存在或专属链接有误。”; 503 list error shows retryable error.
- Browser console/page errors: 0 across baseline probes.

## Confirmed issues (before repair)

### ISSUE-001 — Request detail labels description as “问题描述” (Content, low)
- Repro: open request `#104` or `#106`; `.content-panel h2` shows `["问题描述","处理结果"]`.
- Expected: request detail uses “需求描述” (issue uses “问题描述”).
- Evidence: `screenshots/baseline-008-detail-request.png`, `baseline-observations.json` (`requestSectionHeadings`, `failedHeadings`).

### ISSUE-002 — Acceptance dialog lacks focus trap and focus restoration (Accessibility, medium)
- Repro: open `#103` detail → click “验收通过” → press Tab repeatedly. Focus sequence leaves dialog: `取消` → `确认验收通过` → `BODY` → brand link → `退出` → `首页`.
- Closing with Escape left focus on `首页` (a background link), not on the trigger; focus is not restored.
- Expected: Tab/Shift+Tab stay inside the modal; closing restores focus to the trigger (or a safe page fallback when the trigger is removed after success).
- Evidence: `baseline-observations.json` (`tabTrail`, `focusAfterEscape`), `screenshots/baseline-010-dialog.png`.

### ISSUE-003 — Stale error stays visible while correcting input (UX, low)
- Access key: after a wrong key error, typing `demo-portal-key` still shows `访问密钥无效或已失效，请重新输入。` until resubmitting (`baseline-observations.json.staleAccessErrorAfterTyping`, `screenshots/baseline-003-access-stale-error.png`).
- Acceptance dialog: after a 422 server error (`验收人姓名不符合要求，请检查后重试。`), editing the name to another value still shows the error (`baseline-remote-observations.json.acceptValidationStale.stale`, `screenshots/baseline-remote-008-accept-validation-stale.png`).
- Expected: editing the field clears the stale error immediately; new submit re-validates.

### ISSUE-004 — Acceptance dialog clips on short viewports (Visual/Responsive, medium)
- Repro: 320×320 viewport, open acceptance dialog from `#103`: dialog bounding box `y=-20.19`, height `360.39`, top title clipped and no scroll container.
- Expected: backdrop is scrollable and dialog is never clipped above the viewport; user can scroll to all actions.
- Evidence: `baseline-observations.json.dialogBoxSmall`, `screenshots/baseline-015-mobile320x320-dialog.png`.

### ISSUE-005 — Detail page does not show the submitted screenshot (Content/Functional gap, medium)
- Repro: open detail `#103`; `.report-detail img` count = 0; no “截图” text; API client has no screenshot method. QA scope explicitly includes “详情与截图”.
- Existing OS 系统 internal screenshot endpoint uses employee login (`auth="user"`, handler group) and cannot be used with a project shared key; no portal screenshot endpoint is implemented yet.
- Planned fix: add a clearly-labelled synthetic mock screenshot for local/mock verification, a proposed Bearer-authenticated portal screenshot endpoint in the remote client (documented as unverified pending server implementation), and detail-page loading/error/ready rendering. Keep it out of the “real integration verified” claim.
- Evidence: `baseline-observations.json.detailSelectors`.

## Tests / commands observed before fixes

- Existing project tests: `tests/unit` (6 files, 64 tests) and `tests/e2e/portal.spec.ts` (3 tests) existed before this QA run; they did not cover the issues above.
- No source was modified during baseline probing.
