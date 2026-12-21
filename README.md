# 泰源合 客户门户（bugtags-admin）

独立 Vue 3 客户门户前端。对外统一入口为门户根地址（本机为 `http://localhost:5173/`，仅回环 HTTP）：客户先在根页手填 OS 系统 Bugtags 项目配置中的项目代号，再输入该项目由 OS 系统生成的门户访问密钥。进入后顶部栏显示服务端确认的项目名称和代号。旧项目深链接 `/#/p/<项目代号>` 保留兼容，但不是必需入口。

当前交付为**可本地运行与验证的 Vue 前端**。OS 系统 `18923` 的 `customer_bugtags`（19.0.1.4.3）已实现门户会话与业务接口，本机 `http://localhost:5173/` HTTP 门户与同源代理已接入；根入口两步流程、任意项目代号路由、匿名访问与错误密钥路径已实测，隔离合法夹具已验证 localhost HTTP 下既有 Secure Cookie 登录/重开恢复，真实雅博密钥/授权会话不可用时的生产登录与业务数据流待复验。

- 本地默认使用**明确标识的浏览器内模拟模式**（页面顶部与页脚均显示“本地模拟模式”，访问页提供演示密钥），不发起任何网络请求；详情页的截图也是带“本地模拟截图 · 未连接 OS 系统”标识的合成图，不是真实上报截图。
- 真实接口客户端已通过单元测试。项目代号对应关系与待联调项见 [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md)。

## 环境与启动

> 本机运行状态（2026-12-21 17:32）：主入口为 `http://localhost:5173/`，由独立 nginx（配置位于 odoo-web 工作区 `.local/odoo-web-oss-e1b992207/portal-yabo/entry-5173/`）仅监听回环 `127.0.0.1/::1:5173` 的 HTTP，直接提供 remote Vue 静态构建（不跳 HTTPS/18444），并将符合后端规则的任意项目代号门户 v1 精确路由（`/customer_bugtags/portal/v1/projects/<project_code>/{session,reports,reports/<id>,reports/<id>/screenshot,reports/<id>/acceptance}`，禁止通用 OS 系统代理）同源代理到 `127.0.0.1:18923`；代理覆盖 `Host` / `X-Forwarded-Host` 为 `localhost:5173`、`X-Forwarded-Proto` 为 `http`、`X-Forwarded-For` 为单个 `$remote_addr`，保留浏览器 `Origin` 并按项目登录 POST 保留限流（12r/m、burst 8）。OS 系统 18923 已升级 `customer_bugtags` 19.0.1.4.3，仅在回环本地 HTTP 例外下信任 `http://localhost:5173`（`customer_bugtags.allow_local_http=1` 且进程 `YABO_ENV=local`）；旧 5173 的 HTTPS 证书文件仅留档未启用。`http://127.0.0.1:5173/` 仅兼容重定向到 `http://localhost:5173/`；旧 `18444` 服务保持原样非主入口。5173 当前静态构建为泰源合品牌 + 宽屏问题列表版 `index-I7bEr1xx.js` + `index-CgJP1J0w.css`（2026-12-21 17:32 备份后原子更新，备份目录 `frontend.backup-pre-tyh-brand-20261221`）。`npm run dev`、`npm run build:mock` 与 `src/mock/` 本地模拟开发命令及数据源码保持不变；需要本地 mock 开发时先停止 5173 HTTP 门户进程再执行 `npm run dev`。

- Node.js `>= 22.12.0`（当前验证环境 v22.12.0）
- 项目独立维护依赖与配置，不引用其他仓库的雅博业务配置
- 新增生产依赖 `element-plus@2.14.10`（MIT，精确锁定），仅在问题/需求列表按需引入 `ElTable`/`ElTableColumn` 与表格样式，不注册全量组件；产物体积影响见下方验证结果

```sh
npm install
npm run dev
```

本地模拟模式启动后打开（注意：当前本机 5173 由 HTTP 真实门户占用，执行 mock 开发前需先停用该占用）：

- 模拟入口页：`http://127.0.0.1:5173/`（通用项目代号表单，不列出或回退演示项目）
- 手填项目代号 `demo-project`，下一步输入共用密钥 `demo-portal-key`
- 另一演示项目代号 `demo-project-b`，共用密钥 `demo-portal-key-b`

