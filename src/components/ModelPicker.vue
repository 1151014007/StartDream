<template>
  <!-- 调研·普查第 4.5 节：模型下拉。推荐 8 个在最前，然后是分组。
       切换模型时父级会弹“部分参数不受支持，已恢复此模型上次设置”（见 GenerateInput）。 -->
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-panel !max-w-2xl">
      <div class="flex items-center justify-between px-5 py-4 border-b border-line">
        <h3 class="font-semibold">选择模型</h3>
        <button class="text-zinc-400 hover:text-white text-xl leading-none" @click="$emit('close')">×</button>
      </div>
      <div class="p-5 space-y-5">
        <div v-for="group in orderedGroups" :key="group">
          <p class="text-xs text-zinc-500 mb-2">{{ group }}（{{ models.filter((m) => m.group === group).length }}个）</p>
          <div class="grid sm:grid-cols-2 gap-2.5">
            <button v-for="m in models.filter((x) => x.group === group)" :key="m.id"
              class="text-left rounded-xl border p-3"
              :class="m.id === selected ? 'border-accent bg-accent/10' : 'border-line bg-ink-800 hover:border-zinc-500'"
              @click="$emit('pick', m.id)">
              <span class="flex items-center gap-2 text-sm font-medium">{{ m.name }}<span v-if="m.tag" class="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-zinc-300">{{ m.tag }}</span></span>
              <span class="block mt-1 text-xs text-zinc-400 leading-relaxed">{{ m.desc }}</span>
            </button>
          </div>
        </div>
        <!-- 未确认：模型搜索框、置顶按钮未验证（普查漏点自查第 3 条），不做 -->
        <p class="text-xs text-zinc-500">模型搜索、置顶按钮未确认（mock 占位，未做）。</p>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { AUDIO_MODELS, IMAGE_MODELS, VIDEO_MODELS } from '../mock/data'

const props = defineProps<{ kind: 'image' | 'video' | 'audio'; selected: string }>()
defineEmits<{ (e: 'close'): void; (e: 'pick', id: string): void }>()
const models = computed(() => props.kind === 'image' ? IMAGE_MODELS : props.kind === 'video' ? VIDEO_MODELS : AUDIO_MODELS)
const orderedGroups = computed(() => {
  const order = ['推荐', '即梦 Seedream', '图片模型', '美学模型', '图片编辑', 'Seedance', '视频复刻', 'HappyWan', '音频模型']
  const present = [...new Set(models.value.map((m) => m.group))]
  return present.sort((a, b) => {
    const ia = order.indexOf(a); const ib = order.indexOf(b)
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })
})
</script>
