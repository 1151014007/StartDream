<template>
  <span class="inline-flex items-center gap-2 select-none">
    <svg :width="size" :height="size" viewBox="0 0 32 32" fill="none" aria-label="StarDream">
      <path d="M16 1 L19.5 12.5 L31 16 L19.5 19.5 L16 31 L12.5 19.5 L1 16 L12.5 12.5 Z" fill="url(#sd-g)" />
      <path d="M25 3 L26.4 7.6 L31 9 L26.4 10.4 L25 15 L23.6 10.4 L19 9 L23.6 7.6 Z" fill="#f5c542" />
      <defs><linearGradient id="sd-g" x1="1" y1="1" x2="31" y2="31"><stop stop-color="#a78bfa" /><stop offset="1" stop-color="#6366f1" /></linearGradient></defs>
    </svg>
    <span v-if="showName" class="font-semibold tracking-tight text-[17px]">StarDream</span>
  </span>
</template>
<script setup lang="ts">
withDefaults(defineProps<{ size?: number; showName?: boolean }>(), { size: 28, showName: true })
</script>
