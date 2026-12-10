<template>
  <TooltipProvider>
  <!-- 音色库弹窗（复测 2026-12-10 14:19–14:22，以本次为准）：
       宽约 702px、高约 355px，圆角约 16px，背景 #1e1e1e；标题“音色库”约 18px；
       Tab“全部音色/我的音色/收藏”约 14px；下方 4 个筛选下拉（全部类型/全部性别/全部年龄/全部语言），每约 165×36px、圆角 8px；
       网格 4 列，行高约 44px，每项为 24px 圆形播放按钮+音色名约 14px 白字；首格为“创建音色”（+ 号圆圈）；右侧有细滚动条。
       注意：上次记筛选为性别/年龄/语言/声音特点是错的，按本次改。向上弹出，无全屏遮罩。
       shadcn-vue 迁移：改用 Popover（side="top"，触发按钮由父级通过默认 slot 传入），筛选改 DropdownMenu。 -->
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <slot />
    </PopoverTrigger>
    <PopoverContent side="top" align="center" :side-offset="8" class="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#191919] p-0 w-[702px] max-w-[92vw] h-[355px]">
      <div class="flex items-center gap-1 px-4 pt-3 pb-2 shrink-0">
        <p class="text-[18px] leading-6 font-medium text-white mr-3">音色库</p>
        <Tabs v-model="voiceTab" class="contents">
          <TabsList class="h-auto gap-1 bg-transparent p-0">
            <TabsTrigger v-for="t in ['全部音色', '我的音色', '收藏']" :key="t" :value="t" class="h-auto flex-none rounded-full px-3 py-1.5 text-[14px] data-[state=active]:!bg-white data-[state=active]:!text-black">{{ t }}</TabsTrigger>
          </TabsList>
        </Tabs>
        <span class="flex-1" />
        <Button variant="ghost" size="icon-sm" class="text-zinc-400 hover:text-white" @click="open = false"><X class="size-4" /></Button>
      </div>
      <div class="flex items-center gap-2 px-4 pb-2.5 shrink-0">
        <DropdownMenu v-for="f in filters" :key="f.key">
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" class="w-[165px] h-9 rounded-lg bg-white/5 px-3 justify-between text-[13px] text-zinc-300 hover:bg-white/10 hover:text-white">{{ f.selected }}<ChevronDown class="size-3.5 text-zinc-500" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" class="w-[165px] rounded-xl border border-white/10 bg-[#2a2a2a] py-1">
            <DropdownMenuItem v-for="opt in f.options" :key="opt" class="px-3 py-2 text-[13px]" :class="f.selected === opt ? 'text-white font-medium' : 'text-zinc-300'" @click="f.selected = opt">{{ opt }}<Check v-if="f.selected === opt" class="size-3.5" /></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ScrollArea class="flex-1 min-h-0 px-4 pb-3">
        <p v-if="voiceTab !== '全部音色'" class="text-sm text-zinc-500 py-10 text-center">暂无内容</p>
        <div v-else class="grid grid-cols-4 gap-x-2 gap-y-1">
          <Button variant="ghost" class="h-11 rounded-lg justify-start gap-2 px-1 text-zinc-300 hover:bg-white/5" @click="ui.showToast('创建音色')">
            <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-zinc-500"><Plus class="size-3.5" /></span>
            <span class="text-[14px]">创建音色</span>
          </Button>
          <div v-for="v in VOICE_NAMES" :key="v" class="h-11 rounded-lg flex items-center gap-2 px-1 hover:bg-white/5">
            <Tooltip>
              <TooltipTrigger as-child>
                <Button variant="ghost" size="icon-xs" class="h-6 w-6 shrink-0 rounded-full bg-white/10 text-white hover:bg-white/20" @click="playing = playing === v ? '' : v"><Pause v-if="playing === v" class="size-3" /><Play v-else class="size-3" /></Button>
              </TooltipTrigger>
              <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">试听 {{ v }}</TooltipContent>
            </Tooltip>
            <Button variant="ghost" class="h-auto min-w-0 flex-1 justify-start truncate px-0 py-0 text-left text-[14px] text-white hover:bg-transparent hover:text-white" :title="v" @click="pick(v)">{{ v }}</Button>
            <Tooltip>
              <TooltipTrigger as-child>
                <Button variant="ghost" size="icon-xs" class="shrink-0 text-zinc-400 hover:text-white" @click="toggleFav(v)"><Star class="size-4" :class="fav.has(v) ? 'fill-current text-white' : ''" /></Button>
              </TooltipTrigger>
              <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">{{ fav.has(v) ? '取消收藏' : '收藏' }}</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </ScrollArea>
    </PopoverContent>
  </Popover>
  </TooltipProvider>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { VOICE_NAMES } from '../mock/generate'
import { useUiStore } from '../stores/ui'
import { Check, ChevronDown, Pause, Play, Plus, Star, X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const emit = defineEmits<{ (e: 'pick', name: string): void }>()
const ui = useUiStore()
const open = ref(false)
const voiceTab = ref('全部音色')
const playing = ref('')
const fav = ref(new Set<string>())
// 复测：筛选为 全部类型/全部性别/全部年龄/全部语言；各下拉的选项未读全，这里只放“全部”一项，不编造选项
const filters = ref([
  { key: 'type', selected: '全部类型', options: ['全部类型'] },
  { key: 'gender', selected: '全部性别', options: ['全部性别'] },
  { key: 'age', selected: '全部年龄', options: ['全部年龄'] },
  { key: 'language', selected: '全部语言', options: ['全部语言'] },
])
function pick(name: string) { open.value = false; emit('pick', name) }
function toggleFav(v: string) {
  const next = new Set(fav.value)
  if (next.has(v)) next.delete(v); else next.add(v)
  fav.value = next
}
</script>
