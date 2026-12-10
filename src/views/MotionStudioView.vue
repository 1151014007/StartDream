<template>
  <div class="max-w-6xl mx-auto px-6 py-10">
    <h1 class="text-center text-[28px] font-semibold">动效工作室</h1>
    <p class="text-center text-sm text-zinc-400 mt-2">让静态画面动起来，创意无限可能</p>
    <div class="max-w-2xl mx-auto mt-6 rounded-2xl border border-white/10 bg-[#191919] p-4 focus-glow">
      <Textarea v-model="prompt" rows="2" class="border-0 bg-transparent p-0 shadow-none resize-none text-[15px] placeholder:text-zinc-500 focus-visible:ring-0" placeholder="描述你想要的动效效果…" />
      <div class="flex justify-end mt-2"><Button size="lg" :disabled="!prompt.trim()" @click="generate">生成动效</Button></div>
      <p v-if="done" class="text-xs text-[#3b82f6] mt-2 flex items-center gap-1.5"><Check class="size-3.5 shrink-0" :stroke-width="2" />已提交：动效生成中，完成后会出现在资产页。</p>
    </div>
    <Tabs v-model="cat" class="mt-8">
      <TabsList class="bg-transparent p-0 gap-1.5 h-auto">
        <TabsTrigger v-for="c in ['全部', '品牌营销', '知识讲解', '视觉特效', '叙事动画', '其他']" :key="c" :value="c" class="rounded-full px-3 py-1.5 h-auto flex-none" :class="cat === c ? 'bg-white text-black hover:text-black' : 'text-zinc-400 hover:text-white'">{{ c }}</TabsTrigger>
      </TabsList>
    </Tabs>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
      <div v-for="t in templates" :key="t.name" class="rounded-2xl bg-[#191919] border border-white/10 overflow-hidden cursor-default">
        <div class="relative h-28 flex items-end p-3 bg-[#1a1a1e]"><span class="absolute inset-x-0 top-0 h-px bg-white/10" /><span class="absolute inset-0" :style="{ background: 'radial-gradient(90% 90% at 30% 15%, rgba(255,255,255,0.07), transparent 60%)' }" /><span class="relative text-sm font-medium">{{ t.name }}</span></div>
        <div class="px-3 py-2.5 flex items-center justify-between text-xs"><span class="text-zinc-400">{{ t.author }} · {{ t.price }}积分</span><Button variant="ghost" size="sm" class="!py-1 !px-2.5" @click="useTemplate(t.name)">使用模板</Button></div>
      </div>
    </div>
    <div class="text-center mt-8"><Button variant="ghost" @click="ui.showToast('加载更多')">加载更多</Button></div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { Check } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useUiStore } from '../stores/ui'

const ui = useUiStore()
const prompt = ref('')
const done = ref(false)
const cat = ref('全部')
const names = ['卡片动效', '三维产品展示', '品牌故事动画', '产品功能演示', '数据可视化', '知识科普动画', '节日祝福动画', '产品发布会', '品牌宣传片', '用户故事', '产品教程', '品牌形象片', '产品对比', '品牌理念', '产品使用场景', '品牌活动', '产品亮点', '品牌故事', '产品发布', '品牌传播']
const templates = names.map((name, i) => ({ name, author: '动效作者', price: i % 2 === 0 ? 140 : 230 }))
function generate() { done.value = true }
function useTemplate(name: string) { prompt.value = name + '：'; done.value = false; window.scrollTo({ top: 0, behavior: 'smooth' }) }
</script>
