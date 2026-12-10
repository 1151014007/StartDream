// Mock API 层 — 全部后端调用的唯一入口。
// TODO: 替换为真实后端接口时，只改本文件内的实现，组件和 store 不用动。
// 未来真实接口约定（Vc 后端，FastAPI）：
//   POST /api/auth/login            { phone, code } -> { token, user }
//   GET  /api/canvases             -> CanvasProject[]
//   POST /api/canvases             { title } -> CanvasProject
//   GET  /api/canvases/:id         -> CanvasProject
//   PUT  /api/canvases/:id         { title, data } -> CanvasProject
//   DEL  /api/canvases/:id         -> void
//   POST /api/generate             { type, prompt, model, params } -> { taskId }
//   GET  /api/generate/:taskId     -> GenerateTask （或 SSE: GET /api/generate/:taskId/stream）
//   GET  /api/assets?type=         -> AssetItem[]
//   POST /api/assets/upload        FormData -> AssetItem
//   GET  /api/subjects             -> SubjectItem[]
//   POST /api/subjects             { name, images } -> SubjectItem
//   GET  /api/credits              -> { balance }
//   GET  /api/messages             -> MessageItem[]
//   GET  /api/works?category=      -> WorkItem[]
import type { AssetItem, CanvasNodeData, CanvasProject, GenerateTask, GenerateType, MessageItem, SubjectItem, UserProfile, WorkItem } from '../types'
import { ASSETS, OFFICIAL_MESSAGES, SUBJECTS, WORKS } from '../mock/data'

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms))
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

const LS_CANVAS = 'stardream.canvases.v1'

export function loadLocalCanvases(): CanvasProject[] {
  try {
    const raw = localStorage.getItem(LS_CANVAS)
    if (raw) return JSON.parse(raw) as CanvasProject[]
  } catch { /* ignore */ }
  return [
    { id: 'c1', title: '未命名画布', createdAt: '2026-12-09', updatedAt: '2026-12-09', nodeCount: 0, data: { nodes: [], edges: [] } },
    { id: 'c2', title: '视频创作', createdAt: '2026-12-08', updatedAt: '2026-12-08', nodeCount: 3, data: { nodes: [], edges: [] } },
  ]
}
function persistLocalCanvases(list: CanvasProject[]) {
  try { localStorage.setItem(LS_CANVAS, JSON.stringify(list)) } catch { /* ignore */ }
}

// TODO: 替换为 POST /api/auth/login
export async function mockLogin(phone: string): Promise<UserProfile> {
  await delay(500)
  void phone
  return { id: 'u1', name: '星梦用户', uid: 'SD' + uid().toUpperCase(), avatarColor: '#8b7cff', member: 'free', credits: 40, unread: 23 }
}

// TODO: 替换为 GET /api/canvases
export async function mockListCanvases(): Promise<CanvasProject[]> {
  await delay()
  return loadLocalCanvases()
}

// TODO: 替换为 POST /api/canvases
export async function mockCreateCanvas(title = '未命名画布'): Promise<CanvasProject> {
  await delay(300)
  const item: CanvasProject = {
    id: 'c-' + uid(), title, createdAt: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString().slice(0, 10), nodeCount: 0, data: { nodes: [], edges: [] },
  }
  const list = loadLocalCanvases()
  list.unshift(item)
  persistLocalCanvases(list)
  return item
}

// TODO: 替换为 PUT /api/canvases/:id
export async function mockSaveCanvas(project: CanvasProject): Promise<CanvasProject> {
  await delay(300)
  const list = loadLocalCanvases()
  const i = list.findIndex((c) => c.id === project.id)
  if (i >= 0) list[i] = { ...project, updatedAt: new Date().toISOString().slice(0, 10) }
  else list.unshift(project)
  persistLocalCanvases(list)
  return project
}

// TODO: 替换为 GET /api/canvases/:id
export async function mockGetCanvas(id: string): Promise<CanvasProject | null> {
  await delay(250)
  return loadLocalCanvases().find((c) => c.id === id) ?? null
}