本地模拟登录与数据保存在当前浏览器的专用模拟状态（`localStorage`）：`bugtags.mock.sessions.v1` 保存按项目隔离的不透明模拟会话记录，`bugtags.mock.portal.v1` 保存模拟上报与验收状态；首次登录后刷新或关闭再打开同一项目无需重新输入密钥，验收后的状态也会保留。模拟密钥与数据仅存在于 mock 模式构建中，共用密钥本身不会写入任何浏览器存储。

### 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 以 mock 模式启动开发服务器（默认使用本地模拟数据） |
| `npm run dev:remote` | 以 remote 模式启动开发服务器，请求真实 OS 系统接口 |
| `npm run build` | 类型检查并构建 remote 生产包到 `dist/`（不含模拟代码与演示密钥） |
| `npm run build:mock` | 类型检查并构建 mock 包到 `dist/`（供本地演示与 E2E 使用） |
| `npm run preview` | 预览当前 `dist/` |
| `npm run lint` | ESLint（`flat/essential` + TypeScript 推荐规则） |
| `npm run typecheck` | `vue-tsc --noEmit` |
| `npm test` | Vitest 单元与组件测试 |
| `npm run test:e2e` | Playwright 真实 Chrome 端到端验证（自动构建 mock 包并启动预览） |
| `npm run verify` | lint、类型检查、单元测试、remote 构建与 mock 构建 |

### 接入真实 OS 系统接口

remote 模式读取以下 Vite 环境变量（见 `.env.remote` 与 `.env.example`）：

| 变量 | 说明 |
| --- | --- |
| `VITE_PORTAL_API_MODE` | `mock` 或 `remote`；脚本已自动传入，一般无需修改 |
| `VITE_PORTAL_API_BASE` | OS 系统服务源地址，例如 `https://os.example.com`；留空表示与门户同源 |

本地联调可在项目根目录新建被忽略的 `.env.remote.local`：

```sh
VITE_PORTAL_API_MODE=remote
VITE_PORTAL_API_BASE=http://127.0.0.1:8069
```

或直接覆盖环境变量构建：

```sh
VITE_PORTAL_API_BASE=https://os.example.com npm run build
```

## 功能

