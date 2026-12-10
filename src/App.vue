<template>
  <div class="h-screen flex flex-col text-zinc-100 overflow-hidden" style="background: #0a0a0f">
    <!-- 顶部促销通栏：两种创意轮播（差单第 2 项，2026-12-10 15:29 核对）——
         ① 深蓝黑底“团队首选 顶级模型 HappyWan 全新上线…”＋立即抢购（无倒计时）；
         ② 黄→橙渐变“全新音频模型 全年积分加赠…”＋倒计时（自制每秒递减）。
         每 5 秒切一次；通栏整体、“立即抢购”点开都是会员弹窗；× 点后消失，刷新恢复。 -->
    <div v-if="ui.showPromoBanner && isMain" class="shrink-0 h-[42px] text-[13px] cursor-pointer" :class="bannerDark ? 'text-white' : 'text-black'" :style="bannerDark ? 'background: linear-gradient(90deg, #101c33 0%, #0a0f1c 100%)' : 'background: linear-gradient(90deg, #fde68a 0%, #fbbf24 55%, #fb923c 100%)'" @click="ui.showMembership = true">
      <div class="h-full flex items-center justify-center gap-3 px-4">
        <span v-if="!bannerDark" class="flex items-center gap-0.5 font-mono font-semibold shrink-0">
          <span v-for="(seg, i) in countdownParts" :key="i" class="bg-black/15 rounded px-1 py-0.5">{{ seg }}</span>
        </span>
        <Badge v-if="bannerTag" class="shrink-0 h-auto px-1.5 py-0.5 text-[11px] rounded bg-red-500 text-white">{{ bannerTag }}</Badge>
        <span class="truncate">{{ bannerText }}</span>
        <Button v-if="isGenerate" class="shrink-0 rounded-full bg-black text-white hover:bg-black text-xs px-3 py-1 h-7" @click.stop="go('/home')">去首页</Button>
        <Button v-else class="shrink-0 rounded-full bg-white text-black hover:bg-white text-xs px-3 py-1 h-7" @click.stop="ui.showMembership = true">立即抢购</Button>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button variant="ghost" size="icon-sm" class="shrink-0 hover:bg-black/10" :class="bannerDark ? 'text-white hover:text-white' : 'text-black hover:text-black'" @click.stop="ui.showPromoBanner = false"><X class="size-4" :stroke-width="2" /></Button>
            </TooltipTrigger>
            <TooltipContent>关闭</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>

    <!-- 顶部栏（复测第 2 节修正 + 普查第 2 节）：下载桌面端、企业服务、积分超市、开通会员、
         消息中心、CLI、积分、头像都在顶部右上角，不在侧边栏底部。 -->
    <header v-if="isMain" class="shrink-0 h-14 border-b border-white/10 bg-[#0a0a0f] flex items-center gap-2 px-4">
      <RouterLink to="/home" class="shrink-0"><StarLogo /></RouterLink>
      <div class="flex-1" />
      <Button variant="ghost" @click="go('/desktop')">下载桌面端</Button>
      <Button variant="ghost" @click="ui.showToast('企业服务')">企业服务</Button>
      <Button variant="ghost" @click="ui.showPoints = true">积分超市 <span class="text-[10px] text-orange-400">便宜 1.2 折</span></Button>
      <Button variant="ghost" @click="ui.showMembership = true">开通会员 <span class="text-[10px] text-orange-400">会员低至 4.5 折</span></Button>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" class="relative px-3" @click="openMessages"><Bell class="size-4" :stroke-width="1.75" /></Button>
          </TooltipTrigger>
          <TooltipContent>消息中心</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <Button variant="ghost" @click="go('/install')">CLI</Button>
      <!-- 普查 2.7：积分数字点开的是头像下拉菜单，不是积分页 -->
      <Button variant="ghost" @click="showAvatarMenu = !showAvatarMenu">积分 {{ user.user.credits }}</Button>
      <DropdownMenu v-model:open="showAvatarMenu">
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" class="flex items-center gap-2 rounded-full hover:bg-white/5 px-2 py-1 h-auto font-normal">
            <Avatar class="size-8">
              <AvatarFallback class="text-sm font-bold text-white" :style="{ background: user.user.avatarColor }">星</AvatarFallback>
            </Avatar>
            <span class="text-sm hidden sm:block">{{ user.user.name }}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-72 bg-[#191919] border-white/10">
          <div class="px-3 py-2 border-b border-white/10 flex items-center gap-2">
            <Avatar class="size-9">
              <AvatarFallback class="font-bold text-white" :style="{ background: user.user.avatarColor }">星</AvatarFallback>
            </Avatar>
            <span class="flex-1 min-w-0">
              <span class="block truncate">{{ user.user.name }}</span>
              <Button variant="ghost" class="block h-auto px-0 py-0 text-xs text-zinc-500 hover:text-white hover:bg-transparent justify-start font-normal" @click="copyUid">UID：{{ user.user.uid }} · 复制UID</Button>
            </span>
            <Badge variant="secondary" class="shrink-0 text-xs">{{ user.user.member === 'vip' ? '会员' : '免费' }}</Badge>
          </div>
          <!-- 头像菜单（普查 2.8）：带子菜单的四项用 DropdownMenuSub -->
          <template v-for="m in avatarMenu" :key="m.label">
            <DropdownMenuSub v-if="m.sub">
              <DropdownMenuSubTrigger>
                <span class="flex-1">{{ m.label }}</span>
                <span v-if="m.hint" class="text-xs text-zinc-500">{{ m.hint }}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent side="left" class="w-56 bg-[#191919] border-white/10">
                <template v-if="m.sub === 'dark'">
                  <DropdownMenuItem @click="ui.showToast('浅色模式')">浅色模式</DropdownMenuItem>
                  <DropdownMenuItem @click="showAvatarMenu = false"><span class="flex-1">深色模式</span><Check class="size-4 text-[#3b82f6]" :stroke-width="2" /></DropdownMenuItem>
                </template>
                <template v-else-if="m.sub === 'updates'">
                  <DropdownMenuItem as-child><a href="https://bytedance.larkoffice.com/wiki/QxMCwlqmhisbwhklwPLctMyNncb" target="_blank" rel="noreferrer">更新日志</a></DropdownMenuItem>
                  <DropdownMenuItem as-child><a href="https://bytedance.larkoffice.com/wiki/F95cwC8nniilgbkmUX6cSJLengh" target="_blank" rel="noreferrer">教程专区</a></DropdownMenuItem>
                  <DropdownMenuItem @click="showAvatarMenu = false; go('/academy/courses')">即梦课堂</DropdownMenuItem>
                </template>
                <template v-else-if="m.sub === 'settings'">
                  <DropdownMenuItem @click="showAvatarMenu = false; ui.showWatermark = true">AI 生成水印设置</DropdownMenuItem>
                  <DropdownMenuItem @click="showAvatarMenu = false; ui.showBindJianying = true">绑定剪映账号</DropdownMenuItem>
                  <DropdownMenuItem @click="showAvatarMenu = false; ui.showDevices = true">登录设备管理</DropdownMenuItem>
                </template>
                <template v-else-if="m.sub === 'other'">
                  <DropdownMenuItem @click="ui.showToast('版权授权管理')">版权授权管理</DropdownMenuItem>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger><span class="flex-1">平台协议</span></DropdownMenuSubTrigger>
                    <DropdownMenuSubContent side="left" class="w-56 bg-[#191919] border-white/10">
                      <DropdownMenuItem as-child><a href="https://lf9-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/17620dba-f821-4a18-85f9-b8b11f73304a.html" target="_blank" rel="noreferrer">用户服务协议</a></DropdownMenuItem>
                      <DropdownMenuItem as-child><a href="https://lf3-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/fadfa00e-21c4-41ac-a1ac-c694e7ccedca.html" target="_blank" rel="noreferrer">隐私政策</a></DropdownMenuItem>
                      <DropdownMenuItem as-child><a href="https://lf9-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/jimeng_community_guidelines.html" target="_blank" rel="noreferrer">社区自律公约</a></DropdownMenuItem>
                      <DropdownMenuItem as-child><a href="https://lf3-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/330fd20a-7a83-4931-969d-feca39c914be.html" target="_blank" rel="noreferrer">AI 功能使用须知</a></DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuItem @click="showAvatarMenu = false; ui.showLicense = true">资质证照</DropdownMenuItem>
                </template>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem v-else @click="avatarAction(m.action)">
              <span class="flex-1">{{ m.label }}</span>
              <span v-if="m.hint" class="text-xs text-zinc-500">{{ m.hint }}</span>
            </DropdownMenuItem>
          </template>
          <DropdownMenuSeparator />
          <!-- 普查漏点：退出未点（为保住登录） -->
          <DropdownMenuItem class="text-zinc-400" @click="showAvatarMenu = false; ui.showToast('退出登录')">退出</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>

    <div class="flex-1 flex min-h-0">
      <AppSidebar v-if="isMain" />
      <main class="flex-1 min-w-0 overflow-y-auto bg-transparent">
        <RouterView />
      </main>
    </div>

    <!-- 客服中心：全局唯一浮钮（所有主布局页面共用），点开全局客服面板（见 SupportCenter.vue） -->
    <Button v-if="isMain" data-testid="support-fab" variant="ghost" class="fixed bottom-4 right-4 z-40 !rounded-full" @click="ui.showSupport = true"><MessageCircle class="size-4" :stroke-width="1.75" /> 客服中心</Button>
    <SupportCenter />
    <GlobalOverlays />
    <Toaster position="top-center" :duration="3000" />
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Bell, Check, MessageCircle, X } from 'lucide-vue-next'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Toaster } from '@/components/ui/sonner'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import AppSidebar from './components/AppSidebar.vue'
import GlobalOverlays from './components/GlobalOverlays.vue'
import StarLogo from './components/StarLogo.vue'
import SupportCenter from './components/SupportCenter.vue'
import { useCanvasStore } from './stores/canvas'
import { useUiStore } from './stores/ui'
import { useUserStore } from './stores/user'

