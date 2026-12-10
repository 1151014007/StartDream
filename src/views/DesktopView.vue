<template>
  <div class="max-w-4xl mx-auto px-6 py-14 text-center">
    <Button variant="ghost" size="sm" class="text-sm text-zinc-400 hover:text-white" @click="go('/home')">
      <ArrowLeft class="size-4" :stroke-width="1.75" />
      返回即梦 AI 首页
    </Button>
    <h1 class="text-[32px] font-semibold mt-6">桌面客户端</h1>
    <p class="text-zinc-400 mt-3">即梦桌面端，让创作更进一步</p>
    <p class="text-zinc-400">连接本地素材文件夹，和桌面 Agent 一起在画布中创作。</p>
    <div class="flex flex-col sm:flex-row gap-3 justify-center mt-10">
      <Button size="lg" class="h-auto flex-col gap-1 !px-6 !py-3 rounded-full" @click="toast('下载 macOS 版（M1 及后续机型）')">
        <Download class="size-4" :stroke-width="1.75" />
        下载 macOS 版
        <span class="text-xs font-normal opacity-70">适用于 M1 及后续机型</span>
      </Button>
      <Button size="lg" class="h-auto flex-col gap-1 !px-6 !py-3 rounded-full" @click="toast('下载 macOS 版（Intel 芯片）')">
        <Download class="size-4" :stroke-width="1.75" />
        下载 macOS 版
        <span class="text-xs font-normal opacity-70">适用于 Intel 芯片机型</span>
      </Button>
      <Button size="lg" class="h-auto flex-col gap-1 !px-6 !py-3 rounded-full" @click="toast('下载 Windows 版')">
        <Download class="size-4" :stroke-width="1.75" />
        下载 Windows 版
        <span class="text-xs font-normal opacity-70">Windows 10 及以上版本</span>
      </Button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ArrowLeft, Download } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { useUiStore } from '@/stores/ui'

const router = useRouter()
const ui = useUiStore()
function toast(msg: string) { ui.showToast(msg) }
function go(to: string) { router.push(to) }
</script>
