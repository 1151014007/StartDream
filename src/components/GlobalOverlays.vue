<template>
  <!-- 开通会员弹窗（无独立路由） -->
  <div v-if="ui.showMembership" class="modal-backdrop" @click.self="closeMembership">
    <div class="modal-panel">
      <div class="px-6 pt-6 pb-2 text-center relative">
        <button class="absolute right-4 top-4 text-zinc-400 hover:text-white text-xl" @click="closeMembership">×</button>
        <h3 class="text-xl font-semibold">开通会员</h3>
        <p class="text-sm text-zinc-400 mt-1">解锁全部高级功能，让创作更自由</p>
      </div>
      <div class="px-6 py-4">
        <div class="flex gap-2">
          <button v-for="p in PLANS" :key="p.id" class="flex-1 rounded-xl border px-2 py-3 text-center transition-all" :class="plan === p.id ? 'border-accent bg-accent/10' : 'border-line hover:border-zinc-500'" @click="plan = p.id">
            <span class="block text-sm font-medium">{{ p.name }}</span>
            <span class="block mt-1 text-lg font-bold">￥{{ p.price }}<span class="text-xs font-normal text-zinc-400">{{ p.unit }}</span></span>
            <span class="block text-[11px] text-zinc-500 line-through">原价￥{{ p.origin }}</span>
          </button>
        </div>
        <ul class="mt-4 space-y-2 text-sm text-zinc-300">
          <li v-for="b in ['每月赠送积分', 'Seedream 5.5 无限次', 'Seedance 2.0', '专属模板', '去水印', '高清导出', '优先生成']" :key="b" class="flex gap-2"><span class="text-emerald-400">✓</span>{{ b }}</li>
        </ul>
        <button class="btn-accent w-full mt-5 !py-2.5" @click="toast('立即开通（mock，未接支付）')">立即开通</button>
      </div>
    </div>
  </div>
  <!-- 关闭会员时的挽留弹窗 -->
  <div v-if="showRetention" class="modal-backdrop !z-[60]" @click.self="showRetention = false">
    <div class="modal-panel !max-w-sm text-center p-6">
      <h3 class="font-semibold text-lg">季卡更划算！再想想？</h3>
      <p class="text-sm text-zinc-400 mt-2">季卡低至￥24.97/月，赠1200积分/月</p>
      <div class="flex gap-2 mt-5"><button class="btn-accent flex-1" @click="showRetention = false; ui.showMembership = true">收下福利</button><button class="btn-ghost flex-1" @click="showRetention = false">关闭</button></div>
    </div>
  </div>

  <!-- 积分超市弹窗 -->
  <div v-if="ui.showPoints" class="modal-backdrop" @click.self="ui.showPoints = false">
    <div class="modal-panel">
      <div class="px-6 pt-6 pb-2 relative">
        <button class="absolute right-4 top-4 text-zinc-400 hover:text-white text-xl" @click="ui.showPoints = false">×</button>
        <h3 class="text-xl font-semibold">购买积分</h3>
        <p class="text-sm text-zinc-400 mt-1">积分用于生成图片、视频、音频等创作</p>
      </div>
      <div class="px-6 py-4">
        <div class="flex gap-2 mb-4">
          <button v-for="t in ['积分包', '会员专享', '限时优惠', '兑换码']" :key="t" class="tab-btn" :class="pointsTab === t ? 'tab-on' : ''" @click="pointsTab = t">{{ t }}</button>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div v-for="p in POINT_PACKS" :key="p.credits" class="rounded-xl border border-line bg-ink-800 p-3 flex items-center justify-between">
            <span><span class="block font-semibold">{{ p.credits }}积分</span><span class="text-sm text-gold">￥{{ p.price }}</span></span>
            <button class="btn-ghost !py-1.5 !px-3" @click="toast(`购买 ${p.credits} 积分（mock，未接支付）`)">立即购买</button>
          </div>
        </div>
        <p class="text-xs text-zinc-500 mt-4 text-center">积分长期有效，不可退款</p>
      </div>
    </div>
  </div>

  <!-- 消息中心右侧抽屉：打开即清未读角标 -->
  <div v-if="ui.showMessageDrawer" class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/50" @click="ui.showMessageDrawer = false" />
    <div class="drawer-right absolute right-0 top-0 h-full w-[380px] max-w-[92vw] bg-ink-850 border-l border-line flex flex-col">
      <div class="flex items-center justify-between px-5 py-4 border-b border-line"><h3 class="font-semibold">消息中心</h3><button class="text-zinc-400 hover:text-white text-xl" @click="ui.showMessageDrawer = false">×</button></div>
      <div class="flex gap-2 px-5 pt-3">
        <button class="tab-btn" :class="msgTab === '互动' ? 'tab-on' : ''" @click="msgTab = '互动'">互动</button>
        <button class="tab-btn" :class="msgTab === '官方消息' ? 'tab-on' : ''" @click="msgTab = '官方消息'">官方消息</button>
      </div>
      <div class="flex-1 overflow-y-auto px-5 py-3 space-y-2">
        <p v-if="msgTab === '互动'" class="text-sm text-zinc-500 text-center pt-10">暂无消息</p>
        <template v-else>
          <button v-for="m in messages" :key="m.id" class="w-full text-left rounded-xl border border-line bg-ink-800 p-3 hover:border-zinc-500 transition-colors" @click="goDesktop">
            <span class="block text-sm">{{ m.title }}</span><span class="block text-xs text-zinc-500 mt-1">{{ m.time }} · 点击查看详情</span>
          </button>
        </template>
      </div>
    </div>
  </div>

  <!-- 系统设置子菜单弹窗：水印 / 绑定剪映 / 登录设备 -->
  <div v-if="ui.showWatermark" class="modal-backdrop" @click.self="ui.showWatermark = false">
    <div class="modal-panel !max-w-md p-6">
      <h3 class="font-semibold text-lg">AI 生成水印设置</h3>
      <label class="flex items-center justify-between mt-5 text-sm cursor-pointer">导出内容去除AI生成水印
        <input type="checkbox" v-model="watermarkOff" class="w-5 h-5 accent-violet-500" />
      </label>
      <button class="btn-accent w-full mt-6" @click="ui.showWatermark = false; toast('设置已保存（mock）')">保存设置</button>
    </div>
  </div>
  <div v-if="ui.showBindJianying" class="modal-backdrop" @click.self="ui.showBindJianying = false">
    <div class="modal-panel !max-w-md p-6 text-center">
      <h3 class="font-semibold text-lg">绑定剪映账号</h3>
      <p class="text-sm text-zinc-400 mt-2">是否绑定该剪映账号</p>
      <div class="flex gap-2 mt-6"><button class="btn-ghost flex-1" @click="toast('切换账号（mock）')">切换账号</button><button class="btn-accent flex-1" @click="ui.showBindJianying = false; toast('已确认绑定（mock，未真实绑定）')">确认</button><button class="btn-ghost flex-1" @click="ui.showBindJianying = false">关闭</button></div>
    </div>
  </div>
  <div v-if="ui.showDevices" class="modal-backdrop" @click.self="ui.showDevices = false">
    <div class="modal-panel !max-w-2xl p-6">
      <h3 class="font-semibold text-lg">登录设备管理</h3>
      <table class="w-full text-sm mt-4">
        <thead><tr class="text-left text-zinc-500 text-xs"><th class="py-2">设备名称</th><th>登录端</th><th>登录方式</th><th>登录时间</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="d in devices" :key="d.name + d.time" class="border-t border-line"><td class="py-2.5">{{ d.name }}</td><td>{{ d.client }}</td><td>{{ d.method }}</td><td>{{ d.time }}</td><td><button class="text-zinc-500" :disabled="d.current" :class="d.current ? 'opacity-40' : 'text-red-400 hover:text-red-300'">{{ d.current ? '此设备不可移除' : '移除' }}</button></td></tr>
        </tbody>
      </table>
      <p class="text-xs text-zinc-500 mt-3">共 4 页，当前第 1 页（mock 数据）</p>
    </div>
  </div>

  <!-- 下载 App 弹出卡片 -->
  <div v-if="ui.showDownloadApp" class="modal-backdrop" @click.self="ui.showDownloadApp = false">
    <div class="modal-panel !max-w-sm p-6 text-center">
      <h3 class="font-semibold text-lg">扫码下载即梦App</h3>
      <p class="text-sm text-zinc-400 mt-1">扫码或复制链接到手机端</p>
      <div class="w-40 h-40 mx-auto mt-5 rounded-xl bg-white/10 border border-line flex items-center justify-center text-zinc-400 text-sm">二维码占位</div>
      <button class="btn-ghost w-full mt-5" @click="toast('链接已复制（mock）')">复制链接</button>
    </div>
  </div>

  <!-- 作品详情弹窗（路由 /work/:id 打开，底层仍是当前页） -->
  <div v-if="ui.showWorkDetail" class="fixed inset-0 z-50 bg-ink-950/95 overflow-y-auto">
    <div class="max-w-6xl mx-auto px-4 py-6">
      <button class="btn-ghost mb-4" @click="ui.closeWork">← Back</button>
      <div class="grid lg:grid-cols-[1.6fr_1fr] gap-5">
        <div>
          <div class="relative aspect-video rounded-2xl overflow-hidden border border-line flex items-center justify-center" :style="{ background: work?.gradient }">
            <span class="text-5xl">▶</span>
            <span class="absolute top-3 right-3 text-xs px-2 py-0.5 rounded bg-black/60">1080P</span>
            <span class="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-black/60 to-transparent flex items-end px-3 pb-2 text-xs">05:25 · 播放 / 暂停 · 音量 · 倍速 · 全屏（mock 播放器）</span>
          </div>
          <h4 class="mt-4 text-sm font-medium text-zinc-300">相关作品</h4>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
            <WorkCard v-for="w in related" :key="w.id" :work="w" />
          </div>
        </div>
        <div class="rounded-2xl border border-line bg-ink-850 p-5 h-fit">
          <h3 class="text-xl font-semibold">{{ work?.title ?? '作品详情' }}</h3>
          <div class="flex items-center gap-2 mt-3">
            <span class="w-9 h-9 rounded-full bg-accent/30 flex items-center justify-center">{{ work?.author.slice(0, 1) }}</span>
            <span class="flex-1 text-sm">{{ work?.author }}</span>
            <button class="btn-ghost !py-1.5" @click="toast('已关注（mock）')">关注</button>
          </div>
          <p class="text-sm text-zinc-400 mt-3 leading-relaxed">末世求生题材短剧，丧尸围城之下的人性抉择。由 StarDream 画布工作流创作（占位文案）。</p>
          <div class="flex gap-1.5 mt-3"><span v-for="t in ['末世', '丧尸', '恐怖']" :key="t" class="chip">{{ t }}</span></div>
          <div class="flex gap-2 mt-4 text-sm">
            <button class="btn-ghost flex-1" @click="toast('已点赞（mock）')">♥ 点赞 {{ work?.likes }}</button>
            <button class="btn-ghost flex-1" @click="toast('评论（mock）')">评论</button>
            <button class="btn-ghost flex-1" @click="toast('已收藏（mock）')">收藏</button>
            <button class="btn-ghost flex-1" @click="toast('分享链接已复制（mock）')">分享</button>
          </div>
          <button class="btn-accent w-full mt-4" @click="ui.showReadonlyCanvas = true">查看创作过程</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 只读画布预览（二级弹窗） -->
  <div v-if="ui.showReadonlyCanvas" class="fixed inset-0 z-[60] bg-ink-950 flex flex-col">
    <div class="flex items-center gap-3 px-4 py-3 border-b border-line text-sm">
      <span class="flex-1 text-zinc-300">当前为只读模式，如需创作请点击 复制项目 / 关闭画布预览</span>
      <button class="btn-accent !py-1.5" @click="toast('已复制项目（mock）')">复制项目</button>
      <button class="btn-ghost !py-1.5" @click="ui.showReadonlyCanvas = false">关闭画布预览</button>
    </div>
    <div class="flex-1 flex min-h-0">
      <div class="w-64 border-r border-line p-4 text-sm space-y-2 overflow-y-auto">
        <p class="text-zinc-400">节点：174，边：309</p>
        <p v-for="g in ['片段集合一（33个成员）', '第十一季（26个成员）', '第一季（22个成员）']" :key="g" class="rounded-lg bg-ink-800 border border-line px-3 py-2">{{ g }}</p>
      </div>
      <div class="flex-1 relative overflow-hidden bg-ink-900">
        <div class="absolute inset-0 opacity-60" style="background-image: radial-gradient(circle, #2a3145 1px, transparent 1px); background-size: 24px 24px;" />
        <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid grid-cols-4 gap-3 w-[560px]">
          <div v-for="i in 8" :key="i" class="aspect-video rounded-xl border border-line flex items-center justify-center text-xs text-zinc-400" :style="{ background: GRADIENTS[i % GRADIENTS.length] }">节点 {{ i }}</div>
        </div>
        <p class="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs text-zinc-500">只读画布预览（mock 节点图）</p>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { GRADIENTS, OFFICIAL_MESSAGES, PLANS, POINT_PACKS, WORKS } from '../mock/data'
