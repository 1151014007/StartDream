<template>
  <div class="max-w-6xl mx-auto px-6 py-10">
    <h1 class="text-center text-[28px] font-bold">探索</h1>
    <p class="text-center text-sm text-zinc-400 mt-2">即梦作品广场，灵感不设限。</p>
    <div v-if="cat !== '即梦课堂'" class="max-w-xl mx-auto mt-6 flex gap-2">
      <Input v-model="keyword" class="flex-1 rounded-full border-white/10 bg-[#191919] dark:bg-[#191919] px-4 h-10 text-sm focus-visible:border-[#3b82f6]" placeholder="搜索关键词、创作者" />
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="outline" class="rounded-full border-white/10 dark:border-white/10 bg-transparent dark:bg-transparent hover:bg-white/5 dark:hover:bg-white/5 h-10 px-4 text-sm shrink-0">{{ cat }}<ChevronDown class="size-4 text-zinc-400" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-44 rounded-xl">
          <DropdownMenuItem v-for="c in cats" :key="c" class="px-3 py-2 text-sm" :class="cat === c ? 'text-white font-medium' : 'text-zinc-300'" @click="cat = c">{{ c }}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <Tabs v-model="cat" class="mt-6 overflow-x-auto pb-1">
      <TabsList class="bg-transparent p-0 gap-1.5 h-auto">
        <TabsTrigger v-for="c in cats" :key="c" :value="c" class="rounded-full px-3 py-1.5 text-sm h-auto flex-none" :class="cat === c ? 'bg-white text-black hover:text-black' : 'text-zinc-400 hover:text-white'">{{ c }}</TabsTrigger>
      </TabsList>
    </Tabs>
    <Tabs v-if="cat !== '即梦课堂'" v-model="sub" class="mt-2">
      <TabsList class="bg-transparent p-0 gap-1.5 h-auto">
        <TabsTrigger v-for="s in ['推荐', '最新']" :key="s" :value="s" class="rounded-full px-3 py-1.5 text-sm h-auto flex-none" :class="sub === s ? 'bg-white text-black hover:text-black' : 'text-zinc-400 hover:text-white'">{{ s }}</TabsTrigger>
      </TabsList>
    </Tabs>
    <AcademyCourseList v-if="cat === '即梦课堂'" />
    <div v-else class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-6">
      <WorkCard v-for="w in filtered" :key="w.id" :work="w" />
    </div>
    <p v-if="cat !== '即梦课堂' && filtered.length === 0" class="text-center text-sm text-zinc-500 py-10">没有找到相关作品，换个关键词试试。</p>
  </div>
</template>
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronDown } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import AcademyCourseList from '@/components/AcademyCourseList.vue'
import WorkCard from '../components/WorkCard.vue'
import { WORKS } from '../mock/data'

const route = useRoute()
const router = useRouter()
const cats = ['全部', '短剧', '短片', '广告', '动画', 'AI图片', 'AI音乐', '壁纸', '头像', '表情包', '动效', '设计', '即梦课堂']
// 课堂是探索页的一个分类 Tab，地址 ?content=course；直接进 /explore?content=course 即选中该 Tab
const cat = ref(route.query.content === 'course' ? '即梦课堂' : '全部')
const sub = ref('推荐')
const keyword = ref('')
// 分类与地址双向同步：点“即梦课堂”写 ?content=course，切走则去掉该参数
watch(cat, (v) => {
  const content = v === '即梦课堂' ? 'course' : undefined
  if (route.query.content !== content) router.replace({ query: { ...route.query, content } })
})
watch(() => route.query.content, (content) => {
  const next = content === 'course' ? '即梦课堂' : (cat.value === '即梦课堂' ? '全部' : cat.value)
  if (next !== cat.value) cat.value = next
})
const filtered = computed(() => {
  let list = cat.value === '全部' ? WORKS : WORKS.filter((w) => w.category === cat.value || (cat.value === '短剧' && w.category === '短剧漫剧'))
  if (keyword.value.trim()) list = list.filter((w) => w.title.includes(keyword.value) || w.author.includes(keyword.value))
  return sub.value === '最新' ? [...list].reverse() : list
})
</script>
