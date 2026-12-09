<template>
  <div class="max-w-5xl mx-auto px-6 pt-10 pb-40">
    <h1 class="text-center text-[28px] font-semibold">你好，想创作什么？</h1>
    <div class="grid sm:grid-cols-3 gap-3 mt-8">
      <div v-for="r in recCards" :key="r.title" class="card !cursor-default">
        <div class="h-28 flex items-end p-4" :style="{ background: r.gradient }"><span class="font-semibold drop-shadow">{{ r.title }}</span></div>
        <div class="p-3 flex items-center justify-between"><span class="text-xs text-zinc-400">{{ r.desc }}</span><button class="btn-primary !py-1.5 !px-3.5" @click="toast('试一试：已填入示例提示词（mock）')">试一试</button></div>
      </div>
    </div>
    <p class="text-center text-xs text-zinc-500 mt-10">当前创作类型：{{ typeLabel }} · 模型弹窗、参数与价格见下方悬浮生成面板</p>
  </div>
  <!-- 底部居中悬浮生成面板 -->
  <div class="fixed bottom-5 left-1/2 -translate-x-1/2 w-[min(860px,92vw)] z-30 ml-[120px] max-md:ml-0">
    <GenerateInput :kind="kind" />
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GenerateInput from '../components/GenerateInput.vue'
import { GRADIENTS } from '../mock/data'

const route = useRoute()
const router = useRouter()
const kind = ref<'image' | 'video' | 'audio'>('image')
const typeLabel = computed(() => kind.value === 'image' ? '图片生成 · Seedream 5.5' : kind.value === 'video' ? '视频生成 · Seedance 2.0 mini' : '音频生成 · Seed Audio 1.5')
const recCards = computed(() =>
  kind.value === 'image'
    ? [{ title: '质感人像摄影', desc: 'Seedream 5.5', gradient: GRADIENTS[0] }, { title: '设计感产品海报', desc: 'Seedream 5.5', gradient: GRADIENTS[5] }, { title: '自然风光排版', desc: 'Seedream 5.5', gradient: GRADIENTS[3] }]
    : kind.value === 'video'
    ? [{ title: '日系青春短片', desc: 'Seedance 2.0 mini', gradient: GRADIENTS[1] }, { title: '国风武侠短片', desc: 'Seedance 2.0 mini', gradient: GRADIENTS[2] }, { title: '赛博朋克都市', desc: 'Seedance 2.0 mini', gradient: GRADIENTS[9] }]
    : [{ title: '全能配音', desc: 'Seed Audio 1.5', gradient: GRADIENTS[7] }, { title: '视频翻译', desc: 'Seed Audio 1.5', gradient: GRADIENTS[4] }, { title: '音频分离', desc: 'Seed Audio 1.5', gradient: GRADIENTS[6] }])

function syncFromRoute() {
  const t = String(route.query.type ?? 'image')
  kind.value = t === 'video' ? 'video' : t === 'audio' ? 'audio' : 'image'
}
function onTypeEvent(e: Event) {
  const t = (e as CustomEvent<string>).detail
  router.push(`/generate?type=${t}`)
}
function toast(msg: string) { alert(msg) }
onMounted(() => { syncFromRoute(); window.addEventListener('stardream:generate-type', onTypeEvent) })
onUnmounted(() => window.removeEventListener('stardream:generate-type', onTypeEvent))
</script>
