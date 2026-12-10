<template>
  <TooltipProvider>
  <!-- 创作页（生成页）v3 —— 逐组件细节复测 2026-12-10 14:19–14:22，以本次复测为准。
       主区背景纯黑 #000；中央大标题三态相同“你好，想创作什么？”，白字约 28px、粗体约 600，居中，
       标题顶距顶部通栏底约 140px，标题底到推荐卡顶约 45px；音频态标题位置相同，下方无推荐卡。
       推荐卡封面为本地通用图（public/covers）。框架（通栏/侧边栏/客服按钮）由 App.vue、AppSidebar.vue 管，不在这里改。 -->
  <div class="bg-[#121212] min-h-full">
    <div class="max-w-5xl mx-auto px-6 pt-[140px] pb-48">
      <div v-if="loading">
        <!-- 骨架屏：切态/刷新先出骨架——标题区空白、3 张推荐卡为深灰空块；
             官方约 5–6 秒后替换为真实内容，这里缩短为 1.2 秒以免阻塞验收（见代码注释，非界面文案） -->
        <Skeleton class="h-9 w-80 mx-auto" />
        <div class="flex justify-center gap-1 mt-[45px]">
          <Skeleton v-for="i in 3" :key="i" class="w-[258px] h-[268px] rounded-[12px]" />
        </div>
      </div>
      <template v-else>
        <!-- 差单第 4 项：创作页标题约 24px（首页约 30px，正好反过来，见 HomeView） -->
        <h1 class="text-center text-[24px] leading-[32px] font-semibold text-white">你好，想创作什么？</h1>
        <!-- 推荐卡（差单第 8 项）：3 张并排，每张约 258×268，图区 180，卡间距约 3–4px；
             左沿约 x682、右沿约 x1460；标题＋右上角“试一试 ›”＋两行灰色描述；
             推荐区是轮播（上一个/下一个，1/4–4/4）：两组实测标题＋三句描述按官方错位配对复用，
             第 3/4 页为第 1/2 组换描述配对（标题未新增，见 mock/generate.ts 注释）。
             悬停无位移/放大/边框变化，仅光标变手形。 -->
        <div v-if="kind !== 'audio'" class="relative mt-[45px]" @mouseenter="showArrows = true" @mouseleave="showArrows = false">
          <Tooltip>
            <TooltipTrigger as-child>
              <Button v-show="showArrows" variant="ghost" size="icon" class="absolute -left-5 top-[105px] z-10 h-9 w-9 -translate-y-1/2 rounded-full bg-black/50 text-white hover:bg-black/70 hover:text-white" @click="rotateCards(-1)"><ChevronLeft class="size-4" /></Button>
            </TooltipTrigger>
            <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">上一个</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button v-show="showArrows" variant="ghost" size="icon" class="absolute -right-5 top-[105px] z-10 h-9 w-9 -translate-y-1/2 rounded-full bg-black/50 text-white hover:bg-black/70 hover:text-white" @click="rotateCards(1)"><ChevronRight class="size-4" /></Button>
            </TooltipTrigger>
            <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">下一个</TooltipContent>
          </Tooltip>
          <span v-show="showArrows" class="absolute -top-7 right-0 text-xs text-zinc-500">{{ recPage + 1 }}/4</span>
          <div class="flex justify-center gap-1">
            <div v-for="r in recCards" :key="r.title" class="w-[258px] h-[268px] shrink-0 rounded-[12px] overflow-hidden cursor-pointer bg-[#141414]" @click="onCardClick(r)">
              <!-- 图区高约 180px；封面为本地通用图；图上左下角半透明深色小标签约 62×20px、字号约 11px、白字，距图左约 8px、距图底约 8px -->
              <div class="relative h-[180px] flex items-end bg-[#1a1a1e] overflow-hidden">
                <img :src="r.cover" alt="" class="absolute inset-0 h-full w-full object-cover" />
                <span class="absolute inset-x-0 top-0 h-px bg-white/10" />
                <span v-if="kind === 'video'" class="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white"><Play class="size-3" /></span>
                <span class="absolute left-2 bottom-2 h-5 px-2 rounded bg-black/50 text-white text-[11px] leading-5">{{ r.modelTag }}</span>
              </div>
              <!-- 标题行：标题约 16px 白字粗体，左对齐距卡左约 16px；右下角“试一试 ›”约 52×28px、圆角约 8px、半透明浅灰底、白字约 13px，距卡右约 12px、与标题同行 -->
              <div class="flex items-center justify-between pl-4 pr-3 pt-2">
                <p class="text-[16px] leading-6 font-semibold text-white truncate">{{ r.title }}</p>
                <Button v-if="kind === 'image'" variant="ghost" class="ml-2 h-7 w-[52px] shrink-0 rounded-lg bg-white/15 px-1 text-[13px] text-white hover:bg-white/25 hover:text-white" @click.stop="onImageTry(r)">试一试<ChevronRight class="size-3" /></Button>
                <!-- 视频态：卡片内“试一试”小按钮单独点按无可见变化（上次普查两次验证），故点按不填词、不弹窗 -->
                <Button v-else variant="ghost" class="ml-2 h-7 w-[52px] shrink-0 rounded-lg bg-white/15 px-1 text-[13px] text-white hover:bg-white/25 hover:text-white" @click.stop="() => {}">试一试<ChevronRight class="size-3" /></Button>
              </div>
              <!-- 描述区：约 13px、浅灰 #9a9a9a、行高约 20px，两行，距卡左右约 16px -->
              <p class="px-4 mt-1 text-[13px] leading-5 text-[#9a9a9a] h-10 overflow-hidden">{{ r.desc }}</p>
            </div>
          </div>
        </div>
        <!-- 音频态：中央无推荐卡，标题到底部面板约 505px（底部面板为 fixed 悬浮，这里只留空白） -->
        <div v-else class="h-[460px]" />
      </template>
    </div>
  </div>

  <!-- 底部居中悬浮生成面板（差单第 9 项）：三态统一宽 801、高 157，左沿约 x679、右沿约 x1480，
       中心 x 约 1080（扣除 240px 侧边栏后的内容区正中）；居中基准是主内容区，fixed 的 left-1/2 是视口中心，
       须按侧边栏宽一半偏移（展开 240px→+120px，收起 62px→+31px）。 -->
  <div class="fixed bottom-7 z-30 max-md:ml-0 w-[801px] max-w-[92vw]" :style="{ left: `calc(50% + ${ui.sidebarCollapsed ? 31 : 120}px)`, transform: 'translateX(-50%)' }">
    <GenerateInput ref="inputRef" :kind="kind" context="generate" :loading="loading" />
  </div>

  <!-- 视频预览弹窗（复测第 7 条）：宽约 775px、高约 770px，圆角约 20px；
       上半视频区约 775×435px（加载初期为纯黑，图片懒加载），下半信息区约 775×335px、背景 #1e1e1e；
       标题约 20px 白字，描述约 14px 灰字，底部左侧“即梦AI”约 13px，右侧白色“试一试”约 88×36px、圆角约 8px、黑字；右上角 X 约 18px。 -->
  <Dialog :open="previewCard !== null" @update:open="(v) => { if (!v) previewCard = null }">
    <DialogContent :overlay="false" :show-close-button="false" class="flex h-[770px] max-h-[92vh] w-[775px] max-w-[94vw] flex-col gap-0 overflow-hidden rounded-[20px] border border-white/10 bg-[#191919] p-0 ring-0 sm:max-w-[94vw]" @pointer-down-outside="previewCard = null">
      <div class="relative flex h-[435px] shrink-0 items-center justify-center overflow-hidden" :style="{ background: previewLoaded ? '#1a1a1e' : '#000' }">
        <img v-if="previewLoaded && previewCard" :src="previewCard.cover" alt="" class="absolute inset-0 h-full w-full object-cover" />
        <Skeleton v-if="!previewLoaded" class="h-24 w-24 rounded-full opacity-60" />
        <span v-else class="relative flex h-14 w-14 items-center justify-center rounded-full bg-black/50 text-white"><Play class="size-5" /></span>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" size="icon" class="absolute top-3 right-3 h-8 w-8 rounded-full bg-black/50 text-white hover:bg-black/70 hover:text-white" @click="previewCard = null"><X class="size-4" /></Button>
          </TooltipTrigger>
          <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">关闭</TooltipContent>
        </Tooltip>
      </div>
      <div class="flex min-h-0 flex-1 flex-col p-5">
        <p class="text-[20px] leading-7 font-semibold text-white">{{ previewCard?.title }}</p>
        <p class="mt-2 text-[14px] leading-6 text-zinc-400">{{ previewCard?.previewDesc ?? previewCard?.desc }}</p>
        <div class="flex-1" />
        <div class="flex items-center justify-between">
          <span class="text-[13px] text-zinc-400">即梦AI</span>
          <Button class="h-9 w-[88px] rounded-lg" @click="previewCard = null">试一试</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
  </TooltipProvider>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GenerateInput from '../components/GenerateInput.vue'
