# StarDream · AI 创作工作台（前端）

自研 AI native 工作台前端，高度还原即梦 AI 官网结构（按 `../files/即梦官网调研-2026-12-09.md` 实测记录做，不猜页面）。
Logo 为自研四角星，图片全部用渐变色块 + 文字占位，不复制即梦版权图片。

仓库：https://github.com/1151014007/StartDream.git

## 快速部署（Windows，按步骤来）

### 1. 准备环境（只装一次）
- 安装 Node.js 20 或以上（LTS 版）：https://nodejs.org ，装完在终端跑 `node -v`，能看到版本号就是装好了
- 安装 Git：https://git-scm.com/download/win ，装完跑 `git --version`
- 推荐用 VS Code 打开这个项目

### 2. 第一次拉代码
```bash
git clone https://github.com/1151014007/StartDream.git
cd StartDream
npm install
```

### 3. 本地运行（开发调试）
```bash
npm run dev
```
打开浏览器访问 http://127.0.0.1:5173/ ，首页是 `/home`。

### 4. 打包（要部署 / 给别人看效果时）
```bash
npm run build    # 输出 dist/
npm run preview  # 预览构建产物
```

### 5. 以后更新代码（我推了新版，你测试时）
```bash
cd StartDream
git pull
npm install
npm run dev
```
- `git pull` 是拉我最新推到 `main` 分支的更新
- 如果你本地改了文件还没提交，`git pull` 可能会冲突，先 `git stash` 再拉，拉完再 `git stash pop`，或者直接跟我说
- 每次我推完都会在聊天里告诉你改了什么、要测哪里

### 6. 你自己改完想保存
```bash
git add .
git commit -m "写清楚你改了什么"
git push
```

## 技术栈

- Vue 3 + Vite + TypeScript（`<script setup>` + Composition API）
- Vue Router（路由真的能跳）、Pinia、Vue Flow（`@vue-flow/core` + background / controls / minimap）无限画布
- Tailwind CSS 3 + shadcn-vue 风格深色 UI
- Axios 预留（`src/api/index.ts` 的 `http` 实例），当前全部走 mock

## 本地启动（Mac / Linux）

```bash
npm install
npm run dev      # 开发：http://127.0.0.1:5173/
npm run build    # 构建：vue-tsc + vite build，输出 dist/
npm run preview  # 预览构建产物
```

## 目录结构

```
src/
  main.ts            入口（Pinia + Router + Vue Flow 样式）
  App.vue            主布局：顶部促销通栏 + 顶栏（Logo/积分/消息/头像菜单）+ 左侧边栏 + 路由出口 + 全局弹窗
  router/            全部路由（见下）
  stores/            user（积分 40 / 未读 23）、canvas（画布 CRUD + localStorage 持久化）、ui（全局弹窗状态）
  api/
    index.ts         Axios 实例（TODO：把 baseURL 改成 FastAPI 地址）
    mock.ts          全部后端调用的 mock 层，每个函数顶部有 TODO + 未来真实接口地址/入参/出参
  mock/data.ts       占位数据：作品、模型、资产、消息、套餐、积分包、工具分组
  types/index.ts     与后端对齐的类型（CanvasProject / GenerateTask / AssetItem 等）
  components/
    StarLogo.vue / AppSidebar.vue / GenerateInput.vue / ModelPicker.vue
    WorkCard.vue / GlobalOverlays.vue / canvas/FlowNode.vue
  views/             全部页面（见下）
```

## 已实现页面清单（路由）

