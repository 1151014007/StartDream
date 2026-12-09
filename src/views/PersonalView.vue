<template>
  <div class="max-w-4xl mx-auto px-6 py-10">
    <div class="flex items-center gap-4">
      <span class="w-20 h-20 rounded-full bg-accent/30 flex items-center justify-center text-3xl font-bold">星</span>
      <div class="flex-1">
        <h1 class="text-2xl font-semibold">星梦用户</h1>
        <p class="text-sm text-zinc-400 mt-1">关注 0 · 粉丝 0 · 获赞 0</p>
      </div>
      <button class="btn-ghost" @click="toast('编辑资料（mock）')">编辑资料</button>
    </div>
    <div class="flex gap-1.5 mt-8 border-b border-line pb-0">
      <button v-for="t in ['作品', '收藏', '点赞']" :key="t" class="px-4 py-2.5 text-sm border-b-2 -mb-px transition-colors" :class="tab === t ? 'border-white text-white font-medium' : 'border-transparent text-zinc-400 hover:text-white'" @click="tab = t">{{ t }}</button>
    </div>
    <div class="py-12 text-center">
      <p class="text-zinc-500 text-sm">{{ tab === '作品' ? '还没有发布作品，快去创作吧' : tab === '收藏' ? '还没有收藏任何作品' : '还没有点赞任何作品' }}</p>
      <button v-if="tab === '作品'" class="btn-accent mt-4" @click="go('/generate')">去创作</button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const tab = ref('作品')
function toast(msg: string) { alert(msg) }
function go(to: string) { router.push(to) }
</script>
