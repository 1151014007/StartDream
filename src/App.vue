<template>
  <div class="h-screen flex flex-col bg-ink-950 text-zinc-100 overflow-hidden">
    <!-- 顶部促销通栏（复测第 1 节 + 普查第 1 节）：首页为橙红渐变；
         生成页为黄色渐变（创作页普查共性），文案轮播至少 3 条，右侧“去首页”按钮与 ✕ 关闭按钮。
         通栏整体、倒计时、“立即抢购”点开都是会员弹窗；右上角 × 点后消失，刷新恢复。 -->
    <div v-if="ui.showPromoBanner && isMain" class="shrink-0 h-[42px] text-black text-[13px] cursor-pointer" :class="isGenerate ? 'bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500' : 'bg-gradient-to-r from-orange-500 via-orange-600 to-red-500'" @click="ui.showMembership = true">
      <div class="h-full flex items-center justify-center gap-3 px-4">
        <span class="font-mono font-semibold shrink-0">⏱ {{ countdown }}</span>
        <span class="truncate">{{ bannerText }}</span>
        <button v-if="isGenerate" class="shrink-0 rounded-full bg-black text-white text-xs px-3 py-1" @click.stop="go('/home')">去首页</button>
        <button v-else class="shrink-0 rounded-full bg-white text-black text-xs px-3 py-1" @click.stop="ui.showMembership = true">立即抢购</button>
        <button class="shrink-0 text-lg leading-none text-black" title="关闭" @click.stop="ui.showPromoBanner = false">×</button>
      </div>
    </div>

    <!-- 顶部栏（复测第 2 节修正 + 普查第 2 节）：下载桌面端、企业服务、积分超市、开通会员、
         消息中心、CLI、积分、头像都在顶部右上角，不在侧边栏底部。 -->
    <header v-if="isMain" class="shrink-0 h-14 border-b border-line bg-ink-900 flex items-center gap-2 px-4">
      <RouterLink to="/home" class="shrink-0"><StarLogo /></RouterLink>
      <div class="flex-1" />
      <button class="btn-ghost !py-1.5 !border-0 !bg-transparent" @click="go('/desktop')">下载桌面端</button>
      <button class="btn-ghost !py-1.5 !border-0 !bg-transparent" @click="ui.showToast('企业服务（mock，未做独立页）')">企业服务</button>
      <button class="btn-ghost !py-1.5" @click="ui.showPoints = true">积分超市 <span class="text-[10px] text-orange-400">便宜 1.2 折</span></button>
      <button class="btn-ghost !py-1.5" @click="ui.showMembership = true">开通会员 <span class="text-[10px] text-orange-400">会员低至 4.5 折</span></button>
      <button class="relative btn-ghost !py-1.5 !px-3" title="消息中心" @click="openMessages">🔔<span v-if="user.user.unread > 0" class="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-[10px] flex items-center justify-center">{{ user.user.unread }}</span></button>
      <button class="btn-ghost !py-1.5 !border-0 !bg-transparent" @click="go('/install')">CLI</button>
      <!-- 普查 2.7：积分数字点开的是头像下拉菜单，不是积分页 -->
      <button class="btn-ghost !py-1.5" @click="showAvatarMenu = !showAvatarMenu">积分 {{ user.user.credits }}</button>
      <div class="relative">
        <button class="flex items-center gap-2 rounded-full hover:bg-white/5 px-2 py-1" @click="showAvatarMenu = !showAvatarMenu">
          <span class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" :style="{ background: user.user.avatarColor }">星</span>
          <span class="text-sm hidden sm:block">{{ user.user.name }}</span>
        </button>
        <div v-if="showAvatarMenu" class="absolute right-0 top-11 z-40 w-72 rounded-xl border border-line bg-ink-800 py-1.5 text-sm">
          <div class="px-3 py-2 border-b border-line flex items-center gap-2">
            <span class="w-9 h-9 rounded-full flex items-center justify-center font-bold" :style="{ background: user.user.avatarColor }">星</span>
            <span class="flex-1 min-w-0">
              <span class="block truncate">{{ user.user.name }}</span>
              <button class="block text-xs text-zinc-500 hover:text-white" @click="copyUid">UID：{{ user.user.uid }} · 复制UID</button>
            </span>
            <span class="text-xs text-zinc-400">{{ user.user.member === 'vip' ? '会员' : '免费' }}</span>
          </div>
          <!-- 头像菜单（普查 2.8）：带悬停展开子菜单 -->
          <div v-for="m in avatarMenu" :key="m.label" class="relative" @mouseenter="hoverSub = m.sub ?? null" @mouseleave="hoverSub = null">
            <button class="w-full text-left px-3 py-2 hover:bg-white/5 flex justify-between items-center" @click="avatarAction(m.action)">
              <span>{{ m.label }}</span><span v-if="m.hint" class="text-xs text-zinc-500">{{ m.hint }}</span><span v-if="m.sub" class="text-xs text-zinc-500">▸</span>
            </button>
            <div v-if="m.sub && hoverSub === m.sub" class="absolute left-0 top-0 -translate-x-full z-40 w-56 rounded-xl border border-line bg-ink-800 py-1.5">
              <template v-if="m.sub === 'dark'">
                <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="ui.showToast('浅色模式（mock，未做浅色主题）')">浅色模式</button>
                <button class="w-full text-left px-3 py-2 hover:bg-white/5 flex justify-between" @click="showAvatarMenu = false">深色模式 <span class="text-emerald-400">✓</span></button>
              </template>
              <template v-else-if="m.sub === 'updates'">
                <a class="block px-3 py-2 hover:bg-white/5" href="https://bytedance.larkoffice.com/wiki/QxMCwlqmhisbwhklwPLctMyNncb" target="_blank" rel="noreferrer">更新日志</a>
                <a class="block px-3 py-2 hover:bg-white/5" href="https://bytedance.larkoffice.com/wiki/F95cwC8nniilgbkmUX6cSJLengh" target="_blank" rel="noreferrer">教程专区</a>
                <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="ui.showToast('即梦课堂（mock，未做独立页，官方 /academy/courses）')">即梦课堂</button>
              </template>
              <template v-else-if="m.sub === 'settings'">
                <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="showAvatarMenu = false; ui.showWatermark = true">AI 生成水印设置</button>
                <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="showAvatarMenu = false; ui.showBindJianying = true">绑定剪映账号</button>
                <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="showAvatarMenu = false; ui.showDevices = true">登录设备管理</button>
              </template>
              <template v-else-if="m.sub === 'other'">
                <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="ui.showToast('版权授权管理（mock，官方 /auth-application/page，未做）')">版权授权管理</button>
                <div class="relative" @mouseenter="hoverSub2 = 'protocols'" @mouseleave="hoverSub2 = null">
                  <button class="w-full text-left px-3 py-2 hover:bg-white/5 flex justify-between">平台协议 <span class="text-xs text-zinc-500">▸</span></button>
                  <div v-if="hoverSub2 === 'protocols'" class="absolute left-0 top-0 -translate-x-full z-40 w-56 rounded-xl border border-line bg-ink-800 py-1.5">
                    <a class="block px-3 py-2 hover:bg-white/5" href="https://lf9-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/17620dba-f821-4a18-85f9-b8b11f73304a.html" target="_blank" rel="noreferrer">用户服务协议</a>
                    <a class="block px-3 py-2 hover:bg-white/5" href="https://lf3-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/fadfa00e-21c4-41ac-a1ac-c694e7ccedca.html" target="_blank" rel="noreferrer">隐私政策</a>
                    <a class="block px-3 py-2 hover:bg-white/5" href="https://lf9-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/jimeng_community_guidelines.html" target="_blank" rel="noreferrer">社区自律公约</a>
                    <a class="block px-3 py-2 hover:bg-white/5" href="https://lf3-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/330fd20a-7a83-4931-969d-feca39c914be.html" target="_blank" rel="noreferrer">AI 功能使用须知</a>
                  </div>
                </div>
                <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="showAvatarMenu = false; ui.showLicense = true">资质证照</button>
              </template>
            </div>
          </div>
          <div class="border-t border-line mt-1 pt-1">
            <!-- 普查漏点：退出未点（为保住登录），这里保留 mock -->
            <button class="w-full text-left px-3 py-2 hover:bg-white/5 text-zinc-400" @click="showAvatarMenu = false; ui.showToast('退出登录（mock）')">退出</button>
          </div>
        </div>
      </div>
    </header>

    <div class="flex-1 flex min-h-0">
      <AppSidebar v-if="isMain" />
      <main class="flex-1 min-w-0 overflow-y-auto bg-ink-950">
        <RouterView />
      </main>
    </div>

    <!-- Toast：顶部中央深灰药丸 + 蓝色对勾（动效专项第 11 项） -->
    <div v-if="ui.toastMsg" class="fixed top-4 left-1/2 -translate-x-1/2 z-[100] rounded-full bg-zinc-800 border border-line px-4 py-2 text-sm flex items-center gap-2">
      <span class="text-sky-400">✓</span>{{ ui.toastMsg }}
    </div>
    <!-- 客服中心：普查第 8 节只验证到加载帮助中心 iframe，面板内按钮未确认（mock） -->
    <button class="fixed bottom-4 right-4 z-40 btn-ghost !rounded-full" @click="ui.showToast('客服中心（mock，面板内按钮未确认）')">💬 客服中心</button>
    <GlobalOverlays />
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppSidebar from './components/AppSidebar.vue'
import GlobalOverlays from './components/GlobalOverlays.vue'
import StarLogo from './components/StarLogo.vue'
import { useCanvasStore } from './stores/canvas'
import { useUiStore } from './stores/ui'
import { useUserStore } from './stores/user'