- **通用入口、项目代号与共用密钥**：对外入口为 `http://<门户地址>/`（本机 `http://localhost:5173/`）；根页先手填项目代号，下一步输入 OS 系统生成的门户密钥（无项目专属链接必需，也无演示项目回退/预填）。旧项目专属深链接 `http://<门户地址>/#/p/<项目代号>` 保留兼容。首次输入本项目共用密钥后由服务端建立项目绑定会话；真实模式使用 HttpOnly Cookie（前端不保存密钥或真实会话令牌到 `localStorage`/`sessionStorage`/URL/日志），mock 模式使用专用模拟会话状态。首次登录后本设备记住该项目登录：刷新、关闭再打开并手填同一项目代号或打开旧深链接均无需重新输入密钥；每个项目会话独立，未登录项目及他项目密钥仍被拒绝；“退出”注销当前项目会话并回到密钥入口；会话过期或被服务端撤销时回到密钥入口并提示“登录已失效，请重新输入访问密钥。”。旧版 `sessionStorage` 中的原始密钥会在启动时清理。
- **管理后台布局**：登录后采用左侧 Element Plus `ElMenu` 侧边栏（门户品牌、当前项目名称与代号、首页/问题/需求/流程说明、底部退出），导航项进入 Tab 顺序并支持 Enter/Space 激活，沿用现有门户色彩、字体、圆角与图标；窄屏（≤900px）侧边栏收起，由顶部菜单按钮打开抽屉，支持关闭按钮、遮罩点击、Esc 关闭及导航后自动收起，退出按钮仍在侧栏可用。
- **首页**：项目名称、记录总数、待验收提醒，以及“问题 / 需求 / 流程说明”三个入口与各自数量。
- **问题 / 需求列表**：两类列表复用 Element Plus `ElTable`/`ElTableColumn`，独立展示编号、标题、处理状态、验收状态、修复人、上报时间六列，上报人以紧凑副行保留在标题下；状态使用中文标签（处理状态：待处理/处理中/待验收/已关闭；验收状态：未进入验收/待验收/验收通过/验收未通过）。问题页额外提供 Element Plus `ElTabs` 状态页签「全部 / 待处理 / 处理中 / 待验收 / 已关闭」，默认全部，严格按后端处理状态枚举 `todo / in_progress / pending_acceptance / closed` 筛选（与验收状态列独立，不混淆）；当前 `/reports` 返回项目完整未分页列表，因此页签数量为完整列表的精确计数；筛选同步到 URL `?status=`，进入明细后返回保留页签；需求页保持表格不显示状态页签。标题长可换行；点击行或聚焦标题链接按 Enter 均可进入详情；表格区域自身横向滚动，窄屏不撑宽整个页面；保留加载、空数据、筛选空态、失败重试、未授权退出与当前项目范围。
- **宽屏问题列表**：问题列表主内容区在宽屏使用可用宽度，不再受 980px 内容上限约束，仅保留响应式页边距；标题、状态 Tabs 与表格左边缘对齐，状态页签计数、点击/键盘进入详情、筛选及明细返回保留逻辑不变；需求页与详情保持原有内容宽度约束，窄屏仍仅表格区域横向滚动。
- **详情**：展示四步处理进度（待处理 → 处理中 → 待验收 → 已关闭）、修复人、问题/需求描述、处理结果、验收状态、验收人与验收时间；支持“刷新状态”重新向服务端获取最新数据。
- **截图**：详情页展示上报截图（加载、失败提示与重试、在新窗口查看大图）。mock 模式返回带明确模拟标识的合成 SVG；remote 模式按契约使用会话 Cookie（`credentials: 'include'`）获取图片 Blob 并校验内容类型与大小；已在用户已登录 Chrome 标签只读复验雅博真实 OSS 上报 #1 图片正常加载。
- **验收通过**：待验收记录可点击“验收通过”，在弹窗中填写验收人姓名并确认（必填、去除首尾空白、最多 120 字符、提交中防重复）；弹窗支持 Esc 关闭、焦点陷阱与关闭后焦点恢复、打开时锁定背景滚动；出错保留姓名并提示，编辑时清除旧错误；短视口下背景可滚动访问全部操作。提交后以**服务端返回的记录**驱动界面，自动显示已关闭、验收人与验收时间；若服务端返回其他状态则如实显示该状态。冲突时提示并自动刷新为服务端最新状态。
- **流程说明**：用步骤与状态图例说明上报、分派、处理、验收、自动关单及验收未通过重新打开。
- **窄屏适配**：320px / 390px 宽度下页面无横向溢出；侧边栏收起为抽屉导航；问题/需求表格在自身区域内横向滚动查看全部列；状态页签在窄屏可操作；短视口下验收弹窗可完整滚动操作。

## 目录结构

```text
src/
  api/          接口类型、remote 客户端、响应解析校验、错误映射、依赖注入
  components/   门户布局、Element Plus 侧边栏菜单、密钥入口、Element Plus 数据表格、进度条、状态徽标、验收弹窗等
  composables/  旧版密钥清理、列表/详情/截图数据加载（含竞态与卸载处理）
  domain/       状态标签、进度步骤、编号解析与时间格式化
  mock/         浏览器内模拟门户数据与验收逻辑（仅 mock 构建引入）
  router/       路由定义（hash 模式）与路由工厂
  styles/       设计 Token 与全局基础样式
  views/        首页、问题/需求列表、详情、流程说明、项目代号入口页
docs/API_INTEGRATION.md  门户接口契约、部署约定与未验证项
tests/unit/     Vitest 单元与组件测试
tests/e2e/      Playwright 真实浏览器端到端测试
```

## 验证结果

