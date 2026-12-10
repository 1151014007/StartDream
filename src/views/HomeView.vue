<template>
  <!-- 首页 v2（按调研·复测 + 普查 + 动效专项逐项改）
       大标题上方约 60px、下方约 24px；输入框宽约 860-900px；工具/推荐/瀑布流区宽约 1340px。 -->
  <div class="px-6 pt-[36px] pb-10">
    <!-- 第 5 项核实结论：Vc 2026-12-10 14:12 官方首页截图里明确是 Agent 输入框
         （占位“输入想法、剧本或上传参考，支持 / 使用技能，@ 添加主体，和 Agent 一起创作”，
         工具栏 Agent 模式 / 创作设置 / 技能 / @，右侧自动模式 / 麦克风 / 上箭头），
         框左沿 x480、右沿 x1679、宽约 1199、高约 145；浏览器“首页根本没有 Agent 框、
         用的就是图片生成面板”的说法与这张截图不符，不采纳，保留 Agent 框并按截图量宽。 -->
    <div class="max-w-[1199px] mx-auto">
      <h1 class="text-center text-[30px] leading-tight font-bold tracking-tight">你好，今天想要创作什么？</h1>
      <!-- 生成 / 画布切换：标题下面的独立药丸（不在输入框里） -->
      <div class="mt-4 flex justify-center">
        <Tabs v-model="createTab">
          <TabsList class="rounded-full bg-white/5 border border-white/10 p-1 h-auto">
            <TabsTrigger value="chat" class="rounded-full px-6 py-1.5 h-auto text-sm" :class="createTab === 'chat' ? 'bg-white !text-black font-medium' : '!text-zinc-300 hover:text-white'">生成</TabsTrigger>
            <TabsTrigger value="canvas" class="rounded-full px-6 py-1.5 h-auto text-sm" :class="createTab === 'canvas' ? 'bg-white !text-black font-medium' : '!text-zinc-300 hover:text-white'" @click="go('/canvas-home')">画布</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div class="mt-5"><GenerateInput kind="image" mode="agent" :show-skills="true" /></div>
    </div>

    <!-- 工具区（差单第 7 项）：左侧 1 张“最近上新”轮播大卡约 330×175，底部只有无文字的 ‹ ›；
         右侧 16 张横向滚动，每行 8 张，首屏 4 张完整＋第 5 张被右缘截断约一半；
         单卡约 320×75，左约 150px 为真实封面图、右半深色底＋白字标题＋灰字描述。 -->
    <div class="mt-6">
      <div class="flex gap-3">
        <!-- 左侧大卡：“最近上新”轮播，4 帧均为亮色真实封面图（SeedAudio 1.5 女歌手持麦 / AI 影视短剧新手课 / 即梦 PC 客户端 / Seedance 2.5 Flash 车内两人），
             帧标题只在代码注释里，卡面上无文字，底部只有 ‹ › 小箭头 -->
        <Button variant="ghost" class="relative shrink-0 w-[330px] h-[175px] rounded-2xl border border-white/10 overflow-hidden text-left p-0 hover:bg-transparent" @click="goHero">
          <img :src="heroCard.cover" alt="" class="absolute inset-0 h-full w-full object-cover" />
          <span class="absolute bottom-3 right-3 flex gap-1.5">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger as-child>
                  <span class="w-7 h-7 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center cursor-pointer" @click.stop="heroPrev"><ChevronLeft class="size-4" :stroke-width="2" /></span>
                </TooltipTrigger>
                <TooltipContent>上一张</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger as-child>
                  <span class="w-7 h-7 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center cursor-pointer" @click.stop="heroNext"><ChevronRight class="size-4" :stroke-width="2" /></span>
                </TooltipTrigger>
                <TooltipContent>下一张</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </span>
        </Button>
        <div class="flex-1 min-w-0 flex flex-col gap-3">
          <div v-for="(row, ri) in toolRows" :key="ri" class="flex gap-3 overflow-x-auto" style="scrollbar-width:none">
            <Button v-for="t in row" :key="t.name" variant="ghost" class="w-[320px] h-[75px] shrink-0 rounded-xl border border-white/10 bg-[#191919] overflow-hidden text-left p-0 gap-0 items-stretch whitespace-normal font-normal hover:bg-white/[0.06]" @click="goTool(t)">
              <span class="relative w-[150px] shrink-0 h-full flex items-center justify-center overflow-hidden">
                <img :src="t.cover" alt="" class="absolute inset-0 h-full w-full object-cover" />
                <span class="absolute inset-0 bg-black/25" />
                <component :is="t.icon" class="relative size-6 text-zinc-100 drop-shadow" :stroke-width="1.5" />
              </span>
              <span class="min-w-0 flex-1 px-2.5 py-2.5">
                <span class="block text-[13px] font-semibold leading-tight text-white">{{ t.name }}</span>
                <span class="block text-[11px] text-zinc-400 leading-snug mt-1">{{ t.desc }}</span>
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>

    <!-- 瀑布流：分类药丸行 8 个，精选带蓝色小圆点；右侧是很宽的搜索框；滚动后分类栏吸顶 -->
    <div class="sticky top-0 z-20 bg-[#0a0a0f]/95 backdrop-blur py-3 mt-6 -mx-6 px-6">
      <div class="flex items-center gap-2">
        <Button variant="ghost" size="sm" class="shrink-0 px-2" @click="scrollPills(-1)"><ChevronLeft class="size-4" :stroke-width="2" /></Button>
        <div ref="pillsRef" class="flex gap-2 overflow-x-auto flex-1" style="scrollbar-width:none">
          <Button v-for="c in categories" :key="c" variant="ghost" size="sm" class="shrink-0 rounded-full px-4" :class="cat === c ? 'bg-zinc-700 text-white hover:bg-zinc-700 hover:text-white' : ''" @click="selectCat(c)">
            <span v-if="c === '精选'" class="w-3.5 h-3.5 rounded-full shrink-0 bg-[#3b82f6]" />
            {{ c }}
          </Button>
        </div>
        <Button variant="ghost" size="sm" class="shrink-0 px-2" @click="scrollPills(1)"><ChevronRight class="size-4" :stroke-width="2" /></Button>
        <div class="relative w-[340px] max-w-[40vw] shrink-0">
          <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-400" :stroke-width="1.75" />
          <Input v-model="searchKw" class="w-full rounded-full bg-white/5 border-white/10 pl-9 pr-4 py-2 text-sm" :placeholder="searchPlaceholder" @keydown.enter="doSearch" />
        </div>
      </div>
    </div>

    <!-- 切分类时先出灰色骨架条（动效专项第 5 项）：深灰矩形 + 下方两条小灰条 -->
    <div v-if="waterfallLoading" class="grid gap-4 mt-4" :class="collapsed ? 'grid-cols-5' : 'grid-cols-4'">
      <div v-for="i in 8" :key="i">
        <Skeleton class="aspect-video" />
        <Skeleton class="h-3 w-3/4 mt-2" />
        <Skeleton class="h-3 w-1/2 mt-1.5" />
      </div>
    </div>
    <template v-else>
      <template v-for="sec in visibleSections" :key="sec">
        <h2 class="text-[20px] font-bold mt-6 mb-3">{{ sec }}</h2>
        <div class="grid gap-4" :class="collapsed ? 'grid-cols-5' : 'grid-cols-4'">
          <WorkCard v-for="w in worksByCat(sec)" :key="w.id" :work="w" />
        </div>
        <div class="flex justify-end mt-3"><Button variant="link" class="text-sm text-zinc-400 hover:text-white px-0 h-auto" @click="go('/explore')">更多优秀作品 <ArrowRight class="size-4" :stroke-width="1.75" /></Button></div>
      </template>
      <!-- 该分类暂无作品：去探索页看看 -->
      <div v-if="isUnconfirmedCat" class="mt-6 rounded-2xl border border-white/10 bg-[#191919] p-8 text-center">
        <p class="font-semibold">{{ cat }}</p>
        <p class="text-sm text-zinc-400 mt-2">该分类暂无作品</p>
        <Button v-if="cat === '即梦课堂'" class="bg-[#3b82f6] text-white hover:bg-[#2563eb] mt-4" @click="go('/academy/courses')">去即梦课堂</Button>
        <Button v-else class="bg-[#3b82f6] text-white hover:bg-[#2563eb] mt-4" @click="go('/explore')">去探索看看</Button>
      </div>
      <!-- 音乐 MV 区靠滚动加载（普查 7.5：需滚动约 20 屏才加载出来） -->
      <div v-if="cat === '精选' && !musicVisible" ref="musicSentinel" class="mt-8 flex justify-center"><Skeleton class="h-10 w-64" /></div>
    </template>

    <!-- 工具弹窗（普查第 5 节：带 toolId 的站内弹窗） -->
    <Dialog v-model:open="toolModalOpen">
      <DialogContent class="w-full max-w-lg sm:max-w-lg bg-[#1e1e1e] border-white/10 rounded-2xl max-h-[85vh] overflow-y-auto p-6 gap-0">
        <div v-if="toolModal" class="flex items-center justify-between">
          <DialogTitle class="font-semibold text-lg">{{ toolModal.name }}</DialogTitle>
        </div>
        <DialogDescription v-if="toolModal" class="text-sm text-zinc-400 mt-4 leading-relaxed">{{ toolModal.note }}</DialogDescription>
        <Tabs v-if="toolModal?.tabs" v-model="toolTab" class="mt-4">
          <TabsList class="bg-transparent p-0 gap-2">
            <TabsTrigger v-for="t in toolModal.tabs" :key="t" :value="t" class="rounded-full px-3 py-1.5 h-auto text-sm" :class="toolTab === t ? 'bg-zinc-700 !text-white' : '!text-zinc-300 hover:!text-white'">{{ t }}</TabsTrigger>
          </TabsList>
        </Tabs>
        <div v-if="toolModal?.name === '智能编辑'" class="flex gap-2 mt-4">
          <Button variant="ghost" class="flex-1" @click="ui.showToast('从本地上传')">从本地上传</Button>
          <Button variant="ghost" class="flex-1" @click="ui.showToast('从资产库选择')">从资产库选择</Button>
          <Button variant="ghost" class="flex-1" @click="toolModal = null">关闭</Button>
        </div>
        <Button class="bg-[#3b82f6] text-white hover:bg-[#2563eb] w-full mt-5" @click="toolModal = null">关闭</Button>
      </DialogContent>
    </Dialog>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { LucideIcon } from 'lucide-vue-next'
