<template>
  <!-- 首页 v2（按调研·复测 + 普查 + 动效专项逐项改）
       大标题上方约 60px、下方约 24px；输入框宽约 860-900px；工具/推荐/瀑布流区宽约 1340px。 -->
  <div class="max-w-[1340px] mx-auto px-6 pt-[60px] pb-10">
    <div class="max-w-[880px] mx-auto">
      <h1 class="text-left text-[30px] leading-tight font-bold tracking-tight">你好，今天想要创作什么？</h1>
      <div class="mt-6"><GenerateInput kind="image" :show-skills="true" /></div>
    </div>

    <!-- 工具区：左侧 1 张大卡 + 右侧 16 张，2 行×8 列，每张约 154×86px，间距 12-16px（复测第 5 节） -->
    <div class="mt-10">
      <div class="flex gap-[14px]">
        <!-- 左侧大卡：内容未确认（mock 占位） -->
        <button class="shrink-0 w-[154px] h-[186px] rounded-2xl border border-line text-left p-4 flex flex-col justify-end hover:bg-white/5" :style="{ background: GRADIENTS[0] }" @click="go('/tools')">
          <span class="font-semibold">AI 工具</span>
          <span class="text-xs text-zinc-300 mt-1">全部工具 →</span>
          <span class="text-[10px] text-zinc-400 mt-1">大卡内容未确认（mock 占位）</span>
        </button>
        <div class="flex-1 min-w-0">
          <div class="grid grid-cols-8 gap-[14px]">
            <button v-for="t in pageTools" :key="t.name" class="h-[86px] rounded-2xl border border-line bg-ink-800 p-2.5 text-left flex items-center gap-2 hover:bg-white/10" @click="goTool(t)">
              <span class="text-xl shrink-0">{{ t.icon }}</span>
              <span class="min-w-0">
                <span class="block text-[13px] font-semibold leading-tight truncate">{{ t.name }}</span>
                <span class="block text-[11px] text-zinc-500 leading-tight mt-0.5">{{ t.desc }}</span>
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

    <!-- 推荐区：左侧仅 1 张轮播大卡约 394×222px、16:9（复测第 6 节修正 + 普查第 6 节） -->
    <div class="mt-10">
      <h2 class="font-semibold mb-3">最近上新</h2>
      <div class="relative w-[394px] max-w-full aspect-video rounded-2xl overflow-hidden border border-line" :style="{ background: currentRec.gradient }">
        <div class="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
          <p class="font-semibold">{{ currentRec.title }}</p>
          <p class="text-xs text-zinc-300 mt-0.5">{{ currentRec.desc }}</p>
        </div>
        <div class="absolute top-3 right-3 flex gap-1.5">
          <button class="w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center" title="上一张" @click="recPrev">‹</button>
          <button class="w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center" title="下一张" @click="recNext">›</button>
        </div>
        <button class="absolute bottom-3 right-3 w-[70px] h-8 rounded-lg bg-white text-black text-sm font-medium" @click="tryRec">试一试</button>
      </div>
    </div>

    <!-- 瀑布流：分类药丸行 8 个，右侧滚动箭头和搜索；滚动后分类栏吸顶（动效专项第 5 项） -->
    <div class="sticky top-0 z-20 bg-ink-950 py-3 mt-10 -mx-6 px-6">
      <div class="flex items-center gap-2">
        <button class="btn-ghost !px-2.5 !py-1 shrink-0" @click="scrollPills(-1)">‹</button>
        <div ref="pillsRef" class="flex gap-2 overflow-x-auto flex-1">
          <button v-for="c in categories" :key="c" class="tab-btn !px-4 !py-2 shrink-0" :class="cat === c ? '!bg-zinc-700 !text-white' : ''" @click="selectCat(c)">{{ c }}</button>
        </div>
        <button class="btn-ghost !px-2.5 !py-1 shrink-0" @click="scrollPills(1)">›</button>
        <input v-model="searchKw" class="w-56 shrink-0 rounded-full bg-white/5 border border-line px-3.5 py-2 text-sm outline-none" :placeholder="searchPlaceholder" @keydown.enter="doSearch" />
        <button class="btn-ghost !py-2 shrink-0" @click="doSearch">搜索</button>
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
        <h2 class="text-[20px] font-bold mt-8 mb-3">{{ sec }}</h2>
        <div class="grid gap-4" :class="collapsed ? 'grid-cols-5' : 'grid-cols-4'">
          <WorkCard v-for="w in worksByCat(sec)" :key="w.id" :work="w" />
        </div>
        <div class="flex justify-end mt-3"><button class="text-sm text-zinc-400 hover:text-white" @click="go('/explore')">更多优秀作品 →</button></div>
      </template>
      <!-- 未确认分类的作品卡：影视作品/平面设计/电商未加载验证（普查漏点自查第 6 条），即梦课堂为课程页 -->
      <div v-if="isUnconfirmedCat" class="mt-8 rounded-2xl border border-line bg-ink-800 p-8 text-center">
        <p class="font-semibold">{{ cat }}</p>
        <p class="text-sm text-zinc-400 mt-2">该分类作品卡未确认（mock 占位，未加载验证）。</p>
        <button v-if="cat === '即梦课堂'" class="btn-accent mt-4" @click="go('/academy/courses')">去即梦课堂</button>
      </div>
      <!-- 音乐 MV 区靠滚动加载（普查 7.5：需滚动约 20 屏才加载出来） -->
      <div v-if="cat === '精选' && !musicVisible" ref="musicSentinel" class="mt-8 text-center text-sm text-zinc-500">音乐 MV 区滚动加载中…</div>
    </template>

    <!-- 工具弹窗（普查第 5 节：带 toolId 的站内弹窗，mock 占位，未接后端） -->
    <div v-if="toolModal" class="modal-backdrop" @click.self="toolModal = null">
      <div class="modal-panel p-6">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-lg">{{ toolModal.name }}</h3>
          <button class="text-zinc-400 hover:text-white text-xl" @click="toolModal = null">×</button>
        </div>
        <p class="text-xs text-zinc-500 mt-1">tool_key={{ toolModal.toolKey }} · toolId={{ toolModal.toolId }}（mock 占位，未接后端）</p>
        <div v-if="toolModal.tabs" class="flex gap-2 mt-4">
          <button v-for="t in toolModal.tabs" :key="t" class="tab-btn" :class="toolTab === t ? 'tab-on' : ''" @click="toolTab = t">{{ t }}</button>
        </div>
        <div v-if="toolModal.name === '智能编辑'" class="flex gap-2 mt-4">
          <button class="btn-ghost flex-1" @click="ui.showToast('从本地上传（mock）')">从本地上传</button>
          <button class="btn-ghost flex-1" @click="ui.showToast('从资产库选择（mock）')">从资产库选择</button>
          <button class="btn-ghost flex-1" @click="toolModal = null">关闭</button>
        </div>
        <p v-else class="text-sm text-zinc-400 mt-4 leading-relaxed">{{ toolModal.note }}</p>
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
interface ToolItem { name: string; icon: string; desc: string; action: 'route' | 'tool' | 'canvas' | 'install' | 'toast'; to?: string; toolKey?: string; toolId?: string; tabs?: string[]; note?: string }
const tools: ToolItem[] = [
  { name: '短剧工作室', icon: '🎬', desc: '短剧全流程创作', action: 'route', to: '/novel' },
  { name: '动效工作室', icon: '✨', desc: '静态画面动起来', action: 'route', to: '/motion-studio' },
  { name: '即梦画布', icon: '▦', desc: '串联灵感，自由创作', action: 'canvas' },
  { name: '视频复刻', icon: '🎞️', desc: '火爆视频一键复刻', action: 'tool', toolKey: 'video_recreate', toolId: '24541071363596', tabs: ['主体替换', '动作模仿', '创意复刻'], note: '视频复刻弹窗（mock 占位）。' },
  { name: '智能编辑', icon: '✏️', desc: '图片智能编辑', action: 'tool', toolKey: 'smart_edit', toolId: '23143234595852', note: '智能编辑弹窗：从本地上传 / 从资产库选择（mock 占位）。' },
  { name: '剧本选题库', icon: '📚', desc: '逐集拆解，编排镜头', action: 'route', to: '/novel', note: '官方：跳短剧页并自动打开剧本选题库弹窗（题材单选、搜索剧名、20 个剧本，mock 占位）。' },
  { name: '视频局部重拍', icon: '🎥', desc: '局部重拍更精准', action: 'tool', toolKey: 'video_partial_reshoot', toolId: '23188139534092', note: '视频局部重拍弹窗（mock 占位）。' },
  { name: '智能超清', icon: '🔍', desc: '画质一键提升，最高 8K', action: 'tool', toolKey: 'super_resolution', toolId: '23142474280460', note: '智能超清弹窗，最高支持 8K（mock 占位）。' },
  { name: '提示词反推', icon: '🔄', desc: '反推提示词', action: 'tool', toolKey: 'media_reverse', toolId: '23142474278156', note: '提示词反推弹窗（mock 占位）。' },
  { name: '3D导演台', icon: '🎭', desc: '3D 场景导演', action: 'toast', note: '官方点后 toast“正在复制教学模板”并新建画布；StarDream 这里只做 mock 提示，不新建画布。' },
  { name: '图片多角度', icon: '🖼️', desc: '多角度看图', action: 'tool', toolKey: 'image.view-control', toolId: '23183953941516', note: '图片多角度弹窗（mock 占位）。' },
  { name: '深度动作捕捉', icon: '🏃', desc: '动作捕捉', action: 'tool', toolKey: 'video.depth-capture', toolId: '23142474279180', note: '深度动作捕捉弹窗（mock 占位）。' },
  { name: '智能打光', icon: '💡', desc: '智能打光', action: 'tool', toolKey: 'image.lighting', toolId: '23143234597132', note: '智能打光弹窗（mock 占位）。' },
  { name: '720全景图', icon: '🌐', desc: '720 全景', action: 'tool', toolKey: 'image.panorama', toolId: '23143234620428', note: '720 全景图弹窗（mock 占位）。' },
  { name: '3D渲染插件', icon: '🧊', desc: '3D 渲染插件', action: 'install' },
  { name: '即梦插件与CLI', icon: '⌨️', desc: '在 Agent 里用即梦', action: 'install' },
]
const toolPage = ref(0)
// 未确认：翻页后的第 2 页内容未验证（剧本拆分镜为首次加载变体），这里用占位卡，不编工具名
const pageTools = computed(() => {
  if (toolPage.value === 0) return tools
  return Array.from({ length: 8 }, () => ({ name: `更多工具（未确认）`, icon: '❓', desc: '翻页内容未确认', action: 'toast' as const, note: '工具翻页第 2 页内容未确认（mock 占位）。' }))
})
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
  if (t.action === 'toast') { ui.showToast('正在复制教学模板（mock，未新建画布）'); return }
  toolTab.value = t.tabs?.[0] ?? ''
  toolModal.value = t
}