以下在项目根目录实际执行（2026-12-21，Node v22.12.0，macOS）：

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| ESLint | `npm run lint` | 通过，无错误与警告 |
| 类型检查 | `npm run typecheck` | 通过 |
| 单元/组件测试 | `npm test` | 14 个测试文件、112 项全部通过（含 QA 回归、设备会话持久化、通用入口、侧边栏键盘/开合、状态页签筛选与明细返回、品牌文案测试） |
| remote 构建 | `npm run build` | 通过；产物不含 mock 分包与演示密钥；`index-I7bEr1xx.js` + `index-CgJP1J0w.css`；已备份并原子更新本机 5173 静态目录 |
| mock 构建 | `npm run build:mock` | 通过 |
| 真实浏览器 E2E | `npm run test:e2e` | 12 项通过：根页无演示回退的两步主流程（含浏览器标题/入口/密钥页/侧栏/顶栏/页脚统一新品牌「泰源合 客户门户」且无旧品牌）、侧边栏与问题状态 Tabs（数量、筛选、明细返回保留 Tab、需求无 Tabs）、宽屏（1600px）问题列表使用可用宽度且标题/Tabs/表格左对齐（需求保持默认宽度）、项目密钥隔离、表格六列与长标题可读/行点击与标题链接键盘进入详情、390px 窄屏侧栏抽屉/导航/无页面横向溢出/表格区域横向滚动/Tab 切换、QA 回归（需求描述/截图、焦点陷阱/短视口/旧错误清除）、会话持久化（根入口关闭重开复用会话、退出、项目切换隔离、过期、服务端撤销/活动请求撤销/旧版密钥清理）；全程浏览器控制台与页面错误为 0 |
| 依赖与产物体积 | `npm audit --omit=dev` + `npm run build` | `element-plus@2.14.10`（MIT）为唯一新增生产依赖，生产依赖审计 0 个已知漏洞（完整审计中 8 项为原有 Vitest/Tinypool 等开发工具依赖）；按需导入表格、菜单与页签组件及样式，不注册全量组件。新品牌构建产物为 JS 412.11 kB / gzip 148.56 kB + CSS 104.08 kB / gzip 16.14 kB，相比宽屏构建（JS 412.09 kB / gzip 148.55 kB + CSS 104.08 kB / gzip 16.14 kB）仅 JS 原始 +0.02 kB / gzip +0.01 kB；相比引入 Element Plus 前基线合计原始 +331.01 kB（+178.7%）、gzip +103.97 kB（+171.2%）。本构建已备份并原子更新本机 5173 静态目录，未重启 nginx 或 OS 系统服务 |
| remote 会话流程浏览器探针 | `npm run build` + `vite preview` + Playwright 拦截合成 Cookie 后端 | 通过：首次 `GET .../session` 401 时静默展示密钥入口；`POST .../session` 在请求体提交密钥并收到 HttpOnly Cookie；`document.cookie` 不可见、`localStorage`/`sessionStorage` 为空且无密钥；刷新自动恢复；项目切换隔离；`DELETE .../session` 清除 Cookie 后退出；服务端返回 `session_expired` 时回到密钥入口并提示；全程无 `Authorization` 头、0 控制台错误 |
| 5173 真实 HTTP 门户（生产 + 隔离夹具） | `http://localhost:5173/` + Chrome Playwright + 隔离合法夹具 | 通过：生产 HTTP 根页直接 200、无 HTTPS/18444 跳转，Chrome 最终地址 `http://localhost:5173/#/`；根页手填项目代号、无演示回退/预填/模拟标识，空提交提示“请输入项目代号。”；`yabo`、非 `yabo` 的 `other-project` 与 32 位十六进制代号均进入密钥页，同源 `GET .../projects/<code>/session` 由 18923 返回 JSON 401 `session_required`（非 nginx HTML 404）；错误密钥 `POST .../session` 经 5173 同源代理返回 401 `invalid_project_key`、页面提示密钥无效、无 Cookie 落盘且 `localStorage`/`sessionStorage` 为空；错误/缺失 `Origin` 403、非本机 Host 421、`127.0.0.1:5173` 302 到 `http://localhost:5173/`、额外路径与 `/odoo`、`/web` 均 404 且不转发；旧深链接 `/#/p/yabo` 兼容；浏览器 0 个页面错误与非预期控制台错误；隔离合法夹具验证：既有 `__Secure-bugtags_portal` Secure/HttpOnly/SameSite=Lax Cookie 在 Chrome HTTP localhost 下可设置并持久发送、关闭重开浏览器后手填同一项目代号无需密钥恢复会话、密钥不落盘、代理头 Host/X-Forwarded-Host=localhost、X-Forwarded-Proto=http、Origin 保留且非 yabo 登录 POST 限流触发 429 JSON |

