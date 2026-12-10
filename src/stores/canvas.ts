import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { CanvasEdgeData, CanvasNodeData, CanvasProject } from '../types'
import { mockCreateCanvas, mockDeleteCanvas, mockGetCanvas, mockListCanvases, mockSaveCanvas } from '../api/mock'

export const useCanvasStore = defineStore('canvas', () => {
  const canvases = ref<CanvasProject[]>([])
  const current = ref<CanvasProject | null>(null)
  const saving = ref(false)
  const loaded = ref(false)

  async function loadCanvases() {
    canvases.value = await mockListCanvases()
    loaded.value = true
  }

  async function createCanvas(title = '未命名画布'): Promise<CanvasProject> {
    const item = await mockCreateCanvas(title)
    canvases.value.unshift(item)
    return item
  }

  // 删除画布：经 mock 层落盘，刷新后不再出现
  async function deleteCanvas(id: string): Promise<boolean> {
    const ok = await mockDeleteCanvas(id)
    if (ok) {
      const i = canvases.value.findIndex((c) => c.id === id)
      if (i >= 0) canvases.value.splice(i, 1)
      if (current.value?.id === id) current.value = null
    }
    return ok
  }

  async function openCanvas(id: string): Promise<CanvasProject | null> {
    const item = await mockGetCanvas(id)
    current.value = item
    return item
  }

  function setCurrentData(nodes: CanvasNodeData[], edges: CanvasEdgeData[]) {
    if (!current.value) return
    current.value.data = { nodes, edges }
    current.value.nodeCount = nodes.length
  }

  async function saveCurrent() {
    if (!current.value) return
    saving.value = true
    try {
      await mockSaveCanvas(current.value)
      const i = canvases.value.findIndex((c) => c.id === current.value?.id)
      if (i >= 0) canvases.value[i] = current.value
    } finally {
      saving.value = false
    }
  }

  function renameCurrent(title: string) {
    if (current.value) current.value.title = title
  }

  return { canvases, current, saving, loaded, loadCanvases, createCanvas, deleteCanvas, openCanvas, setCurrentData, saveCurrent, renameCurrent }
})
