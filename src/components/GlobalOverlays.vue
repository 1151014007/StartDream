<template>
  <!-- 开通会员弹窗（普查第 1/2 节）：个人订阅/团队订阅、“购买积分”“会员兑换”“企业采购”、轮播点。
       关闭（X / 遮罩 / Esc）时走 closeMembership，弹出挽留弹窗；点“购买积分”直接关，不挽留。 -->
  <Dialog :open="ui.showMembership" @update:open="(v) => { if (!v) closeMembership() }">
    <DialogContent class="w-full max-w-lg sm:max-w-lg bg-[#1e1e1e] border-white/10 rounded-2xl max-h-[85vh] overflow-y-auto p-0 gap-0">
      <div class="px-6 pt-6 pb-2 text-center relative">
        <h3 class="text-xl font-semibold">即梦会员</h3>
        <p class="text-sm text-zinc-400 mt-1">解锁全部高级功能，让创作更自由</p>
      </div>
      <div class="px-6 py-4">
        <Tabs v-model="subType" class="flex justify-center mb-4">
          <TabsList>
            <TabsTrigger value="personal" :class="subType === 'personal' ? 'bg-white text-black hover:text-black' : 'text-zinc-400 hover:text-white'">个人订阅</TabsTrigger>
            <TabsTrigger value="team" :class="subType === 'team' ? 'bg-white text-black hover:text-black' : 'text-zinc-400 hover:text-white'">团队订阅</TabsTrigger>
          </TabsList>
        </Tabs>
        <div class="flex gap-2">
          <Button v-for="p in PLANS" :key="p.id" variant="outline" class="flex-1 h-auto flex-col gap-0 rounded-xl px-2 py-3 whitespace-normal" :class="plan === p.id ? 'border-[#3b82f6] bg-[#3b82f6]/10 hover:bg-[#3b82f6]/10' : 'border-white/10 bg-transparent hover:bg-white/5'" @click="plan = p.id">
            <span class="block text-sm font-medium">{{ p.name }}</span>
            <span class="block mt-1 text-lg font-bold">￥{{ p.price }}<span class="text-xs font-normal text-zinc-400">{{ p.unit }}</span></span>
          </Button>
        </div>
        <ul class="mt-4 space-y-2 text-sm text-zinc-300">
          <li v-for="b in ['每月赠送积分', 'Seedream 5.5 无限次', 'Seedance 2.0', '专属模板', '去水印', '高清导出', '优先生成']" :key="b" class="flex gap-2"><Check class="size-4 shrink-0 text-[#3b82f6]" :stroke-width="2" />{{ b }}</li>
        </ul>
        <Button size="lg" class="w-full mt-5 h-10" @click="ui.showToast('即将开通')">立即开通</Button>
        <div class="flex gap-2 mt-3">
          <Button variant="ghost" class="flex-1 py-2" @click="ui.showMembership = false; ui.showPoints = true">购买积分</Button>
          <Button variant="ghost" class="flex-1 py-2" @click="ui.showToast('会员兑换即将开通')">会员兑换</Button>
          <Button variant="ghost" class="flex-1 py-2" @click="ui.showToast('企业采购即将开通')">企业采购</Button>
        </div>
        <div class="flex justify-center gap-1.5 mt-4">
          <span v-for="i in 3" :key="i" class="w-1.5 h-1.5 rounded-full" :class="i === 1 ? 'bg-white' : 'bg-zinc-600'" />
        </div>
      </div>
    </DialogContent>
  </Dialog>
  <!-- 关闭会员时的挽留弹窗 -->
  <Dialog v-model:open="showRetention">
    <DialogContent class="w-full max-w-sm sm:max-w-sm bg-[#1e1e1e] border-white/10 rounded-2xl p-6 gap-0 text-center">
      <h3 class="font-semibold text-lg">季卡更划算！再想想？</h3>
      <p class="text-sm text-zinc-400 mt-2">季卡低至￥24.97/月，赠1200积分/月</p>
      <div class="flex gap-2 mt-5"><Button size="lg" class="flex-1" @click="showRetention = false; ui.showMembership = true">收下福利</Button><Button variant="ghost" class="flex-1" @click="showRetention = false">关闭</Button></div>
    </DialogContent>
  </Dialog>

  <!-- 积分超市：全屏“购买积分”页（普查第 2.3 节：不是弹窗，是全屏页） -->
  <div v-if="ui.showPoints" class="fixed inset-0 z-50 bg-[#0a0a0f] overflow-y-auto">
    <div class="max-w-4xl mx-auto px-6 py-8">
      <div class="flex items-start justify-between">
        <div>
          <h3 class="text-2xl font-semibold">积分超市</h3>
          <p class="text-sm text-zinc-400 mt-1">积分用于生成图片、视频、音频等创作</p>
        </div>
        <Button variant="ghost" size="icon" @click="ui.showPoints = false"><X class="size-4" /></Button>
      </div>
      <Tabs v-model="pointsTab" class="mt-6">
        <TabsList class="bg-transparent p-0 gap-2 h-auto flex-wrap justify-start w-full">
          <TabsTrigger v-for="t in ['本周超值推荐', '限时加量包', '日常补给包', '专用积分']" :key="t" :value="t" class="rounded-full border border-white/10 px-3 py-1.5 h-auto flex-none text-sm" :class="pointsTab === t ? 'bg-white text-black hover:text-black' : 'text-zinc-400 hover:text-white'">{{ t }}</TabsTrigger>
        </TabsList>
      </Tabs>
      <!-- 各标签共用积分包列表 -->
      <div class="grid grid-cols-2 gap-2.5 mt-3">
        <div v-for="p in POINT_PACKS" :key="p.credits" class="rounded-xl border border-white/10 bg-[#191919] p-3 flex items-center justify-between">
          <span><span class="block font-semibold">{{ p.credits.toLocaleString('en-US') }}积分</span><span class="text-sm text-[#3b82f6]">￥{{ p.price.toLocaleString('en-US') }}</span></span>
          <Button variant="ghost" size="sm" @click="ui.showToast(`购买 ${p.credits} 积分即将开通`)">立即购买</Button>
        </div>
      </div>
      <p class="text-xs text-zinc-500 mt-4 text-center">积分不得用于购买订阅，亦不得转让、兑换现金或要求退款。积分规则</p>
    </div>
  </div>

  <!-- 积分用量抽屉（普查 2.8：积分余额点开，订阅 0/充值 0/赠送 40，含积分延期、调整优先顺序、全部、积分规则） -->
  <Sheet v-model:open="ui.showCreditUsage">
    <SheetContent side="right" class="w-[380px] max-w-[92vw] bg-[#1e1e1e] border-white/10 p-0 gap-0">
      <div class="flex items-center justify-between px-5 py-4 border-b border-white/10"><h3 class="font-semibold">积分用量</h3></div>
      <div class="p-5 text-sm space-y-3">
        <p class="text-2xl font-bold">40 <span class="text-sm font-normal text-zinc-400">积分</span></p>
        <p class="text-zinc-400">订阅 0 / 充值 0 / 赠送 40</p>
        <div class="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" class="rounded-full" @click="ui.showToast('积分延期即将开通')">积分延期</Button>
          <Button variant="ghost" size="sm" class="rounded-full" @click="ui.showToast('调整优先顺序即将开通')">调整优先顺序</Button>
          <Button variant="ghost" size="sm" class="rounded-full" @click="ui.showToast('全部即将开通')">全部</Button>
          <Button variant="ghost" size="sm" class="rounded-full" @click="ui.showToast('积分规则即将开通')">积分规则</Button>
        </div>
      </div>
    </SheetContent>
  </Sheet>

  <!-- 权益兑换弹窗（普查 2.8：请输入兑换码，立即兑换禁用，兑换须知） -->
  <Dialog v-model:open="ui.showRedeem">
    <DialogContent class="w-full max-w-md sm:max-w-md bg-[#1e1e1e] border-white/10 rounded-2xl max-h-[85vh] overflow-y-auto p-6 gap-0">
      <h3 class="font-semibold text-lg">权益兑换</h3>
      <Input v-model="redeemCode" class="w-full mt-4" placeholder="请输入兑换码" />
      <Button size="lg" class="w-full mt-4" :disabled="!redeemCode.trim()" @click="ui.showToast('兑换功能即将开通')">立即兑换</Button>
      <p class="text-xs text-zinc-500 mt-3">兑换须知：请确认兑换码无误后提交。</p>
    </DialogContent>
  </Dialog>

  <!-- 邀请好友弹窗（普查 2.8：活动规则、查看邀请明细、复制邀请码） -->
  <Dialog v-model:open="ui.showInvite">
    <DialogContent class="w-full max-w-md sm:max-w-md bg-[#1e1e1e] border-white/10 rounded-2xl max-h-[85vh] overflow-y-auto p-6 gap-0">
      <h3 class="font-semibold text-lg">邀请好友得奖励</h3>
      <p class="text-sm text-zinc-400 mt-2">邀请好友加入 StarDream，一起创作。</p>
      <div class="flex gap-2 mt-5">
        <Button variant="ghost" class="flex-1" @click="ui.showToast('邀请明细即将开通')">查看邀请明细</Button>
        <Button size="lg" class="flex-1" @click="ui.showToast('邀请码已复制')">复制邀请码</Button>
      </div>
    </DialogContent>
  </Dialog>

  <!-- 资质证照浮层（普查 2.8） -->
  <Dialog v-model:open="ui.showLicense">
    <DialogContent class="w-full max-w-md sm:max-w-md bg-[#1e1e1e] border-white/10 rounded-2xl max-h-[85vh] overflow-y-auto p-6 gap-0">
      <h3 class="font-semibold text-lg">资质证照</h3>
      <ul class="mt-4 space-y-2 text-sm">
        <li><a class="text-[#3b82f6] hover:underline" href="https://lf9-cdn-tos.draftstatic.com/obj/ies-hotsoon-draft/vco/jimeng_certification.html" target="_blank" rel="noreferrer">营业执照</a></li>
        <li><a class="text-[#3b82f6] hover:underline" href="https://beian.miit.gov.cn/" target="_blank" rel="noreferrer">ICP 备案</a></li>
        <li><a class="text-[#3b82f6] hover:underline" href="https://beian.mps.gov.cn/#/query/webSearch" target="_blank" rel="noreferrer">粤公网安备（44030002004191）</a></li>
        <li class="text-zinc-400">网络文化经营许可证</li>
        <li class="text-zinc-400">增值电信业务经营许可证</li>
        <li class="text-zinc-400">京 ICP 证 2025004382 号</li>
      </ul>
    </DialogContent>
  </Dialog>

  <!-- 消息中心右侧抽屉：打开即清未读角标；宽约 320px（动效专项第 8 项） -->
  <Sheet v-model:open="ui.showMessageDrawer">
    <SheetContent side="right" class="w-[320px] max-w-[92vw] bg-[#1e1e1e] border-white/10 p-0 gap-0">
      <div class="flex items-center justify-between px-5 py-4 border-b border-white/10"><h3 class="font-semibold">消息中心</h3></div>
      <div class="px-5 pt-3">
        <Tabs v-model="msgTab">
          <TabsList>
            <TabsTrigger value="互动">互动</TabsTrigger>
            <TabsTrigger value="官方消息">官方消息</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div class="flex-1 overflow-y-auto px-5 py-3 space-y-2">
        <p v-if="msgTab === '互动'" class="text-sm text-zinc-500 text-center pt-10">暂无消息</p>
        <template v-else>
          <Button v-for="m in messages" :key="m.id" variant="ghost" class="w-full h-auto justify-start text-left rounded-xl border border-white/10 bg-[#191919] p-3 hover:border-zinc-500 whitespace-normal" @click="goDesktop">
            <span class="block text-sm">{{ m.title }}</span><span class="block text-xs text-zinc-500 mt-1">{{ m.time }} · 点击查看详情</span>
          </Button>
        </template>
      </div>
    </SheetContent>
  </Sheet>

  <!-- 系统设置子菜单弹窗：水印 / 绑定剪映 / 登录设备 -->
  <Dialog v-model:open="ui.showWatermark">
    <DialogContent class="w-full max-w-md sm:max-w-md bg-[#1e1e1e] border-white/10 rounded-2xl max-h-[85vh] overflow-y-auto p-6 gap-0">
      <h3 class="font-semibold text-lg">AI 生成水印设置</h3>
      <label class="flex items-center justify-between mt-5 text-sm cursor-pointer">导出内容去除AI生成水印
        <Switch v-model:checked="watermarkOff" />
      </label>
      <Button size="lg" class="w-full mt-6" @click="ui.showWatermark = false; ui.showToast('设置已保存')">保存设置</Button>
    </DialogContent>
  </Dialog>
  <Dialog v-model:open="ui.showBindJianying">
    <DialogContent class="w-full max-w-md sm:max-w-md bg-[#1e1e1e] border-white/10 rounded-2xl max-h-[85vh] overflow-y-auto p-6 gap-0 text-center">
      <h3 class="font-semibold text-lg">绑定剪映账号</h3>
      <p class="text-sm text-zinc-400 mt-2">是否绑定该剪映账号</p>
      <div class="flex gap-2 mt-6"><Button variant="ghost" class="flex-1" @click="ui.showToast('切换账号即将开通')">切换账号</Button><Button size="lg" class="flex-1" @click="ui.showBindJianying = false; ui.showToast('已确认绑定')">确认</Button><Button variant="ghost" class="flex-1" @click="ui.showBindJianying = false">关闭</Button></div>
    </DialogContent>
  </Dialog>
  <Dialog v-model:open="ui.showDevices">
    <DialogContent class="w-full max-w-2xl sm:max-w-2xl bg-[#1e1e1e] border-white/10 rounded-2xl max-h-[85vh] overflow-y-auto p-6 gap-0">
      <h3 class="font-semibold text-lg">登录设备管理</h3>
      <table class="w-full text-sm mt-4">
        <thead><tr class="text-left text-zinc-500 text-xs"><th class="py-2">设备名称</th><th>登录端</th><th>登录方式</th><th>登录时间</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="d in devices" :key="d.name + d.time" class="border-t border-white/10"><td class="py-2.5">{{ d.name }}</td><td>{{ d.client }}</td><td>{{ d.method }}</td><td>{{ d.time }}</td><td><Button variant="ghost" size="sm" :disabled="d.current" :class="d.current ? 'opacity-40' : ''">{{ d.current ? '此设备不可移除' : '移除' }}</Button></td></tr>
        </tbody>
      </table>
      <p class="text-xs text-zinc-500 mt-3">共 4 页，当前第 1 页</p>
    </DialogContent>
  </Dialog>

  <!-- 下载 App 弹出卡片 -->
  <Dialog v-model:open="ui.showDownloadApp">
    <DialogContent class="w-full max-w-sm sm:max-w-sm bg-[#1e1e1e] border-white/10 rounded-2xl max-h-[85vh] overflow-y-auto p-6 gap-0 text-center">
      <h3 class="font-semibold text-lg">扫码下载即梦App</h3>
      <p class="text-sm text-zinc-400 mt-1">扫码或复制链接到手机端</p>
      <div class="w-40 h-40 mx-auto mt-5 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-zinc-400 text-sm">扫码下载</div>
      <Button variant="ghost" class="w-full mt-5" @click="ui.showToast('链接已复制')">复制链接</Button>
    </DialogContent>
  </Dialog>

  <!-- 作品详情弹窗（路由 /work/:id 打开，底层仍是当前页；普查第 9 节）
       注意：官方 ShowcaseVideo 详情里没找到点赞/评论按钮，这里已去掉。 -->
  <div v-if="ui.showWorkDetail" class="fixed inset-0 z-50 bg-[#0a0a0f]/95 overflow-y-auto">
    <div class="max-w-6xl mx-auto px-4 py-6">
      <Button variant="ghost" class="mb-4" @click="ui.closeWork"><ArrowLeft class="size-4" />Back</Button>
      <div class="grid lg:grid-cols-[1.6fr_1fr] gap-5">
        <div>
          <div class="relative aspect-video rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center bg-[#1a1a1e]">
            <span class="absolute inset-x-0 top-0 h-px bg-white/10" />
            <span class="absolute inset-0" :style="{ background: 'radial-gradient(90% 90% at 30% 15%, rgba(255,255,255,0.07), transparent 60%)' }" />
            <Play class="relative size-12 text-white" fill="currentColor" :stroke-width="1.5" />
            <Badge variant="secondary" class="absolute top-3 right-3 bg-black/60 text-white border-transparent text-xs px-2 py-0.5 h-auto">{{ work?.quality ?? '1080P' }}</Badge>
            <span class="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-black/60 to-transparent flex items-end px-3 pb-2 text-xs">{{ work?.duration ?? '05:25' }} · 播放 / 暂停 · 音量 · 倍速 · 全屏</span>
          </div>
          <h4 class="mt-4 text-sm font-medium text-zinc-300">相关作品</h4>
          <!-- 普查 9.8：相关作品顶部 10 个作品标签页可切换 -->
          <Tabs :model-value="work?.id" class="mt-2" @update:model-value="(v) => ui.openWork(String(v))">
            <TabsList class="bg-transparent p-0 gap-1.5 h-auto flex-wrap justify-start w-full">
              <TabsTrigger v-for="w in relatedTabs" :key="w.id" :value="w.id" class="rounded-full border border-white/10 px-3 py-1.5 h-auto flex-none text-xs" :class="work?.id === w.id ? 'bg-white text-black hover:text-black' : 'text-zinc-400 hover:text-white'">{{ w.title }}</TabsTrigger>
            </TabsList>
          </Tabs>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
            <WorkCard v-for="w in related" :key="w.id" :work="w" />
          </div>
        </div>
        <div class="rounded-2xl border border-white/10 bg-[#191919] p-5 h-fit">
          <h3 class="text-xl font-semibold">{{ work?.title ?? '作品详情' }}</h3>
          <p class="text-xs text-zinc-500 mt-1">内容由AI生成</p>
          <div class="flex items-center gap-2 mt-3">
            <Avatar class="size-9"><AvatarFallback class="bg-[#3b82f6]/20 text-white">{{ displayAuthor.slice(0, 1) }}</AvatarFallback></Avatar>
            <span class="flex-1 text-sm">{{ displayAuthor }}</span>
            <Button variant="ghost" size="sm" @click="ui.showToast('已关注')">关注</Button>
          </div>
          <p class="text-sm text-zinc-400 mt-3 leading-relaxed">末世求生题材短剧，丧尸围城之下的人性抉择。由 StarDream 画布工作流创作。</p>
          <div class="flex gap-1.5 mt-3"><Badge v-for="t in ['末世', '丧尸', '恐怖']" :key="t" class="bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10">{{ t }}</Badge></div>
          <div class="flex gap-2 mt-4 text-sm">
            <Button variant="ghost" class="flex-1" @click="ui.showToast('已收藏')">收藏</Button>
            <!-- 普查 9.6：更多→下载/分享/举报 -->
            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <Button variant="ghost" class="flex-1">更多<MoreHorizontal class="size-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" class="w-40 bg-[#1e1e1e] border-white/10">
                <DropdownMenuItem @click="ui.showToast('下载功能即将开通')">下载</DropdownMenuItem>
                <DropdownMenuItem @click="ui.showToast('已成功复制链接')">分享</DropdownMenuItem>
                <DropdownMenuItem @click="showReport = true">举报</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <!-- 普查 9.7：无名箭头按钮（分享形箭头）→打开画布预览；无画布的作品没有此按钮 -->
            <Button v-if="work?.hasCanvas !== false" variant="ghost" size="sm" class="px-3" title="查看创作过程" @click="ui.showReadonlyCanvas = true"><ArrowUpRight class="size-4" /></Button>
          </div>
          <Button v-if="work?.hasCanvas !== false" size="lg" class="w-full mt-4" @click="ui.showReadonlyCanvas = true">查看创作过程</Button>
        </div>
      </div>
    </div>
  </div>

  <!-- 举报弹窗（普查 9.6：举报内容/举报侵权两个标签，8 个理由，描述框 0/400，未选理由提交禁用；只看不提交） -->
  <Dialog v-model:open="showReport">
    <DialogContent class="w-full max-w-md sm:max-w-md bg-[#1e1e1e] border-white/10 rounded-2xl max-h-[85vh] overflow-y-auto p-6 gap-0">
      <h3 class="font-semibold text-lg">举报</h3>
      <Tabs v-model="reportTab" class="mt-4">
        <TabsList>
          <TabsTrigger value="内容">举报内容</TabsTrigger>
          <TabsTrigger value="侵权">举报侵权</TabsTrigger>
        </TabsList>
      </Tabs>
      <div class="flex flex-wrap gap-1.5 mt-4">
        <Button v-for="r in ['暴力血腥', '危险行为', '政治敏感', '色情信息', '引人不适', '不良价值引导', '涉及权利侵犯', '其他']" :key="r" variant="ghost" size="sm" class="rounded-full" :class="reportReason === r ? 'bg-white text-black hover:bg-zinc-200 hover:text-black' : ''" @click="reportReason = r">{{ r }}</Button>
      </div>
      <Textarea v-model="reportDesc" rows="3" maxlength="400" class="mt-4" placeholder="请描述举报原因" />
      <p class="text-xs text-zinc-500 text-right mt-1">{{ reportDesc.length }}/400</p>
      <div class="flex gap-2 mt-4">
        <Button size="lg" class="flex-1" :disabled="!reportReason" @click="ui.showToast('举报已提交'); showReport = false">提交</Button>
        <Button variant="ghost" class="flex-1" @click="showReport = false">关闭</Button>
      </div>
    </DialogContent>
  </Dialog>

  <!-- 只读画布预览（二级弹窗） -->
  <div v-if="ui.showReadonlyCanvas" class="fixed inset-0 z-[60] bg-[#0a0a0f] flex flex-col">
    <div class="flex items-center gap-3 px-4 py-3 border-b border-white/10 text-sm">
      <span class="flex-1 text-zinc-300">当前为只读模式，如需创作请点击 复制项目 / 关闭画布预览</span>
      <Button variant="ghost" size="sm" @click="ui.showToast('查看资产即将开通')">查看资产</Button>
      <Button size="sm" @click="ui.showToast('已复制项目')">复制项目</Button>
      <Button variant="ghost" size="sm" @click="ui.showReadonlyCanvas = false">关闭画布预览</Button>
    </div>
    <div class="flex-1 flex min-h-0">
      <div class="w-64 border-r border-white/10 p-4 text-sm space-y-2 overflow-y-auto">
        <p class="text-zinc-400">节点：174，边：309</p>
        <p v-for="g in ['片段集合一（33个成员）', '第十一季（26个成员）', '第一季（22个成员）']" :key="g" class="rounded-lg bg-[#191919] border border-white/10 px-3 py-2">{{ g }}</p>
      </div>
      <div class="flex-1 relative overflow-hidden bg-[#0a0a0f]">
        <div class="absolute inset-0 opacity-60" style="background-image: radial-gradient(circle, #2a3145 1px, transparent 1px); background-size: 24px 24px;" />
        <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid grid-cols-4 gap-3 w-[560px]">
          <div v-for="i in 8" :key="i" class="relative aspect-video rounded-xl border border-white/10 flex items-center justify-center text-xs text-zinc-400 bg-[#1a1a1e] overflow-hidden"><span class="absolute inset-x-0 top-0 h-px bg-white/10" /><span class="relative">节点 {{ i }}</span></div>
        </div>
        <p class="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs text-zinc-500">只读画布预览</p>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowUpRight, Check, MoreHorizontal, Play, X } from 'lucide-vue-next'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { OFFICIAL_MESSAGES, PLANS, POINT_PACKS, WORKS } from '../mock/data'
import { useUiStore } from '../stores/ui'
import WorkCard from './WorkCard.vue'

const ui = useUiStore()
const router = useRouter()
const plan = ref('basic')
const subType = ref('personal')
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
// 显示层去 emoji：mock 数据里的作者名带表情，详情里只留文字
const displayAuthor = computed(() => (work.value.author ?? '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ''))
const related = computed(() => WORKS.filter((w) => w.id !== work.value.id).slice(0, 6))
const relatedTabs = computed(() => WORKS.slice(0, 10))
const showReport = ref(false)
const reportTab = ref('内容')
const reportReason = ref('')
const reportDesc = ref('')

function closeMembership() { ui.showMembership = false; showRetention.value = true }
function goDesktop() { ui.showMessageDrawer = false; router.push('/desktop') }
</script>
