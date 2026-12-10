<template>
  <!-- 搜索结果页（mock 占位页）：首页搜索框回车后进入，官方地址形如
       /ai-tool/search-result?result=穿搭换装&type=inspiration，标签：灵感/技能/短片。
       搜索结果排序与完整内容未确认，这里只按标题含关键词过滤 mock 作品。 -->
  <div class="max-w-5xl mx-auto px-6 py-10">
    <button class="btn-ghost mb-4" @click="$router.push('/home')">← 返回首页</button>
    <h1 class="text-2xl font-bold">搜索：{{ keyword }}</h1>
    <div class="flex gap-2 mt-4">
      <button v-for="t in ['灵感', '技能', '短片']" :key="t" class="tab-btn" :class="tab === t ? 'tab-on' : ''" @click="tab = t">{{ t }}</button>
    </div>
    <p class="text-xs text-zinc-500 mt-4">搜索结果排序与完整内容未确认（mock 占位）。</p>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
      <WorkCard v-for="w in results" :key="w.id" :work="w" />
    </div>
    <p v-if="results.length === 0" class="text-sm text-zinc-500 mt-6">没有找到相关作品（mock）。</p>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import WorkCard from '../components/WorkCard.vue'
import { WORKS } from '../mock/data'

const route = useRoute()
const keyword = computed(() => String(route.query.result ?? route.query.keyword ?? ''))
const tab = ref('灵感')
const results = computed(() => {
  if (!keyword.value) return WORKS.slice(0, 8)
  return WORKS.filter((w) => w.title.includes(keyword.value) || w.author.includes(keyword.value))
})
</script>
