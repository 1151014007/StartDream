<template>
  <!-- 生成面板（创作页普查）：底部悬浮生成面板，圆角约 20px，深灰 #1f1f1f 左右底、带柔和阴影，
       输入框在上、参数行在下。图片/视频态宽 880px，音频态更窄更扁约 790×110px。
       生成按钮：空态灰圆灰箭头 disabled，有文字白圆黑箭头，颜色切换、无缩放。
       下拉/弹窗均为向上弹出、无遮罩，Esc/点外关闭。
       context="home" 时保留首页行为（生成/画布切换 + 技能快捷入口行）；context="generate" 时隐藏。 -->
  <div v-if="loading" class="w-full mx-auto rounded-[20px] border border-line bg-[#1f1f1f] p-4" :class="kind === 'audio' ? 'max-w-[790px]' : 'max-w-[880px]'">
    <!-- 骨架屏（普查动效清单：切态/刷新先出骨架，约 5–6 秒后替换为真实内容；mock 缩短，见 GenerateView） -->
    <div class="skeleton h-10 w-full" />
    <div class="flex gap-2 mt-3"><span v-for="i in 4" :key="i" class="skeleton h-7 w-24" /></div>
  </div>
  <div v-else class="w-full mx-auto rounded-[20px] border border-line bg-[#1f1f1f]" :class="[kind === 'audio' ? 'max-w-[790px]' : 'max-w-[880px]', kind === 'audio' ? 'shadow-[0_8px_32px_rgba(0,0,0,0.5)]' : 'shadow-[0_8px_32px_rgba(0,0,0,0.5)]']">
    <!-- 首页 Agent 模式 -->
    <template v-if="isAgent">
      <div class="flex items-start gap-3 px-4 pt-4">
        <!-- 左上角斜着的灰色上传方块（不是“上传参考 +”按钮） -->
        <button class="shrink-0 w-12 h-12 rounded-xl border border-line bg-white/5 hover:bg-white/10 flex items-center justify-center text-xl text-zinc-400 -rotate-6" title="上传参考" @click="fileInput?.click()">＋</button>
        <input ref="fileInput" type="file" class="hidden" accept="image/*,video/*" @change="onUpload" />
        <textarea ref="textareaRef" v-model="prompt" rows="2" class="input-dark pt-1" placeholder="输入想法、剧本或上传参考，支持 / 使用技能， @ 添加主体，和 Agent 一起创作" @keydown.enter.exact.prevent="submit" />
      </div>
      <div class="flex items-center gap-1.5 px-3 pb-3 pt-2">
        <div class="relative shrink-0">
          <button class="chip !text-sky-400" @click="agentMenu = !agentMenu; settingsOpen = false; skillMenu = false">✦ {{ agentMode === 'agent' ? 'Agent 模式' : '手动模式' }} ▾</button>
          <div v-if="agentMenu" class="absolute bottom-full mb-2 left-0 z-20 w-44 rounded-xl border border-line bg-ink-750 py-1">
            <button class="w-full text-left px-3 py-2 text-sm hover:bg-white/5" @click="agentMode = 'agent'; agentMenu = false">Agent 模式<span v-if="agentMode === 'agent'"> ✓</span></button>
            <button class="w-full text-left px-3 py-2 text-sm hover:bg-white/5" @click="agentMode = 'manual'; agentMenu = false">手动模式<span v-if="agentMode === 'manual'"> ✓</span></button>
          </div>
        </div>
        <div class="relative shrink-0">
          <button class="chip" @click="settingsOpen = !settingsOpen; agentMenu = false; skillMenu = false">创作设置</button>
          <div v-if="settingsOpen" class="absolute bottom-full mb-2 left-0 z-20 w-64 rounded-xl border border-line bg-ink-750 p-3">
            <div class="flex items-center justify-between text-sm"><span>自动模式</span><button class="w-9 h-5 rounded-full flex items-center px-0.5" :class="autoMode ? 'bg-sky-500' : 'bg-zinc-600'" @click="autoMode = !autoMode"><span class="block w-4 h-4 rounded-full bg-white transition-all" :class="autoMode ? 'ml-4' : 'ml-0'" /></button></div>
            <p class="text-xs text-zinc-500 mt-3 mb-2">智能比例</p>
            <div class="flex gap-1.5 flex-wrap">
              <button v-for="r in ['智能', '1:1', '16:9', '9:16']" :key="r" class="chip" :class="agentRatio === r ? 'chip-on' : ''" @click="agentRatio = r">{{ r }}</button>
            </div>
          </div>
        </div>
        <div class="relative shrink-0">
          <button class="chip" @click="skillMenu = !skillMenu; agentMenu = false; settingsOpen = false">技能</button>
          <div v-if="skillMenu" class="absolute bottom-full mb-2 left-0 z-20 w-64 rounded-xl border border-line bg-ink-750 py-1">
            <button v-for="s in skills" :key="s.label" class="w-full text-left px-3 py-2 text-sm hover:bg-white/5" @click="fillSkill(s.label); skillMenu = false">{{ s.label }}</button>
          </div>
        </div>
        <button class="chip shrink-0" @click="showNoSubject = true">@</button>
        <span class="flex-1" />
        <button class="chip shrink-0" :class="autoMode ? '!text-sky-400' : ''" @click="autoMode = !autoMode">自动模式 ✦</button>
        <button class="w-8 h-8 shrink-0 rounded-full flex items-center justify-center hover:bg-white/10" :class="listening ? 'text-red-400' : 'text-zinc-400'" title="语音输入" @click="listening = !listening">🎙️</button>
        <button class="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-lg leading-none disabled:cursor-not-allowed"
          :class="prompt.trim() && !generating ? 'bg-white text-black' : 'bg-zinc-700 text-white/80'"
          :disabled="!prompt.trim() || generating" :title="generating ? '生成中' : '生成'" @click="submit">↑</button>
      </div>
      <div v-if="generating" class="h-1 rounded-b-[20px] bg-white/5 overflow-hidden"><div class="h-full bg-accent" :style="{ width: progress + '%' }" /></div>
      <p v-if="lastResult" class="px-4 pb-3 text-xs text-emerald-400">✓ 已生成：{{ lastResult }}，已扣 {{ costText }} 积分</p>
    </template>
    <template v-else>
    <!-- 视频态参考图小缩略图（普查二：试一试点卡片主体后出现“预览 / 移除·参考内容”） -->
    <div v-if="kind === 'video' && videoRef" class="flex items-center gap-2 px-4 pt-3">
      <span class="w-12 h-9 rounded-md shrink-0" :style="{ background: 'linear-gradient(135deg,#0ea5e9,#6366f1)' }" />
      <span class="text-xs text-zinc-400">参考图</span>
      <button class="chip" @click="ui.showToast('预览参考图')">预览</button>
      <button class="chip" @click="videoRef = false">移除·参考内容</button>
    </div>

    <div class="flex items-start gap-2 px-4 pt-2 relative">
      <!-- 上传参考：图片态左上角“上传参考”；视频态“参考内容” -->
      <button v-if="kind !== 'audio'" class="mt-0.5 shrink-0 rounded-full border border-line bg-white/5 hover:bg-white/10 text-xs px-2.5 py-1.5 leading-none" :title="kind === 'video' ? '参考内容' : '上传参考'" @click="fileInput?.click()">{{ kind === 'video' ? '参考内容' : '上传参考 ＋' }}</button>
      <input ref="fileInput" type="file" class="hidden" accept="image/*,video/*" @change="onUpload" />
      <!-- 音频态占位文案内联按钮：官方占位文案里“音频分离”“视频翻译”是可点内联按钮。
           textarea 无法内嵌按钮，改用占位覆盖层：空态时显示带按钮的文案，点击空白处聚焦输入框。 -->
      <div v-if="kind === 'audio' && !prompt && audioMode === '全能配音'" class="absolute inset-x-4 top-2 z-10 text-[15px] leading-relaxed text-zinc-500 pointer-events-none" @click="focusTextarea">
        请输入要说的台词（必填），可补充音色、语气和语速，并描述音效和音乐，用 @ 引用上传的视频和音频。试试
        <button class="pointer-events-auto text-zinc-300 underline underline-offset-2 hover:text-white" @click.stop="setAudioMode('声音分离')">音频分离</button>
        或
        <button class="pointer-events-auto text-zinc-300 underline underline-offset-2 hover:text-white" @click.stop="setAudioMode('视频翻译')">视频翻译</button>
        。
      </div>
      <textarea ref="textareaRef" v-model="prompt" :rows="kind === 'audio' ? 1 : 2" class="input-dark" :placeholder="kind === 'audio' ? '' : placeholder" @keydown.enter.exact.prevent="submit" />
    </div>

    <!-- 参数行：可横向滚动；有提示词后（视频/音频态）出现“优化提示词”与左右滚动按钮 -->
    <div class="flex items-center gap-1.5 px-3 pb-3 pt-1 relative">
      <button v-if="showScrollBtns" class="chip shrink-0" title="向左滚动" @click="scrollParams(-120)">‹</button>
      <div ref="paramRowRef" class="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto" style="scrollbar-width:none">
        <div class="relative shrink-0">
          <button class="chip" @click="toggleMenu('type')">{{ typeLabel }} ▾</button>
          <div v-if="openMenu === 'type'" class="absolute bottom-full mb-2 left-0 z-20 w-44 rounded-xl border border-line bg-ink-750 py-1">
            <button v-for="t in typeOptions" :key="t.value" class="w-full text-left px-3 py-2 text-sm hover:bg-white/5" :class="typeValue === t.value ? 'text-white font-medium' : ''" @click="pickType(t.value)">{{ t.label }}<span v-if="typeValue === t.value"> ✓</span></button>
          </div>
        </div>
        <button class="chip shrink-0" @click="showModelPicker = true">{{ modelName }}<span v-if="kind === 'audio'"> ✦</span> ▾</button>
        <!-- 图片态：智能比例 -->
        <div v-if="kind === 'image'" class="relative shrink-0">
          <button class="chip" @click="toggleMenu('ratio')">{{ ratioLabel }}·{{ resolution }} ▾</button>
          <div v-if="openMenu === 'ratio'" class="absolute bottom-full mb-2 left-0 z-20 w-80 rounded-xl border border-line bg-ink-750 p-3">
            <p class="text-xs text-zinc-500 mb-2">画面比例</p>
            <div class="flex flex-wrap gap-1.5">
              <button v-for="r in ratios" :key="r" class="chip" :class="ratio === r ? 'chip-on' : ''" @click="ratio = r">{{ r }}</button>
            </div>
            <p class="text-xs text-zinc-500 mt-3 mb-2">分辨率</p>
            <div class="flex flex-wrap gap-1.5">
              <button v-for="res in resolutions" :key="res" class="chip" :class="resolution === res ? 'chip-on' : ''" :disabled="res === '自定义'" @click="resolution = res">{{ res }}<span v-if="res === '2K' || res === '3K'">◆</span></button>
            </div>
            <div class="flex items-center gap-2 mt-3 text-xs text-zinc-500">
              <span>尺寸</span>
              <label>W <input :value="sizeW" type="number" disabled class="w-20 rounded bg-white/5 border border-line px-2 py-1 text-zinc-500" /></label>
              <label>H <input :value="sizeH" type="number" disabled class="w-20 rounded bg-white/5 border border-line px-2 py-1 text-zinc-500" /></label>
              <span>PX</span>
              <label class="flex items-center gap-1 opacity-50"><input type="checkbox" checked disabled class="accent-violet-500" />约束比例</label>
            </div>
            <p class="text-xs text-zinc-500 mt-2">自定义置灰 disabled；尺寸：{{ sizeText }}</p>
          </div>
        </div>
        <!-- 图片态：数量 1-8 -->
        <div v-if="kind === 'image'" class="relative shrink-0">
          <button class="chip" @click="toggleMenu('count')">{{ count }}张 ▾</button>
          <div v-if="openMenu === 'count'" class="absolute bottom-full mb-2 left-0 z-20 w-48 rounded-xl border border-line bg-ink-750 p-2">
            <div class="flex flex-wrap gap-1.5">
              <button v-for="n in 8" :key="n" class="chip" :class="count === n ? 'chip-on' : ''" @click="count = n; openMenu = null">{{ n }}张</button>
            </div>
          </div>
        </div>
        <!-- 图片态：自动背景 -->
        <div v-if="kind === 'image'" class="relative shrink-0">
          <button class="chip" @click="toggleMenu('bg')">{{ background }} ▾</button>
          <div v-if="openMenu === 'bg'" class="absolute bottom-full mb-2 left-0 z-20 w-40 rounded-xl border border-line bg-ink-750 py-1">
            <button v-for="b in backgrounds" :key="b" class="w-full text-left px-3 py-2 text-sm hover:bg-white/5" @click="background = b; openMenu = null">{{ b }}<span v-if="background === b"> ✓</span></button>
          </div>
        </div>
        <!-- 图片态：无文字“T”形图标按钮（功能未识别，点后与悬停均无可见变化） -->
        <button v-if="kind === 'image'" class="chip shrink-0 !px-2.5">T</button>
        <!-- 视频态：全能参考 -->
        <div v-if="kind === 'video'" class="relative shrink-0">
          <button class="chip" @click="toggleMenu('ref')">{{ refMode }} ▾</button>
          <div v-if="openMenu === 'ref'" class="absolute bottom-full mb-2 left-0 z-20 w-48 rounded-xl border border-line bg-ink-750 py-1">
            <button v-for="r in refModes" :key="r" class="w-full text-left px-3 py-2 text-sm hover:bg-white/5" @click="refMode = r; openMenu = null">{{ r }}<span v-if="refMode === r"> ✓</span></button>
          </div>
        </div>
        <!-- 视频态：比例/分辨率 -->
        <div v-if="kind === 'video'" class="relative shrink-0">
          <button class="chip" @click="toggleMenu('vratio')">{{ videoRatio }} {{ videoRes }} ▾</button>
          <div v-if="openMenu === 'vratio'" class="absolute bottom-full mb-2 left-0 z-20 w-72 rounded-xl border border-line bg-ink-750 p-3">
            <p class="text-xs text-zinc-500 mb-2">画面比例（无“智能”）</p>
            <div class="flex flex-wrap gap-1.5">
              <button v-for="r in videoRatios" :key="r" class="chip" :class="videoRatio === r ? 'chip-on' : ''" @click="videoRatio = r">{{ r }}</button>
            </div>
            <p class="text-xs text-zinc-500 mt-3 mb-2">分辨率</p>
            <div class="flex flex-wrap gap-1.5">
              <button v-for="res in ['480P', '720P']" :key="res" class="chip" :class="videoRes === res ? 'chip-on' : ''" @click="videoRes = res">{{ res }} ✦</button>
            </div>
          </div>
        </div>
        <!-- 视频态：数量 1-4 -->
        <div v-if="kind === 'video'" class="relative shrink-0">
          <button class="chip" @click="toggleMenu('vcount')">{{ videoCount }}个 ▾</button>
          <div v-if="openMenu === 'vcount'" class="absolute bottom-full mb-2 left-0 z-20 w-40 rounded-xl border border-line bg-ink-750 p-2">
            <div class="flex flex-wrap gap-1.5">
              <button v-for="n in 4" :key="n" class="chip" :class="videoCount === n ? 'chip-on' : ''" @click="videoCount = n; openMenu = null">{{ n }}个</button>
            </div>
          </div>
        </div>
        <!-- 视频态：时长 -->
        <div v-if="kind === 'video'" class="relative shrink-0">
          <button class="chip" @click="toggleMenu('duration')">{{ duration }}s ▾</button>
          <div v-if="openMenu === 'duration'" class="absolute bottom-full mb-2 left-0 z-20 w-80 rounded-xl border border-line bg-ink-750 p-4">
            <p class="text-sm font-medium mb-3">选择视频生成时长</p>
            <input type="range" min="0" max="15" step="1" v-model.number="duration" class="w-full accent-violet-500" />
            <div class="flex justify-between text-xs text-zinc-500 mt-1"><span>0</span><span>5</span><span>10</span><span>15</span></div>
            <div class="flex items-center gap-2 mt-3 text-xs text-zinc-400">
              <label>时长 <input v-model.number="durationInput" type="number" min="4" max="15" class="w-20 rounded bg-white/5 border border-line px-2 py-1 text-zinc-200" /> s（数字框 4–15）</label>
            </div>
            <div class="flex gap-1.5 mt-3">
              <button v-for="d in [0, 5, 10, 15]" :key="d" class="chip" :class="duration === d ? 'chip-on' : ''" @click="duration = d">{{ d }}</button>
            </div>
          </div>
        </div>
        <!-- 效果预设 -->
        <button class="chip shrink-0" @click="showPreset = true">效果预设</button>
        <!-- 音频态：全能配音下拉 + 音色库（子模式下音色库/@消失） -->
        <div v-if="kind === 'audio'" class="relative shrink-0">
          <button class="chip" @click="toggleMenu('amode')">{{ audioMode }} ▾</button>
          <div v-if="openMenu === 'amode'" class="absolute bottom-full mb-2 left-0 z-20 w-44 rounded-xl border border-line bg-ink-750 py-1">
            <button v-for="m in audioModes" :key="m" class="w-full text-left px-3 py-2 text-sm hover:bg-white/5" @click="setAudioMode(m); openMenu = null">{{ m }}<span v-if="audioMode === m"> ✓</span></button>
          </div>
        </div>
        <button v-if="kind === 'audio' && !isAudioSubMode" class="chip shrink-0" @click="showVoiceLib = true">音色库</button>
        <span v-if="kind !== 'audio' || !isAudioSubMode" class="chip shrink-0" @click="showNoSubject = true">输入“@”引用素材</span>
        <!-- 优化提示词：视频/音频态有提示词后出现 -->
        <button v-if="kind !== 'image' && prompt.trim()" class="chip shrink-0 relative" @click="optimizePrompt">优化提示词
          <span v-if="kind === 'audio'" class="absolute -top-8 left-0 whitespace-nowrap rounded-md bg-zinc-700 px-2 py-1 text-[11px] text-zinc-200">试一试优化提示词</span>
        </button>
        <!-- 图片态行尾向右滚动按钮：1920 宽下被价格区遮挡不可点，保留并标注 -->
        <button v-if="kind === 'image'" class="chip shrink-0" disabled title="向右滚动">›</button>
      </div>
      <button v-if="showScrollBtns" class="chip shrink-0" title="向右滚动" @click="scrollParams(120)">›</button>
      <!-- 价格：点后向上弹出升级浮层 -->
      <div class="relative shrink-0">
        <button class="text-xs text-zinc-400 hover:text-white whitespace-nowrap" @click="showPrice = !showPrice">{{ priceText }}</button>
        <div v-if="showPrice" class="absolute bottom-full mb-2 right-0 z-20 w-72 rounded-xl border border-line bg-ink-750 p-4 text-left">
          <p class="text-sm font-medium mb-2">升级并节省积分</p>
          <template v-if="kind === 'image'">
            <p class="text-xs text-zinc-400">Seedream 5.5 <span class="float-right text-zinc-200">5/张</span></p>
            <p class="text-xs text-zinc-400 mt-1">可享优惠 积分8折 <span class="float-right text-emerald-400">-1/张</span></p>
            <p class="text-xs text-zinc-200 mt-2">合计 4/张 <span class="text-zinc-500 line-through">5/张</span></p>
          </template>
          <template v-else-if="kind === 'video'">
            <p class="text-xs text-zinc-400">Seedance 2.0 mini <span class="float-right text-zinc-200">45</span></p>
            <p class="text-xs text-zinc-400 mt-1">可享优惠 积分6.7折 <span class="float-right text-emerald-400">-15</span></p>
            <p class="text-xs text-zinc-200 mt-2">合计 {{ duration * 6 }}（<span class="line-through text-zinc-500">{{ duration * 9 }}</span>）</p>
            <p class="text-[11px] text-zinc-500 mt-1">按秒计价，此模型输入参考视频时长计入总时长</p>
          </template>
          <template v-else>
            <p class="text-xs text-zinc-400">优惠明细</p>
            <p class="text-xs text-zinc-400 mt-1">音频生成 <span class="float-right text-zinc-200">90</span></p>
            <p class="text-xs text-zinc-400 mt-1">可享优惠 积分8折 <span class="float-right text-emerald-400">-18</span></p>
            <p class="text-xs text-zinc-200 mt-2">优惠后合计 72（<span class="line-through text-zinc-500">90</span>）</p>
            <p class="text-[11px] text-zinc-500 mt-1">按最终生成时长计费，积分消耗区间约 1-72，随内容复杂度浮动</p>
          </template>
          <button class="btn-accent w-full mt-3 !py-1.5" @click="ui.showToast('升级会员')">升级</button>
        </div>
      </div>
      <!-- 生成按钮：圆形约 36px，空态深灰白箭头 disabled，输入后白圆黑箭头 -->
      <button class="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-lg leading-none disabled:cursor-not-allowed"
        :class="prompt.trim() && !generating ? 'bg-white text-black' : 'bg-zinc-700 text-white/80'"
        :disabled="!prompt.trim() || generating" :title="generating ? '生成中' : '生成'" @click="submit">↑</button>
    </div>
    <div v-if="generating" class="h-1 rounded-b-[20px] bg-white/5 overflow-hidden"><div class="h-full bg-accent" :style="{ width: progress + '%' }" /></div>
    <p v-if="lastResult" class="px-4 pb-3 text-xs text-emerald-400">✓ 已生成：{{ lastResult }}，已扣 {{ costText }} 积分</p>
    </template>
  </div>

  <!-- 技能快捷入口行（仅首页显示；加载时先出 4 条灰色骨架条） -->
  <div v-if="showSkills && context === 'home'" class="w-full max-w-[880px] mx-auto mt-3">
    <div v-if="skillLoading" class="flex gap-2">
      <span v-for="i in 4" :key="i" class="skeleton h-7 w-32" />
    </div>
    <div v-else class="flex items-center gap-2 flex-wrap text-xs">
      <button v-for="s in skills" :key="s.label" class="chip !py-1.5" @click="fillSkill(s.label)">{{ s.label }}<span v-if="s.badge" class="text-[10px] px-1 py-0.5 rounded" :class="s.badge === 'New' ? 'bg-blue-500/90 text-white' : 'bg-orange-500/90 text-white'">{{ s.badge }}</span></button>
      <button class="chip !py-1.5" @click="go('/explore')">更多技能</button>
    </div>
  </div>

  <!-- @引用：三种态同一向上浮层“输入“@”引用素材”，空态“你还没有创建过主体”＋创建主体 -->
  <div v-if="showNoSubject" class="modal-backdrop" @click.self="showNoSubject = false">
    <div class="modal-panel !max-w-sm p-6 text-center">
      <h3 class="font-semibold text-lg">输入“@”引用素材</h3>
      <p class="text-sm text-zinc-400 mt-2">你还没有创建过主体</p>
      <div class="flex gap-2 mt-5">
        <button class="btn-accent flex-1" @click="ui.showToast('创建主体')">创建主体</button>
        <button class="btn-ghost flex-1" @click="showNoSubject = false">关闭</button>
      </div>
    </div>
  </div>
  <ModelPicker v-if="showModelPicker" :kind="kind" :selected="modelId" @close="showModelPicker = false" @pick="pickModel" />
  <EffectPreset v-if="showPreset" :kind="kind === 'video' ? 'video' : 'image'" @close="showPreset = false" />
  <VoiceLibrary v-if="showVoiceLib" @close="showVoiceLib = false" @pick="onVoicePick" />
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { mockGenerate } from '../api/mock'
import { GEN_AUDIO_MODELS, GEN_IMAGE_MODELS, GEN_VIDEO_MODELS } from '../mock/generate'
import { useUiStore } from '../stores/ui'
import { useUserStore } from '../stores/user'
import EffectPreset from './EffectPreset.vue'
import ModelPicker from './ModelPicker.vue'
import VoiceLibrary from './VoiceLibrary.vue'