| 路由 | 页面 |
| --- | --- |
| `/home` | 首页 v2（2026-12-10）：顶部 42px 橙红通栏 + 顶部右上角入口、224px 纯黑侧边栏（底部留空）、“你好，今天想要创作什么？”、Agent 输入框（860-900px、8 种创作类型、模型推荐 8 个 + 分组、智能比例弹窗、1-8 张、自动背景三项、@无主体弹窗、技能快捷入口、生成/画布切换、圆形生成按钮）、工具卡（左侧大卡 + 16 张 2 行×8 列 + 翻页）、推荐 1 张轮播大卡（394×222、自动轮换）、分类药丸 8 个（吸顶）+ 搜索、瀑布流 5 区（短剧 10 / 短片 10 / 广告 9 / 动画 9 / 音乐 MV 6，滚动加载）、骨架屏、Toast 顶部中央药丸；动效已收敛（无上浮/淡入/滑入） |
| `/academy/courses` | 即梦课堂（mock 占位页，推荐卡试一试去向，课程内容未确认） |
| `/search-result` | 搜索结果页（mock 占位页，标签：灵感/技能/短片） |
| `/generate?type=image\|video\|audio` | 生成页：同一页三种默认态，底部悬浮生成面板，模型选择弹窗（Seedream 6+2、Seedance 系列、Seed Audio） |
| `/canvas-home` | 画布首页：欢迎标题、新建画布 / 上传图片开始创作、我的画布、推荐模板 |
| `/canvas/:id` | 画布编辑器：Vue Flow 无限画布（平移/缩放/连线/小地图/Controls）、顶栏（保存中/生成历史/预览/分享/导出/发布）、左侧工具栏（文本/图片/视频/音频/时间线/主体/角色造型室/3D模型/导演台/图层编辑/便签/更多→导演工具箱）、节点参数面板、底部 Agent 输入框 + 右侧 AI 对话面板、右键菜单、Del 删除 / Ctrl+D 复制 / F 适屏；新建画布真的进编辑器，节点/连线保存到 Pinia + localStorage |
| `/explore` | 探索页：搜索、分类 Tab、二级 Tab、瀑布流 |
| `/work/:id` | 作品详情弹窗（底层仍是当前页）：视频播放器、作者/关注/标签/点赞评论收藏分享、查看创作过程 → 只读画布预览二级弹窗（节点 174、边 309） |
| `/novel` | 短剧工作室：输入框、我的短剧空态、热门短剧、模板区、创作灵感 |
| `/motion-studio` | 动效工作室：输入框、分类 Tab、20 张模板卡（140/230 积分）、加载更多 |
| `/marketing-studio` | 营销工作室：轮播 1/5、11 张工具卡、分类 Tab、生成面板（即梦营销模型/16:9 720P/15s/300 积分）、作品瀑布流 |
| `/asset` | 资产和主体：Tab 全部/图片/视频/音频/主体、搜索+筛选、悬停多选框+收藏星标、点击开右侧详情抽屉（图片/视频两套操作按钮）、主体空态 + 新建主体卡 |
| `/personal/:id` | 个人主页：头像、编辑资料、关注/粉丝/获赞、作品/收藏/点赞三 Tab 空态 |
| `/tools` | AI 工具列表：搜索、分类 Tab、6 个分区卡片网格，点击进生成页或对应工作室 |
| `/install` | 插件与 CLI 页：即梦 CLI / 豆包插件两 Tab、复制命令、创作场景、示例提示词 |
| `/desktop` | 桌面客户端页：三个下载按钮（macOS M1 / macOS Intel / Windows 10 及以上） |

全局弹窗（非独立路由）：开通会员弹窗（个人订阅/团队订阅、月卡 ￥34.9 / 季卡 ￥74.9 / 年卡 ￥249.9 / 团队版 ￥99.9、购买积分/会员兑换/企业采购、轮播点，关闭时挽留弹窗）、积分超市全屏页（本周超值推荐/限时加量包/日常补给包/专用积分）、消息中心右侧抽屉（宽约 320px，互动/官方消息，打开即清未读）、积分用量抽屉、权益兑换弹窗、邀请好友弹窗、资质证照浮层、系统设置子菜单（水印开关 / 绑定剪映账号 / 登录设备管理弹窗）、下载 App 弹出卡片、作品详情弹窗（已去掉点赞/评论，保留关注/收藏/更多下载分享举报/无名箭头打开画布预览/相关作品 10 个标签页）。

## Mock 接口清单（`src/api/mock.ts`）

| 函数 | 未来真实接口 |
| --- | --- |
| `mockLogin` | POST /api/auth/login |
| `mockListCanvases` / `mockCreateCanvas` / `mockGetCanvas` / `mockSaveCanvas` | GET/POST/PUT /api/canvases |
| `mockGenerate(type, prompt, model, onProgress)` | POST /api/generate + SSE /api/generate/:taskId/stream（mock 用定时器模拟进度） |
| `mockListAssets` | GET /api/assets |
| `mockListSubjects` / `mockCreateSubject` | GET/POST /api/subjects |
| `mockListMessages` | GET /api/messages |
| `mockListWorks` | GET /api/works |
| `mockGetCredits` | GET /api/credits |

画布数据存在浏览器 localStorage（`stardream.canvases.v1`），仅作 mock 持久化。

## 已知未做 / 待 Vc 接后端的部分

- 全部后端接口都是 mock：登录、生成（模拟进度、假扣积分）、资产上传、主体创建、支付（会员/积分购买均未接）、下载（桌面客户端/App 仅按钮占位，未真实下载）。
- 单人画布第一版，不做多人实时协同；Yjs / WebSocket 留扩展口，未写死（`src/stores/canvas.ts` 只做本地保存）。
- 生成结果为 mock 占位（渐变 + 文案），不调用任何真实模型；图片/视频/音频素材均为占位色块。
- 深色模式开关、权益兑换、邀请好友、产品更新及教程等头像菜单项为 mock 占位。
- 消息中心点第一条会跳到 `/desktop`（与实测行为一致），未接真实消息详情页。
- 调研文档中明确“不要虚构”的页面没有做：无独立模板详情页、无独立历史记录页、无独立会员/积分页（均为弹窗）。
