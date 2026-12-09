<template>
  <div class="max-w-5xl mx-auto px-6 py-10">
    <h1 class="text-[26px] font-semibold">在你的 Agent 里用即梦创作</h1>
    <p class="text-sm text-zinc-400 mt-2">复制命令给 Agent，即可在你的 Agent 里调用 StarDream 创作能力（mock 占位，命令格式待后端确认）。</p>
    <div class="flex gap-2 mt-6">
      <button class="tab-btn" :class="tab === 'cli' ? 'tab-on' : ''" @click="tab = 'cli'">即梦 CLI</button>
      <button class="tab-btn" :class="tab === 'doubao' ? 'tab-on' : ''" @click="tab = 'doubao'">豆包插件</button>
    </div>
    <div class="grid sm:grid-cols-2 gap-3 mt-5">
      <div v-for="c in cards" :key="c.title" class="rounded-2xl border border-line bg-ink-800 p-5">
        <h3 class="font-semibold">{{ c.title }}</h3>
        <p class="text-sm text-zinc-400 mt-1">{{ c.desc }}</p>
        <div class="flex gap-2 mt-4"><button class="btn-accent !py-1.5 flex-1" @click="copyCmd(c.title)">复制命令给 {{ tab === 'cli' ? 'Agent' : '豆包' }}</button><button class="btn-ghost !py-1.5" @click="toast('详细指南（mock，外部文档链接待填）')">详细指南</button></div>
      </div>
    </div>
    <div class="mt-8">
      <h2 class="font-semibold mb-3">创作场景</h2>
      <div class="flex gap-1.5 flex-wrap">
        <button v-for="s in ['生成视频', '短剧创作', '生成图片', '图片编辑']" :key="s" class="tab-btn" :class="scene === s ? 'tab-on' : ''" @click="scene = s">{{ s }}</button>
      </div>
      <div class="rounded-2xl border border-line bg-ink-800 p-4 mt-3">
        <p class="text-sm">示例提示词：一只穿着雨衣的小狗，在雨夜的霓虹街道上行走，赛博朋克风格</p>
        <div class="flex gap-2 mt-3"><button class="btn-ghost !py-1.5" @click="toast('提示词已复制（mock）')">复制提示词</button><button class="btn-accent !py-1.5" @click="toast('快速开始（mock）')">快速开始</button></div>
      </div>
    </div>
    <p class="text-xs text-zinc-500 mt-6">内测期间仅限会员使用。{{ tab === 'doubao' ? '限时赠送 2 次 Seedream 5.5 生图、10s Seedance 2.0 mini 720P 生视频。' : '' }}</p>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
const tab = ref('cli')
const scene = ref('生成视频')
const cards = computed(() => tab.value === 'cli'
  ? [{ title: '全能画布 CLI', desc: '生成视频、短剧创作、生成图片、图片编辑' }, { title: '短剧创作 CLI', desc: '生成短剧' }]
  : [{ title: '即梦插件', desc: '在豆包里调用即梦创作' }, { title: '即梦短剧插件', desc: '在豆包里生成短剧' }])
function toast(msg: string) { alert(msg) }
function copyCmd(title: string) { toast(`已复制 ${title} 的命令（mock）`) }
</script>
