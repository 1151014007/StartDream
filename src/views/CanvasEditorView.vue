<template>
  <div class="h-full flex flex-col bg-ink-900">
    <!-- 画布顶栏 -->
    <header class="h-13 shrink-0 flex items-center gap-2 px-3 py-2 border-b border-line bg-ink-900 text-sm">
      <button class="btn-ghost !py-1.5" @click="router.push('/canvas-home')">← 画布</button>
      <input v-model="title" class="bg-transparent font-medium outline-none border-b border-transparent focus:border-accent px-1 w-40" @change="save" />
      <span class="text-xs text-zinc-500">{{ saving ? '保存中…' : '已保存' }}</span>
      <span class="flex-1" />
      <button class="btn-ghost !py-1.5" @click="toast('生成历史（mock）：最近 3 次生成记录')">生成历史</button>
      <button class="btn-ghost !py-1.5" @click="toast('预览（mock）')">预览</button>
      <button class="btn-ghost !py-1.5" @click="toast('分享链接已复制（mock）')">分享</button>
      <button class="btn-ghost !py-1.5" @click="toast('导出（mock，待接后端导出接口）')">导出</button>
      <button class="btn-ghost !py-1.5" @click="toast('画布设置（mock）')">画布设置</button>
      <button class="btn-primary !py-1.5" @click="save">发布</button>
    </header>

    <div class="flex-1 flex min-h-0 relative">
      <!-- 左侧垂直工具栏 -->
      <div class="w-14 shrink-0 border-r border-line bg-ink-900 flex flex-col items-center py-2 gap-1 text-[11px] z-10">
        <button v-for="t in toolList" :key="t.kind" class="w-11 py-1.5 rounded-lg hover:bg-white/10 flex flex-col items-center gap-0.5" :title="t.label" @click="addNode(t.kind)">
          <span class="text-base">{{ t.icon }}</span>{{ t.label }}
        </button>
        <div class="border-t border-line w-8 my-1" />
        <button class="w-11 py-1.5 rounded-lg hover:bg-white/10 flex flex-col items-center gap-0.5" @click="showMoreTools = !showMoreTools">⋯<span>更多</span></button>
        <div v-if="showMoreTools" class="absolute left-14 top-2 z-20 w-56 rounded-xl border border-line bg-ink-800 shadow-lift p-3 text-xs">
          <p class="text-zinc-500 mb-2">导演工具箱</p>
          <div class="flex flex-wrap gap-1.5"><span v-for="x in ['相机', '配色', '风格', '运镜']" :key="x" class="chip">{{ x }}</span></div>
          <p class="text-zinc-500 mt-3 mb-2">生成</p>
          <div class="flex flex-wrap gap-1.5"><span v-for="x in ['生成图片', '生成视频', '生成音乐', '生成音效']" :key="x" class="chip">{{ x }}</span></div>
        </div>
      </div>

      <!-- 节点参数面板 -->
      <div v-if="selectedNode" class="w-72 shrink-0 border-r border-line bg-ink-850 p-4 overflow-y-auto z-10">
        <h3 class="font-semibold">{{ kindLabel(selectedNode.data.type) }}</h3>
        <label class="block text-xs text-zinc-500 mt-4 mb-1.5">提示词</label>
        <textarea v-model="selectedNode.data.prompt" rows="3" class="w-full rounded-xl border border-line bg-ink-800 p-3 text-sm outline-none focus:border-accent" placeholder="上传参考图、输入文字或 @ 主体，描述你想生成的图片。" />
        <p class="text-xs text-zinc-500 mt-3">模型：Seedream 5.5 · 智能比例 1.5K · 4张 · 自动背景</p>
        <p class="text-xs text-zinc-500 mt-1">价格：4/张 5/张</p>
        <button class="btn-accent w-full mt-4" :disabled="!String(selectedNode.data.prompt || '').trim() || generatingNode" @click="generateNode">
          {{ generatingNode ? '生成中…' : '生成' }}
        </button>
        <p v-if="!String(selectedNode.data.prompt || '').trim()" class="text-xs text-zinc-500 mt-2">空提示词时生成按钮不可用，请输入提示词。</p>
        <button class="btn-ghost w-full mt-2" @click="duplicateSelected">复制节点（Ctrl+D）</button>
        <button class="btn-ghost w-full mt-2 !text-red-300" @click="deleteSelected">删除节点（Del）</button>
      </div>

      <!-- 无限画布 -->
      <div class="flex-1 relative min-w-0" @contextmenu.prevent="onCanvasContextMenu">
        <VueFlow v-model:nodes="nodes" v-model:edges="edges" :node-types="nodeTypes" :fit-view-on-init="true"
          :min-zoom="0.2" :max-zoom="2.5" :default-zoom="1" class="bg-ink-950"
          @node-click="onNodeClick" @pane-click="onPaneClick" @nodes-change="onChanged" @edges-change="onChanged">
          <Background :gap="24" :size="1.2" />
          <MiniMap pannable zoomable class="!bg-ink-800 !border-line" />
          <Controls position="bottom-left" class="!bg-ink-800" />
          <Panel position="top-left" class="!m-3"><span class="text-xs text-zinc-400 bg-ink-800/90 border border-line rounded-full px-2.5 py-1">缩放 {{ Math.round(zoom * 100) }}% · {{ nodes.length }} 个节点</span></Panel>
          <Panel position="bottom-center" class="!mb-4 w-[min(680px,90%)]">
            <div class="rounded-2xl border border-line bg-ink-800/95 shadow-lift px-3 py-2 flex items-center gap-2 focus-glow">
              <input v-model="agentPrompt" class="flex-1 bg-transparent outline-none text-sm placeholder:text-zinc-500" placeholder="上传参考图、输入文字或 @ 主体，描述你想创作的内容。" @keydown.enter="agentCreate" />
              <button class="btn-accent !py-1.5" @click="toggleChat">与 AI 对话</button>
              <button class="btn-primary !py-1.5" @click="agentCreate">生成</button>
            </div>
          </Panel>
        </VueFlow>
        <div v-if="nodes.length === 0" class="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p class="text-zinc-500 text-sm bg-ink-900/80 rounded-full px-4 py-2 border border-line">点击左侧工具开始创作，或从下方输入框开始</p>
        </div>
        <!-- 右键菜单 -->
        <div v-if="ctxMenu" class="absolute z-30 w-44 rounded-xl border border-line bg-ink-800 shadow-lift py-1 text-sm" :style="{ left: ctxMenu.x + 'px', top: ctxMenu.y + 'px' }">
          <template v-if="ctxMenu.nodeId">
            <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="duplicateNode(ctxMenu.nodeId)">复制节点</button>
            <button class="w-full text-left px-3 py-2 hover:bg-white/5 text-red-300" @click="deleteNode(ctxMenu.nodeId)">删除节点</button>
          </template>
          <template v-else>
            <button v-for="t in toolList" :key="t.kind" class="w-full text-left px-3 py-2 hover:bg-white/5" @click="addNodeAt(t.kind, ctxMenu.x, ctxMenu.y)">添加{{ t.label }}节点</button>
          </template>
        </div>
      </div>

      <!-- 右侧 AI 对话面板 -->
      <div v-if="showChat" class="w-80 shrink-0 border-l border-line bg-ink-850 flex flex-col z-10">
        <div class="flex items-center justify-between px-4 py-3 border-b border-line"><h3 class="font-semibold text-sm">与 AI 对话</h3><button class="text-zinc-400 hover:text-white" @click="showChat = false">×</button></div>
        <div class="px-4 py-2 border-b border-line flex gap-2 text-xs"><button class="btn-ghost !py-1" @click="toast('新对话（mock）')">新对话</button><span class="text-zinc-500 self-center">最近消息</span></div>
        <div class="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
          <div v-for="m in chatMessages" :key="m.id" class="rounded-xl px-3 py-2.5" :class="m.role === 'user' ? 'bg-accent/15 ml-6' : 'bg-ink-800 mr-6'">{{ m.text }}</div>
          <p v-if="chatMessages.length === 0" class="text-zinc-500 text-xs">输入文字或 @ 主体，描述你想创作的内容。</p>
        </div>
        <div class="p-3 border-t border-line flex gap-2">
          <input v-model="chatInput" class="flex-1 rounded-full border border-line bg-ink-800 px-3 py-2 text-sm outline-none focus:border-accent" placeholder="输入文字或 @ 主体…" @keydown.enter="sendChat" />
          <button class="btn-accent !py-1.5" @click="sendChat">生成提示词</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { VueFlow, useVueFlow } from '@vue-flow/core'
