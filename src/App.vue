<template>
  <div class="h-screen flex flex-col bg-ink-950 text-zinc-100 overflow-hidden">
    <!-- 顶部促销通栏（主布局共用） -->
    <div v-if="ui.showPromoBanner && isMain" class="shrink-0 bg-gradient-to-r from-amber-500/90 via-orange-500/80 to-amber-500/90 text-black text-[13px]">
      <div class="flex items-center justify-center gap-3 px-4 py-1.5">
        <span class="font-mono font-semibold">⏱ {{ countdown }}</span>
        <span class="truncate">团队首选 💡 顶级模型 HappyWan 全新上线，团队会员低至￥0.08/秒 ｜ SD 2.5 720P 带参考视频￥0.15/秒起 ｜ 团队年卡 4.2 折起，赠 3 个月会员</span>
        <button class="shrink-0 rounded-full bg-black text-white text-xs px-3 py-1 hover:bg-zinc-800" @click="ui.showMembership = true">立即抢购</button>
        <button class="shrink-0 text-lg leading-none" @click="ui.showPromoBanner = false">×</button>
      </div>
    </div>

    <!-- 顶部栏：Logo + 搜索 + 消息 + 头像菜单 -->
    <header v-if="isMain" class="shrink-0 h-14 border-b border-line bg-ink-900 flex items-center gap-3 px-4">
      <RouterLink to="/home" class="shrink-0"><StarLogo /></RouterLink>
      <div class="flex-1" />
      <button class="btn-ghost !py-1.5" @click="ui.showPoints = true">积分 {{ user.user.credits }}</button>
      <button class="relative btn-ghost !py-1.5 !px-3" title="消息中心" @click="openMessages">🔔<span v-if="user.user.unread > 0" class="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-[10px] flex items-center justify-center">{{ user.user.unread }}</span></button>
      <div class="relative">
        <button class="flex items-center gap-2 rounded-full hover:bg-white/5 px-2 py-1" @click="showAvatarMenu = !showAvatarMenu">
          <span class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" :style="{ background: user.user.avatarColor }">星</span>
          <span class="text-sm hidden sm:block">{{ user.user.name }}</span>
        </button>
        <div v-if="showAvatarMenu" class="absolute right-0 top-11 z-40 w-64 rounded-xl border border-line bg-ink-800 shadow-lift py-1.5 text-sm">
          <div class="px-3 py-2 border-b border-line flex items-center gap-2">
            <span class="w-9 h-9 rounded-full flex items-center justify-center font-bold" :style="{ background: user.user.avatarColor }">星</span>
            <span class="flex-1 min-w-0"><span class="block truncate">{{ user.user.name }}</span><span class="block text-xs text-zinc-500">UID：{{ user.user.uid }} · 复制UID</span></span>
            <span class="text-xs text-zinc-400">{{ user.user.member === 'vip' ? '会员' : '免费' }}</span>
          </div>
          <button v-for="m in avatarMenu" :key="m.label" class="w-full text-left px-3 py-2 hover:bg-white/5 flex justify-between" @click="avatarAction(m.action)">{{ m.label }}<span v-if="m.hint" class="text-xs text-zinc-500">{{ m.hint }}</span></button>
          <div class="border-t border-line mt-1 pt-1">
            <button class="w-full text-left px-3 py-2 hover:bg-white/5 text-zinc-400" @click="showAvatarMenu = false; toast('退出登录（mock）')">退出</button>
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

    <button class="fixed bottom-4 right-4 z-40 btn-ghost !rounded-full shadow-lift" @click="toast('客服中心（mock）')">💬 客服中心</button>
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
const countdown = ref('05:03:29:07')

const isMain = computed(() => route.meta.layout !== 'canvas')
const avatarMenu = [
  { label: '个人主页', action: 'personal', hint: '' },
  { label: '积分余额', action: 'points', hint: '40' },
  { label: '升级会员', action: 'member', hint: '' },
  { label: '即梦插件与CLI', action: 'install', hint: '' },
  { label: '深色模式', action: 'dark', hint: '已开启' },
  { label: '权益兑换', action: 'toast', hint: '' },
  { label: '邀请好友', action: 'toast', hint: '' },
  { label: '产品更新及教程', action: 'toast', hint: '' },
  { label: '下载App', action: 'download-app', hint: '' },
  { label: '下载桌面客户端', action: 'desktop', hint: '' },
  { label: '系统设置', action: 'settings', hint: '' },
]

function toast(msg: string) { alert(msg) }
function openMessages() { ui.showMessageDrawer = true; user.clearUnread() }
function avatarAction(action: string) {
  showAvatarMenu.value = false
  if (action === 'personal') router.push('/personal/u1')
  else if (action === 'points') ui.showPoints = true
  else if (action === 'member') ui.showMembership = true
  else if (action === 'install') router.push('/install')
  else if (action === 'download-app') ui.showDownloadApp = true
  else if (action === 'desktop') router.push('/desktop')
  else if (action === 'settings') ui.showWatermark = true
  else toast('该功能为 mock 占位')
}

// /work/:id 打开作品详情弹窗，底层仍是当前页
watch(() => route.path, (p) => {
  if (p.startsWith('/work/')) ui.openWork(String(route.params.id))
  else if (ui.showWorkDetail) ui.closeWork()
}, { immediate: true })

onMounted(() => {
  canvasStore.loadCanvases()
  let total = 5 * 86400 + 3 * 3600 + 29 * 60 + 7
  setInterval(() => {
    total = Math.max(0, total - 1)
    const d = Math.floor(total / 86400); const h = Math.floor((total % 86400) / 3600)
    const m = Math.floor((total % 3600) / 60); const s = total % 60
    countdown.value = `${String(d).padStart(2, '0')}:${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }, 1000)
  // GenerateInput 切换创作类型时同步路由
  window.addEventListener('stardream:generate-type', (e: Event) => {
    const type = (e as CustomEvent<string>).detail
    router.push(`/generate?type=${type}`)
  })
})
</script>
