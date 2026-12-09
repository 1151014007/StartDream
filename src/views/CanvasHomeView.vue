<template>
  <div class="max-w-5xl mx-auto px-6 py-10">
    <h1 class="text-center text-[28px] font-semibold">欢迎来到即梦画布</h1>
    <p class="text-center text-sm text-zinc-400 mt-2">在这里无限延展创意，无缝衔接创作全流程</p>
    <div class="grid sm:grid-cols-2 gap-4 mt-8 max-w-3xl mx-auto">
      <button class="rounded-2xl border border-accent/50 bg-accent/10 p-6 text-left hover:-translate-y-0.5 transition-all" @click="createCanvas">
        <span class="text-2xl">＋</span><span class="block font-semibold mt-2">新建画布</span><span class="block text-sm text-zinc-400 mt-1">创建一个空白画布</span>
      </button>
      <button class="rounded-2xl border border-line bg-ink-800 p-6 text-left hover:-translate-y-0.5 transition-all" @click="toast('上传图片开始创作（mock，待接后端上传接口）')">
        <span class="text-2xl">🖼️</span><span class="block font-semibold mt-2">上传图片开始创作</span><span class="block text-sm text-zinc-400 mt-1">上传图片，开启你的画布创作</span>
      </button>
    </div>

    <div class="mt-10">
      <div class="flex items-center justify-between mb-3"><h2 class="font-semibold">我的画布</h2><span class="text-sm text-zinc-400">更多 →</span></div>
      <div class="grid sm:grid-cols-3 gap-3">
        <div v-for="c in canvasStore.canvases" :key="c.id" class="card" @click="openCanvas(c.id)">
          <div class="h-28 flex items-end p-3 bg-ink-750" style="background-image: radial-gradient(circle, #2a3145 1px, transparent 1px); background-size: 18px 18px;"><span class="text-sm font-medium">{{ c.title }}</span></div>
          <div class="px-3 py-2.5 text-xs text-zinc-400 flex justify-between"><span>创建于 {{ c.createdAt }}</span><span>{{ c.nodeCount }} 个节点</span></div>
        </div>
      </div>
    </div>

    <div class="mt-10">
      <h2 class="font-semibold mb-3">推荐 · 从模板开始</h2>
      <div class="grid sm:grid-cols-4 gap-3">
        <div v-for="(t, i) in ['电商详情页', '3D产品视觉', '旅游vlog', '品牌海报']" :key="t" class="card" @click="createFromTemplate(t)">
          <div class="h-28 flex items-end p-3" :style="{ background: GRADIENTS[i] }"><span class="text-sm font-medium">{{ t }}</span></div>
          <div class="px-3 py-2.5 text-xs text-zinc-400">从模板开始 →</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { GRADIENTS } from '../mock/data'
import { useCanvasStore } from '../stores/canvas'

const router = useRouter()
const canvasStore = useCanvasStore()
function toast(msg: string) { alert(msg) }
async function createCanvas() {
  const item = await canvasStore.createCanvas()
  router.push(`/canvas/${item.id}`)
}
async function createFromTemplate(name: string) {
  const item = await canvasStore.createCanvas(name + '（模板）')
  router.push(`/canvas/${item.id}`)
}
function openCanvas(id: string) { router.push(`/canvas/${id}`) }
</script>