const props = withDefaults(defineProps<{ kind?: 'image' | 'video' | 'audio'; showSkills?: boolean; context?: 'home' | 'generate'; loading?: boolean; mode?: 'agent' | 'generate' }>(), { kind: 'image', showSkills: false, context: 'home', loading: false, mode: 'generate' })
// 首页用 Agent 模式（mode="agent"）：占位、斜上传方块、Agent 模式/创作设置/技能/@、自动模式/麦克风/生成键；
// 图片生成那套参数条只留在生成页（mode="generate"）。切换生成/画布不在输入框里，由 HomeView 在标题下放独立药丸。
const kind = computed(() => props.kind)
const router = useRouter()
const ui = useUiStore()
const user = useUserStore()
const prompt = ref('')
const generating = ref(false)
const progress = ref(0)
const lastResult = ref('')
const openMenu = ref<'type' | 'ratio' | 'count' | 'bg' | 'ref' | 'vratio' | 'vcount' | 'duration' | 'amode' | null>(null)
const showModelPicker = ref(false)
const showPreset = ref(false)
const showVoiceLib = ref(false)
const showPrice = ref(false)
const showNoSubject = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const paramRowRef = ref<HTMLDivElement | null>(null)
const modelId = ref(props.kind === 'image' ? 'seedream-5.5' : props.kind === 'video' ? 'seedance-2.0-mini' : 'seed-audio-1.5')
// 视频态参考图小缩略图（试一试点卡片主体后出现）
const videoRef = ref(false)