import type { Edge } from '@vue-flow/core'
import { MiniMap } from '@vue-flow/minimap'
import { Panel } from '@vue-flow/core'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import type { Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { mockGenerate } from '../api/mock'
import type { CanvasNodeKind } from '../types'
import { useCanvasStore } from '../stores/canvas'
import { useUserStore } from '../stores/user'
import FlowNode from '../components/canvas/FlowNode.vue'

const route = useRoute()
const router = useRouter()
const canvasStore = useCanvasStore()
const user = useUserStore()
const { onConnect: vfOnConnect, addNodes, addEdges, removeNodes, fitView, project, viewport } = useVueFlow()

const nodes = ref<any[]>([])
const edges = ref<any[]>([])
const nodeTypes = { text: FlowNode, image: FlowNode, video: FlowNode, character: FlowNode, scene: FlowNode } as Record<string, Component>
const title = ref('未命名项目')
const saving = ref(false)
const showMoreTools = ref(false)
const showChat = ref(false)
const agentPrompt = ref('')
const chatInput = ref('')
const chatMessages = ref<{ id: string; role: 'user' | 'ai'; text: string }[]>([])
const selectedNode = ref<any>(null)
const generatingNode = ref(false)
const ctxMenu = ref<{ x: number; y: number; nodeId?: string } | null>(null)
const zoom = ref(1)
let nodeSeq = 0
let saveTimer: ReturnType<typeof setTimeout> | undefined

const toolList = [
  { kind: 'text', label: '文本', icon: 'T' },
  { kind: 'image', label: '图片', icon: '🖼️' },
  { kind: 'video', label: '视频', icon: '🎬' },
  { kind: 'audio', label: '音频', icon: '🎙️' },
  { kind: 'character', label: '角色', icon: '🧑' },
  { kind: 'scene', label: '场景', icon: '🏞️' },
] as { kind: CanvasNodeKind | 'audio'; label: string; icon: string }[]

function kindLabel(t: unknown) {
  const map: Record<string, string> = { text: '文本', image: '图片', video: '视频', character: '角色', scene: '场景', audio: '音频' }
  return map[String(t)] ?? '节点'
}
function toast(msg: string) { alert(msg) }
function uid() { return 'n-' + Date.now().toString(36) + '-' + (++nodeSeq) }

function addNode(kind: CanvasNodeKind | 'audio', pos?: { x: number; y: number }) {
  const k: CanvasNodeKind = kind === 'audio' ? 'text' : kind
  const p = pos ?? { x: 120 + Math.random() * 240, y: 80 + Math.random() * 160 }
  const gradients: Record<string, string> = { text: 'linear-gradient(135deg,#334155,#0f172a)', image: 'linear-gradient(135deg,#7c3aed,#db2777)', video: 'linear-gradient(135deg,#0ea5e9,#6366f1)', character: 'linear-gradient(135deg,#f59e0b,#ef4444)', scene: 'linear-gradient(135deg,#10b981,#0ea5e9)' }
  const node: any = {
    id: uid(), type: k, position: p,
    data: { label: `${kindLabel(k)} ${nodes.value.length + 1}`, type: k, prompt: '', model: 'Seedream 5.5', status: 'idle', gradient: gradients[k] ?? gradients.text },
  }
  addNodes([node])
  selectedNode.value = node
  scheduleSave()
}
function addNodeAt(kind: CanvasNodeKind | 'audio', clientX: number, clientY: number) {
  const rect = (document.querySelector('.vue-flow') as HTMLElement | null)?.getBoundingClientRect()
  const p = rect ? project({ x: clientX - rect.left, y: clientY - rect.top }) : { x: clientX, y: clientY }
  ctxMenu.value = null
  addNode(kind, p)
}
vfOnConnect((params) => {
  const edge: Edge = { id: `e-${Date.now()}`, source: params.source, target: params.target, sourceHandle: params.sourceHandle ?? undefined, targetHandle: params.targetHandle ?? undefined, animated: true, style: { stroke: '#8b7cff' } }
  addEdges([edge])
  scheduleSave()
})
function onNodeClick(e: { node: any }) { selectedNode.value = e.node; ctxMenu.value = null }
function onPaneClick() { selectedNode.value = null; ctxMenu.value = null }
function onChanged() { scheduleSave() }
function onCanvasContextMenu(e: MouseEvent) {
  const target = e.target as HTMLElement
  const nodeEl = target.closest('.vue-flow__node')
  const id = nodeEl?.getAttribute('data-id') ?? undefined
  ctxMenu.value = { x: e.offsetX, y: e.offsetY, nodeId: id }
}
function duplicateNode(id: string) {
  const n = nodes.value.find((x) => x.id === id)
  if (!n) return
  const copy: any = { id: uid(), type: n.type, position: { x: n.position.x + 40, y: n.position.y + 40 }, data: { ...(n.data as Record<string, unknown>), label: String(n.data.label) + ' 副本' } }
  addNodes([copy]); ctxMenu.value = null; scheduleSave()
}
function duplicateSelected() { if (selectedNode.value) duplicateNode(selectedNode.value.id) }
function deleteNode(id: string) { removeNodes([id]); if (selectedNode.value?.id === id) selectedNode.value = null; ctxMenu.value = null; scheduleSave() }
function deleteSelected() { if (selectedNode.value) deleteNode(selectedNode.value.id) }

async function generateNode() {
  const n = selectedNode.value
  if (!n || generatingNode.value) return
  const prompt = String(n.data.prompt || '')
  if (!prompt.trim()) return
  generatingNode.value = true
  n.data.status = 'generating'
  await mockGenerate('image', prompt, 'Seedream 5.5', (t) => { n.data.progress = t.progress })
  n.data.status = 'done'
  user.spendCredits(4)
  generatingNode.value = false
  scheduleSave()
  toast('已生成 1 张（mock），已扣 4 积分')
}
function agentCreate() {
  if (!agentPrompt.value.trim()) return
  chatMessages.value.push({ id: uid(), role: 'user', text: agentPrompt.value })
  addNode('image')
  const n = nodes.value[nodes.value.length - 1]
  if (n) n.data.prompt = agentPrompt.value
  chatMessages.value.push({ id: uid(), role: 'ai', text: '已为你创建一个图片节点，填写提示词后点击生成即可。' })
  agentPrompt.value = ''
  showChat.value = true
}
function toggleChat() { showChat.value = !showChat.value }
function sendChat() {
  if (!chatInput.value.trim()) return
  chatMessages.value.push({ id: uid(), role: 'user', text: chatInput.value })
  const text = chatInput.value
  chatInput.value = ''
  setTimeout(() => chatMessages.value.push({ id: uid(), role: 'ai', text: `已根据「${text}」生成提示词建议，可直接用作节点提示词。（mock）` }), 600)
}
function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => save(), 800)
}
async function save() {
  if (!canvasStore.current) return
  saving.value = true
  canvasStore.renameCurrent(title.value)
  canvasStore.setCurrentData(
    nodes.value.map((n) => ({ id: n.id, type: (n.data.type as CanvasNodeKind) ?? 'text', x: n.position.x, y: n.position.y, label: String(n.data.label ?? ''), prompt: String(n.data.prompt ?? ''), model: String(n.data.model ?? ''), status: (n.data.status as 'idle' | 'generating' | 'done') ?? 'idle', gradient: String(n.data.gradient ?? '') })),
    edges.value.map((e) => ({ id: e.id, source: e.source, target: e.target })),
  )
  await canvasStore.saveCurrent()
  saving.value = false
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Delete' || e.key === 'Backspace') {
    const tag = (document.activeElement?.tagName ?? '').toLowerCase()
    if (tag === 'input' || tag === 'textarea') return
    deleteSelected()
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
    e.preventDefault(); duplicateSelected()
  } else if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) {
    const tag = (document.activeElement?.tagName ?? '').toLowerCase()
    if (tag !== 'input' && tag !== 'textarea') fitView()
  }
}
watch(viewport, (v) => { zoom.value = v.zoom }, { deep: true })

