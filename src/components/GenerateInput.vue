<template>
  <div class="rounded-2xl border border-line bg-ink-800 shadow-card focus-glow transition-shadow">
    <div class="flex items-start gap-2 px-4 pt-3.5">
      <button class="mt-0.5 w-8 h-8 shrink-0 rounded-full border border-line bg-white/5 hover:bg-white/10 text-lg leading-none" title="上传参考" @click="toast('上传参考图（mock，待接后端上传接口）')">＋</button>
      <textarea v-model="prompt" rows="2" class="input-dark" :placeholder="placeholder" @keydown.enter.exact.prevent="submit" />
    </div>
    <div class="flex items-center gap-1.5 flex-wrap px-3 pb-3 pt-1">
      <div class="relative">
        <button class="chip" @click="showTypeMenu = !showTypeMenu">{{ typeLabel }} ▾</button>
        <div v-if="showTypeMenu" class="absolute bottom-full mb-2 left-0 z-20 w-44 rounded-xl border border-line bg-ink-750 shadow-lift py-1">
          <button v-for="t in typeOptions" :key="t.value" class="w-full text-left px-3 py-2 text-sm hover:bg-white/5" @click="pickType(t.value)">{{ t.label }}</button>
        </div>
      </div>
      <button class="chip" @click="showModelPicker = true">{{ modelName }} ▾</button>
      <span v-if="kind === 'image'" class="chip">智能比例 1.5K</span>
      <span v-if="kind === 'image'" class="chip">4张</span>
      <span v-if="kind === 'image'" class="chip">自动背景</span>
      <span v-if="kind === 'video'" class="chip">全能参考</span>
      <span v-if="kind === 'video'" class="chip">16:9 720P</span>
      <span v-if="kind === 'video'" class="chip">5s</span>
      <span v-if="kind === 'audio'" class="chip">全能配音</span>
      <span v-if="kind === 'audio'" class="chip">音色库</span>
      <span class="chip" @click="toast('@ 主体：先去资产和主体新建主体（mock）')">输入“@”引用素材</span>
      <span class="ml-auto text-xs text-zinc-500">{{ priceText }}</span>
      <button class="btn-accent !py-1.5" :disabled="!prompt.trim() || generating" @click="submit">{{ generating ? `生成中 ${progress}%` : '生成' }}</button>
    </div>
    <div v-if="generating" class="h-1 rounded-b-2xl bg-white/5 overflow-hidden"><div class="h-full bg-accent transition-all duration-300" :style="{ width: progress + '%' }" /></div>
    <p v-if="lastResult" class="px-4 pb-3 text-xs text-emerald-400">✓ 已生成（mock）：{{ lastResult }}，已扣 {{ costText }} 积分</p>
  </div>
  <ModelPicker v-if="showModelPicker" :kind="kind" :selected="modelId" @close="showModelPicker = false" @pick="pickModel" />
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { mockGenerate } from '../api/mock'
import { useUserStore } from '../stores/user'
import ModelPicker from './ModelPicker.vue'

const props = withDefaults(defineProps<{ kind?: 'image' | 'video' | 'audio'; compact?: boolean }>(), { kind: 'image', compact: false })
const kind = computed(() => props.kind)
const user = useUserStore()
const prompt = ref('')
const generating = ref(false)
const progress = ref(0)
const lastResult = ref('')
const showTypeMenu = ref(false)
const showModelPicker = ref(false)
const modelId = ref(props.kind === 'image' ? 'seedream-5.5' : props.kind === 'video' ? 'seedance-2.0-mini' : 'seed-audio-1.5')

const typeOptions = [
  { value: 'image', label: '图片生成' }, { value: 'video', label: '视频生成' }, { value: 'audio', label: '音频生成' },
  { value: 'agent', label: 'Agent' }, { value: 'music', label: '音乐' }, { value: 'avatar', label: '数字人' },
  { value: 'motion', label: '动作模仿' }, { value: '3d', label: '3D生成' },
] as const
const typeLabel = computed(() => (kind.value === 'image' ? '图片生成' : kind.value === 'video' ? '视频生成' : '音频生成'))
const placeholder = computed(() =>
  kind.value === 'image' ? '上传参考图、输入文字或 @ 主体，描述你想生成的图片。'
  : kind.value === 'video' ? '上传参考图、输入文字或 @ 主体，描述你想生成的视频。'
  : '说出你的需求，一句话生成音频。')
const modelName = computed(() => modelId.value === 'seedream-5.5' ? 'Seedream 5.5' : modelId.value === 'seedance-2.0-mini' ? 'Seedance 2.0 mini' : modelId.value === 'seed-audio-1.5' ? 'Seed Audio 1.5' : modelId.value)
const priceText = computed(() => kind.value === 'image' ? '4/张 5/张' : kind.value === 'video' ? '30 45' : '72 90')
const costText = computed(() => kind.value === 'image' ? '4' : kind.value === 'video' ? '30' : '3')

function toast(msg: string) { alert(msg) }
function pickType(v: string) {
  showTypeMenu.value = false
  if (v === 'image' || v === 'video' || v === 'audio') {
    // 切换创作类型：交给父级路由处理，这里仅在输入框内切换模型默认值
    modelId.value = v === 'image' ? 'seedream-5.5' : v === 'video' ? 'seedance-2.0-mini' : 'seed-audio-1.5'
    window.dispatchEvent(new CustomEvent('stardream:generate-type', { detail: v }))
  } else {
    toast(`${v}（mock，待接后端）`)
  }
}
function pickModel(id: string) { modelId.value = id; showModelPicker.value = false }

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