E2E 使用本机 Google Chrome（Playwright `channel: chrome`），自动执行 `build:mock` 与 `vite preview`，未连接真实 OS 系统；若本机没有 Chrome，可先执行 `npx playwright install chromium` 再以 `BUGTAGS_E2E_CHANNEL=chromium npm run test:e2e` 运行。验证截图保存在 `test-results/`（已忽略，不入库）。

### 已验证范围

- 根页通用项目代号入口：手填项目代号再输入密钥；无演示项目列表/回退/预填；空值校验；旧深链接兼容；“更换项目”返回空白根页；密钥入口的空值校验、错误密钥提示、显示/隐藏切换；首次登录后刷新/关闭再打开并手填同一项目自动恢复；退出后刷新/重开保持未登录；项目切换隔离（A/B 会话独立、A 密钥不能登录 B）；会话过期、服务端撤销、活动请求撤销回到密钥入口并提示；旧版 `sessionStorage` 密钥清理；密钥与不透明模拟会话标识不写入 URL/日志，演示密钥不出现在 `localStorage`/`sessionStorage`。
- 项目隔离：模拟门户两个项目密钥互不通用；界面仅展示当前项目数据。
- 首页入口与数量、问题/需求筛选、空状态、错误重试与“刷新状态”。
- 详情字段完整性、进度步骤、验收弹窗校验、验收通过后按服务端返回状态同步、冲突刷新、请求失败保留输入。
- 详情截图加载/失败重试/未授权退出（mock 合成图与 remote 拦截响应）、需求/问题描述标题区分。
- Element Plus 问题/需求表格：六列完整展示、中文状态标签、上报人紧凑副行、标题长换行、行点击与标题链接键盘进入详情、空态/加载/错误/项目隔离保持、390px 窄屏表格区域横向滚动且页面无横向溢出。
- 宽屏问题列表：1600px 视口下主内容宽度 >1300px、表格宽度 >1100px，标题、首个状态 Tab 与表格左边缘对齐误差 ≤1px；筛选进入明细及返回保留 Tab；需求页与详情仍保持默认宽度约束；390px 仍仅表格区域滚动且页面无横向溢出。
- 管理后台侧边栏与状态页签：左侧 ElMenu 项目标识/四导航/退出，导航项支持 Tab 聚焦与 Enter/Space 激活；窄屏侧栏默认收起，可通过顶部按钮打开、关闭按钮/遮罩/Esc/导航后关闭且导航与表格可操作；问题页 Tabs 默认全部、按处理状态枚举筛选、完整列表精确数量、URL 同步、进入明细及返回保留筛选、筛选无结果空态、与验收状态互不混淆；需求页无 Tabs。
- 验收弹窗焦点陷阱、Esc 关闭与焦点恢复、背景滚动锁定、短视口滚动；密钥输入与验收姓名编辑时旧错误清除。
- remote 客户端：登录/恢复/注销会话请求体与路径、无 `Authorization` 头、`credentials: 'include'`、`cache: 'no-store'`、超时与网络错误、HTTP 400/401/403/404/409/415/422/429/5xx 映射、异常响应结构校验（单元使用注入模拟 `fetch`；真实 5173 同源代理匿名与会话失败路径已实测）。

### 未验证项

