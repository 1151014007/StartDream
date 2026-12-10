<template>
  <!-- 创作页（生成页）v2（2026-12-10 创作页地毯式普查）
       黑底深色；中央大标题“你好，想创作什么？”居中；推荐卡在标题下方约 245px 处；
       底部悬浮生成面板居中悬浮页面底部。图片/视频内容本身用渐变占位块。 -->
  <div class="max-w-5xl mx-auto px-6 pt-14 pb-48">
    <div v-if="loading">
      <!-- 骨架屏（普查动效清单：切态/刷新先出骨架——标题区空白、3 张推荐卡为深灰空块；
           官方约 5–6 秒后替换为真实内容，mock 缩短为 1.2 秒以免阻塞验收） -->
      <div class="skeleton h-9 w-80 mx-auto" />
      <div class="flex justify-center gap-3 mt-[160px]">
        <span v-for="i in 3" :key="i" class="skeleton w-[256px] h-[260px] !rounded-2xl" />
      </div>
    </div>
    <template v-else>
      <h1 class="text-center text-[28px] font-semibold">你好，想创作什么？</h1>
      <!-- 推荐卡：图片/视频态 3 张横向居中，每张约 256×260px（图约 256×135px＋下半部标题/描述区）；
           两侧上一个/下一个箭头平时隐藏、悬停推荐区时才出现；音频态无推荐卡。 -->
      <div v-if="kind !== 'audio'" class="relative group mt-[160px]" @mouseenter="showArrows = true" @mouseleave="showArrows = false">
        <button v-show="showArrows" class="absolute -left-12 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 text-white" title="上一个" @click="ui.showToast('推荐区已全部展示（mock）')">‹</button>
        <button v-show="showArrows" class="absolute -right-12 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 text-white" title="下一个" @click="ui.showToast('推荐区已全部展示（mock）')">›</button>
        <div class="flex justify-center gap-3">
          <div v-for="r in recCards" :key="r.title" class="card !cursor-pointer w-[256px] h-[260px] shrink-0" @click="onCardClick(r)">
            <div class="relative h-[135px] flex items-end p-3" :style="{ background: r.gradient }">
              <span v-if="kind === 'video'" class="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center text-xs">▶</span>
              <span class="text-[11px] px-2 py-0.5 rounded-full bg-black/50 text-white">{{ r.modelTag }}</span>
            </div>
            <div class="p-3.5">
              <p class="text-sm font-medium">{{ r.title }}</p>
              <p class="text-xs text-zinc-400 mt-1 leading-relaxed h-8 overflow-hidden">{{ r.desc }}</p>
              <div class="flex justify-end mt-2">
                <!-- 视频态：卡片内“试一试”小按钮单独点按两次均无可见变化（普查二），故做成无反应并注释 -->
                <button v-if="kind === 'image'" class="btn-primary !py-1.5 !px-3.5" @click.stop="onImageTry(r)">试一试</button>
                <button v-else class="btn-primary !py-1.5 !px-3.5" title="普查二：单独点按无可见变化" @click.stop="() => {}">试一试</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 音频态：中央没有任何推荐卡（空白黑底），只有底部悬浮面板 -->
      <div v-else class="h-[300px]" />
    </template>
  </div>

  <!-- 底部居中悬浮生成面板 -->
  <div class="fixed bottom-5 left-1/2 -translate-x-1/2 w-[min(880px,92vw)] z-30 max-md:ml-0">
    <GenerateInput ref="inputRef" :kind="kind" context="generate" :loading="loading" />
  </div>

  <!-- 视频预览弹窗（普查二）：居中，视频自动播放 mock，00:01/00:10，暂停、音量、全屏、关闭，
       标题＋描述＋即梦AI＋右下角“试一试”；弹窗内点“试一试”关闭弹窗、提示词保留。 -->
  <div v-if="previewCard" class="modal-backdrop" @click.self="previewCard = null">
    <div class="modal-panel !max-w-2xl p-0 overflow-hidden">
      <div class="relative h-72 flex items-center justify-center" :style="{ background: previewCard.gradient }">
        <span class="text-white/80 text-sm">视频预览（mock，自动播放）{{ fmtTime(playTime) }}/00:10</span>
        <button class="absolute bottom-3 left-3 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center" :title="playing ? '暂停' : '播放'" @click="togglePlay">{{ playing ? '⏸' : '▶' }}</button>
        <input type="range" min="0" max="10" v-model.number="playTime" class="absolute bottom-5 left-16 w-40 accent-white" title="进度（mock）" />
        <span class="absolute bottom-4 left-[calc(4rem+11rem)] text-xs text-white">{{ fmtTime(playTime) }}/00:10</span>
        <button class="absolute bottom-3 right-14 text-white text-sm" title="音量（mock）" @click="ui.showToast('音量（mock）')">🔊</button>
        <button class="absolute bottom-3 right-3 text-white text-sm" title="全屏（mock）" @click="ui.showToast('全屏（mock）')">⛶</button>
        <button class="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white" title="关闭" @click="previewCard = null">×</button>
      </div>
      <div class="p-4">
        <p class="font-semibold">{{ previewCard.title }}</p>
        <p class="text-sm text-zinc-400 mt-1">{{ previewCard.desc }}</p>
        <p class="text-xs text-zinc-500 mt-2">即梦AI</p>
        <div class="flex justify-end mt-3">
          <button class="btn-accent" @click="previewCard = null">试一试</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GenerateInput from '../components/GenerateInput.vue'
