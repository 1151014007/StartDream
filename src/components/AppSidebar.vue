<template>
  <aside :class="['h-full bg-ink-900 border-r border-line flex flex-col shrink-0 transition-all duration-200', collapsed ? 'w-14' : 'w-60']">
    <div class="px-3 pt-3 pb-2">
      <button class="w-full flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-white/5 text-left" @click="showSpaceMenu = !showSpaceMenu">
        <span class="w-8 h-8 rounded-lg bg-accent/20 text-accent flex items-center justify-center text-sm font-bold shrink-0">星</span>
        <span v-if="!collapsed" class="flex-1 min-w-0">
          <span class="block text-sm font-medium truncate">个人空间</span>
          <span class="block text-[11px] text-zinc-500">仅自己可见</span>
        </span>
        <span v-if="!collapsed" class="text-zinc-500 text-xs">▾</span>
      </button>
      <div v-if="showSpaceMenu && !collapsed" class="mt-1 ml-2 rounded-xl border border-line bg-ink-800 p-2 text-sm">
        <div class="flex items-center gap-2 px-2 py-1.5"><span class="w-7 h-7 rounded-full bg-accent/30 flex items-center justify-center text-xs">星</span><span class="truncate">{{ user.user.name }}</span></div>
        <button class="btn-ghost w-full mt-1 !py-1.5" @click="showSpaceMenu = false">创建团队</button>
      </div>
    </div>

    <nav class="flex-1 overflow-y-auto px-2 space-y-0.5 text-sm">
      <template v-for="item in navMain" :key="item.to">
        <RouterLink :to="item.to" class="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-zinc-300 hover:bg-white/5 hover:text-white transition-colors" active-class="!bg-white/10 !text-white font-medium">
          <span class="w-5 text-center">{{ item.icon }}</span>
          <span v-if="!collapsed" class="flex-1">{{ item.label }}</span>
          <span v-if="!collapsed && item.badge" class="text-[10px] px-1.5 py-0.5 rounded-full bg-red-500/90 text-white">{{ item.badge }}</span>
        </RouterLink>
      </template>
      <div class="my-2 border-t border-line" />
      <template v-for="item in navModels" :key="item.to">
        <RouterLink :to="item.to" class="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-zinc-300 hover:bg-white/5 hover:text-white transition-colors" active-class="!bg-white/10 !text-white font-medium">
          <span class="w-5 text-center">{{ item.icon }}</span>
          <span v-if="!collapsed" class="flex-1">{{ item.label }}</span>
          <span v-if="!collapsed && item.badge" class="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/90 text-white">{{ item.badge }}</span>
        </RouterLink>
      </template>

      <div v-if="!collapsed" class="mt-4">
        <div class="flex items-center justify-between px-2.5 text-xs text-zinc-500"><span>对话</span><button class="hover:text-white" @click="toast('新建对话（mock）')">＋ 新建对话</button></div>
        <div class="mt-1 space-y-0.5">
          <button v-for="c in ['默认创作', '缺少女主角参考照片']" :key="c" class="w-full text-left rounded-lg px-2.5 py-1.5 text-zinc-400 hover:bg-white/5 hover:text-white text-[13px] truncate">{{ c }}</button>
        </div>
        <div class="flex items-center justify-between px-2.5 mt-4 text-xs text-zinc-500"><span>画布</span><button class="hover:text-white" @click="createCanvas">＋ 新建画布</button></div>
        <div class="mt-1 space-y-0.5">
          <button v-for="c in canvasStore.canvases" :key="c.id" class="w-full text-left rounded-lg px-2.5 py-1.5 text-zinc-400 hover:bg-white/5 hover:text-white text-[13px] truncate" @click="openCanvas(c.id)">{{ c.title }}</button>
        </div>
      </div>
    </nav>

    <div class="p-2 space-y-1 text-sm border-t border-line">
      <button class="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-white/5 text-left" @click="ui.showPoints = true"><span>🛍️</span><span v-if="!collapsed" class="flex-1 text-left">积分超市 <span class="text-[10px] text-gold">低至1.2折</span></span></button>
      <button class="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-white/5 text-left" @click="ui.showMembership = true"><span>👑</span><span v-if="!collapsed" class="flex-1 text-left">开通会员 <span class="text-[10px] text-gold">低至4.5折</span></span></button>
      <button class="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-white/5 text-left" @click="openMessages"><span>🔔</span><span v-if="!collapsed" class="flex-1 text-left">消息中心</span><span v-if="!collapsed && user.user.unread > 0" class="text-[10px] px-1.5 py-0.5 rounded-full bg-red-500 text-white">{{ user.user.unread }}</span></button>
      <button class="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-white/5 text-left" @click="go('/install')"><span>⌨️</span><span v-if="!collapsed">CLI</span></button>
      <div v-if="!collapsed" class="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-400"><span>积分 {{ user.user.credits }}</span><span class="text-zinc-600">·</span><span>{{ user.user.member === 'vip' ? '会员' : '免费版' }}</span></div>
      <button class="w-full text-left text-xs text-zinc-500 hover:text-zinc-300 px-2.5 py-1" @click="collapsed = !collapsed">{{ collapsed ? '展开侧边栏 →' : '← 收起侧边栏' }}</button>
    </div>
  </aside>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCanvasStore } from '../stores/canvas'
import { useUiStore } from '../stores/ui'
import { useUserStore } from '../stores/user'

const router = useRouter()
const canvasStore = useCanvasStore()
const ui = useUiStore()
const user = useUserStore()
const collapsed = ref(false)
const showSpaceMenu = ref(false)

const navMain = [
  { to: '/generate', label: '创作', icon: '✦' },
  { to: '/explore', label: '探索', icon: '🧭' },
  { to: '/canvas-home', label: '画布', icon: '▦', badge: 'Hot' },
  { to: '/tools', label: 'AI工具', icon: '🛠️' },
  { to: '/asset', label: '资产和主体', icon: '🗂️' },
]
const navModels = [
  { to: '/generate?type=image', label: 'Seedream 5.5', icon: '🖼️', badge: 'New' },
  { to: '/generate?type=audio', label: 'Seed Audio 1.5', icon: '🎙️', badge: 'New' },
  { to: '/novel', label: '短剧工作室', icon: '🎬' },
  { to: '/motion-studio', label: '动效工作室', icon: '✨', badge: 'Beta' },
  { to: '/marketing-studio', label: '营销工作室', icon: '📣' },
]

function go(to: string) { router.push(to) }
function toast(msg: string) { alert(msg) }
async function createCanvas() {
  const item = await canvasStore.createCanvas()
  router.push(`/canvas/${item.id}`)
}
function openCanvas(id: string) { router.push(`/canvas/${id}`) }
function openMessages() {
  ui.showMessageDrawer = true
  user.clearUnread()
}
</script>
