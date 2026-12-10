<!-- 只读画布预览全屏层：依据画布第二轮按钮普查（画布首页“画布作品”卡悬停“查看创作过程”）。
     标题“未命名画布”，“当前为只读模式，如需创作请点击”+ 蓝色“复制项目”按钮 +
     “关闭画布预览”X；中央为密集白连线的多节点只读画布图（节点不可拖动、不可选中编辑）。
     其内“查看资产”开左侧画布资产抽屉（搜索节点…/筛选/布局，4 列网格）；
     “发布短片”开居中发布弹窗（见 PublishModal.vue）。
     节点图为本地生成的 69 节点静态图（与普查记录的加载后 69 节点一致），边数按实际生成连线计。 -->
<template>
  <div class="fixed inset-0 z-50 bg-[#0a0a0a] flex flex-col">
    <!-- 顶栏 -->
    <header class="h-14 shrink-0 flex items-center gap-3 px-4 border-b border-white/10 bg-[#0a0a0a]">
      <div class="min-w-0">
        <p class="text-[15px] font-medium text-white truncate">未命名画布</p>
        <p class="text-xs text-zinc-500">当前为只读模式，如需创作请点击</p>
      </div>
      <span class="flex-1" />
      <button class="px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/10 text-[13px] text-zinc-200" @click="assetOpen = !assetOpen">查看资产</button>
      <button class="px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/10 text-[13px] text-zinc-200" @click="publishOpen = true">发布短片</button>
      <button class="px-4 py-2 rounded-full bg-[#3b82f6] hover:bg-[#2563eb] text-[13px] text-white" @click="emit('copyProject')">复制项目</button>
      <button class="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/10 text-[13px] text-zinc-200" @click="emit('close')">
        关闭画布预览 <X class="h-4 w-4" />
      </button>
    </header>

    <div class="flex-1 relative min-h-0">
      <!-- 左侧节点统计 -->
      <div class="absolute left-4 top-4 z-10 rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-[13px] text-zinc-200">
        <p>节点：{{ graph.nodes.length }}，边：{{ graph.edges.length }}</p>
        <p class="text-xs text-zinc-500 mt-1">只读模式 · 节点不可拖动与编辑</p>
      </div>

      <!-- 只读节点图：静态 SVG，整体不可交互 -->
      <svg class="absolute inset-0 h-full w-full pointer-events-none" :viewBox="`0 0 ${VIEW_W} ${VIEW_H}`" preserveAspectRatio="xMidYMid meet">
        <g v-for="e in graph.edges" :key="e.id">
          <path :d="edgePath(e)" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="2" />
        </g>
        <g v-for="n in graph.nodes" :key="n.id">
          <rect :x="n.x" :y="n.y" :width="NODE_W" :height="NODE_H" rx="10" :fill="n.fill" stroke="rgba(255,255,255,0.25)" stroke-width="1.5" />
          <text :x="n.x + NODE_W / 2" :y="n.y + NODE_H / 2 + 7" text-anchor="middle" font-size="20" fill="#e4e4e7">{{ n.label }}</text>
        </g>
      </svg>

      <!-- 画布资产抽屉 -->
      <div v-if="assetOpen" class="absolute left-0 top-0 bottom-0 z-20 w-[320px] bg-[#111111] border-r border-white/10 flex flex-col">
        <div class="flex items-center gap-2 px-3 pt-3">
          <p class="text-[14px] font-medium text-white flex-1">画布资产</p>
          <button class="text-zinc-400 hover:text-white" @click="assetOpen = false"><X class="h-4 w-4" /></button>
        </div>
        <div class="px-3 pt-2.5">
          <input v-model="assetSearch" class="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-[13px] outline-none placeholder:text-zinc-500" placeholder="搜索节点…" />
        </div>
        <div class="flex gap-1.5 px-3 py-2.5 text-xs">
          <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300" @click="ui.showToast('筛选')">筛选</button>
          <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300" @click="ui.showToast('布局')">布局</button>
        </div>
        <div class="flex-1 overflow-y-auto px-3 pb-3 grid grid-cols-4 gap-2 content-start">
          <div v-for="n in filteredAssetNodes" :key="n.id" class="rounded-lg bg-[#1e1e1e] border border-white/5 p-2">
            <p class="text-[12px] truncate text-zinc-200">{{ n.label }}</p>
            <p class="text-[11px] text-zinc-500 mt-0.5">{{ n.kind }}</p>
          </div>
          <p v-if="filteredAssetNodes.length === 0" class="col-span-4 text-xs text-zinc-500 py-4 text-center">未找到匹配节点</p>
        </div>
      </div>
    </div>

    <PublishModal v-if="publishOpen" @close="publishOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { X } from 'lucide-vue-next'
