<template>
  <!-- Agent 输入框（首页 v2，按调研·复测第 4 节 + 普查第 4 节 + 动效专项第 6 项）
       宽约 860-900px、高约 150px，深灰底、大圆角 16-20px、细灰边框、无强阴影、无聚焦发光。
       生成按钮：空态深灰圆约 36px 白箭头 disabled，输入后白圆黑箭头。 -->
  <div class="w-full max-w-[880px] mx-auto rounded-[18px] border border-line bg-ink-800 focus-glow">
    <!-- 生成 / 画布切换（普查 4.2：画布→?type=image&createTab=canvas，生成→?type=image&createTab=chat） -->
    <div class="flex items-center gap-1 px-4 pt-3">
      <button class="px-3 py-1 rounded-full text-xs" :class="createTab === 'chat' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'" @click="createTab = 'chat'">生成</button>
      <button class="px-3 py-1 rounded-full text-xs" :class="createTab === 'canvas' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'" @click="goCanvasTab">画布</button>
      <span class="flex-1" />
      <span class="text-[11px] text-zinc-500">Agent 输入框（mock，待接后端）</span>
    </div>
    <div class="flex items-start gap-2 px-4 pt-2">
      <button class="mt-0.5 w-8 h-8 shrink-0 rounded-full border border-line bg-white/5 hover:bg-white/10 text-lg leading-none" title="上传参考" @click="fileInput?.click()">＋</button>
      <input ref="fileInput" type="file" class="hidden" accept="image/*,video/*" @change="onUpload" />
      <textarea v-model="prompt" rows="2" class="input-dark" :placeholder="placeholder" @keydown.enter.exact.prevent="submit" />
    </div>
    <div class="flex items-center gap-1.5 flex-wrap px-3 pb-3 pt-1 relative">
      <!-- 创作类型下拉 8 项（普查 4.4） -->
      <div class="relative">
        <button class="chip" @click="toggleMenu('type')">{{ typeLabel }} ▾</button>
        <div v-if="openMenu === 'type'" class="absolute bottom-full mb-2 left-0 z-20 w-44 rounded-xl border border-line bg-ink-750 py-1">
          <button v-for="t in typeOptions" :key="t.value" class="w-full text-left px-3 py-2 text-sm hover:bg-white/5" @click="pickType(t.value)">{{ t.label }}</button>
        </div>
      </div>
      <button class="chip" @click="showModelPicker = true">{{ modelName }} ▾</button>
      <!-- 智能比例弹窗（普查 4.6） -->
      <div v-if="kind === 'image'" class="relative">
        <button class="chip" @click="toggleMenu('ratio')">{{ ratioLabel }} {{ resolution }} ▾</button>
        <div v-if="openMenu === 'ratio'" class="absolute bottom-full mb-2 left-0 z-20 w-80 rounded-xl border border-line bg-ink-750 p-3">
          <p class="text-xs text-zinc-500 mb-2">比例</p>
          <div class="flex flex-wrap gap-1.5">
            <button v-for="r in ratios" :key="r" class="chip" :class="ratio === r ? 'chip-on' : ''" @click="ratio = r">{{ r }}</button>
          </div>
          <p class="text-xs text-zinc-500 mt-3 mb-2">分辨率</p>
          <div class="flex flex-wrap gap-1.5">
            <button v-for="res in resolutions" :key="res" class="chip" :class="resolution === res ? 'chip-on' : ''" @click="resolution = res">{{ res }}</button>
          </div>
          <div v-if="resolution === '自定义'" class="flex items-center gap-2 mt-3 text-xs text-zinc-400">
            <label>宽 <input v-model.number="customW" type="number" class="w-20 rounded bg-white/5 border border-line px-2 py-1 text-zinc-200" /></label>
            <label>高 <input v-model.number="customH" type="number" class="w-20 rounded bg-white/5 border border-line px-2 py-1 text-zinc-200" /></label>
            <label class="flex items-center gap-1"><input type="checkbox" v-model="lockRatio" class="accent-violet-500" />约束比例</label>
          </div>
          <p class="text-xs text-zinc-500 mt-3">尺寸：{{ sizeText }}</p>
        </div>
      </div>
      <!-- 生成数量 1-8 张（普查 4.7） -->
      <div v-if="kind === 'image'" class="relative">
        <button class="chip" @click="toggleMenu('count')">{{ count }}张 ▾</button>
        <div v-if="openMenu === 'count'" class="absolute bottom-full mb-2 left-0 z-20 w-48 rounded-xl border border-line bg-ink-750 p-2">
          <div class="flex flex-wrap gap-1.5">
            <button v-for="n in 8" :key="n" class="chip" :class="count === n ? 'chip-on' : ''" @click="count = n; openMenu = null">{{ n }}张</button>
          </div>
        </div>
      </div>
      <!-- 自动背景三项（普查 4.8） -->
      <div v-if="kind === 'image'" class="relative">
        <button class="chip" @click="toggleMenu('bg')">{{ background }} ▾</button>
        <div v-if="openMenu === 'bg'" class="absolute bottom-full mb-2 left-0 z-20 w-40 rounded-xl border border-line bg-ink-750 py-1">
          <button v-for="b in backgrounds" :key="b" class="w-full text-left px-3 py-2 text-sm hover:bg-white/5" @click="background = b; openMenu = null">{{ b }}</button>
        </div>
      </div>
      <span v-if="kind === 'video'" class="chip">全能参考</span>
      <span v-if="kind === 'video'" class="chip">16:9 720P</span>
      <span v-if="kind === 'video'" class="chip">5s</span>
      <span v-if="kind === 'audio'" class="chip">全能配音</span>
      <span v-if="kind === 'audio'" class="chip">音色库</span>
      <!-- 效果预设：未确认（普查漏点自查第 4 条），只留 mock 占位 -->
      <button class="chip" @click="ui.showToast('效果预设（未确认，mock 占位）')">效果预设</button>
      <span class="chip" @click="showNoSubject = true">输入“@”引用素材</span>
      <!-- 未确认：4/张 5/张积分按钮未验证（普查漏点自查第 4 条），只显示文案，不做按钮 -->
      <span class="ml-auto text-xs text-zinc-500">{{ priceText }}（未确认）</span>
      <!-- 生成按钮：圆形约 36px，空态深灰白箭头 disabled，输入后白圆黑箭头（复测第 4 节） -->
      <button class="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-lg leading-none disabled:cursor-not-allowed"
        :class="prompt.trim() && !generating ? 'bg-white text-black' : 'bg-zinc-700 text-white/80'"
        :disabled="!prompt.trim() || generating" :title="generating ? '生成中' : '生成'" @click="submit">↑</button>
    </div>
    <div v-if="generating" class="h-1 rounded-b-[18px] bg-white/5 overflow-hidden"><div class="h-full bg-accent" :style="{ width: progress + '%' }" /></div>
    <p v-if="lastResult" class="px-4 pb-3 text-xs text-emerald-400">✓ 已生成（mock）：{{ lastResult }}，已扣 {{ costText }} 积分</p>
  </div>

  <!-- 技能快捷入口行（复测第 4 节 + 普查 4.11），仅首页显示；加载时先出 4 条灰色骨架条（动效专项第 1 项） -->
  <div v-if="showSkills" class="w-full max-w-[880px] mx-auto mt-3">
    <div v-if="skillLoading" class="flex gap-2">
      <span v-for="i in 4" :key="i" class="skeleton h-7 w-32" />
    </div>
    <div v-else class="flex items-center gap-2 flex-wrap text-xs">
      <button class="chip !py-1.5" @click="fillSkill('打开对话 · 推荐')">打开对话 · 推荐</button>
      <button v-for="s in skills" :key="s.label" class="chip !py-1.5" @click="fillSkill(s.label)">{{ s.label }}<span v-if="s.badge" class="text-[10px] px-1 py-0.5 rounded" :class="s.badge === 'New' ? 'bg-blue-500/90 text-white' : 'bg-orange-500/90 text-white'">{{ s.badge }}</span></button>
      <button class="chip !py-1.5" @click="go('/explore')">更多技能</button>
    </div>
    <!-- 悬浮技能卡（普查 4.11：点 /SeedAudio 1.5 音色定制后出现，含简介按钮） -->
    <div v-if="skillCard" class="mt-2 rounded-xl border border-line bg-ink-800 p-3 text-xs text-zinc-300">
      <p class="font-medium text-sm text-white">{{ skillCard }}</p>
      <p class="text-zinc-400 mt-1">技能卡（mock 占位，简介内容未确认）</p>
      <button class="btn-ghost !py-1 !px-3 mt-2" @click="ui.showToast('技能简介（mock 占位，未确认）')">简介</button>
      <button class="btn-ghost !py-1 !px-3 mt-2 ml-2" @click="skillCard = ''">关闭</button>
    </div>
  </div>

  <!-- @引用：无主体时的弹窗（普查 4.9） -->
  <div v-if="showNoSubject" class="modal-backdrop" @click.self="showNoSubject = false">
    <div class="modal-panel !max-w-sm p-6 text-center">
      <h3 class="font-semibold text-lg">你还没有创建过主体</h3>
      <p class="text-sm text-zinc-400 mt-2">创建主体后，可以用 @ 引用素材（mock 占位）</p>
      <div class="flex gap-2 mt-5">
        <button class="btn-accent flex-1" @click="ui.showToast('创建主体（mock，待接后端）')">创建主体</button>
        <button class="btn-ghost flex-1" @click="showNoSubject = false">关闭</button>
      </div>
    </div>
  </div>
  <ModelPicker v-if="showModelPicker" :kind="kind" :selected="modelId" @close="showModelPicker = false" @pick="pickModel" />
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { mockGenerate } from '../api/mock'
import { AUDIO_MODELS, IMAGE_MODELS, VIDEO_MODELS } from '../mock/data'
import { useUiStore } from '../stores/ui'
import { useUserStore } from '../stores/user'
import ModelPicker from './ModelPicker.vue'

