<template>
  <div class="max-w-5xl mx-auto px-6 py-10">
    <h1 class="text-center text-[28px] font-semibold">短剧工作室</h1>
    <p class="text-center text-sm text-zinc-400 mt-2">从小说到短剧，一站式AI创作</p>
    <div class="max-w-2xl mx-auto mt-6 rounded-2xl border border-line bg-ink-800 p-4 focus-glow">
      <textarea v-model="novel" rows="3" class="input-dark" placeholder="粘贴小说原文或描述故事梗概，AI自动生成短剧脚本…" />
      <div class="flex justify-end mt-2"><button class="btn-accent" :disabled="!novel.trim()" @click="start">开始创作</button></div>
      <p v-if="started" class="text-xs text-emerald-400 mt-2">✓ 已提交（mock）：正在生成短剧脚本，完成后会出现在“我的短剧”。</p>
    </div>
    <div class="mt-10">
      <h2 class="font-semibold mb-3">我的短剧</h2>
      <div class="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-zinc-500">还没有短剧，快去创作吧</div>
    </div>
    <div class="mt-10">
      <h2 class="font-semibold mb-3">热门短剧</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3"><WorkCard v-for="w in WORKS.slice(0, 8)" :key="w.id" :work="w" /></div>
    </div>
    <div class="mt-10">
      <h2 class="font-semibold mb-3">模板</h2>
      <div class="flex gap-2.5 overflow-x-auto pb-1">
        <div v-for="(t, i) in templates" :key="t" class="shrink-0 w-40 card !cursor-default">
          <div class="h-24 flex items-end p-3" :style="{ background: GRADIENTS[i % GRADIENTS.length] }"><span class="text-sm font-medium">{{ t }}</span></div>
          <div class="p-3"><button class="btn-ghost w-full !py-1.5" @click="useTemplate(t)">使用模板</button></div>
        </div>
      </div>
    </div>
    <div class="mt-10">
      <h2 class="font-semibold mb-3">创作灵感</h2>
      <div class="flex flex-wrap gap-2"><span v-for="s in ['末世求生', '重生复仇', '穿越时空', '星际穿越', '都市情感', '悬疑推理']" :key="s" class="chip !px-3.5 !py-2" @click="novel = s + '：'">{{ s }}</span></div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import WorkCard from '../components/WorkCard.vue'
import { GRADIENTS, WORKS } from '../mock/data'

const novel = ref('')
const started = ref(false)
const templates = ['都市情感', '悬疑推理', '古装言情', '科幻未来', '玄幻修仙', '乡村振兴', '职场逆袭', '校园青春']
function start() { started.value = true }
function useTemplate(t: string) { novel.value = t + '：'; started.value = false; window.scrollTo({ top: 0, behavior: 'smooth' }) }
</script>
