<template>
  <div class="max-w-5xl mx-auto px-6 py-10">
    <h1 class="text-center text-[28px] font-semibold">短剧工作室</h1>
    <p class="text-center text-sm text-zinc-400 mt-2">从小说到短剧，一站式AI创作</p>
    <div class="max-w-2xl mx-auto mt-6 rounded-2xl border border-white/10 bg-[#191919] p-4 focus-glow">
      <Textarea v-model="novel" rows="3" class="border-0 bg-transparent p-0 shadow-none resize-none text-[15px] placeholder:text-zinc-500 focus-visible:ring-0" placeholder="粘贴小说原文或描述故事梗概，AI自动生成短剧脚本…" />
      <div class="flex justify-end mt-2"><Button size="lg" :disabled="!novel.trim()" @click="start">开始创作</Button></div>
      <p v-if="started" class="text-xs text-[#3b82f6] mt-2 flex items-center gap-1.5"><Check class="size-3.5 shrink-0" :stroke-width="2" />已提交：正在生成短剧脚本，完成后会出现在“我的短剧”。</p>
    </div>
    <div class="mt-10">
      <h2 class="font-semibold mb-3">我的短剧</h2>
      <div class="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-zinc-500">还没有短剧，快去创作吧</div>
    </div>
    <div class="mt-10">
      <h2 class="font-semibold mb-3">热门短剧</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3"><WorkCard v-for="w in WORKS.slice(0, 8)" :key="w.id" :work="w" /></div>
    </div>
    <div class="mt-10">
      <h2 class="font-semibold mb-3">模板</h2>
      <div class="flex gap-2.5 overflow-x-auto pb-1">
        <div v-for="t in templates" :key="t" class="shrink-0 w-40 rounded-2xl bg-[#191919] border border-white/10 overflow-hidden cursor-default">
          <div class="relative h-24 flex items-end p-3 bg-[#1a1a1e]"><span class="absolute inset-x-0 top-0 h-px bg-white/10" /><span class="absolute inset-0" :style="{ background: 'radial-gradient(90% 90% at 30% 15%, rgba(255,255,255,0.07), transparent 60%)' }" /><span class="relative text-sm font-medium">{{ t }}</span></div>
          <div class="p-3"><Button variant="ghost" size="sm" class="w-full !py-1.5" @click="useTemplate(t)">使用模板</Button></div>
        </div>
      </div>
    </div>
    <div class="mt-10">
      <h2 class="font-semibold mb-3">创作灵感</h2>
      <div class="flex flex-wrap gap-2"><Button v-for="s in ['末世求生', '重生复仇', '穿越时空', '星际穿越', '都市情感', '悬疑推理']" :key="s" variant="ghost" size="sm" class="rounded-full border border-white/10 !px-3.5 !py-2 h-auto" @click="novel = s + '：'">{{ s }}</Button></div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { Check } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import WorkCard from '../components/WorkCard.vue'
import { WORKS } from '../mock/data'

const novel = ref('')
const started = ref(false)
const templates = ['都市情感', '悬疑推理', '古装言情', '科幻未来', '玄幻修仙', '乡村振兴', '职场逆袭', '校园青春']
function start() { started.value = true }
function useTemplate(t: string) { novel.value = t + '：'; started.value = false; window.scrollTo({ top: 0, behavior: 'smooth' }) }
</script>
