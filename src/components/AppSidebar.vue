<template>
  <!-- 左侧边栏（首页 v2，按调研·复测第 2 节 + 普查第 3 节）
       约 224px 宽、纯黑底；收起变约 70px 图标栏（动效专项第 9 项）。
       角标只留：画布 Hot、Seedream 5.5 New、Seed Audio 1.5 New、动效工作室 Beta；
       短剧、营销工作室无角标（普查 3.7 修正）。
       底部留空：积分/会员/消息/CLI 已移到顶部右上角（复测第 2 节修正）。 -->
  <aside :class="['h-full bg-[#191919] border-r border-white/10 flex flex-col shrink-0', collapsed ? (isGenerate ? 'w-[62px]' : 'w-[70px]') : (isGenerate ? 'w-[240px]' : 'w-[240px]')]">
    <div class="px-3 pt-4 pb-3 flex items-start gap-1 relative">
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" class="flex-1 min-w-0 justify-start gap-2 rounded-xl px-2 py-2 hover:bg-white/5 h-auto font-normal">
            <Avatar class="size-8 rounded-lg after:rounded-lg">
              <AvatarFallback class="rounded-lg bg-[#3b82f6]/20 text-[#3b82f6] text-sm font-bold">星</AvatarFallback>
            </Avatar>
            <span v-if="!collapsed" class="flex-1 min-w-0">
              <span class="block text-sm font-medium truncate">个人空间</span>
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" class="w-56 bg-[#191919] border-white/10">
          <DropdownMenuLabel class="text-xs text-zinc-500">当前空间</DropdownMenuLabel>
          <div class="flex items-center gap-2 px-2 py-1.5">
            <Avatar class="size-7">
              <AvatarFallback class="bg-[#3b82f6]/30 text-xs">星</AvatarFallback>
            </Avatar>
            <span class="truncate text-sm">{{ user.user.name }}</span>
          </div>
          <DropdownMenuLabel class="text-xs text-zinc-500">个人空间 / 团队空间</DropdownMenuLabel>
          <DropdownMenuItem @click="ui.showToast('团队空间即将上线')">创建团队</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <!-- 收起按钮只在侧边栏顶部右上角（底部不再放“收起侧边栏”） -->
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" size="icon" class="shrink-0 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white" @click="collapsed = !collapsed">
              <ChevronRight v-if="collapsed" class="size-4" :stroke-width="2" />
              <ChevronLeft v-else class="size-4" :stroke-width="2" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{{ collapsed ? '展开侧边栏' : '收起侧边栏' }}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>

    <nav ref="navRef" class="flex-1 overflow-y-auto px-2 space-y-0.5 text-sm" @scroll="updateAtBottom">
      <template v-for="item in navMain" :key="item.to">
        <RouterLink :to="item.to" class="flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-zinc-300 hover:bg-white/5 hover:text-white" active-class="!bg-white/10 !text-white font-medium">
          <span class="w-5 shrink-0 flex items-center justify-center"><component :is="item.icon" class="size-[18px]" :stroke-width="1.75" /></span>
          <span v-if="!collapsed" class="flex-1">{{ item.label }}</span>
          <Badge v-if="!collapsed && item.badge" class="h-4 px-1.5 py-0 text-[10px] rounded-full text-white" :class="item.badgeClass">{{ item.badge }}</Badge>
        </RouterLink>
      </template>
      <Separator class="my-2 bg-white/10" />
      <template v-for="item in navModels" :key="item.to">
        <RouterLink :to="item.to" class="flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-zinc-300 hover:bg-white/5 hover:text-white" active-class="!bg-white/10 !text-white font-medium">
          <span class="w-5 shrink-0 flex items-center justify-center"><component :is="item.icon" class="size-[18px]" :stroke-width="1.75" /></span>
          <span v-if="!collapsed" class="flex-1 min-w-0">
            <span class="block">{{ item.label }}</span>
            <span v-if="item.sub" class="block text-[11px] text-zinc-500">{{ item.sub }}</span>
          </span>
          <Badge v-if="!collapsed && item.badge" class="h-4 px-1.5 py-0 text-[10px] rounded-full text-white shrink-0" :class="item.badgeClass">{{ item.badge }}</Badge>
        </RouterLink>
      </template>

      <div v-if="!collapsed" class="mt-4">
        <div class="px-2.5 text-xs text-zinc-500">对话</div>
        <div class="mt-1 space-y-0.5">
          <Button variant="ghost" class="w-full justify-start rounded-lg px-2.5 py-2 text-zinc-400 hover:bg-white/5 hover:text-white text-[13px] h-auto font-normal" @click="go('/generate?workspace=0')"><span class="truncate min-w-0">默认创作</span></Button>
          <Button variant="ghost" class="w-full justify-start rounded-lg px-2.5 py-2 text-zinc-400 hover:bg-white/5 hover:text-white text-[13px] h-auto font-normal" @click="go('/generate?workspace=24529945972748')"><span class="truncate min-w-0">缺少女主角参考照片</span></Button>
        </div>
        <div class="px-2.5 mt-5 text-xs text-zinc-500">画布</div>
        <div class="mt-1 space-y-0.5">
          <!-- 画布组固定为官方历史：3D导演台 ×2、未命名画布 ×2、视频创作；点开进画布首页。
               本次新建的画布追加在后面（store 里 id 以 c- 开头的才是本次新建，c1/c2 是旧种子，不再重复显示）。 -->
          <Button v-for="c in canvasHistory" :key="c.id" variant="ghost" class="w-full justify-start rounded-lg px-2.5 py-2 text-zinc-400 hover:bg-white/5 hover:text-white text-[13px] h-auto font-normal" @click="openHistoryCanvas(c)"><span class="truncate min-w-0">{{ c.title }}</span></Button>
          <Button v-for="c in newCanvases" :key="c.id" variant="ghost" class="w-full justify-start rounded-lg px-2.5 py-2 text-zinc-400 hover:bg-white/5 hover:text-white text-[13px] h-auto font-normal" @click="openCanvas(c.id)"><span class="truncate min-w-0">{{ c.title }}</span></Button>
        </div>
      </div>

      <!-- 生成页底部入口（差单第 3 项）：资产库/积分超市/开通会员/消息中心/CLI 不再固定钉在侧边栏底部，
           放在可滚动区里；其中资产库/积分超市/开通会员三行只在侧栏滚动到底部时出现、首屏不出现
           （visibility 占位保留高度，保证总能滚到底；无滚动条时直接显示）。 -->
      <Separator v-if="isGenerate" class="mt-4 bg-white/10" />
      <div v-if="isGenerate" class="space-y-0.5 text-sm pt-2">
        <div :class="atBottom ? '' : 'invisible'">
          <Button variant="ghost" class="w-full justify-start gap-2 px-2.5 py-2 h-auto text-zinc-300 hover:text-white" @click="go('/asset')"><span class="w-5 shrink-0 flex items-center justify-center"><Folder class="size-[18px]" :stroke-width="1.75" /></span><span v-if="!collapsed" class="flex-1 text-left">资产库</span></Button>
          <Button variant="ghost" class="w-full justify-start gap-2 px-2.5 py-2 h-auto text-zinc-300 hover:text-white" @click="ui.showPoints = true"><span class="w-5 shrink-0 flex items-center justify-center"><ShoppingBag class="size-[18px]" :stroke-width="1.75" /></span><span v-if="!collapsed" class="flex-1 text-left">积分超市 <span class="text-[10px] text-orange-400">低至1.2折</span></span></Button>
          <Button variant="ghost" class="w-full justify-start gap-2 px-2.5 py-2 h-auto text-zinc-300 hover:text-white" @click="ui.showMembership = true"><span class="w-5 shrink-0 flex items-center justify-center"><Crown class="size-[18px]" :stroke-width="1.75" /></span><span v-if="!collapsed" class="flex-1 text-left">开通会员 <span class="text-[10px] text-orange-400">会员低至4.5折</span></span></Button>
        </div>
        <Button variant="ghost" class="w-full justify-start gap-2 px-2.5 py-2 h-auto text-zinc-300 hover:text-white" @click="openMessages"><span class="w-5 shrink-0 flex items-center justify-center"><Bell class="size-[18px]" :stroke-width="1.75" /></span><span v-if="!collapsed" class="flex-1 text-left">消息中心</span></Button>
        <Button variant="ghost" class="w-full justify-start gap-2 px-2.5 py-2 h-auto text-zinc-300 hover:text-white" @click="go('/install')"><span class="w-5 shrink-0 flex items-center justify-center"><Terminal class="size-[18px]" :stroke-width="1.75" /></span><span v-if="!collapsed" class="flex-1 text-left">CLI</span></Button>
        <div class="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-400">
          <Avatar class="size-8">
            <AvatarFallback class="text-sm font-bold text-white" :style="{ background: user.user.avatarColor }">星</AvatarFallback>
          </Avatar>
          <span v-if="!collapsed">积分 {{ user.user.credits }} · {{ user.user.name }}</span>
        </div>
      </div>
    </nav>
  </aside>
</template>
<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Compass,
  Crown,
  Folder,
  Image,
  LayoutGrid,
  Megaphone,
  Mic,
  ShoppingBag,
  Sparkles,
  Terminal,
  WandSparkles,
  Wrench,
} from 'lucide-vue-next'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useCanvasStore } from '../stores/canvas'
import { useUiStore } from '../stores/ui'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const isGenerate = computed(() => route.path === '/generate')
const canvasStore = useCanvasStore()
const ui = useUiStore()
const user = useUserStore()
// 生成页底部三行（资产库/积分超市/开通会员）只在侧栏滚动到底部时出现：
// 首屏不出现；visibility 占位保留高度，滚到底后才显示；内容无溢出时直接显示。
const navRef = ref<HTMLElement | null>(null)
const atBottom = ref(false)
function updateAtBottom() {
  const el = navRef.value
  if (!el) return
  atBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight <= 8
}
function refreshAtBottom() { void nextTick(updateAtBottom) }
onMounted(() => {
  refreshAtBottom()
  window.addEventListener('resize', updateAtBottom)
})
onUnmounted(() => window.removeEventListener('resize', updateAtBottom))
watch(isGenerate, refreshAtBottom)
watch(() => canvasStore.canvases.length, refreshAtBottom)
const collapsed = computed({ get: () => ui.sidebarCollapsed, set: (v: boolean) => { ui.sidebarCollapsed = v } })

