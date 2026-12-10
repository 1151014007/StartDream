<template>
  <!-- 模型弹窗（复测 2026-12-10 14:19–14:22，以本次为准）：
       图片态宽约 400px、高约 495px，视频态宽约 375px、高约 510px；向上弹出，圆角约 16px，背景约 #1e1e1e，无全屏遮罩。
       标题“模型”约 16px 白字，搜索框约 368×36px、圆角 8px、占位“搜索模型”；
       列表行高约 62px，每行左为约 40px 圆角模型图标、名称约 14px 白字、副文案约 12px 灰字，右侧为“新”小标或对勾；
       选中行底色约 #2a2a2a；底部有“切换模型后将清空已选参考内容和效果预设”提示行；视频态底部有蓝色 VIP 提示条。
       注意：上次记 500×700px 是错的，按本次 400×495px 改；分组在弹窗内纵向展开（弹窗只有 400px 宽，放不下右侧飞出子面板）。
       shadcn-vue 迁移：改用 Popover（side="top"，无遮罩、点外关闭），触发按钮由父级通过默认 slot 传入。 -->
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <slot />
    </PopoverTrigger>
    <PopoverContent side="top" align="start" :side-offset="8" class="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#191919] p-0" :class="kind === 'video' ? 'w-[375px] h-[510px]' : 'w-[400px] h-[495px]'">
      <div class="px-4 pt-3 pb-2 shrink-0">
        <p class="text-[16px] leading-6 font-medium text-white">模型</p>
        <div class="mt-2 flex items-center gap-2">
          <Input v-model="query" class="h-9 rounded-lg bg-white/5 border-0 px-3 text-sm placeholder:text-zinc-500" placeholder="搜索模型" />
        </div>
      </div>
      <ScrollArea class="flex-1 min-h-0 px-2 pb-2">
        <template v-if="!query">
          <p class="text-xs text-zinc-500 px-2 pt-1 pb-1">推荐模型</p>
          <Button v-for="m in recommended" :key="m.id" variant="ghost" class="h-[62px] w-full justify-start gap-3 rounded-xl px-2 text-left"
            :class="m.id === selected ? 'bg-[#2a2a2a] hover:bg-[#2a2a2a]' : 'hover:bg-white/5'" @click="pick(m.id)">
            <Avatar class="h-10 w-10 rounded-lg"><AvatarFallback class="rounded-lg text-sm font-semibold text-white" :style="{ background: iconGradient(m.id) }">{{ m.name.slice(0, 1) }}</AvatarFallback></Avatar>
            <span class="flex-1 min-w-0">
              <span class="block text-[14px] leading-5 text-white truncate">{{ m.name }}<Badge v-if="m.tag === 'New'" class="ml-1.5 bg-blue-500/90 text-white text-[10px] px-1 py-0">新</Badge><span v-else-if="m.tag" class="ml-1.5 text-[10px] text-zinc-400 align-middle">{{ m.tag }}</span><Sparkles v-if="m.badge" class="ml-1 inline size-3.5 align-middle text-[#3b82f6]" /></span>
              <span class="block text-[12px] leading-4 text-zinc-500 truncate">{{ m.desc }}<span v-if="m.range"> · {{ m.range }}</span></span>
            </span>
            <Check v-if="m.id === selected" class="size-4 shrink-0 text-white" />
            <Button v-else variant="ghost" size="xs" class="shrink-0 rounded-full bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white text-[11px]" @click.stop="pin(m)">置顶</Button>
          </Button>
          <div v-for="g in groups" :key="g.name" class="mt-1">
            <Button variant="ghost" class="w-full justify-between px-2 py-2 text-[13px] text-zinc-300 hover:text-white h-auto" @click="openGroup = openGroup === g.name ? null : g.name">
              <span>{{ g.name }}（{{ g.models.length }}）</span><ChevronDown v-if="openGroup === g.name" class="size-4 text-zinc-500" /><ChevronRight v-else class="size-4 text-zinc-500" />
            </Button>
            <template v-if="openGroup === g.name">
              <Button v-for="m in g.models" :key="m.id" variant="ghost" class="h-[62px] w-full justify-start gap-3 rounded-xl px-2 text-left"
                :class="m.id === selected ? 'bg-[#2a2a2a] hover:bg-[#2a2a2a]' : 'hover:bg-white/5'" @click="pick(m.id)">
                <Avatar class="h-10 w-10 rounded-lg"><AvatarFallback class="rounded-lg text-sm font-semibold text-white" :style="{ background: iconGradient(m.id) }">{{ m.name.slice(0, 1) }}</AvatarFallback></Avatar>
                <span class="flex-1 min-w-0">
                  <span class="block text-[14px] leading-5 text-white truncate">{{ m.name }}<Badge v-if="m.tag === 'New'" class="ml-1.5 bg-blue-500/90 text-white text-[10px] px-1 py-0">新</Badge><span v-else-if="m.tag" class="ml-1.5 text-[10px] text-zinc-400 align-middle">{{ m.tag }}</span><Sparkles v-if="m.badge" class="ml-1 inline size-3.5 align-middle text-[#3b82f6]" /></span>
                  <span class="block text-[12px] leading-4 text-zinc-500 truncate">{{ m.desc }}<span v-if="m.range"> · {{ m.range }}</span></span>
                </span>
                <Check v-if="m.id === selected" class="size-4 shrink-0 text-white" />
                <Button v-else variant="ghost" size="xs" class="shrink-0 rounded-full bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white text-[11px]" @click.stop="pin(m)">置顶</Button>
              </Button>
            </template>
          </div>
        </template>
        <template v-else>
          <p class="text-xs text-zinc-500 px-2 pt-1 pb-1">搜索结果</p>
          <Button v-for="m in searchResults" :key="m.id" variant="ghost" class="h-[62px] w-full justify-start gap-3 rounded-xl px-2 text-left"
            :class="m.id === selected ? 'bg-[#2a2a2a] hover:bg-[#2a2a2a]' : 'hover:bg-white/5'" @click="pick(m.id)">
            <Avatar class="h-10 w-10 rounded-lg"><AvatarFallback class="rounded-lg text-sm font-semibold text-white" :style="{ background: iconGradient(m.id) }">{{ m.name.slice(0, 1) }}</AvatarFallback></Avatar>
            <span class="flex-1 min-w-0">
              <span class="block text-[14px] leading-5 text-white truncate">{{ m.name }}</span>
              <span class="block text-[12px] leading-4 text-zinc-500 truncate">{{ m.desc }}<span v-if="m.range"> · {{ m.range }}</span></span>
            </span>
            <Check v-if="m.id === selected" class="size-4 shrink-0 text-white" />
          </Button>
          <p v-if="searchResults.length === 0" class="text-sm text-zinc-500 py-6 text-center">没有找到相关模型</p>
        </template>
      </ScrollArea>
      <Separator class="shrink-0 bg-white/5" />
      <div class="shrink-0 px-4 py-2.5">
        <p v-if="kind === 'video'" class="text-[12px] leading-5 text-[#3b82f6]">会员专属模型需开通会员后使用</p>
        <p class="text-[12px] leading-5 text-zinc-500">切换模型后将清空已选参考内容和效果预设</p>
      </div>
    </PopoverContent>
  </Popover>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { GEN_AUDIO_MODELS, GEN_AUDIO_RECOMMENDED, GEN_IMAGE_MODELS, GEN_IMAGE_RECOMMENDED, GEN_VIDEO_MODELS, GEN_VIDEO_RECOMMENDED } from '../mock/generate'
import { useUiStore } from '../stores/ui'
import type { ModelOption } from '../types'
import { Check, ChevronDown, ChevronRight, Sparkles } from 'lucide-vue-next'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

const props = defineProps<{ kind: 'image' | 'video' | 'audio'; selected: string }>()
const emit = defineEmits<{ (e: 'pick', id: string): void }>()
const ui = useUiStore()
const open = ref(false)
const query = ref('')
const openGroup = ref<string | null>(null)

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
const searchResults = computed(() => {
  const q = query.value.trim()
  if (!q) return []
  return allModels.value.filter((m) => m.name.includes(q) || m.desc.includes(q))
})
const GRADIENTS = ['#1a1a1e', '#1e1e1e', '#171717', '#1c1c1e', '#1a1c1a', '#1e1a1a']
function iconGradient(id: string) {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return GRADIENTS[h % GRADIENTS.length]
}
function pick(id: string) { open.value = false; emit('pick', id) }
function pin(m: ModelOption) {
  // 复测只确认每项带“置顶”按钮，置顶后的行为未验证；这里只给提示，不改列表
  ui.showToast(`已置顶 ${m.name}`)
}
</script>