const route = useRoute()
const router = useRouter()
const ui = useUiStore()
const user = useUserStore()
const canvasStore = useCanvasStore()
const showAvatarMenu = ref(false)
const hoverSub = ref<string | null>(null)
const hoverSub2 = ref<string | null>(null)
const countdown = ref('04 : 23 : 11 : 36')

const isMain = computed(() => route.meta.layout !== 'canvas')
const isGenerate = computed(() => route.path === '/generate')
// 通栏文案轮播（创作页普查共性，至少 3 条；轮播间隔未测出，暂定 5 秒）
const bannerTexts = [
  '团队首选 💡 顶级模型 HappyWan 全新上线，团队会员低至￥0.08/秒 ｜ SD 2.5 720P 带参考视频￥0.15/秒起 ｜ 团队年卡 4.2 折起，赠 3 个月会员，首 3 月加赠 6.05 万积分/席位/月',
  '全新音频模型一站式多模型平台 HappyWan 最高赠送 60 条低至￥0.09/秒 Seedance 2.5 Flash 低至￥0.05/秒',
  '全年积分加赠最高 4 张延期卡 + 月得 10 万积分 SeedAudio 1.5 带参考输入 0.15 元/分钟起 Seedance 2.5 720P 带参考视频 0.16 元/秒起',
]
const bannerIndex = ref(0)
const bannerText = computed(() => isGenerate.value ? bannerTexts[bannerIndex.value % bannerTexts.length] : bannerTexts[0])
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
  if (action === 'dark' || action === 'updates' || action === 'settings' || action === 'other') return // 悬停展开子菜单，不直接跳转
  showAvatarMenu.value = false
  if (action === 'personal') router.push('/personal/u1')
  else if (action === 'credit-usage') ui.showCreditUsage = true
  else if (action === 'member') ui.showMembership = true
  else if (action === 'install') router.push('/install')
  else if (action === 'redeem') ui.showRedeem = true
  else if (action === 'invite') ui.showInvite = true
  else if (action === 'download-app') ui.showDownloadApp = true
  else if (action === 'desktop') router.push('/desktop')
  else ui.showToast('该功能为 mock 占位')
}

// /work/:id 打开作品详情弹窗，底层仍是当前页
watch(() => route.path, (p) => {
  if (p.startsWith('/work/')) ui.openWork(String(route.params.id))
  else if (ui.showWorkDetail) ui.closeWork()
}, { immediate: true })

onMounted(() => {
  canvasStore.loadCanvases()
  let total = 4 * 86400 + 23 * 3600 + 11 * 60 + 36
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
