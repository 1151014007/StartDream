<template>
  <!-- 左侧边栏（首页 v2，按调研·复测第 2 节 + 普查第 3 节）
       约 224px 宽、纯黑底；收起变约 70px 图标栏（动效专项第 9 项）。
       角标只留：画布 Hot、Seedream 5.5 New、Seed Audio 1.5 New、动效工作室 Beta；
       短剧、营销工作室无角标（普查 3.7 修正）。
       底部留空：积分/会员/消息/CLI 已移到顶部右上角（复测第 2 节修正）。 -->
  <aside :class="['h-full bg-black border-r border-line flex flex-col shrink-0', collapsed ? (isGenerate ? 'w-[62px]' : 'w-[70px]') : (isGenerate ? 'w-[228px]' : 'w-56')]">
    <div class="px-3 pt-3 pb-2">
      <button class="w-full flex items-center gap-2 rounded-xl px-2 py-2 hover:bg-white/5 text-left" @click="showSpaceMenu = !showSpaceMenu">
        <span class="w-8 h-8 rounded-lg bg-accent/20 text-accent flex items-center justify-center text-sm font-bold shrink-0">星</span>
        <span v-if="!collapsed" class="flex-1 min-w-0">
          <span class="block text-sm font-medium truncate">个人空间</span>
          <span class="block text-[11px] text-zinc-500">仅自己可见</span>
        </span>
        <!-- 普查 3.3：个人空间旁“创作”按钮→/home -->
        <span v-if="!collapsed" class="text-xs text-zinc-400 hover:text-white shrink-0" @click.stop="go('/home')">创作</span>
        <span v-if="!collapsed" class="text-zinc-500 text-xs">＋</span>
      </button>
      <div v-if="showSpaceMenu && !collapsed" class="mt-1 ml-2 rounded-xl border border-line bg-ink-800 p-2 text-sm">
        <p class="px-2 py-1 text-xs text-zinc-500">当前空间</p>
        <div class="flex items-center gap-2 px-2 py-1.5"><span class="w-7 h-7 rounded-full bg-accent/30 flex items-center justify-center text-xs">星</span><span class="truncate">{{ user.user.name }}</span></div>
        <p class="px-2 py-1 text-xs text-zinc-500">个人空间 / 团队空间（mock 占位）</p>
        <button class="btn-ghost w-full mt-1 !py-1.5" @click="showSpaceMenu = false; ui.showToast('创建团队（mock，未接后端）')">创建团队</button>
      </div>
    </div>

    <nav class="flex-1 overflow-y-auto px-2 space-y-0.5 text-sm">
      <template v-for="item in navMain" :key="item.to">
        <RouterLink :to="item.to" class="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-zinc-300 hover:bg-white/5 hover:text-white" active-class="!bg-white/10 !text-white font-medium">
          <span class="w-5 text-center shrink-0">{{ item.icon }}</span>
          <span v-if="!collapsed" class="flex-1">{{ item.label }}</span>
          <span v-if="!collapsed && item.badge" class="text-[10px] px-1.5 py-0.5 rounded-full text-white" :class="item.badgeClass">{{ item.badge }}</span>
        </RouterLink>
      </template>
      <div class="my-2 border-t border-line" />
      <template v-for="item in navModels" :key="item.to">
        <RouterLink :to="item.to" class="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-zinc-300 hover:bg-white/5 hover:text-white" active-class="!bg-white/10 !text-white font-medium">
          <span class="w-5 text-center shrink-0">{{ item.icon }}</span>
          <span v-if="!collapsed" class="flex-1 min-w-0">
            <span class="block">{{ item.label }}</span>
            <span v-if="item.sub" class="block text-[11px] text-zinc-500">{{ item.sub }}</span>
          </span>
          <span v-if="!collapsed && item.badge" class="text-[10px] px-1.5 py-0.5 rounded-full text-white shrink-0" :class="item.badgeClass">{{ item.badge }}</span>
        </RouterLink>
      </template>

      <div v-if="!collapsed" class="mt-4">
        <div class="flex items-center justify-between px-2.5 text-xs text-zinc-500"><span>对话</span><button class="hover:text-white" @click="go('/generate')">＋ 新建对话</button></div>
        <div class="mt-1 space-y-0.5">
          <button class="w-full text-left rounded-lg px-2.5 py-1.5 text-zinc-400 hover:bg-white/5 hover:text-white text-[13px] truncate" @click="go('/generate?workspace=0')">默认创作</button>
          <button class="w-full text-left rounded-lg px-2.5 py-1.5 text-zinc-400 hover:bg-white/5 hover:text-white text-[13px] truncate" @click="go('/generate?workspace=24529945972748')">缺少女主角参考照片</button>
        </div>
        <div class="flex items-center justify-between px-2.5 mt-4 text-xs text-zinc-500"><span>画布</span><button class="hover:text-white" @click="createCanvas">＋ 新建画布</button></div>
        <div class="mt-1 space-y-0.5">
          <button v-for="c in canvasStore.canvases" :key="c.id" class="w-full text-left rounded-lg px-2.5 py-1.5 text-zinc-400 hover:bg-white/5 hover:text-white text-[13px] truncate" @click="openCanvas(c.id)">{{ c.title }}</button>
        </div>
      </div>
    </nav>

    <!-- 底部：首页留空（复测第 2 节修正：积分/会员/消息在顶部右上角）；
         生成页按创作页普查共性显示：资产库、积分超市、开通会员、消息中心、CLI、积分 40、头像。 -->
    <div v-if="isGenerate" class="px-2 pb-1 space-y-0.5 text-sm border-t border-line pt-2">
      <button class="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-zinc-300 hover:bg-white/5 hover:text-white text-left" @click="go('/asset')"><span class="w-5 text-center shrink-0">🗂️</span><span v-if="!collapsed" class="flex-1">资产库</span></button>
      <button class="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-zinc-300 hover:bg-white/5 hover:text-white text-left" @click="ui.showPoints = true"><span class="w-5 text-center shrink-0">🛍️</span><span v-if="!collapsed" class="flex-1">积分超市 <span class="text-[10px] text-orange-400">低至1.2折</span></span></button>
      <button class="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-zinc-300 hover:bg-white/5 hover:text-white text-left" @click="ui.showMembership = true"><span class="w-5 text-center shrink-0">👑</span><span v-if="!collapsed" class="flex-1">开通会员 <span class="text-[10px] text-orange-400">会员低至4.5折</span></span></button>
      <button class="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-zinc-300 hover:bg-white/5 hover:text-white text-left" @click="openMessages"><span class="w-5 text-center shrink-0">🔔</span><span v-if="!collapsed" class="flex-1">消息中心</span></button>
      <button class="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-zinc-300 hover:bg-white/5 hover:text-white text-left" @click="go('/install')"><span class="w-5 text-center shrink-0">⌨️</span><span v-if="!collapsed" class="flex-1">CLI</span></button>
      <div class="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-400">
        <span class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0" :style="{ background: user.user.avatarColor }">星</span>
        <span v-if="!collapsed">积分 {{ user.user.credits }} · {{ user.user.name }}</span>
      </div>
    </div>
    <div class="p-2 border-t border-line">
      <button class="w-full text-left text-xs text-zinc-500 hover:text-zinc-300 px-2.5 py-1" @click="collapsed = !collapsed">{{ collapsed ? '展开侧边栏 →' : '← 收起侧边栏' }}</button>
    </div>
  </aside>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCanvasStore } from '../stores/canvas'