// TODO: 替换为 POST /api/generate + SSE /api/generate/:taskId/stream
// mock：用定时器模拟排队→生成中→完成，onProgress 回调即未来 SSE 的事件处理位置。
export function mockGenerate(
  type: GenerateType, prompt: string, model: string,
  onProgress: (task: GenerateTask) => void,
): Promise<GenerateTask> {
  const cost = type === 'image' ? 4 : type === 'video' ? 30 : 3
  const task: GenerateTask = { id: 't-' + uid(), type, prompt, model, status: 'queued', progress: 0, cost }
  onProgress({ ...task })
  return new Promise((resolve) => {
    let p = 0
    const timer = setInterval(() => {
      p += 12 + Math.random() * 18
      if (p >= 100) {
        clearInterval(timer)
        const done: GenerateTask = { ...task, status: 'done', progress: 100, resultGradient: 'linear-gradient(135deg,#7c3aed,#db2777)' }
        onProgress(done)
        resolve(done)
      } else {
        onProgress({ ...task, status: 'generating', progress: Math.floor(p) })
      }
    }, 450)
  })
}

// TODO: 替换为 GET /api/assets
export async function mockListAssets(): Promise<AssetItem[]> { await delay(); return [...ASSETS] }
// TODO: 替换为 GET /api/subjects
export async function mockListSubjects(): Promise<SubjectItem[]> { await delay(200); return [...SUBJECTS] }
// TODO: 替换为 POST /api/subjects
export async function mockCreateSubject(name: string): Promise<SubjectItem> {
  await delay(300)
  return { id: 's-' + uid(), name, gradient: 'linear-gradient(135deg,#0ea5e9,#6366f1)' }
}
// TODO: 替换为 GET /api/messages
export async function mockListMessages(): Promise<MessageItem[]> { await delay(200); return [...OFFICIAL_MESSAGES] }
// TODO: 替换为 GET /api/works
export async function mockListWorks(category = '全部'): Promise<WorkItem[]> {
  await delay(250)
  return category === '全部' ? [...WORKS] : WORKS.filter((w) => w.category === category)
}
// TODO: 替换为 GET /api/credits
export async function mockGetCredits(): Promise<number> { await delay(150); return 40 }

// ---- 画布组收尾新增（2026-12-10）：删除画布、跨画布复制节点；只新增函数，不改上面已有接口 ----

// TODO: 替换为 DEL /api/canvases/:id
// 删除后立即落盘（localStorage），刷新后不再出现；不存在返回 false。
export async function mockDeleteCanvas(id: string): Promise<boolean> {
  await delay(200)
  const list = loadLocalCanvases()
  const i = list.findIndex((c) => c.id === id)
  if (i < 0) return false
  list.splice(i, 1)
  persistLocalCanvases(list)
  return true
}

// TODO: 替换为 POST /api/canvases/:id/nodes（批量复制节点）
// 把节点复制到目标画布：新 id、防重叠位置 +40，目标画布 nodeCount 同步更新并落盘；
// 跳到目标画布后即可看到。目标不存在返回 null。
export async function mockCopyNodesToCanvas(targetId: string, nodes: CanvasNodeData[]): Promise<CanvasProject | null> {
  await delay(300)
  const list = loadLocalCanvases()
  const target = list.find((c) => c.id === targetId)
  if (!target) return null
  const copies: CanvasNodeData[] = nodes.map((n) => ({
    ...JSON.parse(JSON.stringify(n)) as CanvasNodeData,
    id: 'n-' + uid(),
    x: (n.x ?? 200) + 40,
    y: (n.y ?? 120) + 40,
  }))
  target.data = { nodes: [...target.data.nodes, ...copies], edges: target.data.edges }
  target.nodeCount = target.data.nodes.length
  target.updatedAt = new Date().toISOString().slice(0, 10)
  persistLocalCanvases(list)
  return target
}
