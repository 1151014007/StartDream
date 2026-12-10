<!-- 画布连线（自定义边类型 canvasEdge）：
     - 渲染 BaseEdge 贝塞尔曲线 + 20px 宽的透明交互热区（点中段可选中）
     - 选中时在连线中段（贝塞尔 label 点）浮出剪刀图标的“Delete connection”小按钮（折叠态）
     - 删除经 window CustomEvent 回传父级：stardream:canvas-delete-edge { edgeId }
     - 无障碍描述由 Vue Flow 内置（aria-describedby 指向隐藏描述：
       “Press enter or space to select an edge. You can then press delete to remove it
       or press escape to cancel.”），键盘 Enter/Space 选中、Delete 删除、Esc 取消由 Vue Flow
       内置边键盘处理 + 父级 onKey 承接 -->
<template>
  <BaseEdge :path="edgePath" :style="props.style" :marker-end="props.markerEnd" :interaction-width="20" />
  <EdgeLabelRenderer>
    <div
      v-if="props.selected"
      class="nodrag nopan pointer-events-auto absolute"
      :style="{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }"
    >
      <button
        title="Delete connection"
        aria-label="Delete connection"
        class="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-[#2a2a2a] text-zinc-200 shadow-lg hover:bg-[#3a3a3a] hover:text-white"
        @click.stop="onDelete"
      >
        <Scissors class="h-3.5 w-3.5" />
      </button>
    </div>
  </EdgeLabelRenderer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { BaseEdge, EdgeLabelRenderer, getBezierPath, type Position } from '@vue-flow/core'
import { Scissors } from 'lucide-vue-next'

const props = defineProps<{
  id: string
  sourceX: number
  sourceY: number
  targetX: number
  targetY: number
  sourcePosition: Position
  targetPosition: Position
  selected?: boolean
  style?: Record<string, unknown>
  markerEnd?: string
}>()

const bezier = computed(() =>
  getBezierPath({
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    sourcePosition: props.sourcePosition,
    targetX: props.targetX,
    targetY: props.targetY,
    targetPosition: props.targetPosition,
  }),
)
const edgePath = computed(() => bezier.value[0])
const labelX = computed(() => bezier.value[1])
const labelY = computed(() => bezier.value[2])

function onDelete() {
  window.dispatchEvent(new CustomEvent('stardream:canvas-delete-edge', { detail: { edgeId: props.id } }))
}
</script>
