// StarDream 类型定义
// 与后端对齐的字段名，未来接真实接口时保持不变。

export type GenerateType = 'image' | 'video' | 'audio'
export type CanvasNodeKind = 'text' | 'image' | 'video' | 'character' | 'scene'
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
  gradient: string
  badge?: string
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
  gradient: string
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
}
