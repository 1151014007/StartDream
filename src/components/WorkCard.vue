<template>
  <!-- 作品卡（首页 v2，按复测第 7 节 + 普查第 7/9 节 + 动效专项第 3 项）
       封面为本地通用图（public/covers）：有 cover 用 cover，否则按分类取通用封面；
       时长角标在封面右下角（黑色半透明药丸），
       标题另起一行在封面下方，与角标完全错开；下方浅灰小字作者名；
       点赞数未在当前视图确认，不显示。
       hover：卡本身无上浮/放大/阴影，只在右下角出半透明深色药丸“查看创作过程”
       （出现时时长角标淡出让位）；无画布的作品不出现该按钮。 -->
  <article class="rounded-2xl bg-[#191919] border border-white/10 overflow-hidden cursor-pointer group" @click="open">
    <div class="relative aspect-video bg-[#1b1b1d]">
      <img :src="cover" alt="" class="absolute inset-0 h-full w-full object-cover" />
      <span class="absolute inset-x-0 top-0 h-px bg-white/10" />
      <span class="absolute inset-0" :style="{ background: 'radial-gradient(90% 90% at 30% 15%, rgba(255,255,255,0.07), transparent 60%)' }" />
      <Badge v-if="work.badge" variant="secondary" class="absolute top-2 left-2 bg-black/60 text-white border-transparent text-[11px] px-1.5 py-0.5 h-auto">{{ work.badge }}</Badge>
      <span v-if="work.duration" class="absolute bottom-2 right-2 text-[11px] text-white bg-black/60 rounded px-1.5 py-0.5 transition-opacity group-hover:opacity-0">{{ work.duration }}</span>
      <Button v-if="work.hasCanvas !== false" variant="secondary" size="sm" class="absolute bottom-2 right-2 hidden group-hover:flex rounded-full bg-black/60 text-white text-xs px-3 py-1.5 border-transparent hover:bg-black/70 hover:text-white" @click.stop="openCanvasPreview">查看创作过程</Button>
    </div>
    <div class="px-3 pt-2.5">
      <p class="text-sm font-medium leading-snug text-white line-clamp-2 min-h-[2.5rem]">{{ work.title }}</p>
    </div>
    <div class="px-3 pb-2.5 pt-1.5 flex items-center gap-2 text-xs text-zinc-400">
      <Avatar class="size-5"><AvatarFallback class="bg-white/15 text-[10px] text-zinc-300">{{ displayAuthor.slice(0, 1) }}</AvatarFallback></Avatar>
      <span class="truncate flex-1">{{ displayAuthor }}</span>
    </div>
  </article>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { WorkItem } from '../types'
import { useUiStore } from '../stores/ui'
const props = defineProps<{ work: WorkItem }>()
const ui = useUiStore()
// 封面：有 cover 用 cover，否则按分类取本地通用封面（public/covers）。
// 各分类池按 id 哈希取模分配：池大小经实测哈希校验，首行（前 5 张）无重复，
// 深处复用时与首次出现至少错开一行、无相邻重复；短剧池 7 张、其余 6 张。
const COVERS_BY_CATEGORY: Record<string, string[]> = {
  '短剧漫剧': ['/covers/cover-portrait-street.jpg', '/covers/cover-street-neon.jpg', '/covers/cover-illustration-city.jpg', '/covers/cover-portrait-golden.jpg', '/covers/cover-street-portrait.jpg', '/covers/cover-landscape-lake.jpg', '/covers/cover-illustration.jpg'],
  '短片': ['/covers/cover-landscape-lake.jpg', '/covers/cover-portrait-golden.jpg', '/covers/cover-seaside.jpg', '/covers/cover-autumn.jpg', '/covers/cover-landscape-forest.jpg', '/covers/cover-food-noodles.jpg'],
  '广告': ['/covers/cover-product-burger.jpg', '/covers/cover-product-perfume.jpg', '/covers/cover-portrait-street.jpg', '/covers/cover-street-portrait.jpg', '/covers/cover-food-noodles.jpg', '/covers/cover-portrait-film.jpg'],
  '动画': ['/covers/cover-illustration.jpg', '/covers/cover-illustration-city.jpg', '/covers/cover-landscape-forest.jpg', '/covers/cover-autumn.jpg', '/covers/cover-street-neon.jpg', '/covers/cover-landscape-lake.jpg'],
  '音乐 MV': ['/covers/cover-portrait-film.jpg', '/covers/cover-portrait-street.jpg', '/covers/cover-street-neon.jpg', '/covers/cover-portrait-golden.jpg', '/covers/cover-street-portrait.jpg', '/covers/cover-landscape-lake.jpg'],
}
const cover = computed(() => {
  if (props.work.cover) return props.work.cover
  const list = COVERS_BY_CATEGORY[props.work.category] ?? ['/covers/cover-seaside.jpg']
  let h = 0
  for (const ch of props.work.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return list[h % list.length]
})
// 显示层去 emoji：mock 数据里的作者名带表情（如“我是狮子座🦁”），卡面只留文字
const displayAuthor = computed(() => props.work.author.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ''))
function open() { ui.openWork(props.work.id) }
function openCanvasPreview() {
  ui.openWork(props.work.id)
  ui.showReadonlyCanvas = true
}
</script>
