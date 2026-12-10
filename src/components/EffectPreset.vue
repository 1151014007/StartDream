<template>
  <!-- 效果预设（创作页普查一/二）：居中大弹窗约 800×500px，页面其余部分变暗，右上角 ✕ 关闭。
       图片态页签 相机/配色/风格；视频态页签 配色/风格/运镜（无相机页）。
       预设缩略图初开为灰色骨架块（普查：加载慢，初开多为灰色骨架块），随后替换。 -->
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-panel !max-w-[800px] !w-[800px] !max-h-[500px] h-[500px] flex flex-col">
      <div class="flex items-center gap-2 px-5 py-3 border-b border-line shrink-0">
        <button v-for="t in tabs" :key="t" class="tab-btn" :class="tab === t ? 'tab-on' : ''" @click="tab = t">{{ t }}</button>
        <span class="flex-1" />
        <button class="text-zinc-400 hover:text-white text-xl leading-none" title="关闭" @click="$emit('close')">×</button>
      </div>
      <div class="flex-1 min-h-0 overflow-y-auto p-5">
        <!-- 相机页：图片态独有 -->
        <div v-if="tab === '相机'" class="grid grid-cols-4 gap-4">
          <div v-for="col in PRESET_CAMERA" :key="col.label">
            <p class="text-xs text-zinc-500 mb-2">{{ col.label }}</p>
            <div class="space-y-2">
              <button v-for="opt in col.options" :key="opt" class="w-full rounded-lg border px-2 py-2 text-left text-xs"
                :class="selected.camera[col.label] === opt ? 'border-white bg-white text-black font-medium' : 'border-line bg-ink-800 hover:border-zinc-500'"
                @click="selected.camera[col.label] = opt">
                <span v-if="thumbLoading" class="skeleton block h-8 w-full" />
                <span v-else>{{ opt }}</span>
              </button>
            </div>
          </div>
          <p class="col-span-4 text-xs text-zinc-500">相机页 4 列下方更多行未展开（普查漏点），未确认。</p>
        </div>
        <!-- 配色页 -->
        <div v-if="tab === '配色'">
          <div class="grid grid-cols-4 gap-2.5">
            <button class="rounded-xl border-2 border-dashed border-line h-16 flex items-center justify-center text-zinc-400 text-sm hover:border-accent hover:text-white">＋ 创建配色</button>
            <button class="rounded-xl border border-line h-16 text-xs text-zinc-500 bg-ink-800">空</button>
            <button v-for="c in PRESET_COLORS.filter((x) => x !== '创建配色')" :key="c" class="rounded-xl border px-2 py-2 text-left text-xs h-16"
              :class="selected.color === c ? 'border-white bg-white text-black font-medium' : 'border-line bg-ink-800 hover:border-zinc-500'"
              @click="selected.color = c">
              <span v-if="thumbLoading" class="skeleton block h-10 w-full" />
              <span v-else>{{ c }}</span>
            </button>
          </div>
        </div>
        <!-- 风格页：空＋10 项 = 11 格 -->
        <div v-if="tab === '风格'">
          <div class="grid grid-cols-4 gap-2.5">
            <button class="rounded-xl border border-line h-16 text-xs text-zinc-500 bg-ink-800">空</button>
            <button v-for="s in PRESET_STYLES" :key="s" class="rounded-xl border px-2 py-2 text-left text-xs h-16"
              :class="selected.style === s ? 'border-white bg-white text-black font-medium' : 'border-line bg-ink-800 hover:border-zinc-500'"
              @click="selected.style = s">
              <span v-if="thumbLoading" class="skeleton block h-10 w-full" />
              <span v-else>{{ s }}</span>
            </button>
          </div>
        </div>
        <!-- 运镜页：视频态独有，24 项（后 4 项在折叠下方，未读出） -->
        <div v-if="tab === '运镜'">
          <div class="grid grid-cols-4 gap-2.5">
            <button v-for="m in PRESET_MOVES" :key="m" class="rounded-xl border px-2 py-2 text-left text-xs h-16"
              :class="selected.move === m ? 'border-white bg-white text-black font-medium' : 'border-line bg-ink-800 hover:border-zinc-500'"
              @click="selected.move = m">
              <span v-if="thumbLoading" class="skeleton block h-10 w-full" />
              <span v-else>{{ m }}</span>
            </button>
          </div>
        </div>
      </div>
      <p class="px-5 pb-3 text-xs text-zinc-500 shrink-0">点选预设即应用（mock，未接后端）；缩略图为占位，初开骨架块为普查实测。</p>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { PRESET_CAMERA, PRESET_COLORS, PRESET_MOVES, PRESET_STYLES } from '../mock/generate'

const props = withDefaults(defineProps<{ kind?: 'image' | 'video' }>(), { kind: 'image' })
defineEmits<{ (e: 'close'): void }>()
const tabs = props.kind === 'image' ? ['相机', '配色', '风格'] : ['配色', '风格', '运镜']
const tab = ref(tabs[0])
const selected = ref<{ camera: Record<string, string>; color: string; style: string; move: string }>({
  camera: { 相机: '自动', 镜头: '自动', 焦距: '自动', 光圈: '自动' },
  color: '', style: '', move: '',
})
// 普查：预设缩略图加载慢，初开多为灰色骨架块；mock 用短暂骨架代替（官方加载时长未测出）
const thumbLoading = ref(true)
onMounted(() => { setTimeout(() => { thumbLoading.value = false }, 800) })
</script>