const props = withDefaults(defineProps<{ kind?: 'image' | 'video' | 'audio'; compact?: boolean; showSkills?: boolean }>(), { kind: 'image', compact: false, showSkills: false })
const kind = computed(() => props.kind)
const router = useRouter()
const ui = useUiStore()
const user = useUserStore()
const prompt = ref('')
const generating = ref(false)
const progress = ref(0)
const lastResult = ref('')
const openMenu = ref<'type' | 'ratio' | 'count' | 'bg' | null>(null)
const showModelPicker = ref(false)
const showNoSubject = ref(false)
const createTab = ref<'chat' | 'canvas'>('chat')
const fileInput = ref<HTMLInputElement | null>(null)
const modelId = ref(props.kind === 'image' ? 'seedream-5.5' : props.kind === 'video' ? 'seedance-2.0-mini' : 'seed-audio-1.5')
// 智能比例（普查 4.6）：比例 9 个、分辨率 4 档，默认智能、1.5K
const ratios = ['智能', '1:1', '3:4', '16:9', '4:3', '9:16', '2:3', '3:2', '21:9'] as const
const resolutions = ['1.5K', '2K', '3K', '自定义'] as const
const ratio = ref<(typeof ratios)[number]>('智能')
const resolution = ref<(typeof resolutions)[number]>('1.5K')
const customW = ref(0) // 普查 4.6：自定义宽高 spinbutton 显示 0
const customH = ref(0)
const lockRatio = ref(true)
const count = ref(4)
const backgrounds = ['自动', '保留背景', '透明背景'] as const
const background = ref<(typeof backgrounds)[number]>('自动')
// 尺寸表：只写普查 4.6 明确给出的尺寸，其余不编，显示“未确认”
const SIZE_TABLE: Record<string, Record<string, string>> = {
  '16:9': { '1.5K': '1920×1080', '2K': '2560×1440', '3K': '3840×2160' },
  '1:1': { '1.5K': '1536×1536', '3K': '2880×2880' },
  '9:16': { '3K': '2160×3840' },
  '21:9': { '3K': '4368×1872' },
  '3:4': { '3K': '2448×3264' },
  '4:3': { '3K': '3264×2448' },
  '2:3': { '3K': '2336×3504' },
  '3:2': { '3K': '3504×2336' },
}
const ratioLabel = computed(() => (ratio.value === '智能' ? '智能比例' : ratio.value))
const sizeText = computed(() => {
  if (resolution.value === '自定义') return `${customW.value}×${customH.value}`
  return SIZE_TABLE[ratio.value]?.[resolution.value] ?? `${ratio.value} · ${resolution.value}（尺寸未确认）`
})
// 技能快捷入口（普查 4.11：点后往输入框填对应文案）
const skillLoading = ref(true)
const skillCard = ref('')
const skills = [
  { label: '/ 创意视频复刻', badge: '', fill: '创意视频复刻 上传参考视频或粘贴链接，生成同款创意视频' },
  { label: '/ SeedAudio 1.5 音色定制', badge: 'New', fill: 'SeedAudio-角色音色定制 描述角色和说话特点，如总是慢半拍开口的少年药师。' },
  { label: '/ 电商详情页', badge: 'Hot', fill: '电商详情页 上传产品图并补充卖点，生成带图文排版的电商详情页' },
]

