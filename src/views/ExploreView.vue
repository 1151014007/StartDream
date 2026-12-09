<template>
  <div class="max-w-6xl mx-auto px-6 py-10">
    <h1 class="text-center text-[28px] font-semibold">探索</h1>
    <p class="text-center text-sm text-zinc-400 mt-2">即梦作品广场，灵感不设限。</p>
    <div class="max-w-xl mx-auto mt-6 flex gap-2">
      <input v-model="keyword" class="flex-1 rounded-full border border-line bg-ink-800 px-4 py-2.5 text-sm outline-none focus:border-accent focus-glow" placeholder="搜索关键词、创作者" />
      <button class="chip !px-4 !py-2.5">全部 ▾</button>
    </div>
    <div class="flex gap-1.5 mt-6 overflow-x-auto pb-1">
      <button v-for="c in cats" :key="c" class="tab-btn" :class="cat === c ? 'tab-on' : ''" @click="cat = c">{{ c }}</button>
    </div>
    <div class="flex gap-1.5 mt-2">
      <button v-for="s in ['推荐', '最新']" :key="s" class="tab-btn" :class="sub === s ? 'tab-on' : ''" @click="sub = s">{{ s }}</button>
    </div>
    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-6">
      <WorkCard v-for="w in filtered" :key="w.id" :work="w" />
    </div>
    <p v-if="filtered.length === 0" class="text-center text-sm text-zinc-500 py-10">没有找到相关作品，换个关键词试试。</p>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import WorkCard from '../components/WorkCard.vue'
import { WORKS } from '../mock/data'

const cats = ['全部', '短剧', '短片', '广告', '动画', 'AI图片', 'AI音乐', '壁纸', '头像', '表情包', '动效', '设计']
const cat = ref('全部')
const sub = ref('推荐')
const keyword = ref('')
const filtered = computed(() => {
  let list = cat.value === '全部' ? WORKS : WORKS.filter((w) => w.category === cat.value || (cat.value === '短剧' && w.category === '短剧漫剧'))
  if (keyword.value.trim()) list = list.filter((w) => w.title.includes(keyword.value) || w.author.includes(keyword.value))
  return sub.value === '最新' ? [...list].reverse() : list
})
</script>