const route = useRoute()
const router = useRouter()
const ui = useUiStore()
const user = useUserStore()
const canvasStore = useCanvasStore()
const showAvatarMenu = ref(false)
const countdown = ref('04 : 07 : 50 : 14')
const countdownParts = computed(() => countdown.value.split(' : '))

const isMain = computed(() => route.meta.layout !== 'canvas')
const isGenerate = computed(() => route.path === '/generate')
// 通栏文案轮播：两种创意，首页和生成页都轮播，间隔 5 秒
const bannerTexts = [
  { tag: '团队首选', dark: true, text: '顶级模型 HappyWan 全新上线，团队会员低至￥0.08/秒 ｜ SD 2.5 720P 带参考视频￥0.15/秒起 ｜ 团队年卡 4.2 折起，赠 3 个月会员，首 3 月加赠 6.05 万积分/席位/月' },
  { tag: '全新音频模型', dark: false, text: '一站式多模型平台，HappyWan 最高赠送 60 条低至￥0.09/秒，Seedance 2.5 Flash 低至￥0.05/秒' },
  { tag: '全新音频模型', dark: false, text: '全年积分加赠：最高 4 张延期卡 + 月得 10 万积分 ｜ 旗舰音频 + 视频模型享限时消耗折扣：SeedAudio 1.5 带参考输入 0.15 元/分钟起，Seedance 2.5 720P 带参考视频 0.16 元/秒起' },
]
const bannerIndex = ref(0)
const bannerText = computed(() => bannerTexts[bannerIndex.value % bannerTexts.length].text)
const bannerTag = computed(() => bannerTexts[bannerIndex.value % bannerTexts.length].tag)
const bannerDark = computed(() => bannerTexts[bannerIndex.value % bannerTexts.length].dark === true)
const avatarMenu = [
  { label: '个人主页', action: 'personal', hint: '' },
  { label: '积分余额', action: 'credit-usage', hint: '40' },
  { label: '升级会员', action: 'member', hint: '' },
  { label: '即梦插件与CLI', action: 'install', hint: '' },
  { label: '深色模式', action: 'dark', hint: '已开启', sub: 'dark' },
  { label: '权益兑换', action: 'redeem', hint: '' },
  { label: '邀请好友得奖励', action: 'invite', hint: '' },
  { label: '产品更新及教程', action: 'updates', hint: '', sub: 'updates' },
  { label: '下载App', action: 'download-app', hint: '' },
  { label: '下载桌面客户端', action: 'desktop', hint: '' },
  { label: '系统设置', action: 'settings', hint: '', sub: 'settings' },
  { label: '其他', action: 'other', hint: '', sub: 'other' },
]