onMounted(async () => {
  const id = String(route.params.id)
  const project = await canvasStore.openCanvas(id)
  if (project) {
    title.value = project.title
    nodes.value = project.data.nodes.map((n) => ({
      id: n.id, type: n.type, position: { x: n.x, y: n.y },
      data: { label: n.label, type: n.type, prompt: n.prompt ?? '', model: n.model ?? 'Seedream 5.5', status: n.status ?? 'idle', gradient: n.gradient },
    }))
    edges.value = project.data.edges.map((e) => ({ id: e.id, source: e.source, target: e.target, animated: true, style: { stroke: '#8b7cff' } }))
    nodeSeq = nodes.value.length
  } else {
    toast('画布不存在，已返回画布首页')
    router.push('/canvas-home')
  }
  window.addEventListener('keydown', onKey)
})
onUnmounted(() => { window.removeEventListener('keydown', onKey); if (saveTimer) clearTimeout(saveTimer) })
</script>
<style scoped>
.h-13 { height: 3.25rem; }
.vue-flow { background: #0a0c11; }
.vue-flow__minimap { background: #161a24 !important; }
.vue-flow__controls { box-shadow: none; }
.vue-flow__controls-button { background: #161a24 !important; border-color: #232838 !important; fill: #e7e9ef !important; }
</style>
