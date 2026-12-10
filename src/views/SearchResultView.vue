<template>
  <div class="max-w-5xl mx-auto px-6 py-10">
    <Button variant="ghost" size="sm" class="mb-4 rounded-full h-8 px-3" @click="$router.push('/home')"><ArrowLeft class="size-4" />返回首页</Button>
    <h1 class="text-2xl font-bold">搜索：{{ keyword }}</h1>
    <Tabs v-model="tab" class="mt-4">
      <TabsList class="bg-transparent p-0 gap-1.5 h-auto">
        <TabsTrigger v-for="t in ['灵感', '技能', '短片']" :key="t" :value="t" class="rounded-full px-3 py-1.5 text-sm h-auto flex-none" :class="tab === t ? 'bg-white text-black hover:text-black' : 'text-zinc-400 hover:text-white'">{{ t }}</TabsTrigger>
      </TabsList>
    </Tabs>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
      <WorkCard v-for="w in results" :key="w.id" :work="w" />
    </div>
    <p v-if="results.length === 0" class="text-sm text-zinc-500 mt-6">没有找到相关作品。</p>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
