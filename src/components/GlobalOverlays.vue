<template>
  <!-- 开通会员弹窗（普查第 1/2 节）：个人订阅/团队订阅、“购买积分”“会员兑换”“企业采购”、轮播点 -->
  <div v-if="ui.showMembership" class="modal-backdrop" @click.self="closeMembership">
    <div class="modal-panel">
      <div class="px-6 pt-6 pb-2 text-center relative">
        <button class="absolute right-4 top-4 text-zinc-400 hover:text-white text-xl" @click="closeMembership">×</button>
        <h3 class="text-xl font-semibold">开通会员</h3>
        <p class="text-sm text-zinc-400 mt-1">解锁全部高级功能，让创作更自由</p>
      </div>
      <div class="px-6 py-4">
        <div class="flex gap-2 justify-center mb-4">
          <button class="tab-btn" :class="subType === 'personal' ? 'tab-on' : ''" @click="subType = 'personal'">个人订阅</button>
          <button class="tab-btn" :class="subType === 'team' ? 'tab-on' : ''" @click="subType = 'team'">团队订阅</button>
        </div>
        <div class="flex gap-2">
          <button v-for="p in PLANS" :key="p.id" class="flex-1 rounded-xl border px-2 py-3 text-center" :class="plan === p.id ? 'border-accent bg-accent/10' : 'border-line hover:border-zinc-500'" @click="plan = p.id">
            <span class="block text-sm font-medium">{{ p.name }}</span>
            <span class="block mt-1 text-lg font-bold">￥{{ p.price }}<span class="text-xs font-normal text-zinc-400">{{ p.unit }}</span></span>
            <span class="block text-[11px] text-zinc-500 line-through">原价￥{{ p.origin }}</span>
          </button>
        </div>
        <ul class="mt-4 space-y-2 text-sm text-zinc-300">
          <li v-for="b in ['每月赠送积分', 'Seedream 5.5 无限次', 'Seedance 2.0', '专属模板', '去水印', '高清导出', '优先生成']" :key="b" class="flex gap-2"><span class="text-emerald-400">✓</span>{{ b }}</li>
        </ul>
        <button class="btn-accent w-full mt-5 !py-2.5" @click="ui.showToast('立即开通（mock，未接支付）')">立即开通</button>
        <div class="flex gap-2 mt-3">
          <button class="btn-ghost flex-1 !py-2" @click="ui.showMembership = false; ui.showPoints = true">购买积分</button>
          <button class="btn-ghost flex-1 !py-2" @click="ui.showToast('会员兑换（mock，未接后端）')">会员兑换</button>
          <button class="btn-ghost flex-1 !py-2" @click="ui.showToast('企业采购（mock，未做独立页）')">企业采购</button>
        </div>
        <div class="flex justify-center gap-1.5 mt-4">
          <span v-for="i in 3" :key="i" class="w-1.5 h-1.5 rounded-full" :class="i === 1 ? 'bg-white' : 'bg-zinc-600'" />
        </div>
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

  <!-- 积分超市：全屏“购买积分”页（普查第 2.3 节：不是弹窗，是全屏页） -->
  <div v-if="ui.showPoints" class="fixed inset-0 z-50 bg-ink-950 overflow-y-auto">
    <div class="max-w-4xl mx-auto px-6 py-8">
      <div class="flex items-start justify-between">
        <div>
          <h3 class="text-2xl font-semibold">购买积分</h3>
          <p class="text-sm text-zinc-400 mt-1">积分用于生成图片、视频、音频等创作</p>
        </div>
        <button class="text-zinc-400 hover:text-white text-2xl leading-none" @click="ui.showPoints = false">×</button>
      </div>
      <div class="flex gap-2 mt-6">
        <button v-for="t in ['本周超值推荐', '限时加量包', '日常补给包', '专用积分']" :key="t" class="tab-btn" :class="pointsTab === t ? 'tab-on' : ''" @click="pointsTab = t">{{ t }}</button>
      </div>
      <!-- 未确认：各标签的具体包内容未验证（购买按钮按红线未点），这里共用积分包列表，mock 占位 -->
      <p class="text-xs text-zinc-500 mt-4">各标签的具体包内容未确认（mock 占位，共用积分包列表）。</p>
      <div class="grid grid-cols-2 gap-2.5 mt-3">
        <div v-for="p in POINT_PACKS" :key="p.credits" class="rounded-xl border border-line bg-ink-800 p-3 flex items-center justify-between">
          <span><span class="block font-semibold">{{ p.credits }}积分</span><span class="text-sm text-gold">￥{{ p.price }}</span></span>
          <button class="btn-ghost !py-1.5 !px-3" @click="ui.showToast(`购买 ${p.credits} 积分（mock，未接支付）`)">立即购买</button>
        </div>
      </div>
      <p class="text-xs text-zinc-500 mt-4 text-center">积分长期有效，不可退款</p>
    </div>
  </div>

  <!-- 积分用量抽屉（普查 2.8：积分余额点开，订阅 0/充值 0/赠送 40，含积分延期、调整优先顺序、全部、积分规则） -->
  <div v-if="ui.showCreditUsage" class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/50" @click="ui.showCreditUsage = false" />
    <div class="absolute right-0 top-0 h-full w-[380px] max-w-[92vw] bg-ink-850 border-l border-line flex flex-col">
      <div class="flex items-center justify-between px-5 py-4 border-b border-line"><h3 class="font-semibold">积分用量</h3><button class="text-zinc-400 hover:text-white text-xl" @click="ui.showCreditUsage = false">×</button></div>
      <div class="p-5 text-sm space-y-3">
        <p class="text-2xl font-bold">40 <span class="text-sm font-normal text-zinc-400">积分</span></p>
        <p class="text-zinc-400">订阅 0 / 充值 0 / 赠送 40</p>
        <div class="flex flex-wrap gap-2">
          <button class="chip" @click="ui.showToast('积分延期（mock）')">积分延期</button>
          <button class="chip" @click="ui.showToast('调整优先顺序（mock）')">调整优先顺序</button>
          <button class="chip" @click="ui.showToast('全部（mock）')">全部</button>
          <button class="chip" @click="ui.showToast('积分规则（mock）')">积分规则</button>
        </div>
        <p class="text-xs text-zinc-500">积分明细未确认（mock 占位）。</p>
      </div>
    </div>
  </div>

  <!-- 权益兑换弹窗（普查 2.8：请输入兑换码，立即兑换禁用，兑换须知） -->
  <div v-if="ui.showRedeem" class="modal-backdrop" @click.self="ui.showRedeem = false">
    <div class="modal-panel !max-w-md p-6">
      <h3 class="font-semibold text-lg">权益兑换</h3>
      <input v-model="redeemCode" class="w-full mt-4 rounded-xl bg-white/5 border border-line px-3 py-2.5 text-sm outline-none" placeholder="请输入兑换码" />
      <button class="btn-accent w-full mt-4" :disabled="!redeemCode.trim()" @click="ui.showToast('兑换（mock，未接后端）')">立即兑换</button>
      <p class="text-xs text-zinc-500 mt-3">兑换须知（mock 占位，具体规则未确认）。</p>
    </div>
  </div>

  <!-- 邀请好友弹窗（普查 2.8：活动规则、查看邀请明细、复制邀请码） -->
  <div v-if="ui.showInvite" class="modal-backdrop" @click.self="ui.showInvite = false">
    <div class="modal-panel !max-w-md p-6">
      <h3 class="font-semibold text-lg">邀请好友得奖励</h3>
      <p class="text-sm text-zinc-400 mt-2">活动规则（mock 占位，具体规则未确认）。</p>
      <div class="flex gap-2 mt-5">
        <button class="btn-ghost flex-1" @click="ui.showToast('查看邀请明细（mock）')">查看邀请明细</button>
        <button class="btn-accent flex-1" @click="ui.showToast('邀请码已复制（mock）')">复制邀请码</button>
      </div>
    </div>
  </div>

  <!-- 资质证照浮层（普查 2.8） -->
  <div v-if="ui.showLicense" class="modal-backdrop" @click.self="ui.showLicense = false">
    <div class="modal-panel !max-w-md p-6">
      <h3 class="font-semibold text-lg">资质证照</h3>
      <ul class="mt-4 space-y-2 text-sm">
        <li><a class="text-sky-400 hover:underline" href="https://lf9-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/jimeng_certification.html" target="_blank" rel="noreferrer">营业执照</a></li>
        <li><a class="text-sky-400 hover:underline" href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">ICP 备案</a></li>
        <li><a class="text-sky-400 hover:underline" href="https://beian.mps.gov.cn/#/query/webSearch" target="_blank" rel="noreferrer">粤公网安备（44030002004191）</a></li>
        <li class="text-zinc-400">网络文化经营许可证</li>
        <li class="text-zinc-400">增值电信业务经营许可证</li>
        <li class="text-zinc-400">京 ICP 证 2025004382 号</li>
      </ul>
    </div>
  </div>

  <!-- 消息中心右侧抽屉：打开即清未读角标；宽约 320px（动效专项第 8 项） -->
  <div v-if="ui.showMessageDrawer" class="fixed inset-0 z-50">
    <div class="absolute inset-0 bg-black/50" @click="ui.showMessageDrawer = false" />
    <div class="absolute right-0 top-0 h-full w-[320px] max-w-[92vw] bg-ink-850 border-l border-line flex flex-col">
      <div class="flex items-center justify-between px-5 py-4 border-b border-line"><h3 class="font-semibold">消息中心</h3><button class="text-zinc-400 hover:text-white text-xl" @click="ui.showMessageDrawer = false">×</button></div>
      <div class="flex gap-2 px-5 pt-3">
        <button class="tab-btn" :class="msgTab === '互动' ? 'tab-on' : ''" @click="msgTab = '互动'">互动</button>
        <button class="tab-btn" :class="msgTab === '官方消息' ? 'tab-on' : ''" @click="msgTab = '官方消息'">官方消息</button>
      </div>
      <div class="flex-1 overflow-y-auto px-5 py-3 space-y-2">
        <p v-if="msgTab === '互动'" class="text-sm text-zinc-500 text-center pt-10">暂无消息</p>
        <template v-else>
          <!-- 未确认：官方消息 2-17 条未逐条点（普查漏点自查第 1 条），只保留实测列出的标题 -->
          <button v-for="m in messages" :key="m.id" class="w-full text-left rounded-xl border border-line bg-ink-800 p-3 hover:border-zinc-500" @click="goDesktop">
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
      <button class="btn-accent w-full mt-6" @click="ui.showWatermark = false; ui.showToast('设置已保存（mock）')">保存设置</button>
    </div>
  </div>
  <div v-if="ui.showBindJianying" class="modal-backdrop" @click.self="ui.showBindJianying = false">
    <div class="modal-panel !max-w-md p-6 text-center">
      <h3 class="font-semibold text-lg">绑定剪映账号</h3>
      <p class="text-sm text-zinc-400 mt-2">是否绑定该剪映账号</p>
      <div class="flex gap-2 mt-6"><button class="btn-ghost flex-1" @click="ui.showToast('切换账号（mock）')">切换账号</button><button class="btn-accent flex-1" @click="ui.showBindJianying = false; ui.showToast('已确认绑定（mock，未真实绑定）')">确认</button><button class="btn-ghost flex-1" @click="ui.showBindJianying = false">关闭</button></div>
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
      <button class="btn-ghost w-full mt-5" @click="ui.showToast('链接已复制')">复制链接</button>
    </div>
  </div>

  <!-- 作品详情弹窗（路由 /work/:id 打开，底层仍是当前页；普查第 9 节）
       注意：官方 ShowcaseVideo 详情里没找到点赞/评论按钮，这里已去掉。 -->
  <div v-if="ui.showWorkDetail" class="fixed inset-0 z-50 bg-ink-950/95 overflow-y-auto">
    <div class="max-w-6xl mx-auto px-4 py-6">
      <button class="btn-ghost mb-4" @click="ui.closeWork">← Back</button>
      <div class="grid lg:grid-cols-[1.6fr_1fr] gap-5">
        <div>
          <div class="relative aspect-video rounded-2xl overflow-hidden border border-line flex items-center justify-center" :style="{ background: work?.gradient }">
            <span class="text-5xl">▶</span>
            <span class="absolute top-3 right-3 text-xs px-2 py-0.5 rounded bg-black/60">{{ work?.quality ?? '1080P' }}</span>
            <span class="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-black/60 to-transparent flex items-end px-3 pb-2 text-xs">{{ work?.duration ?? '05:25' }} · 播放 / 暂停 · 音量 · 倍速 · 全屏（mock 播放器）</span>
          </div>
          <h4 class="mt-4 text-sm font-medium text-zinc-300">相关作品</h4>
          <!-- 普查 9.8：相关作品顶部 10 个作品标签页可切换 -->
          <div class="flex gap-1.5 mt-2 flex-wrap">
            <button v-for="w in relatedTabs" :key="w.id" class="chip" :class="w.id === work?.id ? 'chip-on' : ''" @click="ui.openWork(w.id)">{{ w.title }}</button>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
            <WorkCard v-for="w in related" :key="w.id" :work="w" />
          </div>
        </div>
        <div class="rounded-2xl border border-line bg-ink-850 p-5 h-fit">
          <h3 class="text-xl font-semibold">{{ work?.title ?? '作品详情' }}</h3>
          <p class="text-xs text-zinc-500 mt-1">内容由AI生成</p>
          <div class="flex items-center gap-2 mt-3">
            <span class="w-9 h-9 rounded-full bg-accent/30 flex items-center justify-center">{{ work?.author.slice(0, 1) }}</span>
            <span class="flex-1 text-sm">{{ work?.author }}</span>
            <button class="btn-ghost !py-1.5" @click="ui.showToast('已关注（mock）')">关注</button>
          </div>
          <p class="text-sm text-zinc-400 mt-3 leading-relaxed">末世求生题材短剧，丧尸围城之下的人性抉择。由 StarDream 画布工作流创作（占位文案）。</p>
          <div class="flex gap-1.5 mt-3"><span v-for="t in ['末世', '丧尸', '恐怖']" :key="t" class="chip">{{ t }}</span></div>
          <div class="flex gap-2 mt-4 text-sm">
            <button class="btn-ghost flex-1" @click="ui.showToast('已收藏（mock）')">收藏</button>
            <!-- 普查 9.6：更多→下载/分享/举报 -->
            <div class="relative flex-1">
              <button class="btn-ghost w-full" @click="showMoreMenu = !showMoreMenu">更多 ▾</button>
              <div v-if="showMoreMenu" class="absolute right-0 top-full mt-1 z-20 w-40 rounded-xl border border-line bg-ink-800 py-1 text-sm">
                <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="ui.showToast('下载（mock）')">下载</button>
                <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="ui.showToast('已成功复制链接')">分享</button>
                <button class="w-full text-left px-3 py-2 hover:bg-white/5" @click="showMoreMenu = false; showReport = true">举报</button>
              </div>
            </div>
            <!-- 普查 9.7：无名箭头按钮（分享形箭头）→打开画布预览；无画布的作品没有此按钮 -->
            <button v-if="work?.hasCanvas !== false" class="btn-ghost !px-3" title="查看创作过程" @click="ui.showReadonlyCanvas = true">↗</button>
          </div>
          <button v-if="work?.hasCanvas !== false" class="btn-accent w-full mt-4" @click="ui.showReadonlyCanvas = true">查看创作过程</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 举报弹窗（普查 9.6：举报内容/举报侵权两个标签，8 个理由，描述框 0/400，未选理由提交禁用；只看不提交） -->
  <div v-if="showReport" class="modal-backdrop !z-[60]" @click.self="showReport = false">
    <div class="modal-panel !max-w-md p-6">
      <h3 class="font-semibold text-lg">举报</h3>
      <div class="flex gap-2 mt-4">
        <button class="tab-btn" :class="reportTab === '内容' ? 'tab-on' : ''" @click="reportTab = '内容'">举报内容</button>
        <button class="tab-btn" :class="reportTab === '侵权' ? 'tab-on' : ''" @click="reportTab = '侵权'">举报侵权</button>
      </div>
      <div class="flex flex-wrap gap-1.5 mt-4">
        <button v-for="r in ['暴力血腥', '危险行为', '政治敏感', '色情信息', '引人不适', '不良价值引导', '涉及权利侵犯', '其他']" :key="r" class="chip" :class="reportReason === r ? 'chip-on' : ''" @click="reportReason = r">{{ r }}</button>
      </div>
      <textarea v-model="reportDesc" rows="3" maxlength="400" class="input-dark mt-4 rounded-xl border border-line bg-white/5 p-3" placeholder="请描述举报原因" />
      <p class="text-xs text-zinc-500 text-right mt-1">{{ reportDesc.length }}/400</p>
      <div class="flex gap-2 mt-4">
        <button class="btn-accent flex-1" :disabled="!reportReason" @click="ui.showToast('举报已提交（mock，未真实提交）'); showReport = false">提交</button>
        <button class="btn-ghost flex-1" @click="showReport = false">关闭</button>
      </div>
    </div>
  </div>

  <!-- 只读画布预览（二级弹窗） -->
  <div v-if="ui.showReadonlyCanvas" class="fixed inset-0 z-[60] bg-ink-950 flex flex-col">
    <div class="flex items-center gap-3 px-4 py-3 border-b border-line text-sm">
      <span class="flex-1 text-zinc-300">当前为只读模式，如需创作请点击 复制项目 / 关闭画布预览</span>
      <button class="btn-ghost !py-1.5" @click="ui.showToast('查看资产（mock）')">查看资产</button>
      <button class="btn-accent !py-1.5" @click="ui.showToast('已复制项目（mock）')">复制项目</button>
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
const subType = ref<'personal' | 'team'>('personal')
const pointsTab = ref('本周超值推荐')
const msgTab = ref('官方消息')
const showRetention = ref(false)
const watermarkOff = ref(false)
const redeemCode = ref('')
const messages = OFFICIAL_MESSAGES
const devices = [
  { name: 'Chrome', client: '即梦网页端', method: '验证码登录', time: '2026/12/09 18:26', current: true },
  { name: 'Chrome', client: '即梦网页端', method: '验证码登录', time: '2026/12/09 16:45', current: false },
  { name: 'Chrome', client: '即梦网页端', method: '验证码登录', time: '2025/11/13 15:05', current: false },
  { name: 'iPhone 15 Pro', client: '即梦App端', method: '未知', time: '2025/05/27 13:50', current: false },
]
const work = computed(() => WORKS.find((w) => w.id === ui.workDetailId) ?? WORKS[0])
const related = computed(() => WORKS.filter((w) => w.id !== work.value.id).slice(0, 6))
const relatedTabs = computed(() => WORKS.slice(0, 10))
const showMoreMenu = ref(false)
const showReport = ref(false)
const reportTab = ref<'内容' | '侵权'>('内容')
const reportReason = ref('')
const reportDesc = ref('')

function closeMembership() { ui.showMembership = false; showRetention.value = true }
function goDesktop() { ui.showMessageDrawer = false; router.push('/desktop') }
</script>
