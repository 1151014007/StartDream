<template>
  <div class="max-w-6xl mx-auto px-6 py-10">
    <h1 class="text-center text-[28px] font-semibold">AI工具</h1>
    <p class="text-center text-sm text-zinc-400 mt-2">探索即梦全部AI工具，让创作更简单</p>
    <div class="max-w-xl mx-auto mt-6"><input v-model="keyword" class="w-full rounded-full border border-line bg-ink-800 px-4 py-2.5 text-sm outline-none focus:border-accent focus-glow" placeholder="搜索工具名称" /></div>
    <div class="flex gap-1.5 mt-6 overflow-x-auto pb-1">
      <button v-for="c in ['全部', '精选', '视频', '图片', '音频', '营销', '设计', '3D']" :key="c" class="tab-btn" :class="cat === c ? 'tab-on' : ''" @click="cat = c">{{ c }}</button>
    </div>
    <div v-for="g in visibleGroups" :key="g.name" class="mt-8">
      <h2 class="font-semibold mb-3">{{ g.name }}</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div v-for="t in g.tools" :key="t" class="card !cursor-default p-4">
          <p class="font-medium text-sm">{{ t }}</p>
          <p class="text-xs text-zinc-500 mt-1 leading-relaxed">{{ toolDesc(t) }}</p>
          <button class="btn-ghost w-full mt-3 !py-1.5" @click="useTool(t)">立即使用</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { TOOL_GROUPS } from '../mock/data'

const router = useRouter()
const keyword = ref('')
const cat = ref('全部')
const visibleGroups = computed(() => {
  let groups = cat.value === '全部' ? TOOL_GROUPS : TOOL_GROUPS.filter((g) => g.name === cat.value || (cat.value === '设计' && g.name === '镜头 / 其他') || (cat.value === '3D' && g.name === '镜头 / 其他'))
  if (keyword.value.trim()) groups = groups.map((g) => ({ ...g, tools: g.tools.filter((t) => t.includes(keyword.value)) })).filter((g) => g.tools.length > 0)
  return groups
})
function toolDesc(t: string) {
  if (t.includes('视频')) return '视频生成与处理'
  if (t.includes('图片')) return '图片生成与编辑'
  if (t.includes('音频') || t.includes('配音')) return '音频生成与处理'
  return 'AI 创作工具'
}
function useTool(t: string) {
  if (t === '动效工作室') router.push('/motion-studio')
  else if (['商品套图', '社媒营销', '创意广告', '营销海报', '产品演示'].includes(t)) router.push('/marketing-studio')
  else if (t.includes('视频') || t === '数字人') router.push('/generate?type=video')
  else if (t.includes('音频') || t.includes('配音') || t === '音色库') router.push('/generate?type=audio')
  else router.push('/generate?type=image')
}
</script>