import {
  ArrowRight,
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Drama,
  Film,
  Globe,
  Image,
  Keyboard,
  LayoutGrid,
  Lightbulb,
  Pencil,
  PersonStanding,
  RefreshCw,
  Search,
  Video,
  WandSparkles,
  ZoomIn,
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import GenerateInput from '../components/GenerateInput.vue'
import WorkCard from '../components/WorkCard.vue'
import { WORKS } from '../mock/data'
import { useCanvasStore } from '../stores/canvas'
import { useUiStore } from '../stores/ui'

const router = useRouter()
const ui = useUiStore()
const canvasStore = useCanvasStore()
const collapsed = computed(() => ui.sidebarCollapsed)

// ---------- 工具卡 16 张（普查第 5 节：名单与去向按普查，列表随加载轮换，剧本拆分镜变体未确认） ----------
interface ToolItem { name: string; icon: LucideIcon; desc: string; cover: string; action: 'route' | 'tool' | 'canvas' | 'install' | 'toast'; to?: string; toolKey?: string; toolId?: string; tabs?: string[]; note?: string }
const tools: ToolItem[] = [
  { name: '短剧工作室', icon: Clapperboard, desc: '短剧全流程创作', cover: '/covers/cover-illustration.jpg', action: 'route', to: '/novel' },
  { name: '动效工作室', icon: WandSparkles, desc: '静态画面动起来', cover: '/covers/cover-seaside.jpg', action: 'route', to: '/motion-studio' },
  { name: '即梦画布', icon: LayoutGrid, desc: '串联灵感，自由创作', cover: '/covers/cover-illustration-city.jpg', action: 'canvas' },
  { name: '视频复刻', icon: Film, desc: '火爆视频一键复刻', cover: '/covers/cover-portrait-street.jpg', action: 'tool', toolKey: 'video_recreate', toolId: '24541071363596', tabs: ['主体替换', '动作模仿', '创意复刻'], note: '视频复刻：主体替换、动作模仿、创意复刻，火爆视频一键复刻。' },
  { name: '智能编辑', icon: Pencil, desc: '图片智能编辑', cover: '/covers/cover-portrait-film.jpg', action: 'tool', toolKey: 'smart_edit', toolId: '23143234595852', note: '智能编辑：从本地上传或从资产库选择图片进行编辑。' },
  { name: '剧本选题库', icon: BookOpen, desc: '逐集拆解，编排镜头', cover: '/covers/cover-landscape-forest.jpg', action: 'route', to: '/novel', note: '跳短剧页并自动打开剧本选题库弹窗。' },
  { name: '视频局部重拍', icon: Video, desc: '局部重拍更精准', cover: '/covers/cover-street-neon.jpg', action: 'tool', toolKey: 'video_partial_reshoot', toolId: '23188139534092', note: '视频局部重拍：只重拍选中的片段，更精准。' },
  { name: '智能超清', icon: ZoomIn, desc: '画质一键提升，最高 8K', cover: '/covers/cover-autumn.jpg', action: 'tool', toolKey: 'super_resolution', toolId: '23142474280460', note: '智能超清：画质一键提升，最高支持 8K。' },
  { name: '提示词反推', icon: RefreshCw, desc: '反推提示词', cover: '/covers/cover-portrait-golden.jpg', action: 'tool', toolKey: 'media_reverse', toolId: '23142474278156', note: '提示词反推：从图片反推提示词。' },
  { name: '3D导演台', icon: Drama, desc: '3D 场景导演', cover: '/covers/cover-landscape-lake.jpg', action: 'toast', note: '点后复制教学模板并新建画布。' },
  { name: '图片多角度', icon: Image, desc: '多角度看图', cover: '/covers/cover-product-perfume.jpg', action: 'tool', toolKey: 'image.view-control', toolId: '23183953941516', note: '图片多角度：从多个角度查看图片。' },
  { name: '深度动作捕捉', icon: PersonStanding, desc: '动作捕捉', cover: '/covers/cover-street-portrait.jpg', action: 'tool', toolKey: 'video.depth-capture', toolId: '23142474279180', note: '深度动作捕捉：提取视频中的动作。' },
  { name: '智能打光', icon: Lightbulb, desc: '智能打光', cover: '/covers/cover-food-noodles.jpg', action: 'tool', toolKey: 'image.lighting', toolId: '23143234597132', note: '智能打光：给图片重新打光。' },
  { name: '720全景图', icon: Globe, desc: '720 全景', cover: '/covers/cover-product-burger.jpg', action: 'tool', toolKey: 'image.panorama', toolId: '23143234620428', note: '720 全景图：生成 720 度全景图。' },
  { name: '3D渲染插件', icon: Box, desc: '3D 渲染插件', cover: '/covers/tool-3d-render.jpg', action: 'install' },
  { name: '即梦插件与CLI', icon: Keyboard, desc: '在 Agent 里用即梦', cover: '/covers/tool-plugin-cli.jpg', action: 'install' },
]
// 16 张工具卡分两行横向滚动，每行 8 张（首屏 4 张完整＋第 5 张半截）
const toolRows = computed(() => [tools.slice(0, 8), tools.slice(8, 16)])
// 生成 / 画布切换（标题下的独立药丸）
const createTab = ref<'chat' | 'canvas'>('chat')
// 左侧大卡轮播：“最近上新”，4 帧（帧名只在代码里，卡面无文字），< > 切换
const heroCards = [
  { title: 'SeedAudio 1.5 女歌手持麦', desc: '影视级声音创作', sub: '对白、音效、配乐，一次生成', cover: '/covers/hero-singer.jpg', to: '/generate?type=audio' },
  { title: 'AI 影视短剧新手课', desc: '4 人照片', sub: '新手课', cover: '/covers/hero-filmclass.jpg', to: '/academy/courses' },
  { title: '即梦 PC 客户端', desc: '下载桌面端', sub: 'PC 客户端', cover: '/covers/hero-laptop.jpg', to: '/desktop' },
  { title: 'Seedance 2.5 Flash 车内两人', desc: '车内两人照片', sub: 'Seedance 2.5 Flash', cover: '/covers/hero-car.jpg', to: '/generate?type=video' },
]
const heroIndex = ref(0)
const heroCard = computed(() => heroCards[heroIndex.value % heroCards.length])
function heroNext() { heroIndex.value = (heroIndex.value + 1) % heroCards.length }
function heroPrev() { heroIndex.value = (heroIndex.value - 1 + heroCards.length) % heroCards.length }
function goHero() { router.push(heroCard.value.to) }
const toolModal = ref<ToolItem | null>(null)
const toolModalOpen = computed({ get: () => toolModal.value !== null, set: (v: boolean) => { if (!v) toolModal.value = null } })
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
const searchPlaceholders = ['台球比赛名场面', '搜索素材', '穿搭换装', '名言名句真人', '文生视频']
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