import { useUiStore } from '../stores/ui'
import WorkCard from './WorkCard.vue'

const ui = useUiStore()
const router = useRouter()
const plan = ref('monthly')
const pointsTab = ref('积分包')
const msgTab = ref('官方消息')
const showRetention = ref(false)
const watermarkOff = ref(false)
const messages = OFFICIAL_MESSAGES
const devices = [
  { name: 'Chrome', client: '即梦网页端', method: '验证码登录', time: '2026/12/09 18:26', current: true },
  { name: 'Chrome', client: '即梦网页端', method: '验证码登录', time: '2026/12/09 16:45', current: false },
  { name: 'Chrome', client: '即梦网页端', method: '验证码登录', time: '2026/11/13 15:05', current: false },
  { name: 'iPhone 15 Pro', client: '即梦App端', method: '未知', time: '2025/05/27 13:50', current: false },
]
const work = computed(() => WORKS.find((w) => w.id === ui.workDetailId) ?? WORKS[3])
const related = computed(() => WORKS.filter((w) => w.id !== work.value.id).slice(0, 6))

function toast(msg: string) { alert(msg) }
function closeMembership() { ui.showMembership = false; showRetention.value = true }
function goDesktop() { ui.showMessageDrawer = false; router.push('/desktop') }
</script>