- 真实 OS 系统已通过 `http://localhost:5173/` 验证匿名根入口、通用项目代号到密钥两步流程、任意项目代号同源转发及错误密钥登录响应；隔离合法夹具已在真实 19.0.1.4.3 HTTP 隔离库与独立 Chrome 中验证 HTTP localhost Secure Cookie 登录、刷新、重开、退出与撤销。已在用户已登录 Chrome 标签只读复验：刷新后会话保持、新侧边栏显示「雅博电器 · yabo」与首页/问题/需求/流程说明/退出、问题页 Tabs 实时显示「全部 2 / 待处理 1 / 处理中 0 / 待验收 0 / 已关闭 1」且表格包含 #3 待处理与 #2 已关闭/验收通过、此前需求 #1 真实 OSS 截图正常加载与 #2 详情「验收通过，记录已关闭」；为避免干扰用户当前操作，未在真实标签上连续切换 Tabs，真实标签交互切换与明细返回保留筛选由 E2E 验证；未读取或导出密钥/Cookie、未退出或修改用户数据。
- 未验证真实会话过期与撤销的浏览器流程、真实并发验收与幂等；真实登录成功后的 Cookie 属性由服务端与代理配置保持（Secure/HttpOnly/SameSite=Lax 与精确 Origin 已按已验证设计保留）。
- 未验证服务端自动关单及验收人、验收时间落库与内部任务状态联动。
- 未做真实截图上传联调；真实已有 OSS 上报截图读取已通过用户已登录 Chrome 只读复验，mock 截图为合成图，remote 截图单元测试仅用拦截的合成响应验证。
- 验收不通过（退回重开）在门户暂无操作入口，仅展示服务端返回的“验收未通过”状态；是否需要门户入口待业务确认。

## gstack QA 自查（2026-12-21）

按 gstack `/qa` 业务流在隔离的本地 mock 预览与 Playwright 拦截的合成 remote 后端上完成自查；未连接真实 OS 系统、未操作真实数据。完整报告、基线/修复后截图与观察记录见 `.gstack/qa-reports/run-20261221T053346Z/qa-report-127.0.0.1-2026-12-21.md`。

共确认并修复 5 项问题：需求详情误用“问题描述”标题；验收弹窗缺少焦点陷阱与焦点恢复；输入修正时旧错误提示不清除；短视口弹窗顶部被裁切；详情页缺少截图展示。除门户截图真实接口尚未由服务端实现（修复状态 best-effort）外，其余均通过回归测试与真实 Chrome 复验。

## 安全与边界

- 共用密钥不硬编码在真实生产构建产物中（mock 演示密钥仅存在于 mock 模式构建）；真实模式不把共用密钥或会话令牌写入 `localStorage`/`sessionStorage`/URL/日志，会话由服务端 HttpOnly Cookie 管理；mock 模式 `localStorage` 仅保存不透明模拟会话记录与模拟业务数据，不包含演示密钥，可随时“退出”注销当前项目会话。
- 前端不承担权限隔离职责：服务端必须按项目会话绑定项目身份，并仅返回对应项目数据；Cookie 鉴权接口需服务端配合 `SameSite`/CSRF/Origin 校验与 HTTPS。

## 会话持久登录（2026-12-21 补充）

- 依赖接口（详见 `docs/API_INTEGRATION.md`）：`POST /customer_bugtags/portal/v1/projects/{project_code}/session`（共用密钥换项目绑定会话并下发 HttpOnly Cookie）、`GET .../session`（恢复会话，区分 `session_required` / `session_expired` / `session_revoked` / `session_invalid`）、`DELETE .../session`（注销并清除 Cookie）；列表/详情/截图/验收接口统一改为 Cookie 会话鉴权。
- 真实模式安全回退：会话接口未实现或失败时停留在密钥入口或可重试错误，不进入门户、不持久化密钥；退出请求失败保留当前登录并提示重试，避免假性退出。
- 真实模式：5173 HTTP 同源代理已与 OS 系统 18923（19.0.1.4.3，可信来源 `http://localhost:5173`）打通并验证匿名/错误密钥请求；隔离合法夹具已用 Chrome 验证 localhost HTTP 下 Secure HttpOnly Cookie 的登录持久化与浏览器重开恢复。完整真实雅博登录与会话恢复仍待有效授权密钥或会话在 `http://localhost:5173/` 复验。远程客户端单元测试使用注入模拟 `fetch` 验证请求方法、路径、请求体、`credentials: 'include'`、无 `Authorization` 头及响应/错误解析。
- 根入口与 mock 会话已用全新持久 Chrome profile 验证：根页手填项目代号后再输入密钥，首次登录后关闭浏览器再打开并手填同一项目代号直接进入首页，退出后关闭再打开保持密钥入口，页面无密钥落盘到 `localStorage`/`sessionStorage`，控制台零错误。
- 门户未新增遥测、外部字体或第三方脚本；未操作生产数据、其他仓库、未部署、未推送、未发送外部消息。