import { useUiStore } from '../stores/ui'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const isGenerate = computed(() => route.path === '/generate')
const canvasStore = useCanvasStore()
const ui = useUiStore()
const user = useUserStore()
// 收起态放全局 store：首页瀑布流要据此重排（收起每行 5 张、展开每行 4 张，动效专项第 9 项）
const collapsed = computed({ get: () => ui.sidebarCollapsed, set: (v: boolean) => { ui.sidebarCollapsed = v } })
const showSpaceMenu = ref(false)

const navMain = [
  { to: '/explore', label: '探索', icon: '🧭', badge: '', badgeClass: '' },
  { to: '/canvas-home', label: '画布', icon: '▦', badge: 'Hot', badgeClass: 'bg-orange-500/90' },
  { to: '/tools', label: 'AI工具', icon: '🛠️', badge: '', badgeClass: '' },
  { to: '/asset', label: '资产和主体', icon: '🗂️', badge: '', badgeClass: '' },
]
const navModels = [
  { to: '/generate?type=image&entry=seedream55', label: 'Seedream 5.5', sub: '文生图/图生图 · 智能绘画', icon: '🖼️', badge: 'New', badgeClass: 'bg-blue-500/90' },
  { to: '/generate?type=audio', label: 'Seed Audio 1.5', sub: '', icon: '🎙️', badge: 'New', badgeClass: 'bg-blue-500/90' },
  { to: '/novel', label: '短剧工作室', sub: '', icon: '🎬', badge: '', badgeClass: '' },
  { to: '/motion-studio', label: '动效工作室', sub: '', icon: '✨', badge: 'Beta', badgeClass: 'bg-zinc-500/90' },
  { to: '/marketing-studio', label: '营销工作室', sub: '', icon: '📣', badge: '', badgeClass: '' },
]

function go(to: string) { router.push(to) }
function openMessages() { ui.showMessageDrawer = true; user.clearUnread() }
async function createCanvas() {
  const item = await canvasStore.createCanvas()
  router.push(`/canvas/${item.id}`)
}
function openCanvas(id: string) { router.push(`/canvas/${id}`) }
</script>
