// StarDream 类型定义
// 与后端对齐的字段名，未来接真实接口时保持不变。

export type GenerateType = 'image' | 'video' | 'audio'
export type CanvasNodeKind = 'text' | 'image' | 'video' | 'audio' | 'timeline' | 'subject' | 'model3d' | 'director' | 'layer' | 'note'
// 旧类型映射（读到旧数据时兼容）：character -> subject，scene -> model3d；
// 其它未知旧类型丢弃。见 CanvasEditorView.vue 加载处注释。
export type AssetKind = 'image' | 'video' | 'audio' | 'doc'
export type PlanId = 'monthly' | 'quarterly' | 'yearly' | 'team'

export interface UserProfile {
  id: string
  name: string
  uid: string
  avatarColor: string
  member: 'free' | 'vip'
  credits: number
  unread: number
}

export interface WorkItem {
  id: string
  title: string
  author: string
  likes: string
  duration?: string
  category: string
  /** 本地通用封面图（public/covers），未给则按分类取通用封面 */
  cover?: string
  badge?: string
  /** 调研·普查第 7/9 节：无画布的作品（双向单恋 01、我不是丧尸）没有“查看创作过程”按钮 */
  hasCanvas?: boolean
  /** 调研·普查第 9 节：详情播放器默认清晰度，1080P 或 720P */
  quality?: string
}

export interface CanvasProject {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  nodeCount: number
  /** 画布快照：Vue Flow nodes + edges 的 JSON */
  data: { nodes: CanvasNodeData[]; edges: CanvasEdgeData[] }
}

export interface CanvasNodeData {
  id: string
  type: CanvasNodeKind
  x: number
  y: number
  label: string
  prompt?: string
  model?: string
  status?: 'idle' | 'generating' | 'done'
  progress?: number
  gradient?: string
  /** 文本节点卡片背景色（背景色 pill 选择后写入） */
  bgColor?: string
}

export interface CanvasEdgeData {
  id: string
  source: string
  target: string
}

export interface AssetItem {
  id: string
  name: string
  kind: AssetKind
  date: string
  model: string
  ratio: string
  resolution: string
  prompt: string
  duration?: string
  fav: boolean
}

export interface SubjectItem {
  id: string
  name: string
  gradient: string
}

export interface MessageItem {
  id: string
  title: string
  time: string
}

export interface GenerateTask {
  id: string
  type: GenerateType
  prompt: string
  model: string
  status: 'queued' | 'generating' | 'done' | 'failed'
  progress: number
  cost: number
  resultGradient?: string
}

export interface ModelOption {
  id: string
  name: string
  tag?: string
  desc: string
  group: string
  /** 分辨率范围（如 1.5K~4K）或时长/分辨率范围（如 4s-30s，480P~4K） */
  range?: string
  /** ✦ 等角标 */
  badge?: string
}