const typeOptions = [
  { value: 'agentic', label: 'Agent 模式' }, { value: 'image', label: '图片生成' }, { value: 'video', label: '视频生成' },
  { value: 'music', label: '音乐生成' }, { value: 'audio', label: '音频生成' }, { value: 'digitalHuman', label: '数字人' },
  { value: 'actionCopy', label: '动作模仿' }, { value: 'model3d', label: '3D生成' },
] as const
const typeValue = ref('image')
const typeLabel = computed(() => typeOptions.find((t) => t.value === typeValue.value)?.label ?? '图片生成')
const placeholder = computed(() =>
  kind.value === 'image' ? '上传参考图、输入文字或 @ 主体，描述你想生成的图片。'
  : kind.value === 'video' ? '上传参考图、输入文字或 @ 主体，描述你想生成的视频。'
  : '说出你的需求，一句话生成音频。')
const allModels = [...IMAGE_MODELS, ...VIDEO_MODELS, ...AUDIO_MODELS]
const modelName = computed(() => allModels.find((m) => m.id === modelId.value)?.name ?? modelId.value)
const priceText = computed(() => kind.value === 'image' ? '4/张 5/张' : kind.value === 'video' ? '30 45' : '72 90')
const costText = computed(() => kind.value === 'image' ? '4' : kind.value === 'video' ? '30' : '3')