import { GEN_IMAGE_REC_CARDS, GEN_VIDEO_REC_CARDS, type RecCard } from '../mock/generate'
import { useUiStore } from '../stores/ui'

const route = useRoute()
const router = useRouter()
const ui = useUiStore()
const kind = ref<'image' | 'video' | 'audio'>('image')
const loading = ref(true)
const showArrows = ref(false)
const inputRef = ref<InstanceType<typeof GenerateInput> | null>(null)
const previewCard = ref<RecCard | null>(null)
const playing = ref(true)
const playTime = ref(1)
let playTimer: ReturnType<typeof setInterval> | undefined
let loadTimer: ReturnType<typeof setTimeout> | undefined

const recCards = computed(() => kind.value === 'image' ? GEN_IMAGE_REC_CARDS : GEN_VIDEO_REC_CARDS)

function fmtTime(s: number) { return `00:${String(s).padStart(2, '0')}` }
function startLoading() {
  loading.value = true
  if (loadTimer) clearTimeout(loadTimer)
  loadTimer = setTimeout(() => { loading.value = false }, 1200)
}
function syncFromRoute() {
  const t = String(route.query.type ?? 'image')
  kind.value = t === 'video' ? 'video' : t === 'audio' ? 'audio' : 'image'
}
function onTypeEvent(e: Event) {
  const t = (e as CustomEvent<string>).detail
  if (t === 'image' || t === 'video' || t === 'audio') router.push(`/generate?type=${t}`)
  else if (t === 'agentic') ui.showToast('Agent 模式（mock，创作设置/技能/自动模式未确认）')
}
function onImageTry(card: RecCard) {
  // 普查一：点“试一试”把长示例提示词填入输入框（覆盖原有），联动改比例为 16:9·1.5K，生成按钮变白可用
  inputRef.value?.applyImageTry(card.promptMock)
}
function onCardClick(card: RecCard) {
  if (kind.value === 'image') { onImageTry(card); return }
  // 普查二：点卡片主体打开居中预览弹窗，同时填入示例提示词并附带参考图小缩略图，时长联动改为 7s、价格变为 42/63
  inputRef.value?.applyVideoTry(card.promptMock)
  previewCard.value = card
  playing.value = true
  playTime.value = 1
}
function togglePlay() { playing.value = !playing.value }

watch(() => route.query.type, () => { syncFromRoute(); startLoading() })
watch(previewCard, (v) => {
  if (playTimer) { clearInterval(playTimer); playTimer = undefined }
  if (v) {
    playTimer = setInterval(() => {
      if (playing.value) playTime.value = playTime.value >= 10 ? 1 : playTime.value + 1
    }, 1000)
  }
})

onMounted(() => {
  syncFromRoute()
  startLoading()
  window.addEventListener('stardream:generate-type', onTypeEvent)
})
onUnmounted(() => {
  window.removeEventListener('stardream:generate-type', onTypeEvent)
  if (playTimer) clearInterval(playTimer)
  if (loadTimer) clearTimeout(loadTimer)
})
</script>
