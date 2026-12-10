<template>
  <div class="max-w-6xl mx-auto px-6 py-10">
    <h1 class="text-center text-[28px] font-semibold">营销工作室</h1>
    <p class="text-center text-sm text-zinc-400 mt-2">AI驱动营销创意，让每一份投入都有回报</p>

    <!-- 顶部轮播 1/5 -->
    <div class="relative mt-8 rounded-2xl overflow-hidden border border-white/10 h-52 flex items-end p-5 bg-[#1a1a1e]">
      <span class="absolute inset-x-0 top-0 h-px bg-white/10" />
      <span class="absolute inset-0" :style="{ background: 'radial-gradient(90% 90% at 30% 15%, rgba(255,255,255,0.07), transparent 60%)' }" />
      <div class="relative"><p class="text-xs text-white/80">1/5</p><h2 class="text-2xl font-semibold mt-1">{{ banners[banner] }}</h2><p class="text-sm text-white/80 mt-1">AI 一键生成营销素材</p></div>
      <div class="absolute right-4 bottom-4 flex gap-2">
        <Button variant="secondary" size="icon" class="!rounded-full bg-black/50 text-white hover:bg-black/70" @click="banner = (banner + 4) % 5"><ChevronLeft class="size-4" /></Button>
        <Button variant="secondary" size="icon" class="!rounded-full bg-black/50 text-white hover:bg-black/70" @click="banner = (banner + 1) % 5"><ChevronRight class="size-4" /></Button>
      </div>
    </div>

    <!-- 工具区 -->
    <div class="flex gap-2.5 overflow-x-auto mt-6 pb-1">
      <Button v-for="t in tools" :key="t" variant="ghost" size="sm" class="rounded-full shrink-0 border border-white/10" :class="toolSel === t ? 'bg-white text-black hover:bg-zinc-200 hover:text-black' : ''" @click="toolSel = t; ui.showToast(t)">{{ t }}</Button>
    </div>
    <Tabs v-model="cat" class="mt-5">
      <TabsList class="bg-transparent p-0 gap-1.5 h-auto">
        <TabsTrigger v-for="c in ['全部', '社媒营销', '商品展示', '创意广告', '营销海报']" :key="c" :value="c" class="rounded-full px-3 py-1.5 h-auto flex-none" :class="cat === c ? 'bg-white text-black hover:text-black' : 'text-zinc-400 hover:text-white'">{{ c }}</TabsTrigger>
      </TabsList>
    </Tabs>

    <!-- 生成面板 -->
    <div class="rounded-2xl border border-white/10 bg-[#191919] p-4 mt-5 focus-glow">
      <Textarea v-model="prompt" rows="2" class="border-0 bg-transparent p-0 shadow-none resize-none text-[15px] placeholder:text-zinc-500 focus-visible:ring-0" placeholder="描述你的营销需求…" />
      <div class="flex items-center gap-1.5 flex-wrap mt-2">
        <Badge variant="secondary" class="rounded-full">即梦营销模型</Badge><Badge variant="secondary" class="rounded-full">16:9 720P</Badge><Badge variant="secondary" class="rounded-full">15s</Badge>
        <span class="ml-auto text-xs text-zinc-500">300/390积分</span>
        <Button size="lg" :disabled="!prompt.trim() || generating" @click="generate">{{ generating ? `生成中 ${progress}%` : '生成' }}</Button>
      </div>
      <div v-if="generating" class="h-1 rounded bg-white/5 mt-3 overflow-hidden"><div class="h-full bg-[#3b82f6] transition-all" :style="{ width: progress + '%' }" /></div>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">
      <WorkCard v-for="w in WORKS.slice(0, 8)" :key="w.id" :work="w" />
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import WorkCard from '../components/WorkCard.vue'
import { WORKS } from '../mock/data'
import { mockGenerate } from '../api/mock'
import { useUiStore } from '../stores/ui'

const ui = useUiStore()
const banners = ['商品套图', '社媒营销', '创意广告', '营销海报', '产品演示']
const banner = ref(0)
const tools = ['商品套图', '社媒营销', '创意广告', '营销海报', '产品演示', '品牌故事', '节日营销', '电商详情', '直播预告', '用户评价', '品牌宣传']
const toolSel = ref('')
const cat = ref('全部')
const prompt = ref('')
const generating = ref(false)
const progress = ref(0)
async function generate() {
  if (!prompt.value.trim() || generating.value) return
  generating.value = true
  await mockGenerate('video', prompt.value, '即梦营销模型', (t) => { progress.value = t.progress })
  generating.value = false
  prompt.value = ''
  ui.showToast('营销视频已生成')
}
</script>
