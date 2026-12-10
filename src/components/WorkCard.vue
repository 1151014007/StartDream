<template>
  <!-- 作品卡（首页 v2，按复测第 7 节 + 普查第 7/9 节 + 动效专项第 3 项）
       封面 16:9，左下角白色时长角标，下方 16px 白字标题、浅灰小字作者名；
       点赞数未在当前视图确认，不显示。
       hover：卡本身无上浮/放大/阴影，只在右下角出半透明深色药丸“查看创作过程”；
       无画布的作品不出现该按钮。 -->
  <article class="card group" @click="open">
    <div class="relative aspect-video flex items-end p-3" :style="{ background: work.gradient }">
      <span class="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
      <span v-if="work.duration" class="absolute bottom-2 left-2 text-[11px] text-white drop-shadow">{{ work.duration }}</span>
      <span v-if="work.badge" class="absolute top-2 left-2 text-[11px] px-1.5 py-0.5 rounded bg-black/60">{{ work.badge }}</span>
      <button v-if="work.hasCanvas !== false" class="absolute bottom-2 right-2 hidden group-hover:flex items-center rounded-full bg-black/60 text-white text-xs px-3 py-1.5" @click.stop="openCanvasPreview">查看创作过程</button>
      <span class="relative text-base font-medium leading-snug drop-shadow">{{ work.title }}</span>
    </div>
    <div class="px-3 py-2.5 flex items-center gap-2 text-xs text-zinc-400">
      <span class="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px] shrink-0">{{ work.author.slice(0, 1) }}</span>
      <span class="truncate flex-1">{{ work.author }}</span>
    </div>
  </article>
</template>
<script setup lang="ts">
import type { WorkItem } from '../types'
import { useUiStore } from '../stores/ui'
const props = defineProps<{ work: WorkItem }>()
const ui = useUiStore()
function open() { ui.openWork(props.work.id) }
function openCanvasPreview() {
  ui.openWork(props.work.id)
  ui.showReadonlyCanvas = true
}
</script>