onMounted(() => {
  // 动效专项第 1 项：输入框下方技能药丸处先出现 4 条灰色骨架条，随后被真实药丸直接替换
  setTimeout(() => { skillLoading.value = false }, 600)
})

function toggleMenu(m: 'type' | 'ratio' | 'count' | 'bg') { openMenu.value = openMenu.value === m ? null : m }
function go(to: string) { router.push(to) }
function goCanvasTab() {
  createTab.value = 'canvas'
  // 官方：画布→?type=image&createTab=canvas（最近画布）；StarDream 内用画布首页路由
  router.push('/canvas-home')
}
function onUpload(e: Event) {
  const files = (e.target as HTMLInputElement).files
  if (!files || files.length === 0) {
    // 普查 4.3：未选文件时出现 toast“文件上传失败，请重试。”
    ui.showToast('文件上传失败，请重试。')
    return
  }
  ui.showToast(`已选择参考图 ${files[0].name}（mock，未上传）`)
}
function pickType(v: string) {
  openMenu.value = null
  typeValue.value = v
  if (v === 'image' || v === 'video' || v === 'audio') {
    modelId.value = v === 'image' ? 'seedream-5.5' : v === 'video' ? 'seedance-2.0-mini' : 'seed-audio-1.5'
    window.dispatchEvent(new CustomEvent('stardream:generate-type', { detail: v }))
  } else if (v === 'agentic') {
    // 普查 4.11：Agent 模式对应 ?type=agentic；Agent 模式下的创作设置/技能/自动模式未确认（漏点自查第 4 条）
    window.dispatchEvent(new CustomEvent('stardream:generate-type', { detail: 'agentic' }))
  } else {
    ui.showToast(`${v}（mock，待接后端）`)
  }
}
function pickModel(id: string) {
  showModelPicker.value = false
  if (id === modelId.value) return
  modelId.value = id
  // 普查 4.5：每次切换模型均出现 toast“部分参数不受支持，已恢复此模型上次设置”
  ui.showToast('部分参数不受支持，已恢复此模型上次设置')
}
function fillSkill(label: string) {
  if (label === '打开对话 · 推荐') {
    // 普查 4.11 原文：打开对话·推荐→?type=agentic，输入框填入电商详情页技能文案
    prompt.value = '电商详情页 上传产品图并补充卖点，生成带图文排版的电商详情页'
    return
  }
  const s = skills.find((x) => x.label === label)
  if (!s) return
  prompt.value = s.fill
  if (label.includes('SeedAudio')) skillCard.value = 'SeedAudio-角色音色定制'
}

async function submit() {
  if (!prompt.value.trim() || generating.value) return
  generating.value = true
  progress.value = 0
  lastResult.value = ''
  const text = prompt.value
  await mockGenerate(kind.value, text, modelId.value, (t) => { progress.value = t.progress })
  user.spendCredits(Number(costText.value))
  generating.value = false
  lastResult.value = `${modelName.value} · ${text.slice(0, 24)}`
  prompt.value = ''
}
</script>