import { useUiStore } from '../../stores/ui'
import PublishModal from './PublishModal.vue'

const emit = defineEmits<{ close: []; copyProject: [] }>()
const ui = useUiStore()

const VIEW_W = 2600
const VIEW_H = 1700
const NODE_W = 150
const NODE_H = 56

interface GraphNode { id: string; label: string; kind: string; x: number; y: number; fill: string }
interface GraphEdge { id: string; a: GraphNode; b: GraphNode }

// 确定性伪随机，保证每次打开是同一张图
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

function buildGraph(): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const rand = seeded(20261210)
  const kinds: { label: string; fill: string }[] = [
    { label: '文本', fill: '#1e1e1e' }, { label: '图片', fill: '#273244' }, { label: '视频', fill: '#2b2333' },
    { label: '音频', fill: '#1f2b26' }, { label: '时间线', fill: '#2b2622' }, { label: '主体', fill: '#33202a' },
    { label: '3D模型', fill: '#22301f' }, { label: '导演台', fill: '#1c2b2e' }, { label: '图层编辑', fill: '#2e2a1e' },
    { label: '便签', fill: '#3a2f10' },
  ]
  // 7 个簇，节点在簇内抖动排布，形成密集节点图
  const clusters = [
    { cx: 300, cy: 300 }, { cx: 900, cy: 220 }, { cx: 1500, cy: 300 }, { cx: 2100, cy: 280 },
    { cx: 550, cy: 950 }, { cx: 1250, cy: 1000 }, { cx: 2000, cy: 950 }, { cx: 1300, cy: 1450 },
  ]
  const counters: Record<string, number> = {}
  const nodes: GraphNode[] = []
  for (let i = 0; i < 69; i++) {
    const c = clusters[i % clusters.length]
    const k = kinds[i % kinds.length]
    counters[k.label] = (counters[k.label] ?? 0) + 1
    nodes.push({
      id: `g-${i}`,
      label: `${k.label} ${counters[k.label]}`,
      kind: k.label,
      x: Math.max(20, Math.min(VIEW_W - NODE_W - 20, c.cx + (rand() - 0.5) * 420)),
      y: Math.max(20, Math.min(VIEW_H - NODE_H - 20, c.cy + (rand() - 0.5) * 260)),
      fill: k.fill,
    })
  }
  const edges: GraphEdge[] = []
  for (let i = 0; i < nodes.length; i++) {
    // 每个节点连向同簇的下一节点，并以一半概率再连一条跨簇线
    const next = nodes[(i + 1) % nodes.length]
    edges.push({ id: `ge-${i}-a`, a: nodes[i], b: next })
    if (rand() > 0.5) {
      const other = nodes[Math.floor(rand() * nodes.length)]
      if (other !== nodes[i] && other !== next) edges.push({ id: `ge-${i}-b`, a: nodes[i], b: other })
    }
  }
  return { nodes, edges }
}

const graph = buildGraph()

function edgePath(e: GraphEdge) {
  const x1 = e.a.x + NODE_W
  const y1 = e.a.y + NODE_H / 2
  const x2 = e.b.x
  const y2 = e.b.y + NODE_H / 2
  const mx = (x1 + x2) / 2
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`
}

const assetOpen = ref(false)
const publishOpen = ref(false)
const assetSearch = ref('')

// Esc：先关发布弹窗，再关资产抽屉，最后关闭预览
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (publishOpen.value) { publishOpen.value = false; return }
  if (assetOpen.value) { assetOpen.value = false; return }
  emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
const filteredAssetNodes = computed(() => {
  const q = assetSearch.value.trim()
  return graph.nodes.filter((n) => !q || n.label.includes(q))
})
</script>
