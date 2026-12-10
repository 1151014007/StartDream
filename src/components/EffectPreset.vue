<template>
  <!-- 效果预设弹窗（复测 2026-12-10 14:19–14:22，以本次为准）：
       宽约 793px、高约 490px，圆角约 20px，背景 #1e1e1e；标题“效果预设”约 18px，右上 X；
       顶部 3 个 Tab（图片态 相机/配色/风格，视频态 配色/风格/运镜），选中 Tab 下有白底线；
       主体为 4 列网格，每卡约 190×85px、圆角 12px，卡内为示例图+名称，字号约 13px；
       下方中央预览区约 320×180px，预览下方有“相机/镜头/焦距/光圈”四列小字（约 12px 灰字）。
       无全屏遮罩（背景页仍可见），点外关闭；缩略图初开为灰色骨架块。
       shadcn-vue 迁移：改用 Dialog（:overlay="false"，无遮罩；触发按钮由父级通过默认 slot 传入）。 -->
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <slot />
    </DialogTrigger>
    <DialogContent :overlay="false" :show-close-button="false" class="flex flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#191919] p-0 w-[793px] max-w-[94vw] sm:max-w-[94vw] h-[490px] max-h-[92vh]" @pointer-down-outside="open = false">
      <div class="flex items-center gap-2 px-5 pt-4 pb-3 shrink-0">
        <p class="text-[18px] leading-6 font-medium text-white mr-3">效果预设</p>
        <Tabs v-model="tab" class="contents">
          <TabsList variant="line" class="p-0">
            <TabsTrigger v-for="t in tabs" :key="t" :value="t" class="h-auto flex-none rounded-none border-b-2 px-3 pb-1.5 pt-0 text-[14px] data-[state=active]:!border-white data-[state=active]:!text-white data-[state=inactive]:!border-transparent data-[state=inactive]:!text-zinc-400 hover:!text-white">{{ t }}</TabsTrigger>
          </TabsList>
        </Tabs>
        <span class="flex-1" />
        <DialogClose as-child>
          <Button variant="ghost" size="icon-sm" class="text-zinc-400 hover:text-white"><X class="size-4" /></Button>
        </DialogClose>
      </div>
      <div class="flex-1 min-h-0 overflow-y-auto px-4">
        <div class="grid grid-cols-4 gap-2.5">
          <template v-if="thumbLoading">
            <Skeleton v-for="i in 8" :key="i" class="h-[85px] rounded-xl" />
          </template>
          <template v-else>
            <Button v-for="item in currentItems" :key="item.key" variant="ghost" class="relative h-[85px] w-full overflow-hidden rounded-xl border p-0 text-left"
              :class="isSelected(item) ? 'border-white' : 'border-white/10 hover:border-white/40'" @click="selectItem(item)">
              <span class="absolute inset-0" :style="{ background: item.gradient }" />
              <span class="absolute inset-x-0 bottom-0 px-2.5 py-1.5 text-[13px] leading-4 text-white font-medium" style="text-shadow: 0 1px 4px rgba(0,0,0,.7)">{{ item.label }}</span>
              <span v-if="isSelected(item)" class="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-black"><Check class="size-3" /></span>
            </Button>
          </template>
        </div>
      </div>
      <!-- 下方中央预览区约 320×180px，预览下方四列小字约 12px 灰字 -->
      <div class="shrink-0 px-5 pb-4 pt-2 flex flex-col items-center">
        <div class="w-[320px] h-[180px] rounded-xl overflow-hidden relative" :style="{ background: previewGradient }">
          <span class="absolute bottom-2 left-3 text-[12px] text-white/90">预览 · {{ previewLabel }}</span>
        </div>
        <div class="grid grid-cols-4 gap-2 w-[320px] mt-2 text-center">
          <div v-for="c in previewCols" :key="c.label">
            <p class="text-[12px] leading-4 text-zinc-500">{{ c.label }}</p>
            <p class="text-[12px] leading-4 text-zinc-300 truncate">{{ c.value }}</p>
          </div>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { PRESET_CAMERA, PRESET_COLORS, PRESET_MOVES, PRESET_STYLES } from '../mock/generate'
