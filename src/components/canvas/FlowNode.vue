<template>
  <div class="rounded-xl border bg-ink-800 shadow-card overflow-hidden w-[220px]" :class="selected ? 'border-accent ring-2 ring-accent/30' : 'border-line'">
    <div class="px-3 py-2 flex items-center gap-2 text-xs font-medium" :style="{ background: String(data.gradient || '#1a1f2c') }">
      <span>{{ kindIcon }}</span><span class="flex-1 truncate">{{ data.label }}</span>
      <span v-if="data.status === 'generating'" class="text-amber-300">生成中 {{ data.progress ?? 0 }}%</span>
      <span v-else-if="data.status === 'done'" class="text-emerald-300">✓ 已生成</span>
    </div>
    <div class="p-3 text-xs text-zinc-400 leading-relaxed min-h-[52px]">{{ data.prompt || '点击左侧参数面板填写提示词，或从下方输入框开始。' }}</div>
    <div class="px-3 pb-2 flex gap-1.5">
      <span class="chip !cursor-default">{{ data.model || 'Seedream 5.5' }}</span>
      <span class="chip !cursor-default">{{ data.type }}</span>
    </div>
    <Handle type="target" :position="Position.Left" class="!bg-accent !w-2.5 !h-2.5" />
    <Handle type="source" :position="Position.Right" class="!bg-accent !w-2.5 !h-2.5" />
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { Handle, Position } from '@vue-flow/core'

const props = defineProps<{ data: Record<string, unknown>; selected?: boolean }>()
const kindIcon = computed(() => {
  const t = String(props.data.type ?? 'text')
  return t === 'image' ? '🖼️' : t === 'video' ? '🎬' : t === 'character' ? '🧑' : t === 'scene' ? '🏞️' : 'T'
})
</script>
