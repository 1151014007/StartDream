<!-- 拾取模式顶栏 + 底部提示（2026-12-10 画布第二轮普查原样）
     共用方：图层编辑“添加图片 → 从画布选择”、文本节点“添加参考 → 从画布选择”。
     两处进入同一套拾取模式，只改引用禁用的原始节点，不复制两份。
     顶部蓝条“从画布或资产面板选择 ×”；底部提示“在画布上选择受支持且已就绪的媒体素材。
     按 Esc 取消。无法引用原始节点”。Esc 与 × 由父级 CanvasEditorView 处理/监听。 -->
<template>
  <div class="absolute inset-x-0 top-0 z-50 pointer-events-none flex justify-center">
    <div data-testid="pick-mode-bar" class="pointer-events-auto mt-3 flex items-center gap-2 rounded-full bg-[#3b82f6] px-4 py-2 text-[13px] text-white shadow-lg">
      <span>从画布或资产面板选择</span>
      <button class="flex h-5 w-5 items-center justify-center rounded-full hover:bg-white/20" title="取消选择" data-testid="pick-mode-exit" @click="$emit('exit')">
        <X class="h-3.5 w-3.5" />
      </button>
    </div>
  </div>
  <div class="absolute inset-x-0 bottom-4 z-50 pointer-events-none flex justify-center">
    <p data-testid="pick-mode-hint" class="pointer-events-auto rounded-full border border-white/10 bg-[#1e1e1e] px-4 py-2 text-[13px] text-zinc-300 shadow-lg">在画布上选择受支持且已就绪的媒体素材。按 Esc 取消。无法引用原始节点</p>
  </div>
</template>

<script setup lang="ts">
import { X } from 'lucide-vue-next'

defineEmits<{ (e: 'exit'): void }>()
</script>