import { Check, X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

const props = withDefaults(defineProps<{ kind?: 'image' | 'video' }>(), { kind: 'image' })
const open = ref(false)
const tabs = props.kind === 'image' ? ['相机', '配色', '风格'] : ['配色', '风格', '运镜']
const tab = ref(tabs[0])
const selected = ref<{ camera: Record<string, string>; color: string; style: string; move: string }>({
  camera: { 相机: '自动', 镜头: '自动', 焦距: '自动', 光圈: '自动' },
  color: '', style: '', move: '',
})
const thumbLoading = ref(true)
onMounted(() => { setTimeout(() => { thumbLoading.value = false }, 800) })

// 预设示例图占位：深色纯色底（画布质感 pass 标准），不用彩色渐变
const GRADIENTS = ['#1a1a1e', '#1e1e1e', '#171717', '#1c1c1e', '#1a1c1a', '#1e1a1a', '#1a1a1c']
function gradFor(label: string) {
  let h = 0
  for (const c of label) h = (h * 31 + c.charCodeAt(0)) % 997
  return GRADIENTS[h % GRADIENTS.length]
}
interface PresetItem { key: string; label: string; gradient: string; group: string }
const currentItems = computed<PresetItem[]>(() => {
  if (tab.value === '相机') {
    // 相机页：相机/镜头/焦距/光圈 4 列的选项平铺为 4 列网格卡（复测：主体为 4 列网格，每卡 190×85）
    return PRESET_CAMERA.flatMap((col) => col.options.map((opt) => ({ key: `${col.label}:${opt}`, label: opt, gradient: gradFor(opt), group: col.label })))
  }
  if (tab.value === '配色') {
    return [{ key: '配色:创建配色', label: '创建配色', gradient: '#1a1a1e', group: '配色' },
      { key: '配色:空', label: '空', gradient: '#1a1a1e', group: '配色' },
      ...PRESET_COLORS.filter((x) => x !== '创建配色').map((c) => ({ key: `配色:${c}`, label: c, gradient: gradFor(c), group: '配色' }))]
  }
  if (tab.value === '风格') {
    return [{ key: '风格:空', label: '空', gradient: '#1a1a1e', group: '风格' },
      ...PRESET_STYLES.map((s) => ({ key: `风格:${s}`, label: s, gradient: gradFor(s), group: '风格' }))]
  }
  return PRESET_MOVES.map((m) => ({ key: `运镜:${m}`, label: m, gradient: gradFor(m), group: '运镜' }))
})
function isSelected(item: PresetItem) {
  if (item.group === '配色') return selected.value.color === item.label
  if (item.group === '风格') return selected.value.style === item.label
  if (item.group === '运镜') return selected.value.move === item.label
  return selected.value.camera[item.group] === item.label
}
function selectItem(item: PresetItem) {
  if (item.group === '配色') selected.value.color = item.label
  else if (item.group === '风格') selected.value.style = item.label
  else if (item.group === '运镜') selected.value.move = item.label
  else selected.value.camera[item.group] = item.label
}
const previewLabel = computed(() => {
  if (tab.value === '相机') return Object.values(selected.value.camera).join(' / ')
  if (tab.value === '配色') return selected.value.color || '未选配色'
  if (tab.value === '风格') return selected.value.style || '未选风格'
  return selected.value.move || '未选运镜'
})
const previewGradient = computed(() => {
  if (tab.value === '配色' && selected.value.color) return gradFor(selected.value.color)
  if (tab.value === '风格' && selected.value.style) return gradFor(selected.value.style)
  if (tab.value === '运镜' && selected.value.move) return gradFor(selected.value.move)
  return '#1a1a1e'
})
const previewCols = computed(() => {
  if (props.kind === 'video') {
    return [
      { label: '配色', value: selected.value.color || '—' },
      { label: '风格', value: selected.value.style || '—' },
      { label: '运镜', value: selected.value.move || '—' },
      { label: '相机', value: selected.value.camera['相机'] },
    ]
  }
  return (['相机', '镜头', '焦距', '光圈'] as const).map((label) => ({ label, value: selected.value.camera[label] }))
})
</script>