const navMain = [
  { to: '/home', label: '创作', icon: Sparkles, badge: '', badgeClass: '' },
  { to: '/explore', label: '探索', icon: Compass, badge: '', badgeClass: '' },
  { to: '/canvas-home', label: '画布', icon: LayoutGrid, badge: 'Hot', badgeClass: 'bg-orange-500/90' },
  { to: '/tools', label: 'AI工具', icon: Wrench, badge: '', badgeClass: '' },
  { to: '/asset', label: '资产和主体', icon: Folder, badge: '', badgeClass: '' },
]
const navModels = [
  { to: '/generate?type=image&entry=seedream55', label: 'Seedream 5.5', sub: '', icon: Image, badge: 'New', badgeClass: 'bg-blue-500/90' },
  { to: '/generate?type=audio', label: 'Seed Audio 1.5', sub: '', icon: Mic, badge: 'New', badgeClass: 'bg-blue-500/90' },
  { to: '/novel', label: '短剧工作室', sub: '', icon: Clapperboard, badge: '', badgeClass: '' },
  { to: '/motion-studio', label: '动效工作室', sub: '', icon: WandSparkles, badge: 'Beta', badgeClass: 'bg-zinc-500/90' },
  { to: '/marketing-studio', label: '营销工作室', sub: '', icon: Megaphone, badge: '', badgeClass: '' },
]

function go(to: string) { router.push(to) }
function openMessages() { ui.showMessageDrawer = true; user.clearUnread() }
// 画布组固定历史（差单第 3 项，官方 6 条全部可见无截断）：未命名画布、3D导演台 ×2、未命名画布 ×2、视频创作
const canvasHistory = [
  { id: 'hist-unnamed-0', title: '未命名画布' },
  { id: 'hist-3d-1', title: '3D导演台' },
  { id: 'hist-3d-2', title: '3D导演台' },
  { id: 'hist-unnamed-1', title: '未命名画布' },
  { id: 'hist-unnamed-2', title: '未命名画布' },
  { id: 'hist-video', title: '视频创作' },
]
// 本次新建的画布（store 里 id 以 c- 开头；c1/c2 是旧种子，已包含在固定历史里，不重复显示）
const newCanvases = computed(() => canvasStore.canvases.filter((c) => c.id.startsWith('c-')))
function openHistoryCanvas(_c: { id: string; title: string }) { router.push('/canvas-home') }
function openCanvas(id: string) { router.push(`/canvas/${id}`) }
</script>