// 图片态参数（普查一）
const ratios = ['智能', '1:1', '3:4', '16:9', '4:3', '9:16', '2:3', '3:2', '21:9'] as const
const resolutions = ['1.5K', '2K', '3K', '自定义'] as const
const ratio = ref<(typeof ratios)[number]>('智能')
const resolution = ref<(typeof resolutions)[number]>('1.5K')
const count = ref(4)
const backgrounds = ['自动', '保留背景', '透明背景'] as const
const background = ref<(typeof backgrounds)[number]>('自动')
// 尺寸表：只写普查明确给出的尺寸；尺寸区 W/H 与“约束比例”均为置灰 disabled
const SIZE_TABLE: Record<string, [number, number]> = { '智能': [1536, 1536], '1:1': [1536, 1536], '16:9': [1920, 1080] }
const sizeW = computed(() => SIZE_TABLE[ratio.value]?.[0] ?? 1536)
const sizeH = computed(() => SIZE_TABLE[ratio.value]?.[1] ?? 1536)
const ratioLabel = computed(() => (ratio.value === '智能' ? '智能比例' : ratio.value))
const sizeText = computed(() => `${sizeW.value}×${sizeH.value}`)

// 视频态参数（普查二）
const refModes = ['全能参考', '首尾帧', '智能多帧', '智能编辑 Beta', '超长视频 Beta', '视频复刻 Beta'] as const
const refMode = ref<(typeof refModes)[number]>('全能参考')
const videoRatios = ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'] as const
const videoRatio = ref<(typeof videoRatios)[number]>('16:9')
const videoRes = ref<'480P' | '720P'>('720P')
const videoCount = ref(1)
const duration = ref(5)
const durationInput = computed({ get: () => duration.value, set: (v: number) => { duration.value = Math.min(15, Math.max(0, Number.isNaN(v) ? 5 : v)) } })

