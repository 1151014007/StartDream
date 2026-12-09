<template>
  <div class="max-w-6xl mx-auto px-6 py-10">
    <h1 class="text-center text-[28px] font-semibold">动效工作室</h1>
    <p class="text-center text-sm text-zinc-400 mt-2">让静态画面动起来，创意无限可能</p>
    <div class="max-w-2xl mx-auto mt-6 rounded-2xl border border-line bg-ink-800 p-4 focus-glow">
      <textarea v-model="prompt" rows="2" class="input-dark" placeholder="描述你想要的动效效果…" />
      <div class="flex justify-end mt-2"><button class="btn-accent" :disabled="!prompt.trim()" @click="generate">生成动效</button></div>
      <p v-if="done" class="text-xs text-emerald-400 mt-2">✓ 已提交（mock）：动效生成中，完成后会出现在资产页。</p>
    </div>
    <div class="flex gap-1.5 mt-8 overflow-x-auto pb-1">
      <button v-for="c in ['全部', '品牌营销', '知识讲解', '视觉特效', '叙事动画', '其他']" :key="c" class="tab-btn" :class="cat === c ? 'tab-on' : ''" @click="cat = c">{{ c }}</button>
    </div>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
      <div v-for="(t, i) in templates" :key="t.name" class="card !cursor-default">
        <div class="h-28 flex items-end p-3" :style="{ background: GRADIENTS[i % GRADIENTS.length] }"><span class="text-sm font-medium">{{ t.name }}</span></div>
        <div class="px-3 py-2.5 flex items-center justify-between text-xs"><span class="text-zinc-400">{{ t.author }} · {{ t.price }}积分</span><button class="btn-ghost !py-1 !px-2.5" @click="useTemplate(t.name)">使用模板</button></div>
      </div>
    </div>
    <div class="text-center mt-8"><button class="btn-ghost" @click="toast('加载更多（mock）')">加载更多</button></div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { GRADIENTS } from '../mock/data'

const prompt = ref('')
const done = ref(false)
const cat = ref('全部')
const names = ['卡片动效', '三维产品展示', '品牌故事动画', '产品功能演示', '数据可视化', '知识科普动画', '节日祝福动画', '产品发布会', '品牌宣传片', '用户故事', '产品教程', '品牌形象片', '产品对比', '品牌理念', '产品使用场景', '品牌活动', '产品亮点', '品牌故事', '产品发布', '品牌传播']
const templates = names.map((name, i) => ({ name, author: '动效作者', price: i % 2 === 0 ? 140 : 230 }))
function toast(msg: string) { alert(msg) }
function generate() { done.value = true }
function useTemplate(name: string) { prompt.value = name + '：'; done.value = false; window.scrollTo({ top: 0, behavior: 'smooth' }) }
</script>
