<template>
  <div class="max-w-6xl mx-auto px-6 py-10">
    <h1 class="text-[26px] font-semibold">资产和主体</h1>
    <div class="flex items-center gap-2 mt-5 flex-wrap">
      <button v-for="t in ['全部', '图片', '视频', '音频', '主体']" :key="t" class="tab-btn" :class="tab === t ? 'tab-on' : ''" @click="tab = t">{{ t }}</button>
      <span class="flex-1" />
      <input v-model="keyword" class="rounded-full border border-line bg-ink-800 px-4 py-2 text-sm outline-none focus:border-accent w-56" placeholder="搜索资产名称" />
      <button class="chip">全部类型 ▾</button>
      <button class="chip">全部时间 ▾</button>
    </div>

    <!-- 主体 Tab 空态 -->
    <div v-if="tab === '主体'" class="mt-6">
      <div v-if="subjects.length === 0" class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
        <button class="aspect-square rounded-2xl border-2 border-dashed border-line flex flex-col items-center justify-center gap-2 text-zinc-400 hover:border-accent hover:text-white transition-colors" @click="createSubject">
          <span class="text-3xl">＋</span><span class="text-sm">新建主体</span>
        </button>
      </div>
      <div v-else class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
        <div v-for="s in subjects" :key="s.id" class="aspect-square rounded-2xl border border-line flex items-end p-3 text-sm font-medium" :style="{ background: s.gradient }">{{ s.name }}</div>
        <button class="aspect-square rounded-2xl border-2 border-dashed border-line flex flex-col items-center justify-center gap-2 text-zinc-400 hover:border-accent hover:text-white" @click="createSubject"><span class="text-3xl">＋</span><span class="text-sm">新建主体</span></button>
      </div>
    </div>

    <!-- 资产列表 -->
    <div v-else class="mt-6">
      <div class="flex gap-1.5 mb-4">
        <button v-for="k in ['图片', '视频', '3D', '音频', '文档']" :key="k" class="chip" :class="subKind === k ? 'chip-on' : ''" @click="subKind = k">{{ k }}</button>
        <span class="flex-1" /><button class="chip">筛选</button><button class="chip">时间 ▾</button><button class="chip">排序 ▾</button>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
        <div v-for="a in filtered" :key="a.id" class="card group relative" @click="openDetail(a)">
          <div class="aspect-square flex items-end p-2.5 relative" :style="{ background: a.gradient }">
            <input type="checkbox" class="absolute top-2 left-2 w-4 h-4 accent-violet-500 opacity-0 group-hover:opacity-100 transition-opacity" @click.stop />
            <button class="absolute top-2 right-2 text-lg opacity-0 group-hover:opacity-100 transition-opacity" :class="a.fav ? 'opacity-100 text-gold' : ''" @click.stop="a.fav = !a.fav">{{ a.fav ? '★' : '☆' }}</button>
            <span v-if="a.duration" class="absolute bottom-2 right-2 text-[11px] px-1.5 py-0.5 rounded bg-black/60">{{ a.duration }}</span>
            <span class="text-xs font-medium drop-shadow truncate">{{ a.name }}</span>
          </div>
          <div class="px-2.5 py-2 text-[11px] text-zinc-500 flex justify-between"><span>{{ a.model }}</span><span>{{ a.date }}</span></div>
        </div>
      </div>
      <p v-if="filtered.length === 0" class="text-center text-sm text-zinc-500 py-10">该分类下暂无资产</p>
    </div>
  </div>

  <!-- 资产详情右侧抽屉 -->
  <div v-if="detail" class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/50" @click="detail = null" />
    <div class="drawer-right absolute right-0 top-0 h-full w-[520px] max-w-[94vw] bg-ink-850 border-l border-line flex flex-col">
      <div class="flex items-center gap-2 px-4 py-3 border-b border-line text-sm">
        <button class="btn-ghost !py-1" @click="detail = null">收起</button><span class="flex-1" />
        <button class="btn-ghost !py-1" @click="toast('下载（mock）')">下载</button>
        <button class="btn-ghost !py-1" @click="detail.fav = !detail.fav">{{ detail.fav ? '★ 已收藏' : '☆ 收藏' }}</button>
        <button class="btn-ghost !py-1" @click="showMore = !showMore">更多 ▾</button>
        <button class="text-zinc-400 hover:text-white text-xl" @click="detail = null">×</button>
      </div>
      <div v-if="showMore" class="px-4 py-2 border-b border-line flex flex-wrap gap-1.5 text-xs">
        <span v-for="m in moreMenu" :key="m" class="chip" @click="toast(m + '（mock）')">{{ m }}</span>
      </div>
      <div class="flex-1 overflow-y-auto p-4">
        <div class="aspect-[9/16] max-h-72 mx-auto rounded-xl flex items-center justify-center text-sm" :style="{ background: detail.gradient }">{{ detail.name }}</div>
        <p class="text-xs text-zinc-500 mt-4">提示词</p>
        <p class="text-sm mt-1 leading-relaxed">{{ detail.prompt }}</p>
        <p class="text-xs text-zinc-500 mt-4">模型 {{ detail.model }} · {{ detail.ratio }} · {{ detail.resolution }}<span v-if="detail.duration"> · {{ detail.duration }}</span></p>
        <details class="mt-3 text-sm"><summary class="cursor-pointer text-zinc-400">详细信息</summary><p class="text-xs text-zinc-500 mt-2">创建于 {{ detail.date }} · 资产 ID {{ detail.id }}（mock）</p></details>
        <div class="flex flex-wrap gap-1.5 mt-5">
          <button v-for="op in ops" :key="op" class="chip !px-3 !py-1.5" @click="toast(op + '（mock）')">{{ op }}</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { mockCreateSubject, mockListAssets, mockListSubjects } from '../api/mock'
