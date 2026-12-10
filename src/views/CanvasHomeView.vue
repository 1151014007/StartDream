<template>
  <!-- 画布首页：/canvas-home，深色底 #0a0a0f。
       外壳（顶部通栏活动横幅、顶栏、左导航、右上积分/会员/头像、右下角客服中心浮钮）
       由 App.vue 提供，本页不重复实现。
       动效：本页所有出现/消失均为直接切换，不用滑动、淡入、缩放、升起动画。
       本页局部弹窗（会员 / 积分超市 / 消息中心）：客服中心走 App.vue 全局 SupportCenter，
       顶栏“立即抢购 / 开通会员 / 积分超市 / 消息铃铛”走全局 ui 标志位，
       本页 watch 到标志位后立即收回并打开本地实现，不改动全局组件。 -->
  <div class="min-h-full" style="background: #0a0a0f">
    <div class="mx-auto max-w-[1200px] px-6 pt-6">
      <!-- 主标题：约 x770–1150、y120–160（1920×959 普查坐标） -->
      <h1 class="text-center text-[40px] leading-tight font-bold text-white">
        用 <span class="hero-word">画布</span> ，即刻造梦
      </h1>

      <!-- 新建画布大卡片：约 x480–1680、y185–325 -->
      <button
        class="mt-6 flex h-[140px] w-full items-center justify-center gap-4 rounded-2xl border border-white/10 bg-[#1c1c22] hover:bg-[#232329]"
        @click="createCanvas"
      >
        <span class="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black"><Plus class="h-8 w-8" :stroke-width="1.5" /></span>
        <span class="text-lg font-medium text-white">新建画布</span>
      </button>
    </div>

    <!-- 提示词输入框：约 x580–1570、y350–425 -->
    <div class="mx-auto mt-6 max-w-[990px] px-6">
      <div class="rounded-2xl border border-white/10 bg-[#1a1a1f] px-4 pt-3 pb-2">
        <textarea
          ref="promptInput"
          v-model="prompt"
          rows="2"
          class="w-full resize-none bg-transparent text-[15px] text-white outline-none placeholder:text-zinc-500"
          placeholder="输入想法、剧本或上传参考，支持 / 使用技能，@ 添加主体，和 Agent 一起创作"
          @keydown.enter.exact.prevent="sendPrompt"
        />
        <div v-if="refName" class="mb-2 flex items-center gap-2">
          <span class="rounded-full bg-white/10 px-2.5 py-1 text-xs text-zinc-200">参考：{{ refName }}</span>
          <button class="flex items-center justify-center text-zinc-500 hover:text-white" @click="refName = ''"><X class="h-3.5 w-3.5" /></button>
        </div>
        <div class="flex items-center gap-2">
          <button class="rounded-full bg-white/10 px-3 py-1.5 text-[13px] text-zinc-200 hover:bg-white/15" @click="insertSkill">技能</button>
          <button class="rounded-full bg-white/10 px-3 py-1.5 text-[13px] text-zinc-200 hover:bg-white/15" @click="pickReference">引用参考</button>
          <input ref="fileInput" type="file" accept="image/*,video/*,audio/*" class="hidden" @change="onReferencePicked" />
          <span class="flex-1" />
          <!-- 发送箭头：空输入置灰 -->
          <button
            class="flex h-9 w-9 items-center justify-center rounded-full"
            :class="prompt.trim() ? 'bg-white text-black' : 'bg-white/10 text-zinc-500'"
            :disabled="!prompt.trim()"
            title="发送"
            @click="sendPrompt"
          ><ArrowUp class="h-4 w-4" :stroke-width="2" /></button>
        </div>
      </div>
    </div>

    <div class="mx-auto max-w-[1440px] px-6">
      <!-- 亮点功能：一次显示 5 张，“下一个”向后移 2 张、“上一个”回移 1 张，
           两箭头可同时出现；直接替换，无滑动过渡。 -->
      <section class="mt-12">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-[20px] font-semibold text-white">亮点功能</h2>
          <div class="flex items-center gap-2">
            <button
              data-testid="hl-prev"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-200 hover:bg-white/10 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
              title="上一个"
              :disabled="hlStart === 0"
              @click="prevHighlights"
            ><ChevronLeft class="h-5 w-5" /></button>
            <button
              data-testid="hl-next"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-200 hover:bg-white/10 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
              title="下一个"
              :disabled="hlStart >= hlMaxStart"
              @click="nextHighlights"
            ><ChevronRight class="h-5 w-5" /></button>
          </div>
        </div>
        <div class="grid grid-cols-5 gap-4">
          <article
            v-for="h in visibleHighlights"
            :key="h.name"
            class="cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#16161b] hover:border-white/25"
            @click="openHighlight(h.name)"
          >
            <!-- 图感区：深色纯色底，不用彩色渐变块冒充照片 -->
            <div class="relative flex h-[120px] items-center justify-center overflow-hidden bg-[#1a1a1e]">
              <span class="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),transparent_55%)]" />
              <component :is="HIGHLIGHT_ICONS[h.idx]" class="relative h-6 w-6 text-white/25" :stroke-width="1.5" />
            </div>
            <div class="flex items-center justify-between px-4 py-3">
              <span>
                <span class="block text-[15px] font-medium text-white">{{ h.name }}</span>
                <span class="mt-0.5 block text-xs text-zinc-400">{{ h.desc }}</span>
              </span>
              <span class="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-black">立即体验</span>
            </div>
          </article>
        </div>
      </section>

      <!-- 最近画布：canvasStore.canvases 前 4 条；“更多”菜单 3 项：重命名 / 复制项目 / 删除 -->
      <section class="mt-12">
        <h2 class="mb-4 text-[20px] font-semibold text-white">最近画布</h2>
        <div v-if="recentCanvases.length" class="grid grid-cols-4 gap-4">
          <article
            v-for="c in recentCanvases"
            :key="c.id"
            class="relative cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#16161b] hover:border-white/25"
            @click="openCanvas(c.id)"
          >
            <div class="flex h-28 items-end bg-[#1a1a1e] p-3">
              <span v-if="renamingId === c.id" class="w-full" @click.stop>
                <input
                  v-model="renameText"
                  autofocus
                  class="w-full rounded-lg border border-white/20 bg-black/40 px-2 py-1 text-sm text-white outline-none"
                  @keydown.enter="confirmRename(c)"
                  @keydown.esc="renamingId = ''"
                  @blur="confirmRename(c)"
                />
              </span>
              <span v-else class="truncate text-sm font-medium text-white">{{ c.title }}</span>
            </div>
            <div class="flex items-center justify-between px-3 py-3 text-xs text-zinc-400">
              <span>{{ c.createdAt }}</span>
              <span>{{ c.nodeCount }} 个节点</span>
            </div>
            <button
              :data-testid="`recent-more-${c.id}`"
              class="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-zinc-200 hover:bg-black/70"
              title="更多"
              @click.stop="toggleMenu(c.id)"
            ><MoreHorizontal class="h-4 w-4" /></button>
            <!-- 更多菜单：重命名 / 复制项目 / 删除（删除立即生效，底部撤销条可恢复） -->
            <div v-if="openMenuId === c.id" class="absolute right-2 top-9 z-10 w-36 overflow-hidden rounded-xl border border-white/10 bg-[#232329] py-1 shadow-lg" @click.stop>
              <button class="block w-full px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="startRename(c)">重命名</button>
              <button class="block w-full px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="duplicateCanvas(c)">复制项目</button>
              <button class="block w-full px-3 py-2 text-left text-[13px] text-red-400 hover:bg-white/5" @click="deleteCanvas(c)">删除</button>
            </div>
          </article>
        </div>
        <p v-else class="text-sm text-zinc-500">暂无画布，新建一个开始创作</p>
      </section>

      <!-- 画布作品：4 列视频封面网格，下拉加载更多；
           “更多”菜单 5 项：重命名 / 收藏 / 复制项目 / 复制到团队空间 / 删除 -->
      <section class="mt-12 pb-16">
        <h2 class="mb-4 text-[20px] font-semibold text-white">画布作品</h2>
        <div class="grid grid-cols-4 gap-4">
          <article
            v-for="w in visibleWorks"
            :key="w.id"
            class="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#16161b] hover:border-white/25"
            @click="openPreview(w)"
          >
            <div class="relative aspect-video overflow-hidden bg-[#1a1a1e]">
              <span class="absolute inset-x-0 top-0 h-px bg-white/10" />
              <span class="absolute inset-0 flex items-center justify-center"><Play class="h-7 w-7 text-white/30" fill="currentColor" :stroke-width="1.5" /></span>
              <span class="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-xs text-white">{{ w.duration }}</span>
              <span v-if="favoriteWorks.has(w.id)" class="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/50"><Star class="h-3.5 w-3.5 text-yellow-400" fill="currentColor" /></span>
              <!-- 悬停出现“查看创作过程” -->
              <span class="absolute inset-0 hidden items-center justify-center bg-black/60 group-hover:flex">
                <button class="rounded-full bg-white px-4 py-2 text-[13px] font-medium text-black" @click.stop="openPreview(w)">查看创作过程</button>
              </span>
            </div>
            <div class="px-3 py-3">
              <span v-if="workRenamingId === w.id" class="block" @click.stop>
                <input
                  v-model="workRenameText"
                  autofocus
                  class="w-full rounded-lg border border-white/20 bg-black/40 px-2 py-1 text-sm text-white outline-none"
                  @keydown.enter="confirmWorkRename(w)"
                  @keydown.esc="workRenamingId = ''"
                  @blur="confirmWorkRename(w)"
                />
              </span>
              <p v-else class="truncate text-sm font-medium text-white" :title="w.title">{{ w.title }}</p>
              <p class="mt-1 text-xs text-zinc-400">{{ w.author }}</p>
            </div>
            <button
              :data-testid="`work-more-${w.id}`"
              class="absolute right-2 top-2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-zinc-200 hover:bg-black/70"
              title="更多"
              @click.stop="toggleWorkMenu(w.id)"
            ><MoreHorizontal class="h-4 w-4" /></button>
            <!-- 更多菜单：重命名 / 收藏 / 复制项目 / 复制到团队空间 / 删除 -->
            <div v-if="openWorkMenuId === w.id" class="absolute right-2 top-9 z-30 w-44 overflow-hidden rounded-xl border border-white/10 bg-[#232329] py-1 shadow-lg" @click.stop>
              <button class="block w-full px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="startWorkRename(w)">重命名</button>
              <button class="block w-full px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="toggleWorkFavorite(w)">{{ favoriteWorks.has(w.id) ? '取消收藏' : '收藏' }}</button>
              <button class="block w-full px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="duplicateWork(w)">复制项目</button>
              <button class="flex w-full items-center justify-between px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="copyWorkToTeam(w)">复制到团队空间 <ChevronRight class="h-4 w-4 text-zinc-500" /></button>
              <button class="block w-full px-3 py-2 text-left text-[13px] text-red-400 hover:bg-white/5" @click="deleteWork(w)">删除</button>
            </div>
          </article>
        </div>
        <!-- 下拉加载哨兵：滚动到底部时补齐剩余 8 张 -->
        <div ref="worksSentinel" class="h-1" />
        <p v-if="allWorksLoaded" class="mt-6 text-center text-xs text-zinc-500">已加载全部</p>
      </section>
    </div>

    <!-- 回到顶部浮钮：置于全局客服中心浮钮上方，避免重叠。
         客服中心浮钮由 App.vue 全局提供（本页不再重复放一个）。 -->
    <button
      class="fixed bottom-20 right-4 z-40 rounded-full border border-white/15 bg-[#232329] px-4 py-2 text-[13px] text-zinc-200 hover:bg-[#2e2e35]"
      @click="backToTop"
    >回到顶部</button>
    <!-- 菜单打开时用于点空白处关闭的透明遮罩 -->
    <div v-if="openMenuId || openWorkMenuId" class="fixed inset-0 z-[5]" @click="closeAllMenus" />

    <!-- 只读画布预览全屏层 -->
    <ReadonlyCanvasPreview v-if="previewWork" @close="previewWork = null" @copy-project="copyPreviewProject" />

    <!-- 删除撤销条：删除立即生效，5 秒内可撤销恢复 -->
    <div v-if="undoState" class="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-4 rounded-full border border-white/15 bg-[#232329] px-5 py-2.5 text-sm text-zinc-200 shadow-xl">
      <span>已删除“{{ undoState.item.title }}”</span>
      <button class="font-medium text-white underline underline-offset-2" @click="undoDelete">撤销</button>
    </div>

    <!-- 会员全屏弹窗（本地实现）：顶部通栏“立即抢购”与顶栏“开通会员”打开同一弹窗 -->
    <div v-if="showLocalMembership" data-testid="local-membership" class="fixed inset-0 z-50 overflow-y-auto bg-[#0a0a0f]">
      <div class="relative mx-auto max-w-[1080px] px-6 py-10">
        <button class="absolute right-6 top-6 flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white" title="关闭" @click="showLocalMembership = false"><X class="h-5 w-5" /></button>
        <h2 class="text-[28px] font-bold text-white">即梦会员</h2>
        <p class="mt-1 text-sm text-zinc-400">解锁全部高级功能，让创作更自由</p>
        <div class="mt-4 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-1.5 text-[13px] text-orange-300">
          <span>限时优惠倒计时</span>
          <span class="font-mono font-semibold tabular-nums">{{ memberCountdownText }}</span>
        </div>

        <!-- 个人 / 团队两页签 -->
        <div class="mt-6 flex gap-2">
          <button
            v-for="t in MEMBER_TABS"
            :key="t"
            class="rounded-full px-5 py-2 text-sm"
            :class="memberTab === t ? 'bg-white font-medium text-black' : 'bg-white/10 text-zinc-300 hover:bg-white/15'"
            @click="memberTab = t"
          >{{ t }}</button>
        </div>

        <!-- 连续包年：基础 / 标准 / 高级 / 超级 4 档（2026-12-10 实测） -->
        <p class="mt-5 text-sm text-zinc-400">连续包年</p>
        <div class="mt-3 grid grid-cols-4 gap-4">
          <button
            v-for="plan in MEMBER_PLANS"
            :key="plan.id"
            class="rounded-2xl border p-5 text-left"
            :class="selectedPlan === plan.id ? 'border-white bg-white/10' : 'border-white/10 bg-[#16161b] hover:border-white/25'"
            @click="selectedPlan = plan.id"
          >
            <span class="flex items-center justify-between gap-2">
              <span class="text-sm text-zinc-300">{{ plan.name }}</span>
              <span v-if="plan.badge" class="rounded-full bg-orange-400/15 px-2 py-0.5 text-[11px] leading-4 text-orange-300">{{ plan.badge }}</span>
            </span>
            <span class="mt-2 block text-[28px] font-bold leading-none text-white">¥{{ plan.price.toLocaleString('en-US') }}<span class="ml-1 text-sm font-normal text-zinc-400">/每年</span></span>
            <span class="mt-1.5 block text-xs text-zinc-400">{{ plan.firstYear }}</span>
            <span class="mt-3 block border-t border-white/10 pt-3 text-[13px] text-zinc-200">{{ plan.creditsPerMonth.toLocaleString('en-US') }}积分/月</span>
            <span class="mt-1 block text-xs text-zinc-400">¥1={{ plan.rate }}积分</span>
            <span class="mt-1 block text-xs text-zinc-400">折算¥{{ plan.monthly.toLocaleString('en-US') }}/月<span v-if="plan.saveVsMonthly"> · 较单月优惠¥{{ plan.saveVsMonthly }}</span></span>
            <span v-if="plan.bonus" class="mt-1 block text-xs text-orange-300">{{ plan.bonus }}</span>
            <span class="mt-3 block space-y-1 border-t border-white/10 pt-3 text-xs text-zinc-400">
              <span class="block">Seedance 2.0 VIP 专属通道</span>
              <span class="block">{{ plan.channel }}</span>
              <span class="block">生成作品去除品牌水印</span>
            </span>
            <span v-if="plan.fit" class="mt-3 block text-xs text-zinc-500">{{ plan.fit }}</span>
          </button>
        </div>
        <p class="mt-4 text-sm text-zinc-400">当前计划：Free ¥0/月</p>
        <button class="mt-5 w-full rounded-full bg-white py-3 text-[15px] font-medium text-black hover:bg-zinc-200" @click="buyMembership">立即开通</button>
        <div class="mt-4 flex items-center justify-center gap-6 text-[13px] text-zinc-400">
          <button class="hover:text-white" @click="showLocalMembership = false; showLocalPoints = true">购买积分</button>
          <button class="hover:text-white" @click="ui.showToast('权益兑换')">会员兑换</button>
          <button class="hover:text-white" @click="ui.showToast('企业服务')">企业采购</button>
        </div>

        <!-- 无限生成（2026-12-10 实测） -->
        <h3 class="mt-10 text-[20px] font-semibold text-white">无限生成</h3>
        <table class="mt-4 w-full overflow-hidden rounded-2xl border border-white/10 text-sm">
          <thead>
            <tr class="bg-[#16161b] text-zinc-300">
              <th class="px-4 py-3 text-left font-medium">模型</th>
              <th v-for="plan in MEMBER_PLANS" :key="plan.id" class="px-4 py-3 text-center font-medium">{{ plan.name }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in UNLIMITED_ROWS" :key="row.label" class="border-t border-white/5 text-zinc-200">
              <td class="px-4 py-3 text-zinc-400">{{ row.label }}</td>
              <td v-for="(v, i) in row.values" :key="i" class="px-4 py-3 text-center">{{ v }}</td>
            </tr>
          </tbody>
        </table>
        <button class="mt-3 text-[13px] text-zinc-400 hover:text-white" @click="ui.showToast('查看全部4个无限生成模型')">查看全部4个无限生成模型</button>

        <!-- 哪个计划更适合你（2026-12-10 实测，共 11 行，分 4 组） -->
        <h3 class="mt-10 text-[20px] font-semibold text-white">哪个计划更适合你</h3>
        <table class="mt-4 w-full overflow-hidden rounded-2xl border border-white/10 text-sm">
          <thead>
            <tr class="bg-[#16161b] text-zinc-300">
              <th class="px-4 py-3 text-left font-medium">权益</th>
              <th v-for="plan in COMPARE_PLANS" :key="plan" class="px-4 py-3 text-center font-medium">{{ plan }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="group in COMPARE_GROUPS" :key="group.group">
              <tr class="border-t border-white/5 bg-white/5">
                <td colspan="6" class="px-4 py-2 text-[13px] font-medium text-zinc-300">{{ group.group }}</td>
              </tr>
              <tr v-for="row in group.rows" :key="row.label" class="border-t border-white/5 text-zinc-200">
                <td class="px-4 py-3 text-zinc-400">{{ row.label }}</td>
                <td v-for="(v, i) in row.values" :key="i" class="px-4 py-3 text-center">{{ v }}</td>
              </tr>
            </template>
          </tbody>
        </table>
        <p class="mt-6 text-center text-xs text-zinc-500">开通会员即表示同意《即梦AI会员服务协议》《即梦AI平台服务协议》《自动续费服务协议》</p>
      </div>
    </div>

    <!-- 积分超市全屏弹窗（本地实现）：顶栏积分超市打开；4 个页签在同一长弹窗内，点页签滚动定位到对应分区 -->
    <div v-if="showLocalPoints" data-testid="local-points" class="fixed inset-0 z-50 overflow-y-auto bg-[#0a0a0f]">
      <div class="relative mx-auto max-w-[1080px] px-6 py-10">
        <button class="absolute right-6 top-6 flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white" title="关闭" @click="showLocalPoints = false"><X class="h-5 w-5" /></button>
        <button class="absolute right-[76px] top-7 rounded-full px-3 py-1.5 text-[13px] text-zinc-300 hover:bg-white/10 hover:text-white" @click="ui.showToast('企业服务')">企业采购</button>
        <h2 class="text-[28px] font-bold text-white">积分超市</h2>
        <p class="mt-1 text-sm text-zinc-400">积分用于生成图片、视频、音频等创作</p>
        <p class="mt-1 text-sm text-zinc-400">当前账号：免费版 · 积分 40</p>
        <div class="mt-4 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-1.5 text-[13px] text-orange-300">
          <span>距北京时间周一零点还有</span>
          <span class="font-mono font-semibold tabular-nums">{{ pointsCountdownText }}</span>
        </div>

        <!-- 本周超值推荐 / 限时加量包 / 日常补给包 / 专用积分 4 页签 -->
        <div class="sticky top-0 z-10 -mx-6 mt-6 bg-[#0a0a0f]/95 px-6 py-3 backdrop-blur">
          <div class="flex gap-2">
            <button
              v-for="(t, i) in POINTS_TABS"
              :key="t"
              class="rounded-full px-5 py-2 text-sm"
              :class="pointsTab === t ? 'bg-white font-medium text-black' : 'bg-white/10 text-zinc-300 hover:bg-white/15'"
              @click="scrollToPointsTab(i)"
            >{{ t }}</button>
          </div>
        </div>

        <!-- 本周超值推荐 -->
        <section :id="pointsSectionId(0)" class="scroll-mt-20">
          <h3 class="mt-6 text-[20px] font-semibold text-white">本周超值推荐</h3>
          <p class="mt-1 text-sm text-zinc-400">精选热门补给组合，适合项目冲刺时快速补量</p>
          <div class="mt-4 grid grid-cols-2 gap-4">
            <div
              v-for="pack in WEEKLY_PACKS"
              :key="pack.name"
              class="rounded-2xl border p-5"
              :class="selectedPack === pack.name ? 'border-white bg-white/10' : 'border-white/10 bg-[#16161b]'"
            >
              <span class="flex items-center justify-between gap-2">
                <span class="text-[15px] font-medium text-white">{{ pack.name }}</span>
                <span class="rounded-full bg-orange-400/15 px-2 py-0.5 text-[11px] text-orange-300">{{ pack.discount }}</span>
              </span>
              <span class="mt-2 block text-[22px] font-bold leading-none text-white">{{ pack.credits.toLocaleString('en-US') }} <span class="text-sm font-normal text-zinc-400">积分</span></span>
              <span class="mt-2 block text-sm text-zinc-400">¥{{ pack.price.toLocaleString('en-US') }} <span class="text-xs text-zinc-500 line-through">原价¥{{ pack.origin.toLocaleString('en-US') }}</span> <span class="text-xs text-orange-300">立省¥{{ pack.save.toLocaleString('en-US') }}</span></span>
              <span class="mt-2 block text-xs text-zinc-400">¥1={{ pack.rate }}积分 · {{ pack.access }}</span>
              <span class="mt-1 block text-xs text-zinc-400">{{ pack.perSec }}</span>
              <span class="mt-1 block text-xs text-zinc-500">{{ pack.validity }}</span>
              <button class="mt-4 w-full rounded-full py-2 text-sm font-medium" :class="selectedPack === pack.name ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/15'" @click="buyPack(pack.name)">购买</button>
            </div>
          </div>
        </section>

        <!-- 限时加量包 -->
        <section :id="pointsSectionId(1)" class="scroll-mt-20">
          <h3 class="mt-10 text-[20px] font-semibold text-white">限时加量包</h3>
          <p class="mt-1 text-sm text-zinc-400">限时限量购买，充值后短期有效</p>
          <div class="mt-4 grid grid-cols-2 gap-4">
            <div
              v-for="pack in EXTRA_PACKS"
              :key="pack.name"
              class="rounded-2xl border border-white/10 bg-[#16161b] p-5"
            >
              <span class="flex items-center justify-between gap-2">
                <span class="text-[15px] font-medium text-white">{{ pack.name }}</span>
                <span class="rounded-full bg-orange-400/15 px-2 py-0.5 text-[11px] text-orange-300">{{ pack.discount }}</span>
              </span>
              <span class="mt-2 block text-[22px] font-bold leading-none text-white">{{ pack.credits.toLocaleString('en-US') }} <span class="text-sm font-normal text-zinc-400">积分</span></span>
              <span class="mt-2 block text-sm text-zinc-400">¥{{ pack.price.toLocaleString('en-US') }} <span class="text-xs text-zinc-500 line-through">原价¥{{ pack.origin.toLocaleString('en-US') }}</span> <span class="text-xs text-orange-300">立省¥{{ pack.save.toLocaleString('en-US') }}</span></span>
              <span class="mt-2 block text-xs text-zinc-400">¥1={{ pack.rate }}积分 · {{ pack.access }}</span>
              <span class="mt-1 block text-xs text-zinc-400">{{ pack.perSec }}</span>
              <span class="mt-1 block text-xs text-zinc-500">{{ pack.validity }}</span>
              <button class="mt-4 w-full rounded-full bg-white/10 py-2 text-sm font-medium text-white hover:bg-white/15" @click="showLocalPoints = false; showLocalMembership = true">开通会员后购买</button>
            </div>
          </div>
          <!-- 自定义充值 -->
          <div class="mt-4 rounded-2xl border border-white/10 bg-[#16161b] p-5">
            <span class="text-[15px] font-medium text-white">自定义充值</span>
            <input v-model.number="customStop" type="range" min="0" max="4" step="1" class="mt-4 w-full accent-white" />
            <div class="mt-1 flex justify-between text-xs text-zinc-400">
              <span v-for="stop in CUSTOM_STOPS" :key="stop.label">{{ stop.label }}</span>
            </div>
            <div class="mt-4">
              <span class="block text-[15px] font-medium text-white">{{ selectedStop.name }} · {{ selectedStop.credits.toLocaleString('en-US') }}积分</span>
              <span v-if="selectedStop.price !== null" class="mt-2 block text-sm text-zinc-400">¥{{ selectedStop.price.toLocaleString('en-US') }} <span class="text-xs text-zinc-500 line-through">原价¥{{ selectedStop.origin?.toLocaleString('en-US') }}</span> <span class="text-xs text-orange-300">{{ selectedStop.discount }} · 立省¥{{ selectedStop.save?.toLocaleString('en-US') }}</span></span>
              <span v-if="selectedStop.price !== null" class="mt-1 block text-xs text-zinc-400">{{ selectedStop.access }} · {{ selectedStop.validity }}</span>
              <button class="mt-4 w-full rounded-full bg-white/10 py-2 text-sm font-medium text-white hover:bg-white/15" @click="buyPack(selectedStop.name)">购买</button>
            </div>
          </div>
        </section>

        <!-- 日常补给包 -->
        <section :id="pointsSectionId(2)" class="scroll-mt-20">
          <h3 class="mt-10 text-[20px] font-semibold text-white">日常补给包</h3>
          <p class="mt-1 text-sm text-zinc-400">全部模型可用，2年有效期</p>
          <div class="mt-4 grid grid-cols-2 gap-4">
            <div
              v-for="pack in DAILY_PACKS"
              :key="pack.name"
              class="rounded-2xl border border-white/10 bg-[#16161b] p-5"
            >
              <span class="block text-[15px] font-medium text-white">{{ pack.name }}</span>
              <span class="mt-2 block text-[22px] font-bold leading-none text-white">{{ pack.credits.toLocaleString('en-US') }} <span class="text-sm font-normal text-zinc-400">积分</span></span>
              <span class="mt-2 block text-sm text-zinc-400">¥{{ pack.price.toLocaleString('en-US') }}</span>
              <span class="mt-2 block text-xs text-zinc-400">¥1={{ pack.rate }}积分 · {{ pack.access }}</span>
              <span class="mt-1 block text-xs text-zinc-400">{{ pack.perSec }}</span>
              <span class="mt-1 block text-xs text-zinc-500">{{ pack.validity }}</span>
              <button class="mt-4 w-full rounded-full bg-white/10 py-2 text-sm font-medium text-white hover:bg-white/15" @click="buyPack(pack.name)">购买</button>
            </div>
          </div>
        </section>

        <!-- 专用积分 -->
        <section :id="pointsSectionId(3)" class="scroll-mt-20">
          <h3 class="mt-10 text-[20px] font-semibold text-white">专用积分</h3>
          <p class="mt-1 text-sm text-zinc-400">仅限与专用模型搭配使用。</p>
          <p class="mt-1 text-xs text-zinc-500">基础会员及以上专享 · 1年有效期</p>
          <div class="mt-4 grid grid-cols-2 gap-4">
            <div
              v-for="pack in SPECIAL_PACKS"
              :key="pack.model + pack.res + pack.credits"
              class="rounded-2xl border border-white/10 bg-[#16161b] p-5"
            >
              <span class="block text-[15px] font-medium text-white">{{ pack.model }} {{ pack.res }}</span>
              <span class="mt-2 block text-[22px] font-bold leading-none text-white">{{ pack.credits.toLocaleString('en-US') }} <span class="text-sm font-normal text-zinc-400">积分</span></span>
              <span class="mt-2 block text-sm text-zinc-400">¥{{ pack.price.toLocaleString('en-US') }}<span v-if="pack.perSec" class="ml-2 text-xs">（{{ pack.perSec }}）</span></span>
              <button class="mt-4 w-full rounded-full bg-white/10 py-2 text-sm font-medium text-white hover:bg-white/15" @click="buyPack(pack.model + ' ' + pack.res + ' ' + pack.credits + '积分')">购买</button>
            </div>
          </div>
        </section>

        <p class="mt-8 text-center text-xs text-zinc-500">积分不得用于购买订阅，亦不得转让、兑换现金或要求退款。 <button class="underline hover:text-zinc-300" @click="ui.showToast('积分规则')">积分规则</button></p>
      </div>
    </div>

    <!-- 消息中心抽屉（本地实现）：右侧约 360px -->
    <div v-if="showLocalMessages" class="fixed inset-0 z-40 bg-black/50" @click="showLocalMessages = false" />
    <aside v-if="showLocalMessages" data-testid="local-messages" class="fixed right-0 top-0 z-50 flex h-full w-[360px] flex-col border-l border-white/10 bg-[#16161b]">
      <div class="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <h2 class="text-[17px] font-semibold text-white">消息中心</h2>
        <button class="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white" title="关闭" @click="showLocalMessages = false"><X class="h-4 w-4" /></button>
      </div>
      <div class="flex gap-1 border-b border-white/10 px-4 pt-3">
        <button
          v-for="t in MESSAGE_TABS"
          :key="t"
          class="border-b-2 px-3 pb-2.5 text-sm"
          :class="msgTab === t ? 'border-white font-medium text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'"
          @click="msgTab = t"
        >{{ t }}</button>
      </div>
      <div v-if="msgTab === '互动'" class="flex flex-1 items-start justify-center pt-16 text-sm text-zinc-500">暂无消息</div>
      <div v-else class="flex-1 overflow-y-auto">
        <button
          v-for="(m, i) in OFFICIAL_MESSAGES"
          :key="m.id"
          class="block w-full border-b border-white/5 px-4 py-3.5 text-left hover:bg-white/5"
          @click="openOfficialMessage(i)"
        >
          <span class="block text-sm text-zinc-100">{{ m.title }}</span>
          <span class="mt-1 block text-xs text-zinc-500">{{ m.time }}</span>
        </button>
      </div>
    </aside>

  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowUp, ChevronLeft, ChevronRight, Clapperboard, Eraser, FileSearch, Globe, Images, Lightbulb, MoreHorizontal, PersonStanding, Play, Plus, Star, X } from 'lucide-vue-next'
import { mockSaveCanvas } from '../api/mock'
import { CANVAS_HIGHLIGHTS, CANVAS_WORKS, OFFICIAL_MESSAGES, type CanvasWork } from '../mock/data'
import ReadonlyCanvasPreview from '../components/canvas/ReadonlyCanvasPreview.vue'
import { useCanvasStore } from '../stores/canvas'
import { useUiStore } from '../stores/ui'
import type { CanvasProject } from '../types'

const router = useRouter()
const canvasStore = useCanvasStore()
const ui = useUiStore()

const prompt = ref('')
const refName = ref('')
const promptInput = ref<HTMLTextAreaElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const worksSentinel = ref<HTMLElement | null>(null)

// 亮点功能卡图标：统一细线单色图标（stroke 1.5），不用文字字形冒充图标
const HIGHLIGHT_ICONS = [FileSearch, Clapperboard, Images, PersonStanding, Lightbulb, Globe, Eraser] as const

/* 亮点功能轮播：一次显示 5 张，“下一个”向后移 2 张、“上一个”回移 1 张，
   两箭头可同时出现；直接替换，无滑动过渡。 */
const HL_VISIBLE = 5
const hlStart = ref(0)
const hlMaxStart = CANVAS_HIGHLIGHTS.length - HL_VISIBLE
const visibleHighlights = computed(() =>
  CANVAS_HIGHLIGHTS.map((h, idx) => ({ ...h, idx })).slice(hlStart.value, hlStart.value + HL_VISIBLE),
)
function nextHighlights() { hlStart.value = Math.min(hlStart.value + 2, hlMaxStart) }
function prevHighlights() { hlStart.value = Math.max(hlStart.value - 1, 0) }

const recentCanvases = computed(() => canvasStore.canvases.slice(0, 4))

// 画布作品：本地列表（支持重命名 / 收藏 / 复制项目 / 删除）；先展示前 4 张，滚动到底部再补 8 张
const works = ref<CanvasWork[]>([...CANVAS_WORKS])
const extraWorksLoaded = ref(false)
const allWorksLoaded = computed(() => extraWorksLoaded.value)
const visibleWorks = computed(() => (extraWorksLoaded.value ? works.value : works.value.slice(0, 4)))

// 最近画布“更多”菜单状态
const openMenuId = ref('')
const renamingId = ref('')
const renameText = ref('')

// 画布作品“更多”菜单状态
const openWorkMenuId = ref('')
const workRenamingId = ref('')
const workRenameText = ref('')
const favoriteWorks = reactive(new Set<string>())

function toggleMenu(id: string) {
  openMenuId.value = openMenuId.value === id ? '' : id
  openWorkMenuId.value = ''
}
function toggleWorkMenu(id: string) {
  openWorkMenuId.value = openWorkMenuId.value === id ? '' : id
  openMenuId.value = ''
}
function closeAllMenus() {
  openMenuId.value = ''
  openWorkMenuId.value = ''
}

async function createCanvas() {
  const item = await canvasStore.createCanvas()
  router.push(`/canvas/${item.id}`)
}

function openCanvas(id: string) {
  router.push(`/canvas/${id}`)
}

/* 发送提示词：新建画布并进编辑器，同时把提示词写进画布数据的首个文本节点
   （编辑器 onMounted 会按 data.nodes 重建节点并回填 prompt，见 CanvasEditorView.vue）。
   若后续编辑器改为从路由参数取提示词，这里可相应简化。 */
async function createCanvasWithPrompt(text: string) {
  const item = await canvasStore.createCanvas()
  item.data = {
    nodes: [{
      id: 'n-' + Date.now().toString(36), type: 'text', x: 200, y: 120,
      label: '文本 1', prompt: text, model: 'Seedream 5.5', status: 'idle',
      gradient: 'linear-gradient(135deg,#334155,#0f172a)',
    }],
    edges: [],
  }
  item.nodeCount = 1
  await mockSaveCanvas(item)
  router.push(`/canvas/${item.id}`)
}

async function sendPrompt() {
  const text = prompt.value.trim()
  if (!text) return
  prompt.value = ''
  await createCanvasWithPrompt(text)
}

// “技能”：在输入框插入 /，对应官方“支持 / 使用技能”
function insertSkill() {
  promptInput.value?.focus()
  prompt.value = prompt.value ? `${prompt.value} /` : '/'
  promptInput.value?.focus()
}

// “引用参考”：本地选文件，只记文件名作参考芯片，不上传后端
function pickReference() {
  fileInput.value?.click()
}
function onReferencePicked() {
  const f = fileInput.value?.files?.[0]
  if (f) refName.value = f.name
  if (fileInput.value) fileInput.value.value = ''
}

/* 亮点功能点击：3D导演台点后不弹窗，只出“正在复制教学模板” toast，
   并在“最近画布”首位新增一个 3D导演台（留在本页，不跳转）。
   其余 6 项在现有路由中均无独立功能页（与 HomeView 的工具卡一致），
   故统一新建画布进编辑器。 */
async function openHighlight(name: string) {
  if (name === '3D导演台') {
    ui.showToast('正在复制教学模板')
    await canvasStore.createCanvas('3D导演台')
    return
  }
  await createCanvas()
}

// 重命名：改本地标题并经 mockSaveCanvas 落盘；行内输入框，Esc 取消
function startRename(c: CanvasProject) {
  renamingId.value = c.id
  renameText.value = c.title
  openMenuId.value = ''
}
async function confirmRename(c: CanvasProject) {
  if (renamingId.value !== c.id) return
  renamingId.value = ''
  const title = renameText.value.trim()
  if (title && title !== c.title) {
    c.title = title
    await mockSaveCanvas(c)
  }
}

// 复制项目：新建同名副本画布（含原节点数据），留在本页
async function duplicateCanvas(c: CanvasProject) {
  openMenuId.value = ''
  const copy = await canvasStore.createCanvas(`${c.title} 副本`)
  copy.data = {
    nodes: c.data.nodes.map((n) => ({ ...n, id: `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}` })),
    edges: [],
  }
  copy.nodeCount = copy.data.nodes.length
  await mockSaveCanvas(copy)
  ui.showToast(`已复制为“${copy.title}”`)
}

/* 删除与撤销：删除立即生效；撤销条 5 秒内可恢复。
   删除走 mock 层新增的 mockDeleteCanvas（经 canvasStore.deleteCanvas），落盘后
   刷新不再出现；撤销时经 mockSaveCanvas 把原项插回原位并落盘。 */
interface UndoEntry { kind: 'canvas' | 'work'; item: CanvasProject | CanvasWork; index: number }
const undoState = ref<UndoEntry | null>(null)
let undoTimer: ReturnType<typeof setTimeout> | null = null
function armUndo(entry: UndoEntry) {
  undoState.value = entry
  if (undoTimer) clearTimeout(undoTimer)
  undoTimer = setTimeout(() => { undoState.value = null }, 5000)
}
async function deleteCanvas(c: CanvasProject) {
  const i = canvasStore.canvases.findIndex((x) => x.id === c.id)
  if (i < 0) return
  await canvasStore.deleteCanvas(c.id)
  openMenuId.value = ''
  armUndo({ kind: 'canvas', item: c, index: i })
}
async function undoDelete() {
  const entry = undoState.value
  if (!entry) return
  undoState.value = null
  if (undoTimer) { clearTimeout(undoTimer); undoTimer = null }
  if (entry.kind === 'canvas') {
    const item = entry.item as CanvasProject
    canvasStore.canvases.splice(Math.min(entry.index, canvasStore.canvases.length), 0, item)
    await mockSaveCanvas(item)
  } else {
    const item = entry.item as CanvasWork
    works.value.splice(Math.min(entry.index, works.value.length), 0, item)
  }
}

// 画布作品“更多”菜单：重命名 / 收藏 / 复制项目 / 复制到团队空间 / 删除
function startWorkRename(w: CanvasWork) {
  workRenamingId.value = w.id
  workRenameText.value = w.title
  openWorkMenuId.value = ''
}
function confirmWorkRename(w: CanvasWork) {
  if (workRenamingId.value !== w.id) return
  workRenamingId.value = ''
  const title = workRenameText.value.trim()
  if (title) w.title = title
}
function toggleWorkFavorite(w: CanvasWork) {
  openWorkMenuId.value = ''
  if (favoriteWorks.has(w.id)) favoriteWorks.delete(w.id)
  else favoriteWorks.add(w.id)
}
function duplicateWork(w: CanvasWork) {
  openWorkMenuId.value = ''
  const i = works.value.findIndex((x) => x.id === w.id)
  const copy: CanvasWork = { ...w, id: `cw-${Date.now().toString(36)}`, title: `${w.title} 副本` }
  works.value.splice(i < 0 ? works.value.length : i + 1, 0, copy)
  ui.showToast(`已复制为“${copy.title}”`)
}
function copyWorkToTeam(w: CanvasWork) {
  openWorkMenuId.value = ''
  ui.showToast(`“${w.title}”已复制到团队空间`)
}
function deleteWork(w: CanvasWork) {
  const i = works.value.findIndex((x) => x.id === w.id)
  if (i < 0) return
  works.value.splice(i, 1)
  openWorkMenuId.value = ''
  armUndo({ kind: 'work', item: w, index: i })
}

/* 画布作品“查看创作过程”：打开只读画布预览全屏层（见 components/canvas/ReadonlyCanvasPreview.vue），
   不新建画布、不跳转。 */
const previewWork = ref<CanvasWork | null>(null)
function openPreview(w: CanvasWork) {
  previewWork.value = w
}
// 只读预览内“复制项目”：新建副本画布并进编辑器
async function copyPreviewProject() {
  ui.showToast('正在创建副本…')
  const item = await canvasStore.createCanvas('未命名画布 副本')
  previewWork.value = null
  router.push(`/canvas/${item.id}`)
}

// 回到顶部：页面滚动容器是 App.vue 的 <main>（overflow-y-auto），不是 window
function backToTop() {
  document.querySelector('main')?.scrollTo({ top: 0 })
}

/* ---- 本地弹窗：会员 / 积分超市 / 消息中心 ---- */

// 倒计时：距下周一零点，每秒重新计算，实时走动
function secondsToNextMondayMidnight() {
  const now = new Date()
  const target = new Date(now)
  target.setDate(now.getDate() + ((8 - now.getDay()) % 7 || 7))
  target.setHours(0, 0, 0, 0)
  return Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000))
}
function fmtCountdown(total: number) {
  const d = Math.floor(total / 86400)
  const h = Math.floor((total % 86400) / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d)}天${p(h)}小时${p(m)}分${p(s)}秒`
}
const memberCountdown = ref(secondsToNextMondayMidnight())
const pointsCountdown = ref(secondsToNextMondayMidnight())
const memberCountdownText = computed(() => fmtCountdown(memberCountdown.value))
const pointsCountdownText = computed(() => fmtCountdown(pointsCountdown.value))
let countdownTimer: ReturnType<typeof setInterval> | null = null

// 会员弹窗
const showLocalMembership = ref(false)
const MEMBER_TABS = ['个人订阅', '团队订阅'] as const
const memberTab = ref<(typeof MEMBER_TABS)[number]>('个人订阅')
// 会员 4 档（默认个人订阅、连续包年；2026-12-10 18:46–18:48 实测）
const MEMBER_PLANS = [
  { id: 'basic', name: '基础', price: 393, firstYear: '首年6折', creditsPerMonth: 725, rate: 22, monthly: 33, saveVsMonthly: 46 as number | null, fit: '适合初次探索AI创作', bonus: '', badge: '', channel: '标准生成通道' },
  { id: 'standard', name: '标准', price: 1099, firstYear: '首年5.8折', creditsPerMonth: 2210, rate: 24, monthly: 92, saveVsMonthly: 147 as number | null, fit: '适合高频创作与持续产出', bonus: '', badge: '', channel: '标准生成通道' },
  { id: 'advanced', name: '高级', price: 5199, firstYear: '首年5折', creditsPerMonth: 12320, rate: 28, monthly: 434, saveVsMonthly: null as number | null, fit: '', bonus: '首3月加赠4200', badge: '限时5折', channel: '快速生成通道' },
  { id: 'super', name: '超级', price: 19656, firstYear: '首年4.5折', creditsPerMonth: 54600, rate: 43, monthly: 1638, saveVsMonthly: null as number | null, fit: '为极限产出而生', bonus: '首3月加赠49000，第4月起加赠5800', badge: '限时4.5折 · 加赠3个月会员', channel: '快速生成通道' },
]
const selectedPlan = ref('basic')
const COMPARE_PLANS = ['Free', '基础', '标准', '高级', '超级']
// 对比表“哪个计划更适合你”（2026-12-10 实测，共 11 行，分 4 组）
const COMPARE_GROUPS = [
  { group: '积分', rows: [
    { label: '平台免费积分', values: ['每日登录免费积分', '每日登录赠送积分', '每日登录赠送积分', '每日登录赠送积分', '每日登录赠送积分'] },
    { label: '充值购买积分', values: ['✓', '✓', '✓', '✓', '✓'] },
    { label: '订阅会员积分', values: ['—', '每月725积分', '每月2210积分', '每月12320积分', '每月54600积分'] },
  ] },
  { group: '视频生成', rows: [
    { label: 'Seedance 2.0 VIP模型', values: ['—', '✓', '✓', '✓', '✓'] },
    { label: '视频生成专享加速', values: ['—', '标准生成通道', '标准生成通道', '快速生成通道', '快速生成通道'] },
    { label: '视频对口型', values: ['—', '✓', '✓', '✓', '✓'] },
    { label: '视频高清', values: ['—', '✓', '✓', '✓', '✓'] },
    { label: '视频补帧', values: ['—', '✓', '✓', '✓', '✓'] },
  ] },
  { group: '图片生成', rows: [
    { label: '智能超清', values: ['—', '4K', '4K', '4K/8K', '4K/8K'] },
  ] },
  { group: '全局能力', rows: [
    { label: '去除品牌水印', values: ['—', '✓', '✓', '✓', '✓'] },
    { label: '生成加速', values: ['—', '✓', '✓', '✓', '✓'] },
  ] },
]
// 无限生成区（2026-12-10 实测；第 4 个模型只写“查看全部4个无限生成模型”，不编）
const UNLIMITED_ROWS = [
  { label: 'Seedance 2.0 Fast 720P', values: ['30天无限', '30天无限', '30-60天无限', '90天无限'] },
  { label: 'Seedance 2.0 Mini 720P', values: ['30天无限', '30天无限', '30-90天无限', '90天无限'] },
  { label: 'Seedream 5.5', values: ['1.5K 30天无限', '2K 30天无限', '2K 30天无限', '2K 30天无限'] },
]
function buyMembership() {
  const plan = MEMBER_PLANS.find((p) => p.id === selectedPlan.value)
  ui.showToast(`已选择${plan?.name ?? ''}会员`)
}

// 积分超市弹窗
const showLocalPoints = ref(false)
const POINTS_TABS = ['本周超值推荐', '限时加量包', '日常补给包', '专用积分'] as const
const pointsTab = ref<(typeof POINTS_TABS)[number]>('本周超值推荐')
const pointsSectionId = (i: number) => `points-section-${i}`
function scrollToPointsTab(i: number) {
  pointsTab.value = POINTS_TABS[i]
  document.getElementById(pointsSectionId(i))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
// 本周超值推荐 8 档（2026-12-10 18:46–18:48 实测）
const WEEKLY_PACKS = [
  { name: '进阶加油包', discount: '限时1.9折', save: 13020, credits: 160200, access: '高级会员及以上专享', rate: 53, perSec: 'Seedance 2.5 720P 限时低至¥0.37/秒', price: 3000, origin: 16020, validity: '有效期90天' },
  { name: '高能加油包', discount: '限时1.7折', save: 40000, credits: 480000, access: '高级会员及以上专享', rate: 60, perSec: 'Seedance 2.5 720P 限时低至¥0.33/秒', price: 8000, origin: 48000, validity: '有效期90天' },
  { name: '创意囤货包', discount: '限时2.5折', save: 24800, credits: 328000, access: '高级会员及以上专享', rate: 41, perSec: 'Seedance 2.5 720P 限时低至¥0.48/秒', price: 8000, origin: 32800, validity: '有效期180天' },
  { name: '海量加油包', discount: '限时1.6折', save: 84750, credits: 997500, access: '高级会员及以上专享', rate: 66, perSec: 'Seedance 2.5 720P 限时低至¥0.3/秒', price: 15000, origin: 99750, validity: '有效期90天' },
  { name: '海量囤货包', discount: '限时2.4折', save: 48000, credits: 630000, access: '高级会员及以上专享', rate: 42, perSec: 'Seedance 2.5 720P 限时低至¥0.47/秒', price: 15000, origin: 63000, validity: '有效期180天' },
  { name: '超能加油包', discount: '限时1.3折', save: 335000, credits: 3850000, access: '超级会员专享', rate: 77, perSec: 'Seedance 2.5 720P 限时低至¥0.25/秒', price: 50000, origin: 385000, validity: '有效期90天' },
  { name: '旗舰加油包', discount: '限时1.2折', save: 750000, credits: 8500000, access: '超级会员专享', rate: 85, perSec: 'Seedance 2.5 720P 限时低至¥0.23/秒', price: 100000, origin: 850000, validity: '有效期90天' },
  { name: '至尊加油包', discount: '限时1.2折', save: 3750000, credits: 42500000, access: '超级会员专享', rate: 85, perSec: 'Seedance 2.5 720P 限时低至¥0.15/秒', price: 500000, origin: 4250000, validity: '有效期90天' },
]
// 限时加量包：进阶 / 高能两档（与超值推荐同款；按钮“开通会员后购买”）
const EXTRA_PACKS = WEEKLY_PACKS.slice(0, 2)
// 自定义充值滑块 5 档（默认 2650K；其余 4 档默认视图未显示价格，price 留空不编）
const CUSTOM_STOPS = [
  { label: '240K', name: '高能囤货包', credits: 240000, price: null as number | null, origin: null as number | null, discount: '', save: null as number | null, validity: '', access: '' },
  { label: '1000K', name: '畅享囤货包', credits: 1000000, price: null as number | null, origin: null as number | null, discount: '', save: null as number | null, validity: '', access: '' },
  { label: '2650K', name: '专业囤货包', credits: 2650000, price: 50000 as number | null, origin: 265000 as number | null, discount: '限时1.9折', save: 215000 as number | null, validity: '有效期180天', access: '高级会员及以上专享' },
  { label: '5450K', name: '旗舰囤货包', credits: 5450000, price: null as number | null, origin: null as number | null, discount: '', save: null as number | null, validity: '', access: '' },
  { label: '28000K', name: '至尊囤货包', credits: 28000000, price: null as number | null, origin: null as number | null, discount: '', save: null as number | null, validity: '', access: '' },
]
const customStop = ref(2)
const selectedStop = computed(() => CUSTOM_STOPS[customStop.value] ?? CUSTOM_STOPS[2])
// 日常补给包 2 档（2026-12-10 实测）
const DAILY_PACKS = [
  { name: '灵感初探', credits: 500, price: 50, rate: 10, perSec: 'Seedance 2.0 fast 720P 限时低至¥0.3/秒', access: '基础会员及以上专享', validity: '有效期2年' },
  { name: '轻量创作', credits: 1500, price: 150, rate: 10, perSec: 'Seedance 2.0 fast 720P 限时低至¥0.3/秒', access: '基础会员及以上专享', validity: '有效期2年' },
]
// 专用积分 10 档（2026-12-10 实测；基础会员及以上专享，1年有效期）
const SPECIAL_PACKS = [
  { model: 'Seedance 2.5', res: '720P', credits: 2000, price: 60, perSec: '¥0.09/秒' },
  { model: 'Seedance 2.5', res: '1080P', credits: 4000, price: 120, perSec: '¥0.18/秒' },
  { model: 'Seedance 2.5', res: '720P', credits: 10000, price: 300, perSec: '¥0.09/秒' },
  { model: 'Seedance 2.5', res: '1080P', credits: 20000, price: 600, perSec: '¥0.18/秒' },
  { model: 'Seedance 2.5', res: '720P', credits: 50000, price: 1500, perSec: '¥0.09/秒' },
  { model: 'Seedance 2.5', res: '1080P', credits: 100000, price: 3000, perSec: '¥0.18/秒' },
  { model: 'Seedance 2.5', res: '720P', credits: 200000, price: 6000, perSec: '¥0.09/秒' },
  { model: 'Seedance 2.5', res: '1080P', credits: 400000, price: 12000, perSec: '¥0.18/秒' },
  { model: 'Seedance 2.0', res: '720P', credits: 2000, price: 60, perSec: '¥0.06/秒' },
  { model: 'Seedance 2.0', res: '1080P', credits: 4000, price: 120, perSec: '¥0.12/秒' },
]
const selectedPack = ref('')
function buyPack(name: string) {
  selectedPack.value = name
  ui.showToast(`已选择${name}积分包`)
}

// 消息中心抽屉
const showLocalMessages = ref(false)
const MESSAGE_TABS = ['互动', '官方消息'] as const
const msgTab = ref<(typeof MESSAGE_TABS)[number]>('官方消息')
function openOfficialMessage(i: number) {
  // 首条官方消息打开桌面客户端下载页（新标签）
  if (i === 0) window.open(router.resolve('/desktop').href, '_blank')
}

/* 拦截全局标志位：顶栏“立即抢购 / 开通会员 / 积分超市 / 消息铃铛”
   由 App.vue 置起 ui.showMembership / showPoints / showMessageDrawer，
   本页在渲染前收回标志位并打开本地弹窗，全局组件不渲染、不改动。 */
watch(() => ui.showMembership, (v) => {
  if (v) { ui.showMembership = false; showLocalMembership.value = true }
}, { immediate: true })
watch(() => ui.showPoints, (v) => {
  if (v) { ui.showPoints = false; showLocalPoints.value = true }
}, { immediate: true })
watch(() => ui.showMessageDrawer, (v) => {
  if (v) { ui.showMessageDrawer = false; showLocalMessages.value = true }
}, { immediate: true })

// Esc 关闭最上层的本地弹窗
function onKeydown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (showLocalMessages.value) showLocalMessages.value = false
  else if (showLocalPoints.value) showLocalPoints.value = false
  else if (showLocalMembership.value) showLocalMembership.value = false
}

let worksObserver: IntersectionObserver | null = null
onMounted(() => {
  if (!canvasStore.loaded) void canvasStore.loadCanvases()
  worksObserver = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      extraWorksLoaded.value = true
      worksObserver?.disconnect()
    }
  })
  if (worksSentinel.value) worksObserver.observe(worksSentinel.value)
  countdownTimer = setInterval(() => {
    memberCountdown.value = secondsToNextMondayMidnight()
    pointsCountdown.value = secondsToNextMondayMidnight()
  }, 1000)
  window.addEventListener('keydown', onKeydown)
})
onUnmounted(() => {
  worksObserver?.disconnect()
  if (countdownTimer) clearInterval(countdownTimer)
  if (undoTimer) clearTimeout(undoTimer)
  window.removeEventListener('keydown', onKeydown)
})
</script>
<style scoped>
.hero-word {
  color: #fff;
}
</style>
