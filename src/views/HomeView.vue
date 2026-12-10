<template>
  <!-- 首页 v2（按调研·复测 + 普查 + 动效专项逐项改）
       大标题上方约 60px、下方约 24px；输入框宽约 860-900px；工具/推荐/瀑布流区宽约 1340px。 -->
  <div class="max-w-[1340px] mx-auto px-6 pt-[36px] pb-10">
    <div class="max-w-[880px] mx-auto">
      <h1 class="text-center text-[24px] leading-tight font-bold tracking-tight">你好，今天想要创作什么？</h1>
      <!-- 生成 / 画布切换：标题下面的独立药丸（不在输入框里） -->
      <div class="mt-4 flex justify-center">
        <div class="flex rounded-full bg-white/5 border border-line p-1">
          <button class="px-6 py-1.5 rounded-full text-sm" :class="createTab === 'chat' ? 'bg-white text-black font-medium' : 'text-zinc-300 hover:text-white'" @click="createTab = 'chat'">生成</button>
          <button class="px-6 py-1.5 rounded-full text-sm" :class="createTab === 'canvas' ? 'bg-white text-black font-medium' : 'text-zinc-300 hover:text-white'" @click="createTab = 'canvas'; go('/canvas-home')">画布</button>
        </div>
      </div>
      <div class="mt-5"><GenerateInput kind="image" mode="agent" :show-skills="true" /></div>
    </div>

    <!-- 工具区：左侧 1 张带图大卡 + 右侧 16 张带图卡（每页 8 张，2 行×4 列）。
         每张卡左边是图、右边是标题 + 描述，文字写全不截断；hover 无上浮。 -->
    <div class="mt-6">
      <div class="flex gap-3">
        <!-- 左侧大卡：SeedAudio 1.5 影视级声音创作，带图感（多层渐变 + 光影），右下角 < > 切换 -->
        <button class="relative shrink-0 w-[340px] h-[188px] rounded-2xl border border-line overflow-hidden text-left" :style="{ background: heroCard.gradient }" @click="goHero">
          <span class="absolute inset-0" :style="{ background: 'radial-gradient(120% 90% at 20% 0%, rgba(255,255,255,0.35), transparent 55%), radial-gradient(80% 80% at 90% 100%, rgba(0,0,0,0.35), transparent 60%)' }" />
          <span class="absolute -right-4 -top-6 text-[120px] leading-none opacity-25 select-none">♪</span>
          <span class="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 via-black/25 to-transparent">
            <span class="block font-semibold text-lg leading-tight">{{ heroCard.title }}</span>
            <span class="block text-sm text-zinc-200 mt-0.5">{{ heroCard.desc }}</span>
            <span class="block text-xs text-zinc-400 mt-1">{{ heroCard.sub }}</span>
          </span>
          <span class="absolute bottom-3 right-3 flex gap-1.5">
            <span class="w-7 h-7 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center" title="上一张" @click.stop="heroPrev">‹</span>
            <span class="w-7 h-7 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center" title="下一张" @click.stop="heroNext">›</span>
          </span>
        </button>
        <div class="flex-1 min-w-0">
          <div class="grid grid-cols-4 gap-3">
            <button v-for="t in pageTools" :key="t.name" class="h-[88px] rounded-2xl border border-line bg-white/[0.04] overflow-hidden text-left flex hover:bg-white/[0.08]" @click="goTool(t)">
              <span class="relative w-[76px] shrink-0 h-full flex items-center justify-center text-2xl" :style="{ background: t.gradient }">
                <span class="absolute inset-0" :style="{ background: 'radial-gradient(90% 90% at 25% 15%, rgba(255,255,255,0.35), transparent 60%)' }" />
                <span class="relative drop-shadow">{{ t.icon }}</span>
              </span>
              <span class="min-w-0 flex-1 px-2.5 py-2.5">
                <span class="block text-[13px] font-semibold leading-tight">{{ t.name }}</span>
                <span class="block text-[11px] text-zinc-400 leading-snug mt-1">{{ t.desc }}</span>
              </span>
            </button>
          </div>
        </div>
      </div>
      <div class="flex justify-end gap-1.5 mt-3">
        <button v-if="toolPage === 1" class="btn-ghost !px-2.5 !py-1" @click="toolPage = 0">‹ 上一个</button>
        <button v-if="toolPage === 0" class="btn-ghost !px-2.5 !py-1" @click="toolPage = 1">下一个 ›</button>
      </div>
    </div>

    <!-- 瀑布流：分类药丸行 8 个，精选带蓝色渐变小图标；右侧是很宽的搜索框；滚动后分类栏吸顶 -->
    <div class="sticky top-0 z-20 bg-[#0a0e16]/95 backdrop-blur py-3 mt-6 -mx-6 px-6">
      <div class="flex items-center gap-2">
        <button class="btn-ghost !px-2.5 !py-1 shrink-0" @click="scrollPills(-1)">‹</button>
        <div ref="pillsRef" class="flex gap-2 overflow-x-auto flex-1" style="scrollbar-width:none">
          <button v-for="c in categories" :key="c" class="tab-btn !px-4 !py-2 shrink-0 flex items-center gap-1.5" :class="cat === c ? '!bg-zinc-700 !text-white' : ''" @click="selectCat(c)">
            <span v-if="c === '精选'" class="w-3.5 h-3.5 rounded-full shrink-0" :style="{ background: 'linear-gradient(135deg,#38bdf8,#6366f1)' }" />
            {{ c }}
          </button>
        </div>
        <button class="btn-ghost !px-2.5 !py-1 shrink-0" @click="scrollPills(1)">›</button>
        <div class="relative w-[340px] max-w-[40vw] shrink-0">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">🔍</span>
          <input v-model="searchKw" class="w-full rounded-full bg-white/5 border border-line pl-9 pr-4 py-2 text-sm outline-none" :placeholder="searchPlaceholder" @keydown.enter="doSearch" />
        </div>
      </div>
    </div>

    <!-- 切分类时先出灰色骨架条（动效专项第 5 项）：深灰矩形 + 下方两条小灰条 -->
    <div v-if="waterfallLoading" class="grid gap-4 mt-4" :class="collapsed ? 'grid-cols-5' : 'grid-cols-4'">
      <div v-for="i in 8" :key="i">
        <div class="skeleton aspect-video" />
        <div class="skeleton h-3 w-3/4 mt-2" />
        <div class="skeleton h-3 w-1/2 mt-1.5" />
      </div>
    </div>
    <template v-else>
      <template v-for="sec in visibleSections" :key="sec">
        <h2 class="text-[20px] font-bold mt-6 mb-3">{{ sec }}</h2>
        <div class="grid gap-4" :class="collapsed ? 'grid-cols-5' : 'grid-cols-4'">
          <WorkCard v-for="w in worksByCat(sec)" :key="w.id" :work="w" />
        </div>
        <div class="flex justify-end mt-3"><button class="text-sm text-zinc-400 hover:text-white" @click="go('/explore')">更多优秀作品 →</button></div>
      </template>
      <!-- 该分类暂无作品：去探索页看看 -->
      <div v-if="isUnconfirmedCat" class="mt-6 rounded-2xl border border-line bg-ink-800 p-8 text-center">
        <p class="font-semibold">{{ cat }}</p>
        <p class="text-sm text-zinc-400 mt-2">该分类暂无作品</p>
        <button v-if="cat === '即梦课堂'" class="btn-accent mt-4" @click="go('/academy/courses')">去即梦课堂</button>
        <button v-else class="btn-accent mt-4" @click="go('/explore')">去探索看看</button>
      </div>
      <!-- 音乐 MV 区靠滚动加载（普查 7.5：需滚动约 20 屏才加载出来） -->
      <div v-if="cat === '精选' && !musicVisible" ref="musicSentinel" class="mt-8 text-center text-sm text-zinc-500">音乐 MV 区滚动加载中…</div>
    </template>

    <!-- 工具弹窗（普查第 5 节：带 toolId 的站内弹窗） -->
    <div v-if="toolModal" class="modal-backdrop" @click.self="toolModal = null">
      <div class="modal-panel p-6">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-lg">{{ toolModal.name }}</h3>
          <button class="text-zinc-400 hover:text-white text-xl" @click="toolModal = null">×</button>
        </div>
        <p class="text-sm text-zinc-400 mt-4 leading-relaxed">{{ toolModal.note }}</p>
        <div v-if="toolModal.tabs" class="flex gap-2 mt-4">
          <button v-for="t in toolModal.tabs" :key="t" class="tab-btn" :class="toolTab === t ? 'tab-on' : ''" @click="toolTab = t">{{ t }}</button>
        </div>
        <div v-if="toolModal.name === '智能编辑'" class="flex gap-2 mt-4">
          <button class="btn-ghost flex-1" @click="ui.showToast('从本地上传')">从本地上传</button>
          <button class="btn-ghost flex-1" @click="ui.showToast('从资产库选择')">从资产库选择</button>
          <button class="btn-ghost flex-1" @click="toolModal = null">关闭</button>
        </div>
        <button class="btn-accent w-full mt-5" @click="toolModal = null">关闭</button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import GenerateInput from '../components/GenerateInput.vue'
