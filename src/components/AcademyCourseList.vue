<template>
  <div class="mx-auto max-w-[1660px] px-6 py-8">
    <!-- 官方列表结构：无大标题、无副标题、无搜索框、无分类 Tabs -->
    <div class="grid grid-cols-4 gap-4">
      <div v-for="c in courses" :key="c.title" class="group cursor-pointer" @click="openDetail(c)">
        <div class="relative aspect-video overflow-hidden rounded-xl bg-[#1a1a1e]">
          <img :src="c.cover" :alt="c.title" class="absolute inset-0 h-full w-full object-cover" />
          <span v-if="c.paid" class="absolute top-2 right-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">付费</span>
          <span class="absolute inset-0 flex items-center justify-center bg-black/40 text-base font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">查看教程</span>
          <span class="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
            <List class="size-3.5" :stroke-width="2" />共{{ c.chapters.length }}集
          </span>
        </div>
        <h3 class="mt-2.5 truncate text-[15px] font-medium text-white">{{ c.title }}</h3>
        <div class="mt-1.5 flex items-center gap-1.5">
          <span class="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[10px] font-medium text-white" :style="{ background: c.avatarColor }">{{ c.author.slice(0, 1) }}</span>
          <span class="truncate text-xs text-zinc-500">{{ c.author }}</span>
        </div>
      </div>
    </div>

    <!-- 详情页：全屏黑色弹窗（标题“即梦课堂”，左上角“返回课程列表”关闭） -->
    <Dialog :open="detail !== null" @update:open="(v) => { if (!v) detail = null }">
      <DialogContent class="flex h-screen max-h-screen w-screen max-w-none flex-col gap-0 rounded-none border-0 bg-black p-0 sm:max-w-none [&>button]:hidden">
        <DialogHeader class="sr-only">
          <DialogTitle>{{ detail?.title }}</DialogTitle>
          <DialogDescription>{{ detail?.intro }}</DialogDescription>
        </DialogHeader>
        <div class="flex h-14 shrink-0 items-center gap-4 border-b border-white/10 px-5">
          <Button variant="ghost" size="sm" class="rounded-full" @click="detail = null">
            <ArrowLeft class="size-4" :stroke-width="1.75" />
            返回课程列表
          </Button>
          <span class="text-lg font-bold text-white">即梦课堂</span>
        </div>
        <div v-if="detail" class="flex min-h-0 flex-1">
          <!-- 左侧播放区：按当前课时取对应片段，不同课时播不同片段 -->
          <div class="flex min-w-0 flex-1 items-center justify-center bg-black">
            <video v-if="currentVideo" :key="detail.title + chapterIdx" :src="currentVideo" controls autoplay class="h-full w-full object-contain" />
            <img v-else :src="detail.cover" :alt="detail.title" class="max-h-full max-w-full object-contain" />
          </div>
          <!-- 右侧边栏 330px -->
          <div class="w-[330px] shrink-0 space-y-6 overflow-y-auto border-l border-white/10 bg-black p-5">
            <div class="flex items-start gap-2">
              <h2 class="min-w-0 flex-1 truncate text-xl font-semibold text-white">{{ detail.title }}</h2>
              <Button variant="ghost" size="icon" class="h-8 w-8 shrink-0 rounded-full" @click="ui.showToast('更多功能即将上线')">
                <MoreHorizontal class="size-4" :stroke-width="1.75" />
              </Button>
            </div>
            <div class="flex items-center gap-2.5">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white" :style="{ background: detail.avatarColor }">{{ detail.author.slice(0, 1) }}</span>
              <span class="min-w-0 flex-1 cursor-pointer truncate text-sm text-white hover:underline">{{ detail.author }}</span>
              <Button size="sm" class="h-7 rounded-full px-3 text-xs" :variant="followed ? 'ghost' : 'secondary'" @click="followed = !followed">{{ followed ? '已关注' : '关注' }}</Button>
            </div>
            <div class="flex items-center gap-4 text-sm text-zinc-400">
              <span>播放 {{ detail.views }}</span>
              <button class="flex items-center gap-1.5 hover:text-white" :class="liked ? 'text-white' : ''" @click="toggleLike">
                <ThumbsUp class="size-4" :stroke-width="1.75" />
                <span>{{ detail.likes + (liked ? 1 : 0) }}</span>
              </button>
            </div>
            <div>
              <h3 class="text-sm font-semibold text-white">课程介绍</h3>
              <p class="mt-2 text-sm leading-relaxed text-zinc-400 line-clamp-3">{{ detail.intro }}</p>
            </div>
            <div>
              <h3 class="text-sm font-semibold text-white">课程学习</h3>
              <div class="mt-2 space-y-1">
                <button
                  v-for="(ch, i) in detail.chapters" :key="ch.title"
                  class="flex w-full gap-3 rounded-xl p-2 text-left hover:bg-white/5"
                  :class="i === chapterIdx ? 'bg-white/10' : ''"
                  @click="chapterIdx = i"
                >
                  <span class="relative h-[52px] w-[82px] shrink-0 overflow-hidden rounded-md bg-[#1a1a1e]">
                    <img :src="detail.cover" :alt="ch.title" class="absolute inset-0 h-full w-full object-cover" />
                    <span class="absolute bottom-1 right-1 rounded bg-black/70 px-1 py-px text-[10px] text-white">{{ ch.duration }}</span>
                    <span v-if="i === chapterIdx" class="absolute inset-0 flex items-center justify-center bg-black/40">
                      <Play class="size-4 text-white" />
                    </span>
                  </span>
                  <span class="min-w-0 flex-1 self-center text-sm leading-snug text-white line-clamp-2">第{{ i + 1 }}章 {{ ch.title }}</span>
                </button>
              </div>
            </div>
            <div>
              <h3 class="text-sm font-semibold text-white">其他课程推荐</h3>
              <div class="mt-2 space-y-1">
                <button
                  v-for="o in others" :key="o.title"
                  class="flex w-full gap-3 rounded-xl p-1.5 text-left hover:bg-white/5"
                  @click="openDetail(o)"
                >
                  <span class="relative h-[52px] w-[82px] shrink-0 overflow-hidden rounded-md bg-[#1a1a1e]">
                    <img :src="o.cover" :alt="o.title" class="absolute inset-0 h-full w-full object-cover" />
                  </span>
                  <span class="min-w-0 flex-1 self-center">
                    <span class="block text-sm leading-snug text-white line-clamp-2">{{ o.title }}</span>
                    <span class="mt-1 block text-xs text-zinc-500">{{ o.author }}</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowLeft, List, MoreHorizontal, Play, ThumbsUp } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useUiStore } from '@/stores/ui'
import { COURSES, type Course } from '@/mock/academy'

// 课堂列表唯一实现：探索页“即梦课堂”Tab 与课堂页共用本组件。
// 官方对照（2026-12-10，探索页课堂分类）：列表无大标题/副标题/搜索框；
// 4 列网格，卡片 = 静态图片封面 + 单行标题 + 作者行；无时长/难度/课时/播放量/
// “开始学习”按钮；唯一角标是付费课右上角深色“付费”；悬停中央“查看教程”，
// 右下角“≡ 共N集”。详情为全屏黑色弹窗，右侧边栏 330px。
const ui = useUiStore()
const courses = COURSES
const detail = ref<Course | null>(null)
const chapterIdx = ref(0)
const liked = ref(false)
const followed = ref(false)
const others = computed(() => (detail.value ? courses.filter((c) => c.title !== detail.value!.title).slice(0, 4) : []))
// 当前课时的视频片段；无视频的课返回空，详情区显示封面图
const currentVideo = computed(() => detail.value?.chapters[chapterIdx.value]?.video ?? null)
function openDetail(c: Course) {
  detail.value = c
  chapterIdx.value = 0
  liked.value = false
  followed.value = false
}
function toggleLike() { liked.value = !liked.value }
</script>