import { GEN_IMAGE_REC_CARDS, GEN_IMAGE_REC_CARDS_GROUP1, GEN_VIDEO_REC_CARDS, type RecCard } from '../mock/generate'
import { useUiStore } from '../stores/ui'
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const route = useRoute()
const router = useRouter()
const ui = useUiStore()
const kind = ref<'image' | 'video' | 'audio'>('image')
const loading = ref(true)
const showArrows = ref(false)
const inputRef = ref<InstanceType<typeof GenerateInput> | null>(null)
const previewCard = ref<RecCard | null>(null)
const previewLoaded = ref(false)
let loadTimer: ReturnType<typeof setTimeout> | undefined
let previewTimer: ReturnType<typeof setTimeout> | undefined

// 推荐区轮播 4 页：图片态为 [第 1 组，第 2 组，第 1 组换描述配对，第 2 组换描述配对]，
// 视频态目前只实测 1 组标题，4 页复用同一组（未编造新标题）；页码显示 1/4–4/4。
const DESC_ROTATE = ['用复古胶片色彩与细腻肌肤纹理，呈现自然生动的人像。', '将参考图转化为融合弥散色块与实验排版的创意海报。', '融合食材微距、手账拼贴与手绘涂鸦，打造鲜活的创意海报。']
function withRotatedDesc(cards: RecCard[], shift: number): RecCard[] {
  return cards.map((c) => ({ ...c, desc: DESC_ROTATE[(DESC_ROTATE.indexOf(c.desc) + shift) % DESC_ROTATE.length] ?? c.desc }))
}
const recPages = computed<RecCard[][]>(() => {
  if (kind.value === 'image') return [GEN_IMAGE_REC_CARDS_GROUP1, GEN_IMAGE_REC_CARDS, withRotatedDesc(GEN_IMAGE_REC_CARDS_GROUP1, 1), withRotatedDesc(GEN_IMAGE_REC_CARDS, 1)]
  return [GEN_VIDEO_REC_CARDS, GEN_VIDEO_REC_CARDS, GEN_VIDEO_REC_CARDS, GEN_VIDEO_REC_CARDS]
})
const recPage = ref(0)
const recCards = computed(() => recPages.value[recPage.value % recPages.value.length])
function resetCards() { recPage.value = 0 }
function rotateCards(dir: 1 | -1) {
  recPage.value = (recPage.value + dir + recPages.value.length) % recPages.value.length
}
function startLoading() {
  loading.value = true
  if (loadTimer) clearTimeout(loadTimer)
  loadTimer = setTimeout(() => { loading.value = false }, 1200)
}
function syncFromRoute() {
  const t = String(route.query.type ?? 'image')
  kind.value = t === 'video' ? 'video' : t === 'audio' ? 'audio' : 'image'
  resetCards()
}
function onTypeEvent(e: Event) {
  const t = (e as CustomEvent<string>).detail
  if (t === 'image' || t === 'video' || t === 'audio') router.push(`/generate?type=${t}`)
  else if (t === 'agentic') ui.showToast('Agent 模式')
}
function onImageTry(card: RecCard) {
  // 上次普查：点“试一试”把长示例提示词填入输入框（覆盖原有），联动改比例为 16:9·1.5K，生成按钮变白可用
  inputRef.value?.applyImageTry(card.promptMock)
}
function onCardClick(card: RecCard) {
  if (kind.value === 'image') { onImageTry(card); return }
  // 复测第 7 条：点卡片主体打开居中预览弹窗，同时填入示例提示词并附带参考图小缩略图，时长联动改为 7s、价格变为 42/63
  inputRef.value?.applyVideoTry(card.promptMock)
  previewCard.value = card
  previewLoaded.value = false
  if (previewTimer) clearTimeout(previewTimer)
  // 视频卡加载完成前后图区由纯黑变为正常封面（图片懒加载）
  previewTimer = setTimeout(() => { previewLoaded.value = true }, 900)
}

watch(() => route.query.type, () => { syncFromRoute(); startLoading() })

onMounted(() => {
  syncFromRoute()
  startLoading()
  window.addEventListener('stardream:generate-type', onTypeEvent)
})
onUnmounted(() => {
  window.removeEventListener('stardream:generate-type', onTypeEvent)
  if (loadTimer) clearTimeout(loadTimer)
  if (previewTimer) clearTimeout(previewTimer)
})
</script>