import WorkCard from '../components/WorkCard.vue'
import { GRADIENTS, WORKS } from '../mock/data'
import { useCanvasStore } from '../stores/canvas'
import { useUiStore } from '../stores/ui'

const router = useRouter()
const ui = useUiStore()
const canvasStore = useCanvasStore()
const collapsed = computed(() => ui.sidebarCollapsed)

// ---------- 工具卡 16 张（普查第 5 节：名单与去向按普查，列表随加载轮换，剧本拆分镜变体未确认） ----------
interface ToolItem { name: string; icon: string; desc: string; gradient: string; action: 'route' | 'tool' | 'canvas' | 'install' | 'toast'; to?: string; toolKey?: string; toolId?: string; tabs?: string[]; note?: string }
const tools: ToolItem[] = [
  { name: '短剧工作室', icon: '🎬', desc: '短剧全流程创作', gradient: GRADIENTS[0], action: 'route', to: '/novel' },
  { name: '动效工作室', icon: '✨', desc: '静态画面动起来', gradient: GRADIENTS[1], action: 'route', to: '/motion-studio' },
  { name: '即梦画布', icon: '▦', desc: '串联灵感，自由创作', gradient: GRADIENTS[2], action: 'canvas' },
  { name: '视频复刻', icon: '🎞️', desc: '火爆视频一键复刻', gradient: GRADIENTS[3], action: 'tool', toolKey: 'video_recreate', toolId: '24541071363596', tabs: ['主体替换', '动作模仿', '创意复刻'], note: '视频复刻：主体替换、动作模仿、创意复刻，火爆视频一键复刻。' },
  { name: '智能编辑', icon: '✏️', desc: '图片智能编辑', gradient: GRADIENTS[4], action: 'tool', toolKey: 'smart_edit', toolId: '23143234595852', note: '智能编辑：从本地上传或从资产库选择图片进行编辑。' },
  { name: '剧本选题库', icon: '📚', desc: '逐集拆解，编排镜头', gradient: GRADIENTS[5], action: 'route', to: '/novel', note: '跳短剧页并自动打开剧本选题库弹窗。' },
  { name: '视频局部重拍', icon: '🎥', desc: '局部重拍更精准', gradient: GRADIENTS[6], action: 'tool', toolKey: 'video_partial_reshoot', toolId: '23188139534092', note: '视频局部重拍：只重拍选中的片段，更精准。' },
  { name: '智能超清', icon: '🔍', desc: '画质一键提升，最高 8K', gradient: GRADIENTS[7], action: 'tool', toolKey: 'super_resolution', toolId: '23142474280460', note: '智能超清：画质一键提升，最高支持 8K。' },
  { name: '提示词反推', icon: '🔄', desc: '反推提示词', gradient: GRADIENTS[8], action: 'tool', toolKey: 'media_reverse', toolId: '23142474278156', note: '提示词反推：从图片反推提示词。' },
  { name: '3D导演台', icon: '🎭', desc: '3D 场景导演', gradient: GRADIENTS[9], action: 'toast', note: '点后复制教学模板并新建画布。' },
  { name: '图片多角度', icon: '🖼️', desc: '多角度看图', gradient: GRADIENTS[10], action: 'tool', toolKey: 'image.view-control', toolId: '23183953941516', note: '图片多角度：从多个角度查看图片。' },
  { name: '深度动作捕捉', icon: '🏃', desc: '动作捕捉', gradient: GRADIENTS[11], action: 'tool', toolKey: 'video.depth-capture', toolId: '23142474279180', note: '深度动作捕捉：提取视频中的动作。' },
  { name: '智能打光', icon: '💡', desc: '智能打光', gradient: GRADIENTS[0], action: 'tool', toolKey: 'image.lighting', toolId: '23143234597132', note: '智能打光：给图片重新打光。' },
  { name: '720全景图', icon: '🌐', desc: '720 全景', gradient: GRADIENTS[1], action: 'tool', toolKey: 'image.panorama', toolId: '23143234620428', note: '720 全景图：生成 720 度全景图。' },
  { name: '3D渲染插件', icon: '🧊', desc: '3D 渲染插件', gradient: GRADIENTS[2], action: 'install' },
  { name: '即梦插件与CLI', icon: '⌨️', desc: '在 Agent 里用即梦', gradient: GRADIENTS[3], action: 'install' },
]
const toolPage = ref(0)
// 16 张工具卡分两页，每页 8 张（2 行×4 列）
const pageTools = computed(() => tools.slice(toolPage.value * 8, toolPage.value * 8 + 8))
// 生成 / 画布切换（标题下的独立药丸）
const createTab = ref<'chat' | 'canvas'>('chat')
// 左侧大卡轮播：SeedAudio 1.5 为首张，< > 切换
const heroCards = [
  { title: 'SeedAudio 1.5', desc: '影视级声音创作', sub: '对白、音效、配乐，一次生成', gradient: GRADIENTS[0], to: '/generate?type=audio' },
  { title: '爆款复刻', desc: '火爆全网的视频，点一下就能复刻', sub: 'AI 替你拍同款', gradient: GRADIENTS[1], to: '/explore' },
  { title: '即梦画布', desc: '串联灵感，自由创作', sub: '无限画布，节点自由连接', gradient: GRADIENTS[2], to: '/canvas-home' },
]
const heroIndex = ref(0)
const heroCard = computed(() => heroCards[heroIndex.value % heroCards.length])
function heroNext() { heroIndex.value = (heroIndex.value + 1) % heroCards.length }
function heroPrev() { heroIndex.value = (heroIndex.value - 1 + heroCards.length) % heroCards.length }
function goHero() { router.push(heroCard.value.to) }
const toolModal = ref<ToolItem | null>(null)
const toolTab = ref('')
async function goTool(t: ToolItem) {
  if (t.action === 'route') { if (t.note) ui.showToast(t.note); router.push(t.to ?? '/tools'); return }
  if (t.action === 'install') { router.push('/install'); return }
  if (t.action === 'canvas') {
    const item = await canvasStore.createCanvas()
    router.push(`/canvas/${item.id}`)
    return
  }
  if (t.action === 'toast') {
    ui.showToast('正在复制教学模板')
    const item = await canvasStore.createCanvas('3D导演台')
    router.push(`/canvas/${item.id}`)
    return
  }
  toolTab.value = t.tabs?.[0] ?? ''
  toolModal.value = t
}

