<template>
  <!-- 模型弹窗（创作页普查一/二/三）：向上弹出约 500×700px、深色圆角、无遮罩。
       顶有搜索框“搜索模型”，每项带“置顶”按钮与分辨率/时长范围，选中带 ✓；
       分组折叠，点分组名在右侧另开一层飞出子面板；Esc/点外/搜索框右侧 ✕ 关闭。
       切换模型时父级会弹“部分参数不受支持，已恢复此模型上次设置”（见 GenerateInput）。 -->
  <div class="fixed inset-0 z-40" @click="$emit('close')" />
  <div class="absolute bottom-full mb-2 left-0 z-50 w-[500px] max-w-[92vw] h-[700px] max-h-[75vh] rounded-2xl border border-line bg-ink-850 flex flex-col">
    <div class="flex items-center gap-2 px-4 py-3 border-b border-line shrink-0">
      <span class="text-zinc-400">🔍</span>
      <input v-model="query" class="flex-1 bg-transparent outline-none text-sm placeholder:text-zinc-500" placeholder="搜索模型" />
      <button v-if="query" class="text-zinc-400 hover:text-white" title="清除搜索" @click="query = ''">✕</button>
      <button class="text-zinc-400 hover:text-white text-xl leading-none" title="关闭" @click="$emit('close')">✕</button>
    </div>
    <div class="flex-1 min-h-0 flex">
      <!-- 左列：推荐 + 分组名 -->
      <div class="flex-1 min-w-0 overflow-y-auto p-4">
        <template v-if="!query">
          <p class="text-xs text-zinc-500 mb-2">推荐模型（{{ recommended.length }}个）</p>
          <div class="space-y-2">
            <button v-for="m in recommended" :key="m.id" class="w-full text-left rounded-xl border p-3"
              :class="m.id === selected ? 'border-accent bg-accent/10' : 'border-line bg-ink-800 hover:border-zinc-500'"
              @click="$emit('pick', m.id)">
              <span class="flex items-center gap-2 text-sm font-medium">{{ m.name }}
                <span v-if="m.tag" class="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-zinc-300">{{ m.tag }}</span>
                <span v-if="m.badge" class="text-[10px] text-amber-300">{{ m.badge }}</span>
                <span v-if="m.id === selected" class="ml-auto text-emerald-400">✓</span>
              </span>
              <span class="block mt-1 text-xs text-zinc-400 leading-relaxed">{{ m.desc }}<span v-if="m.range"> · {{ m.range }}</span></span>
              <span class="mt-1.5 inline-block text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-line text-zinc-400 hover:bg-white/10" @click.stop="pin(m)">置顶</span>
            </button>
          </div>
        </template>
        <template v-else>
          <p class="text-xs text-zinc-500 mb-2">搜索结果（mock，未确认搜索逻辑）</p>
          <div class="space-y-2">
            <button v-for="m in searchResults" :key="m.id" class="w-full text-left rounded-xl border p-3"
              :class="m.id === selected ? 'border-accent bg-accent/10' : 'border-line bg-ink-800 hover:border-zinc-500'"
              @click="$emit('pick', m.id)">
              <span class="flex items-center gap-2 text-sm font-medium">{{ m.name }}<span v-if="m.id === selected" class="ml-auto text-emerald-400">✓</span></span>
              <span class="block mt-1 text-xs text-zinc-400">{{ m.desc }}<span v-if="m.range"> · {{ m.range }}</span></span>
            </button>
            <p v-if="searchResults.length === 0" class="text-sm text-zinc-500 py-4 text-center">没有找到相关模型（mock）</p>
          </div>
        </template>
        <p class="text-xs text-zinc-500 mt-5 mb-2">全部模型</p>
        <div class="space-y-1.5">
          <button v-for="g in groups" :key="g.name" class="w-full flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm text-left"
            :class="flyout === g.name ? 'border-accent bg-accent/10' : 'border-line bg-ink-800 hover:border-zinc-500'"
            @click="flyout = flyout === g.name ? null : g.name">
            <span>{{ g.name }}（{{ g.models.length }}个）</span><span class="text-zinc-500">▸</span>
          </button>
        </div>
        <p class="text-xs text-zinc-500 mt-4">模型搜索框的搜索结果未读全（普查漏点），置顶为 mock 占位。</p>
      </div>
      <!-- 右侧飞出子面板：点分组名后另开一层 -->
      <div v-if="flyoutGroup" class="w-[280px] shrink-0 border-l border-line overflow-y-auto p-3">
        <p class="text-xs text-zinc-500 mb-2 px-1">{{ flyoutGroup.name }}（{{ flyoutGroup.models.length }}个）</p>
        <div class="space-y-2">
          <button v-for="m in flyoutGroup.models" :key="m.id" class="w-full text-left rounded-xl border p-3"
            :class="m.id === selected ? 'border-accent bg-accent/10' : 'border-line bg-ink-800 hover:border-zinc-500'"
            @click="$emit('pick', m.id)">
            <span class="flex items-center gap-2 text-sm font-medium">{{ m.name }}
              <span v-if="m.tag" class="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-zinc-300">{{ m.tag }}</span>
              <span v-if="m.badge" class="text-[10px] text-amber-300">{{ m.badge }}</span>
              <span v-if="m.id === selected" class="ml-auto text-emerald-400">✓</span>
            </span>
            <span class="block mt-1 text-xs text-zinc-400 leading-relaxed">{{ m.desc }}<span v-if="m.range"> · {{ m.range }}</span></span>
            <span class="mt-1.5 inline-block text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-line text-zinc-400 hover:bg-white/10" @click.stop="pin(m)">置顶</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { GEN_AUDIO_MODELS, GEN_AUDIO_RECOMMENDED, GEN_IMAGE_MODELS, GEN_IMAGE_RECOMMENDED, GEN_VIDEO_MODELS, GEN_VIDEO_RECOMMENDED } from '../mock/generate'
