<template>
  <article class="card group" @click="open">
    <div class="relative aspect-[4/3] flex items-end p-3" :style="{ background: work.gradient }">
      <span class="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
      <span v-if="work.duration" class="absolute top-2 right-2 text-[11px] px-1.5 py-0.5 rounded bg-black/60">{{ work.duration }}</span>
      <span v-if="work.badge" class="absolute top-2 left-2 text-[11px] px-1.5 py-0.5 rounded bg-black/60">{{ work.badge }}</span>
      <span class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><span class="w-11 h-11 rounded-full bg-white/90 text-black flex items-center justify-center text-lg">▶</span></span>
      <span class="relative text-sm font-medium leading-snug drop-shadow">{{ work.title }}</span>
    </div>
    <div class="px-3 py-2.5 flex items-center gap-2 text-xs text-zinc-400">
      <span class="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px] shrink-0">{{ work.author.slice(0, 1) }}</span>
      <span class="truncate flex-1">{{ work.author }}</span>
      <span>♥ {{ work.likes }}</span>
    </div>
  </article>
</template>
<script setup lang="ts">
import type { WorkItem } from '../types'
import { useUiStore } from '../stores/ui'
const props = defineProps<{ work: WorkItem }>()
const ui = useUiStore()
function open() { ui.openWork(props.work.id) }
</script>