function go(to: string) { router.push(to) }
function copyUid() { ui.showToast('UID 复制成功') }
function openMessages() { ui.showMessageDrawer = true; user.clearUnread() }
function avatarAction(action: string) {
  showAvatarMenu.value = false
  if (action === 'personal') router.push('/personal/u1')
  else if (action === 'credit-usage') ui.showCreditUsage = true
  else if (action === 'member') ui.showMembership = true
  else if (action === 'install') router.push('/install')
  else if (action === 'redeem') ui.showRedeem = true
  else if (action === 'invite') ui.showInvite = true
  else if (action === 'download-app') ui.showDownloadApp = true
  else if (action === 'desktop') router.push('/desktop')
  else ui.showToast('该功能暂未开放')
}

// /work/:id 打开作品详情弹窗，底层仍是当前页
watch(() => route.path, (p) => {
  if (p.startsWith('/work/')) ui.openWork(String(route.params.id))
  else if (ui.showWorkDetail) ui.closeWork()
}, { immediate: true })

onMounted(() => {
  canvasStore.loadCanvases()
  // 倒计时自制动态：从 4 天 7 小时 50 分 14 秒起（按 Vc 最新截图的量级），每秒减 1，归零停在 0
  let total = 4 * 86400 + 7 * 3600 + 50 * 60 + 14
  setInterval(() => {
    total = Math.max(0, total - 1)
    const d = Math.floor(total / 86400); const h = Math.floor((total % 86400) / 3600)
    const m = Math.floor((total % 3600) / 60); const s = total % 60
    countdown.value = `${String(d).padStart(2, '0')} : ${String(h).padStart(2, '0')} : ${String(m).padStart(2, '0')} : ${String(s).padStart(2, '0')}`
  }, 1000)
  setInterval(() => { bannerIndex.value = (bannerIndex.value + 1) % bannerTexts.length }, 5000)
  // GenerateInput 切换创作类型时同步路由
  window.addEventListener('stardream:generate-type', (e: Event) => {
    const type = (e as CustomEvent<string>).detail
    router.push(`/generate?type=${type}`)
  })
})
</script>
