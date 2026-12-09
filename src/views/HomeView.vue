<template>
  <div class="max-w-5xl mx-auto px-6 py-10">
    <h1 class="text-center text-[32px] leading-tight font-semibold tracking-tight">你好，今天想要创作什么？</h1>
    <div class="max-w-3xl mx-auto mt-6"><GenerateInput kind="image" /></div>

    <!-- 工具区 -->
    <div class="mt-10">
      <div class="flex items-center justify-between mb-3"><h2 class="font-semibold">AI 工具</h2><RouterLink to="/tools" class="text-sm text-zinc-400 hover:text-white">全部工具 →</RouterLink></div>
      <div class="flex gap-2.5 overflow-x-auto pb-1">
        <button v-for="t in tools" :key="t.name" class="shrink-0 w-36 rounded-2xl border border-line bg-ink-800 p-3.5 text-left hover:-translate-y-0.5 hover:shadow-lift transition-all" @click="goTool(t)">
          <span class="text-xl">{{ t.icon }}</span>
          <span class="block text-sm font-medium mt-2">{{ t.name }}</span>
          <span class="block text-xs text-zinc-500 mt-0.5 leading-relaxed">{{ t.desc }}</span>
        </button>
      </div>
    </div>

    <!-- 推荐区 -->
    <div class="mt-10">
      <div class="flex items-center justify-between mb-3"><h2 class="font-semibold">推荐</h2><div class="flex gap-1.5"><button class="btn-ghost !px-2.5 !py-1" @click="recIndex = (recIndex + 2) % 3">‹ 上一个</button><button class="btn-ghost !px-2.5 !py-1" @click="recIndex = (recIndex + 1) % 3">下一个 ›</button></div></div>
      <div class="grid sm:grid-cols-3 gap-3">
        <div v-for="r in recCards" :key="r.title" class="card !cursor-default">
          <div class="h-36 flex items-end p-4" :style="{ background: r.gradient }"><span class="font-semibold drop-shadow">{{ r.title }}</span></div>
          <div class="p-3.5 flex items-center justify-between"><span class="text-xs text-zinc-400">{{ r.desc }}</span><button class="btn-primary !py-1.5 !px-3.5" @click="go('/generate?type=image')">试一试</button></div>
        </div>
      </div>
    </div>

    <!-- 瀑布流：4 个分类区 -->
    <div v-for="cat in ['短剧漫剧', '短片', '广告', '动画']" :key="cat" class="mt-10">
      <div class="flex items-center justify-between mb-3"><h2 class="font-semibold">{{ cat }}</h2><button class="text-sm text-zinc-400 hover:text-white" @click="go('/explore')">更多优秀作品 →</button></div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <WorkCard v-for="w in worksByCat(cat)" :key="w.id" :work="w" />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import GenerateInput from '../components/GenerateInput.vue'
import WorkCard from '../components/WorkCard.vue'
import { GRADIENTS, WORKS } from '../mock/data'

const router = useRouter()
const recIndex = ref(0)
const tools = [
  { name: '图片生成', icon: '🖼️', desc: '一键生成，创意无限', to: '/generate?type=image' },
  { name: '视频生成', icon: '🎬', desc: '文生视频，故事动起来', to: '/generate?type=video' },
  { name: '角色造型室', icon: '🎭', desc: '角色形象，一键定型', to: '/asset' },
  { name: '数字人', icon: '🧑‍🎤', desc: '智能克隆，随心所欲', to: '/generate?type=video' },
  { name: '动效工作室', icon: '✨', desc: '静态画面动起来', to: '/motion-studio' },
  { name: '3D生成', icon: '🧊', desc: '3D 资产快速生成', to: '/generate?type=image' },
  { name: 'AI配音', icon: '🎙️', desc: '一句话生成音频', to: '/generate?type=audio' },
  { name: '超清修复', icon: '🔍', desc: '画质一键提升', to: '/tools' },
  { name: '图片编辑', icon: '✏️', desc: '局部重绘、扩图', to: '/generate?type=image' },
  { name: 'AI设计', icon: '🎨', desc: '海报排版随手来', to: '/tools' },
  { name: '去水印', icon: '🧹', desc: '干净无痕', to: '/tools' },
  { name: '全部工具', icon: '🗂️', desc: '探索全部 AI 工具', to: '/tools' },
]
const recCards = computed(() => [
  { title: '质感人像摄影', desc: 'Seedream 5.5 · 人像', gradient: GRADIENTS[(recIndex.value + 0) % GRADIENTS.length] },
  { title: '设计感产品海报', desc: 'Seedream 5.5 · 设计', gradient: GRADIENTS[(recIndex.value + 1) % GRADIENTS.length] },
  { title: '自然风光排版', desc: 'Seedream 5.5 · 风光', gradient: GRADIENTS[(recIndex.value + 2) % GRADIENTS.length] },
])
function worksByCat(cat: string) {
  const list = WORKS.filter((w) => w.category === cat)
  return list.length ? list : WORKS.slice(0, 4)
}
function go(to: string) { router.push(to) }
function goTool(t: { to: string }) { router.push(t.to) }
</script>