// 音频态参数（普查三）
const audioModes = ['全能配音', '文本朗读', '视频翻译', '声音分离'] as const
const audioMode = ref<(typeof audioModes)[number]>('全能配音')
// 子模式（声音分离/视频翻译）：占位变、音色库/@ 消失、价格变“0”
const isAudioSubMode = computed(() => audioMode.value === '声音分离' || audioMode.value === '视频翻译')

const skillLoading = ref(true)
// 技能行 7 个（按 Vc 最新截图补齐，去掉“打开对话·推荐”）
const skills = [
  { label: '/ 创意视频复刻', badge: '', fill: '创意视频复刻 上传参考视频或粘贴链接，生成同款创意视频' },
  { label: '/ SeedAudio 1.5 音色定制', badge: 'New', fill: 'SeedAudio-角色音色定制 描述角色和说话特点，如总是慢半拍开口的少年药师。' },
  { label: '/ 电商详情页', badge: 'Hot', fill: '电商详情页 上传产品图并补充卖点，生成带图文排版的电商详情页' },
  { label: '/ 反相带货视频', badge: 'New', fill: '反相带货视频 上传产品图，生成反相风格的带货短视频' },
  { label: '/ 韩系短剧导演', badge: 'New', fill: '韩系短剧导演 描述故事梗概，生成韩系短剧分镜与画面' },
  { label: '/ 叙事短片导演', badge: '', fill: '叙事短片导演 描述主题与情绪，生成叙事短片' },
  { label: '/ 系列漫画', badge: '', fill: '系列漫画 描述角色与剧情，生成系列漫画分镜' },
]
// 首页 Agent 模式状态
const isAgent = computed(() => props.context === 'home' && props.mode === 'agent')
const agentMode = ref<'agent' | 'manual'>('agent')
const autoMode = ref(true)
const listening = ref(false)
const agentMenu = ref(false)
const settingsOpen = ref(false)
const skillMenu = ref(false)
const agentRatio = ref('智能')
const typeOptions = [
  { value: 'agentic', label: 'Agent 模式' }, { value: 'image', label: '图片生成' }, { value: 'video', label: '视频生成' },
  { value: 'music', label: '音乐生成' }, { value: 'audio', label: '音频生成' }, { value: 'digitalHuman', label: '数字人' },
  { value: 'actionCopy', label: '动作模仿' }, { value: 'model3d', label: '3D生成' },
] as const
const typeValue = ref<string>(props.kind)
const typeLabel = computed(() => typeOptions.find((t) => t.value === typeValue.value)?.label ?? '图片生成')
const placeholder = computed(() =>
  kind.value === 'image' ? '上传参考图、输入文字或@主体，描述你想生成的图片。'
  : kind.value === 'video' ? '上传最多 12 个参考素材、输入文字或 @ 参考内容，自由组合图、文、音、视频多元素，定义精彩互动。例如：@图片1 模仿 @视频1 的动作，音色参考 @音频1。'
  : audioMode.value === '声音分离' ? '一键拆分音频或视频内多条音色分轨，或自定义拆分为多条音轨'
  : audioMode.value === '视频翻译' ? '上传视频，一键翻译视频中的语言'
  : '')
