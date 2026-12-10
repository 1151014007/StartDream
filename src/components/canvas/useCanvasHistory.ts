// 画布级撤销/重做基础设施（供全画布用，其他路如连线删除也可复用）。
// 用法：
//   import { useCanvasHistory } from '../components/canvas/useCanvasHistory'
//   const history = useCanvasHistory()
//   // 在每一次结构性改动（新增/删除/复制/粘贴/改标签/连线增删）之前先 push 当前快照：
//   history.push({ nodes: nodes.value, edges: edges.value })
//   // 撤销 / 重做：
//   const snap = history.undo({ nodes: nodes.value, edges: edges.value })
//   if (snap) { nodes.value = snap.nodes; edges.value = snap.edges }
//   const snap2 = history.redo({ nodes: nodes.value, edges: edges.value })
//   if (snap2) { nodes.value = snap2.nodes; edges.value = snap2.edges }
//   history.canUndo() / history.canRedo() 用于菜单置灰。
// 快照是操作前后的节点+连线深拷贝；只存结构性改动，输入框内逐字输入不入栈。
export interface CanvasHistorySnapshot {
  nodes: unknown[]
  edges: unknown[]
}

export function useCanvasHistory() {
  const past: CanvasHistorySnapshot[] = []
  const future: CanvasHistorySnapshot[] = []

  function clone(state: CanvasHistorySnapshot): CanvasHistorySnapshot {
    return JSON.parse(JSON.stringify(state)) as CanvasHistorySnapshot
  }

  /** 改动前调用：把当前状态压入撤销栈，并清空重做栈。 */
  function push(state: CanvasHistorySnapshot): void {
    past.push(clone(state))
    if (past.length > 100) past.shift()
    future.length = 0
  }

  /** 撤销：返回上一个快照（调用方把它写回画布），无可撤销时返回 null。 */
  function undo(current: CanvasHistorySnapshot): CanvasHistorySnapshot | null {
    if (past.length === 0) return null
    future.push(clone(current))
    return past.pop() as CanvasHistorySnapshot
  }

  /** 重做：返回下一个快照，无可重做时返回 null。 */
  function redo(current: CanvasHistorySnapshot): CanvasHistorySnapshot | null {
    if (future.length === 0) return null
    past.push(clone(current))
    return future.pop() as CanvasHistorySnapshot
  }

  function canUndo(): boolean {
    return past.length > 0
  }

  function canRedo(): boolean {
    return future.length > 0
  }

  function clear(): void {
    past.length = 0
    future.length = 0
  }

  return { push, undo, redo, canUndo, canRedo, clear }
}

export type CanvasHistory = ReturnType<typeof useCanvasHistory>

/** 画布标签 5 色（官方 Canvas tags）：FlowNode 标题圆点与编辑器标签工具条共用。 */
export const CANVAS_TAG_COLORS = [
  { key: 'teal', name: '青绿色', color: '#14b8a6' },
  { key: 'blue', name: '蓝色', color: '#3b82f6' },
  { key: 'purple', name: '紫色', color: '#a855f7' },
  { key: 'orange', name: '橙色', color: '#f97316' },
  { key: 'yellow', name: '黄色', color: '#eab308' },
] as const

export function tagColorByKey(key: string): string {
  return CANVAS_TAG_COLORS.find((t) => t.key === key)?.color ?? '#14b8a6'
}

export function tagNameByKey(key: string): string {
  return CANVAS_TAG_COLORS.find((t) => t.key === key)?.name ?? key
}
