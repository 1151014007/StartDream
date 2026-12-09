import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { CanvasEdgeData, CanvasNodeData, CanvasProject } from '../types'
import { mockCreateCanvas, mockGetCanvas, mockListCanvases, mockSaveCanvas } from '../api/mock'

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

  return { canvases, current, saving, loaded, loadCanvases, createCanvas, openCanvas, setCurrentData, saveCurrent, renameCurrent }
})