const allModels = [...GEN_IMAGE_MODELS, ...GEN_VIDEO_MODELS, ...GEN_AUDIO_MODELS]
const modelName = computed(() => allModels.find((m) => m.id === modelId.value)?.name ?? modelId.value)
// 视频态价格按秒计价：5s→30/45，7s→42/63（每秒 6/9 积分，普查二试一试联动）
const priceText = computed(() => kind.value === 'image' ? '4/张 5/张' : kind.value === 'video' ? `${duration.value * 6} ${duration.value * 9}` : isAudioSubMode.value ? '0' : '72 90')
const costText = computed(() => kind.value === 'image' ? '4' : kind.value === 'video' ? String(duration.value * 6) : '3')
// 优化提示词与左右滚动：视频/音频态有提示词后出现（普查二/三）
const showScrollBtns = computed(() => kind.value !== 'image' && prompt.value.trim().length > 0)

watch(kind, (k) => {
  modelId.value = k === 'image' ? 'seedream-5.5' : k === 'video' ? 'seedance-2.0-mini' : 'seed-audio-1.5'
  typeValue.value = k
  openMenu.value = null; showModelPicker.value = false; showPreset.value = false; showVoiceLib.value = false; showPrice.value = false
  if (k === 'video') { duration.value = 5; videoRef.value = false }
  if (k === 'audio') audioMode.value = '全能配音'
})