// ---------- 推荐轮播（普查第 6 节） ----------
const recs = [
  { title: '爆款复刻', desc: '火爆全网的视频，点一下就能复刻，AI替你拍！', gradient: GRADIENTS[0], to: 'mock' },
  { title: 'HappyWan 上线', desc: '顶级模型 HappyWan 全新上线', gradient: GRADIENTS[1], to: 'mock' },
  { title: '即梦PC客户端', desc: '桌面客户端，让创作更进一步', gradient: GRADIENTS[2], to: '/desktop' },
  { title: '即梦复刻模型', desc: '即梦复刻模型，一键复刻同款', gradient: GRADIENTS[3], to: 'mock' },
  { title: '即梦 AI×「反相之地」', desc: 'AI 影视短剧保姆级新手课', gradient: GRADIENTS[4], to: '/academy/courses' },
  { title: 'Seedream 5.5 会员免费', desc: 'Seedream 5.5 会员免费体验', gradient: GRADIENTS[5], to: 'mock' },
  { title: '即梦插件·豆包', desc: '即梦插件与豆包联动', gradient: GRADIENTS[6], to: '/install' },
  { title: 'Seed Audio 1.5', desc: '全新音频模型，一句话生成音频', gradient: GRADIENTS[7], to: '/generate?type=audio' },
]
const recIndex = ref(0)
const currentRec = computed(() => recs[recIndex.value % recs.length])
function recNext() { recIndex.value = (recIndex.value + 1) % recs.length }
function recPrev() { recIndex.value = (recIndex.value - 1 + recs.length) % recs.length }
function tryRec() {
  const to = currentRec.value.to
  if (to === 'mock') { ui.showToast(`${currentRec.value.title}（mock 占位，去向未确认）`); return }
  router.push(to)
}
let recTimer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  // 动效专项第 4 项：轮播直接换图、无淡入滑动；另会自行换图，自动轮换间隔未确认，暂定 5 秒
  recTimer = setInterval(() => { recIndex.value = (recIndex.value + 1) % recs.length }, 5000)
})
onUnmounted(() => { if (recTimer) clearInterval(recTimer) })

// ---------- 瀑布流 ----------
const categories = ['精选', '短剧漫剧', '影视作品', '动画动漫', '广告营销', '平面设计', '电商', '即梦课堂']
const cat = ref('精选')
const waterfallLoading = ref(false)
const pillsRef = ref<HTMLElement | null>(null)
const searchKw = ref('')
const searchPlaceholders = ['穿搭换装', '名言名句真人', '文生视频']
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