import { useUiStore } from '../stores/ui'
import type { ModelOption } from '../types'

const props = defineProps<{ kind: 'image' | 'video' | 'audio'; selected: string }>()
defineEmits<{ (e: 'close'): void; (e: 'pick', id: string): void }>()
const ui = useUiStore()
const query = ref('')
const flyout = ref<string | null>(null)

const allModels = computed<ModelOption[]>(() => props.kind === 'image' ? GEN_IMAGE_MODELS : props.kind === 'video' ? GEN_VIDEO_MODELS : GEN_AUDIO_MODELS)
const recommendedIds = computed(() => props.kind === 'image' ? GEN_IMAGE_RECOMMENDED : props.kind === 'video' ? GEN_VIDEO_RECOMMENDED : GEN_AUDIO_RECOMMENDED)
const recommended = computed(() => recommendedIds.value.map((id) => allModels.value.find((m) => m.id === id)!).filter(Boolean))
const groups = computed(() => {
  const order = props.kind === 'image'
    ? ['即梦 Seedream', '图片模型', '美学模型', '图片编辑']
    : props.kind === 'video'
      ? ['即梦 Seedance', '视频复刻', 'HappyWan', '视频模型', 'HappyHorse', 'Wan', 'Vidu']
      : ['SeedAudio', '音频模型Labs', 'MiniMax']
  const present = [...new Set(allModels.value.map((m) => m.group))]
  return present
    .sort((a, b) => (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b)))
    .map((name) => ({ name, models: allModels.value.filter((m) => m.group === name) }))
})
const flyoutGroup = computed(() => groups.value.find((g) => g.name === flyout.value) ?? null)
const searchResults = computed(() => {
  const q = query.value.trim()
  if (!q) return []
  return allModels.value.filter((m) => m.name.includes(q) || m.desc.includes(q))
})

function pin(m: ModelOption) {
  // 置顶按钮：普查只确认每项带“置顶”按钮，未验证置顶后的行为，mock 占位
  ui.showToast(`已置顶 ${m.name}（mock）`)
}
</script>