// ---------- 瀑布流 ----------
const categories = ['精选', '短剧漫剧', '影视作品', '动画动漫', '广告营销', '平面设计', '电商', '即梦课堂']
const cat = ref('精选')
const waterfallLoading = ref(false)
const pillsRef = ref<HTMLElement | null>(null)
const searchKw = ref('')
const searchPlaceholders = ['搜索素材', '穿搭换装', '名言名句真人', '文生视频']
const searchPhIndex = ref(0)
const searchPlaceholder = computed(() => searchPlaceholders[searchPhIndex.value])
const visibleSections = computed(() => {
  // 音乐 MV 区靠滚动加载：未滚动到前不渲染（普查 7.5）
  if (cat.value === '精选') return musicVisible.value ? ['短剧漫剧', '短片', '广告', '动画', '音乐 MV'] : ['短剧漫剧', '短片', '广告', '动画']
  if (['短剧漫剧', '短片', '广告', '动画'].includes(cat.value)) return [cat.value]
  if (cat.value === '动画动漫') return ['动画']
  if (cat.value === '广告营销') return ['广告']
  return []
})
const isUnconfirmedCat = computed(() => ['影视作品', '平面设计', '电商', '即梦课堂'].includes(cat.value))
function worksByCat(c: string) { return WORKS.filter((w) => w.category === c) }
function selectCat(c: string) {
  cat.value = c
  // 动效专项第 5 项：切分类时先出灰色骨架条，再直接替换为图片
  waterfallLoading.value = true
  setTimeout(() => { waterfallLoading.value = false }, 400)
}
function scrollPills(dir: number) { pillsRef.value?.scrollBy({ left: dir * 300, top: 0 }) }
function doSearch() {
  if (!searchKw.value.trim()) { ui.showToast('请输入搜索关键词'); return }
  router.push({ path: '/search-result', query: { result: searchKw.value.trim(), type: 'inspiration', enterFrom: 'home' } })
}
// 音乐 MV 区靠滚动加载（普查 7.5）
const musicVisible = ref(false)
const musicSentinel = ref<HTMLElement | null>(null)
onMounted(() => {
  const t = setInterval(() => { searchPhIndex.value = (searchPhIndex.value + 1) % searchPlaceholders.length }, 4000)
  onUnmounted(() => clearInterval(t))
  const ob = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { musicVisible.value = true; ob.disconnect() }
  })
  if (musicSentinel.value) ob.observe(musicSentinel.value)
  onUnmounted(() => ob.disconnect())
})

function go(to: string) { router.push(to) }
</script>