function onEsc(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  openMenu.value = null; showModelPicker.value = false; showPreset.value = false; showVoiceLib.value = false; showPrice.value = false; showNoSubject.value = false; agentMenu.value = false; settingsOpen.value = false; skillMenu.value = false
}
onMounted(() => {
  setTimeout(() => { skillLoading.value = false }, 600)
  window.addEventListener('keydown', onEsc)
})
onUnmounted(() => window.removeEventListener('keydown', onEsc))

function toggleMenu(m: NonNullable<typeof openMenu.value>) { openMenu.value = openMenu.value === m ? null : m }
function go(to: string) { router.push(to) }
function focusTextarea() { textareaRef.value?.focus() }
function scrollParams(dx: number) { paramRowRef.value?.scrollBy({ left: dx, behavior: 'smooth' }) }
function onUpload(e: Event) {
  const files = (e.target as HTMLInputElement).files
  // 普查异常注意：官方普查中点上传参考后出现失败态是异常状态，不是初始状态，这里不复现失败态；
  // 未选文件时静默，选了文件给 mock 提示。
  if (files && files.length > 0) ui.showToast(`已选择参考素材 ${files[0].name}`)
  ;(e.target as HTMLInputElement).value = ''
}
function pickType(v: string) {
  openMenu.value = null
  typeValue.value = v
  if (v === 'image' || v === 'video' || v === 'audio') {
    modelId.value = v === 'image' ? 'seedream-5.5' : v === 'video' ? 'seedance-2.0-mini' : 'seed-audio-1.5'
    window.dispatchEvent(new CustomEvent('stardream:generate-type', { detail: v }))
  } else if (v === 'agentic') {
    window.dispatchEvent(new CustomEvent('stardream:generate-type', { detail: 'agentic' }))
  } else {
    const label = typeOptions.find((t) => t.value === v)?.label ?? v
    ui.showToast(`${label}暂未开放`)
  }
}
function pickModel(id: string) {
  showModelPicker.value = false
  if (id === modelId.value) return
  modelId.value = id
  ui.showToast('部分参数不受支持，已恢复此模型上次设置')
}
function setAudioMode(m: (typeof audioModes)[number]) { audioMode.value = m }
function onVoicePick(name: string) {
  showVoiceLib.value = false
  ui.showToast(`已选择音色 ${name}`)
}
function fillSkill(label: string) {
  const s = skills.find((x) => x.label === label)
  if (!s) return
  prompt.value = s.fill
}
// 优化提示词：本地给提示词补一句画面要求（视频/音频态有提示词后出现）
function optimizePrompt() {
  const suffix = '，画面精致，细节丰富，光影自然'
  if (prompt.value.trim() && !prompt.value.includes('画面精致')) prompt.value = prompt.value.trim() + suffix
}

async function submit() {
  if (!prompt.value.trim() || generating.value) return
  generating.value = true
  progress.value = 0
  lastResult.value = ''
  const text = prompt.value
  await mockGenerate(kind.value, text, modelId.value, (t) => { progress.value = t.progress })
  user.spendCredits(Number(costText.value))
  generating.value = false
  lastResult.value = `${modelName.value} · ${text.slice(0, 24)}`
  prompt.value = ''
}

// 供 GenerateView 试一试调用
function fillPrompt(text: string) { prompt.value = text }
function applyImageTry(text: string) {
  prompt.value = text
  ratio.value = '16:9'; resolution.value = '1.5K'
}
function applyVideoTry(text: string) {
  prompt.value = text
  duration.value = 7 // 普查二：时长联动改为 7s，价格随之变为 42/63
  videoRef.value = true
}
defineExpose({ fillPrompt, applyImageTry, applyVideoTry, setAudioMode, setVideoDuration: (n: number) => { duration.value = n } })
</script>
