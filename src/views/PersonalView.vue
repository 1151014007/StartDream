<template>
  <div class="max-w-4xl mx-auto px-6 py-10">
    <div class="flex items-center gap-4">
      <Avatar class="size-20">
        <AvatarFallback class="text-3xl font-bold">星</AvatarFallback>
      </Avatar>
      <div class="flex-1">
        <h1 class="text-2xl font-semibold">星梦用户</h1>
        <p class="text-sm text-zinc-400 mt-1">关注 0 · 粉丝 0 · 获赞 0</p>
      </div>
      <Button variant="outline" class="rounded-full" @click="toast('编辑资料')">
        <Pencil class="size-4" :stroke-width="1.75" />
        编辑资料
      </Button>
    </div>
    <Tabs v-model="tab" class="mt-8">
      <TabsList variant="line" class="w-full justify-start rounded-none border-b border-white/10 pb-0">
        <TabsTrigger v-for="t in ['作品', '收藏', '点赞']" :key="t" :value="t" :class="tab === t ? 'text-white' : 'text-zinc-400 hover:text-white'">{{ t }}<span v-if="tab === t" class="absolute inset-x-3 -bottom-[5px] h-0.5 bg-white rounded-full" /></TabsTrigger>
      </TabsList>
    </Tabs>
    <div class="py-12 text-center">
      <p class="text-zinc-500 text-sm">{{ tab === '作品' ? '还没有发布作品，快去创作吧' : tab === '收藏' ? '还没有收藏任何作品' : '还没有点赞任何作品' }}</p>
      <Button v-if="tab === '作品'" class="mt-4 rounded-full" @click="go('/generate')">
        <Plus class="size-4" :stroke-width="1.75" />
        去创作
      </Button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Pencil, Plus } from 'lucide-vue-next'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useUiStore } from '@/stores/ui'

const router = useRouter()
const ui = useUiStore()
const tab = ref('作品')
function toast(msg: string) { ui.showToast(msg) }
function go(to: string) { router.push(to) }
</script>
