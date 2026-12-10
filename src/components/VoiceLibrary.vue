<template>
  <!-- 音色库（创作页普查三）：向上弹出大面板约 790×450px、无遮罩。
       页签 全部音色/我的音色/收藏；筛选 性别/年龄/语言/声音特点 4 个下拉（均未展开，标未确认）；
       首格“创建音色”＋；每格音色含 ▶播放按钮、名称、☆收藏。
       普查只记录“首屏约 60 个音色”，未逐个点选、未试听、未列出名字；
       以下名字全部为 mock 占位，未确认真实音色名；播放/收藏为 mock。 -->
  <div class="fixed inset-0 z-40" @click="$emit('close')" />
  <div class="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 w-[790px] max-w-[92vw] h-[450px] rounded-2xl border border-line bg-ink-850 flex flex-col">
    <div class="flex items-center gap-2 px-4 py-3 border-b border-line shrink-0">
      <button v-for="t in ['全部音色', '我的音色', '收藏']" :key="t" class="tab-btn" :class="voiceTab === t ? 'tab-on' : ''" @click="voiceTab = t">{{ t }}</button>
      <span class="flex-1" />
      <button class="text-zinc-400 hover:text-white text-xl leading-none" title="关闭" @click="$emit('close')">×</button>
    </div>
    <div class="flex items-center gap-2 px-4 py-2.5 border-b border-line shrink-0 text-xs">
      <button v-for="f in ['性别', '年龄', '语言', '声音特点']" :key="f" class="chip" @click="ui.showToast(`${f}筛选选项未展开（未确认，mock）`)">{{ f }} ▾</button>
      <span class="text-zinc-500">筛选下拉的选项未读全（普查漏点）</span>
    </div>
    <div class="flex-1 min-h-0 overflow-y-auto p-4">
      <p v-if="voiceTab !== '全部音色'" class="text-sm text-zinc-500 py-8 text-center">{{ voiceTab }}为空（mock 占位）</p>
      <div v-else class="grid grid-cols-4 gap-2.5">
        <button class="rounded-xl border-2 border-dashed border-line h-16 flex flex-col items-center justify-center gap-0.5 text-zinc-400 hover:border-accent hover:text-white" @click="ui.showToast('创建音色（mock，未接后端）')">
          <span class="text-xl leading-none">＋</span><span class="text-xs">创建音色</span>
        </button>
        <div v-for="v in VOICE_NAMES" :key="v" class="rounded-xl border border-line bg-ink-800 px-3 py-2 flex items-center gap-2">
          <button class="w-7 h-7 shrink-0 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-xs" :title="`试听 ${v}（mock）`" @click="playing = playing === v ? '' : v">{{ playing === v ? '⏸' : '▶' }}</button>
          <button class="flex-1 min-w-0 text-left text-xs truncate" :title="v" @click="$emit('pick', v)">{{ v }}<span class="block text-[10px] text-zinc-500">{{ playing === v ? '试听中（mock）' : '音色名 mock，未确认' }}</span></button>
          <button class="text-base shrink-0" :title="fav.has(v) ? '取消收藏' : '收藏'" @click="toggleFav(v)">{{ fav.has(v) ? '★' : '☆' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { VOICE_NAMES } from '../mock/generate'
import { useUiStore } from '../stores/ui'

defineEmits<{ (e: 'close'): void; (e: 'pick', name: string): void }>()
const ui = useUiStore()
const voiceTab = ref('全部音色')
const playing = ref('')
const fav = ref(new Set<string>())
function toggleFav(v: string) {
  const next = new Set(fav.value)
  if (next.has(v)) next.delete(v); else next.add(v)
  fav.value = next
}
</script>
