<!-- 项目信息弹窗：基础信息 / 积分消耗 / 积分信息（三页共用一个弹窗）。
     依据：画布第二轮按钮普查——“查看项目信息”/“更多→项目信息”/生成历史“积分明细”
     开同一弹窗：基础信息页（所有者、创建时间、最新修改、节点分布）与积分消耗页
     （总消耗、任务数、“查看积分明细”进“积分信息”页：共 0 个任务、消耗 0 积分、暂无数据）。
     节点分布按普查口径：图片/视频/音频/文本/时间线/主体单列，其余（便签、导演台、
     3D模型、图层编辑）计入“其他”，并注明含编组、便签、导演工具箱、3D导演台。 -->
<template>
  <div class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center" @click.self="emit('close')">
    <div class="w-[520px] max-w-[94vw] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
      <div class="flex items-center px-5 py-4 border-b border-white/10">
        <p class="text-base font-medium flex-1">{{ viewTitle }}</p>
        <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400 flex items-center justify-center" @click="emit('close')"><X class="h-4 w-4" /></button>
      </div>

      <!-- 基础信息 / 积分消耗 页签（积分信息页不显示页签，左上角返回） -->
      <div v-if="view !== 'credits'" class="flex gap-2 px-5 pt-4">
        <button v-for="t in (['basic', 'cost'] as const)" :key="t" class="px-3 py-1.5 rounded-full text-[13px]" :class="view === t ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="view = t">{{ t === 'basic' ? '基础信息' : '积分消耗' }}</button>
      </div>
      <div v-else class="px-5 pt-4">
        <button class="text-[13px] text-[#3b82f6] hover:underline" @click="view = 'cost'">‹ 返回积分消耗</button>
      </div>

      <!-- 基础信息 -->
      <div v-if="view === 'basic'" class="px-5 py-4 space-y-3 text-[13px]">
        <div class="flex items-center justify-between">
          <span class="text-zinc-500">所有者</span>
          <span class="text-zinc-200">{{ user.user.name }}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-zinc-500">创建时间</span>
          <span class="text-zinc-200">{{ project?.createdAt ?? '—' }}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-zinc-500">最新修改</span>
          <span class="text-zinc-200">{{ project?.updatedAt ?? '—' }}</span>
        </div>
        <div class="border-t border-white/10 pt-3">
          <p class="text-zinc-500 mb-2">节点分布</p>
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-zinc-300">全部节点</span><span class="text-zinc-200">{{ totalNodes }}</span>
            </div>
            <div v-for="row in distRows" :key="row.label" class="flex items-center justify-between">
              <span class="text-zinc-300">{{ row.label }}</span><span class="text-zinc-200">{{ row.count }}</span>
            </div>
          </div>
          <p class="text-xs text-zinc-500 mt-3">其他含编组、便签、导演工具箱、3D导演台</p>
        </div>
      </div>

      <!-- 积分消耗 -->
      <div v-if="view === 'cost'" class="px-5 py-4 space-y-3 text-[13px]">
        <div class="flex items-center justify-between">
          <span class="text-zinc-500">总消耗</span>
          <span class="text-zinc-200">0 积分</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-zinc-500">任务数</span>
          <span class="text-zinc-200">0</span>
        </div>
        <p class="text-zinc-500 text-center py-6">暂无数据</p>
        <div class="flex justify-end border-t border-white/10 pt-3">
          <button class="text-[13px] text-[#3b82f6] hover:underline" @click="view = 'credits'">查看积分明细 ›</button>
        </div>
      </div>

      <!-- 积分信息 -->
      <div v-if="view === 'credits'" class="px-5 py-4 space-y-3 text-[13px]">
        <div class="flex items-center justify-between">
          <span class="text-zinc-500">任务</span>
          <span class="text-zinc-200">共 0 个任务</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-zinc-500">消耗</span>
          <span class="text-zinc-200">消耗 0 积分</span>
        </div>
        <p class="text-zinc-500 text-center py-6">暂无数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { X } from 'lucide-vue-next'
import type { CanvasProject } from '../../types'
import { useUserStore } from '../../stores/user'

const props = defineProps<{ project: CanvasProject | null; initialView?: 'basic' | 'cost' | 'credits' }>()
const emit = defineEmits<{ close: [] }>()
const user = useUserStore()
const view = ref<'basic' | 'cost' | 'credits'>(props.initialView ?? 'basic')

const viewTitle = computed(() => (view.value === 'basic' || view.value === 'cost' ? '项目信息' : '积分信息'))

const KIND_LABEL: Record<string, string> = {
  image: '图片', video: '视频', audio: '音频', text: '文本', timeline: '时间线', subject: '主体',
}
const totalNodes = computed(() => props.project?.data.nodes.length ?? 0)
const distRows = computed(() => {
  const nodes = props.project?.data.nodes ?? []
  const rows: { label: string; count: number }[] = []
  for (const [kind, label] of Object.entries(KIND_LABEL)) {
    const c = nodes.filter((n) => n.type === kind).length
    if (c > 0) rows.push({ label, count: c })
  }
  const other = nodes.filter((n) => !KIND_LABEL[n.type]).length
  if (other > 0) rows.push({ label: '其他', count: other })
  return rows
})
</script>