import type { AssetItem, SubjectItem } from '../types'

const tab = ref('全部')
const subKind = ref('图片')
const keyword = ref('')
const assets = ref<AssetItem[]>([])
const subjects = ref<SubjectItem[]>([])
const detail = ref<AssetItem | null>(null)
const showMore = ref(false)

const filtered = computed(() => {
  let list = assets.value
  if (tab.value === '图片') list = list.filter((a) => a.kind === 'image')
  else if (tab.value === '视频') list = list.filter((a) => a.kind === 'video')
  else if (tab.value === '音频') list = list.filter((a) => a.kind === 'audio')
  if (subKind.value === '图片') list = list.filter((a) => a.kind === 'image')
  else if (subKind.value === '视频') list = list.filter((a) => a.kind === 'video')
  else if (subKind.value === '音频') list = list.filter((a) => a.kind === 'audio')
  else if (subKind.value === '文档') list = list.filter((a) => a.kind === 'doc')
  if (keyword.value.trim()) list = list.filter((a) => a.name.includes(keyword.value))
  return list
})
const ops = computed(() => detail.value?.kind === 'video'
  ? ['用作参考视频', '在画布中编辑', '局部重拍', '智能超清', '视频延长', '视频编辑', '补帧', '视频翻译', '声音分离', '对口型', '全能配音', '擦除字幕 New', '重新编辑', '重新生成', '在生成页定位']
  : ['生成视频', '在画布中编辑', '用作参考图', '智能超清', '多角度 New', '智能改图', '细节修复', '局部重绘', '抠图', '扩图', '消除笔', '对口型', '重新编辑', '重新生成', '在生成页定位'])
const moreMenu = computed(() => detail.value?.kind === 'video'
  ? ['用作参考视频', '创建主体', '发布', '删除', '举报', '复制到团队空间']
  : ['复制', '用作参考图', '创建主体', '发布', '删除', '举报', '复制到团队空间'])

function toast(msg: string) { alert(msg) }
function openDetail(a: AssetItem) { detail.value = a; showMore.value = false }
async function createSubject() {
  const name = prompt('主体名称：', '我的主体')
  if (!name) return
  subjects.value.push(await mockCreateSubject(name))
}
onMounted(async () => {
  assets.value = await mockListAssets()
  subjects.value = await mockListSubjects()
})
</script>
