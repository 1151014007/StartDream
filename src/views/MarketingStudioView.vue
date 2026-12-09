<template>
  <div class="max-w-6xl mx-auto px-6 py-10">
    <h1 class="text-center text-[28px] font-semibold">营销工作室</h1>
    <p class="text-center text-sm text-zinc-400 mt-2">AI驱动营销创意，让每一份投入都有回报</p>

    <!-- 顶部轮播 1/5 -->
    <div class="relative mt-8 rounded-2xl overflow-hidden border border-line h-52 flex items-end p-5" :style="{ background: GRADIENTS[banner % GRADIENTS.length] }">
      <div><p class="text-xs text-white/80">1/5</p><h2 class="text-2xl font-semibold mt-1">{{ banners[banner] }}</h2><p class="text-sm text-white/80 mt-1">AI 一键生成营销素材（占位横幅）</p></div>
      <div class="absolute right-4 bottom-4 flex gap-2">
        <button class="w-9 h-9 rounded-full bg-black/50 hover:bg-black/70" @click="banner = (banner + 4) % 5">‹</button>
        <button class="w-9 h-9 rounded-full bg-black/50 hover:bg-black/70" @click="banner = (banner + 1) % 5">›</button>
      </div>
    </div>

    <!-- 工具区 -->
    <div class="flex gap-2.5 overflow-x-auto mt-6 pb-1">
      <button v-for="t in tools" :key="t" class="chip !px-4 !py-2 shrink-0" @click="toast(t + '（mock，待接后端）')">{{ t }}</button>
    </div>
    <div class="flex gap-1.5 mt-5">
      <button v-for="c in ['全部', '社媒营销', '商品展示', '创意广告', '营销海报']" :key="c" class="tab-btn" :class="cat === c ? 'tab-on' : ''" @click="cat = c">{{ c }}</button>
    </div>

    <!-- 生成面板 -->
    <div class="rounded-2xl border border-line bg-ink-800 p-4 mt-5 focus-glow">
      <textarea v-model="prompt" rows="2" class="input-dark" placeholder="描述你的营销需求…" />
      <div class="flex items-center gap-1.5 flex-wrap mt-2">
        <span class="chip">即梦营销模型</span><span class="chip">16:9 720P</span><span class="chip">15s</span>
        <span class="ml-auto text-xs text-zinc-500">300/390积分</span>
        <button class="btn-accent !py-1.5" :disabled="!prompt.trim() || generating" @click="generate">{{ generating ? `生成中 ${progress}%` : '生成' }}</button>
      </div>
      <div v-if="generating" class="h-1 rounded bg-white/5 mt-3 overflow-hidden"><div class="h-full bg-accent transition-all" :style="{ width: progress + '%' }" /></div>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">
      <WorkCard v-for="w in WORKS.slice(0, 8)" :key="w.id" :work="w" />
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import WorkCard from '../components/WorkCard.vue'
import { GRADIENTS, WORKS } from '../mock/data'
import { mockGenerate } from '../api/mock'

const banners = ['商品套图', '社媒营销', '创意广告', '营销海报', '产品演示']
const banner = ref(0)
const tools = ['商品套图', '社媒营销', '创意广告', '营销海报', '产品演示', '品牌故事', '节日营销', '电商详情', '直播预告', '用户评价', '品牌宣传']
const cat = ref('全部')
const prompt = ref('')
const generating = ref(false)
const progress = ref(0)
function toast(msg: string) { alert(msg) }
async function generate() {
  if (!prompt.value.trim() || generating.value) return
  generating.value = true
  await mockGenerate('video', prompt.value, '即梦营销模型', (t) => { progress.value = t.progress })
  generating.value = false
  prompt.value = ''
  toast('营销视频已生成（mock）')
}
</script>
