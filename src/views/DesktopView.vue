<template>
  <div class="max-w-4xl mx-auto px-6 py-14 text-center">
    <RouterLink to="/home" class="text-sm text-zinc-400 hover:text-white">← 返回即梦 AI 首页</RouterLink>
    <h1 class="text-[32px] font-semibold mt-6">桌面客户端</h1>
    <p class="text-zinc-400 mt-3">即梦桌面端，让创作更进一步</p>
    <p class="text-zinc-400">连接本地素材文件夹，和桌面 Agent 一起在画布中创作。</p>
    <div class="flex flex-col sm:flex-row gap-3 justify-center mt-10">
      <button class="btn-primary !px-6 !py-3" @click="toast('下载 macOS 版（M1 及后续机型，mock，未真实下载）')">下载 macOS 版<br /><span class="text-xs font-normal opacity-70">适用于 M1 及后续机型</span></button>
      <button class="btn-primary !px-6 !py-3" @click="toast('下载 macOS 版（Intel 芯片，mock）')">下载 macOS 版<br /><span class="text-xs font-normal opacity-70">适用于 Intel 芯片机型</span></button>
      <button class="btn-primary !px-6 !py-3" @click="toast('下载 Windows 版（mock）')">下载 Windows 版<br /><span class="text-xs font-normal opacity-70">Windows 10 及以上版本</span></button>
    </div>
    <p class="text-xs text-zinc-500 mt-6">当前版本 1.2.487（下载链接文件名，页面正文未显示版本号）</p>
  </div>
</template>
<script setup lang="ts">
function toast(msg: string) { alert(msg) }
</script>
