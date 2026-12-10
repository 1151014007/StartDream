<template>
  <TooltipProvider>
  <!-- 生成面板（创作页 v3 —— 逐组件细节复测 2026-12-10 14:19–14:22，以本次为准）：
       底部悬浮生成面板，圆角约 20-24px，背景深灰约 #1e1e1e，无强投影、边缘 1px 隐约亮边；
       图片/视频态宽约 770px、高约 152px，音频态宽约 785px、高约 155px（上次“更窄更扁 790×110px”的假设不成立）。
       宽度由 GenerateView 的 fixed 外层控制，这里只管 w-full。
       下拉/弹窗均为向上弹出、无遮罩，Esc/点外关闭；生成按钮空态深灰白箭头，输入后白圆黑箭头，尺寸不变。
       context="home" 时为首页 Agent 模式（首页 v3 的逻辑，不要动）；context="generate" 时为生成页参数条。
       shadcn-vue 迁移：参数行 pill、菜单、弹窗、滑块、生成按钮全部改 shadcn-vue 组件；
       保留第 1 步实测修复（参数行收紧到图片态刚好放得下；内容超宽时按官方行为显示滚动箭头；
       效果预设/@ 不再被 overflow 藏住）。 -->
  <div v-if="loading" class="w-full h-[157px] rounded-[20px] border border-white/10 bg-[#191919] p-4">
    <Skeleton class="h-10 w-full" />
    <div class="flex gap-2 mt-3"><Skeleton v-for="i in 4" :key="i" class="h-7 w-24" /></div>
  </div>
  <div v-else class="w-full h-[157px] rounded-[20px] border border-white/10 bg-[#191919] overflow-hidden">
    <!-- 首页 Agent 模式（首页 v3，不要动） -->
    <template v-if="isAgent">
      <div class="flex items-start gap-3 px-4 pt-4">
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" class="h-12 w-12 shrink-0 -rotate-6 rounded-xl border border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-400" @click="fileInput?.click()"><Plus class="size-5" /></Button>
          </TooltipTrigger>
          <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">上传参考</TooltipContent>
        </Tooltip>
        <input ref="fileInput" type="file" class="hidden" accept="image/*,video/*" @change="onUpload" />
        <Textarea ref="textareaRef" v-model="prompt" rows="2" class="pt-1 border-0 bg-transparent p-0 shadow-none min-h-0 resize-none text-[15px] placeholder:text-zinc-500 focus-visible:ring-0" placeholder="输入想法、剧本或上传参考，支持 / 使用技能， @ 添加主体，和 Agent 一起创作" @keydown.enter.exact.prevent="submit" />
      </div>
      <div class="flex items-center gap-1.5 px-3 pb-3 pt-2">
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" size="sm" class="h-[26px] rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-[#3b82f6]"><Sparkles class="size-3.5" /> {{ agentMode === 'agent' ? 'Agent 模式' : '手动模式' }} <ChevronDown class="size-3.5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" class="w-44 rounded-xl border border-white/10 bg-[#191919] py-1">
            <DropdownMenuItem class="px-3 py-2 text-sm" :class="agentMode === 'agent' ? 'text-white font-medium' : 'text-zinc-300'" @click="agentMode = 'agent'">Agent 模式<Check v-if="agentMode === 'agent'" class="size-3.5" /></DropdownMenuItem>
            <DropdownMenuItem class="px-3 py-2 text-sm" :class="agentMode === 'manual' ? 'text-white font-medium' : 'text-zinc-300'" @click="agentMode = 'manual'">手动模式<Check v-if="agentMode === 'manual'" class="size-3.5" /></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover>
          <PopoverTrigger as-child>
            <Button variant="ghost" size="sm" class="rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-xs text-zinc-300 h-[26px]">创作设置</Button>
          </PopoverTrigger>
          <PopoverContent side="top" align="start" class="w-64 rounded-xl border border-white/10 bg-[#191919] p-3">
            <div class="flex items-center justify-between text-sm"><span>自动模式</span><Switch v-model:checked="autoMode" /></div>
            <p class="text-xs text-zinc-500 mt-3 mb-2">智能比例</p>
            <div class="flex gap-1.5 flex-wrap">
              <Button v-for="r in ['智能', '1:1', '16:9', '9:16']" :key="r" variant="ghost" size="sm" class="rounded-full px-2.5 py-1 text-xs h-[26px]" :class="agentRatio === r ? 'bg-white text-black hover:bg-zinc-200 hover:text-black' : 'bg-white/5 border border-white/10 text-zinc-300'" @click="agentRatio = r">{{ r }}</Button>
            </div>
          </PopoverContent>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" size="sm" class="rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-xs text-zinc-300 h-[26px]">技能</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" class="w-64 rounded-xl border border-white/10 bg-[#191919] py-1">
            <DropdownMenuItem v-for="s in skills" :key="s.label" class="px-3 py-2 text-sm text-zinc-300" @click="fillSkill(s.label)">{{ s.label }}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover v-model:open="showAt">
          <PopoverTrigger as-child>
            <Button variant="ghost" size="sm" class="rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-xs text-zinc-300 h-[26px]"><AtSign class="size-3.5" /></Button>
          </PopoverTrigger>
          <PopoverContent side="top" align="start" class="w-[372px] h-[265px] rounded-2xl border border-white/10 bg-[#191919] p-4 flex flex-col">
            <p class="text-[14px] text-zinc-400">输入“@”引用素材</p>
            <div class="flex-1 flex flex-col items-center justify-center gap-2">
              <span class="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-zinc-500"><CircleDashed class="size-6" /></span>
              <p class="text-[14px] text-zinc-400">你还没有创建过主体</p>
            </div>
            <div class="flex justify-center">
              <Button variant="outline" class="w-[100px] h-9 rounded-lg border-zinc-600 text-zinc-200 text-[13px] hover:bg-white/5" @click="ui.showToast('创建主体')"><Plus class="size-3.5" />创建主体</Button>
            </div>
          </PopoverContent>
        </Popover>
        <span class="flex-1" />
        <Button variant="ghost" size="sm" class="h-[26px] rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs" :class="autoMode ? '!text-[#3b82f6]' : 'text-zinc-300'" @click="autoMode = !autoMode">自动模式 <Sparkles class="size-3.5" /></Button>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" size="icon-sm" class="h-8 w-8 rounded-full hover:bg-white/10" :class="listening ? 'text-red-400' : 'text-zinc-400'" @click="listening = !listening"><Mic class="size-4" /></Button>
          </TooltipTrigger>
          <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">语音输入</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button class="h-9 w-9 rounded-full disabled:cursor-not-allowed disabled:opacity-100"
              :class="prompt.trim() && !generating ? 'bg-white text-black hover:bg-zinc-200' : 'bg-[#262626] text-white/80 hover:bg-[#262626]'"
              :disabled="!prompt.trim() || generating" @click="submit"><ArrowUp class="size-4" /></Button>
          </TooltipTrigger>
          <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">{{ generating ? '生成中' : '生成' }}</TooltipContent>
        </Tooltip>
      </div>
      <div v-if="generating" class="h-1 rounded-b-[20px] bg-white/5 overflow-hidden"><div class="h-full bg-[#3b82f6]" :style="{ width: progress + '%' }" /></div>
      <p v-if="lastResult" class="px-4 pb-3 text-xs text-emerald-400"><Check class="mr-1 inline size-3.5 align-middle" />已生成：{{ lastResult }}，已扣 {{ costText }} 积分</p>
    </template>
    <template v-else>
    <!-- 视频态参考图小缩略图（上次普查：试一试点卡片主体后出现“预览 / 移除·参考内容”） -->
    <div v-if="kind === 'video' && videoRef" class="flex items-center gap-2 px-4 pt-3">
      <span class="w-12 h-9 rounded-md shrink-0" :style="{ background: 'linear-gradient(135deg,#0ea5e9,#6366f1)' }" />
      <span class="text-xs text-zinc-400">参考图</span>
      <Button variant="ghost" size="sm" class="rounded-full bg-white/5 px-2.5 py-1 text-xs text-zinc-300 h-auto" @click="ui.showToast('预览参考图')">预览</Button>
      <Button variant="ghost" size="sm" class="rounded-full bg-white/5 px-2.5 py-1 text-xs text-zinc-300 h-auto" @click="videoRef = false">移除·参考内容</Button>
    </div>

    <!-- 输入区：高约 85px；左上角上传入口约 56×64px 微倾斜深灰方块（倾斜约 -6°），内有白色“+”约 18px；
         占位字号约 14px、浅灰 #8a8a8a，无边框 -->
    <div class="flex items-start gap-3 px-4 pt-3 relative">
      <Tooltip>
        <TooltipTrigger as-child>
          <Button variant="ghost" class="h-16 w-[56px] shrink-0 -rotate-6 rounded-lg bg-white/5 text-white hover:bg-white/10 hover:text-white" @click="fileInput?.click()"><Plus class="size-[18px]" /></Button>
        </TooltipTrigger>
        <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">{{ kind === 'video' ? '参考内容' : '上传参考' }}</TooltipContent>
      </Tooltip>
      <input ref="fileInput" type="file" class="hidden" accept="image/*,video/*" @change="onUpload" />
      <!-- 音频态占位文案内嵌 pill 按钮（复测第 7 条）：每约 72×28px、圆角 8px、深灰底 #2a2a2a、白字约 13px。
           textarea 无法内嵌按钮，改用占位覆盖层：空态且为主模式时显示带按钮的文案，点击空白处聚焦输入框。 -->
      <div v-if="kind === 'audio' && !prompt && !isAudioSubMode" class="absolute left-[84px] right-4 top-3 z-10 text-[14px] leading-[22px] text-[#8a8a8a] pointer-events-none" @click="focusTextarea">
        请输入要说的台词（必填），可补充音色、语气和语速，并描述音效和音乐，用 @ 引用上传的视频和音频。试试
        <Button class="pointer-events-auto inline-flex items-center justify-center w-[60px] h-6 rounded-lg bg-[#2a2a2a] text-white text-[12px] align-middle mx-0.5 hover:bg-white/15" @click.stop="setAudioSubMode('声音分离')">音频分离</Button>
        或
        <Button class="pointer-events-auto inline-flex items-center justify-center w-[60px] h-6 rounded-lg bg-[#2a2a2a] text-white text-[12px] align-middle mx-0.5 hover:bg-white/15" @click.stop="setAudioSubMode('视频翻译')">视频翻译</Button>
        。
      </div>
      <Textarea ref="textareaRef" v-model="prompt" rows="3" class="h-[85px] border-0 bg-transparent p-0 shadow-none min-h-0 resize-none text-[14px] placeholder:text-[#8a8a8a] focus-visible:ring-0" :placeholder="placeholder" @keydown.enter.exact.prevent="submit" />
    </div>

    <!-- 参数行：面板底部，高约 30px，字号约 13-14px，浅灰白字，控件间距约 8px，均为无边框/浅底圆角 pill；
         选中态只在弹窗内（选中行底色约 #2a2a2a、文字变白、右侧白色对勾），参数行本身选中值无变色，仅显示当前值 -->
    <div class="flex items-center gap-3 px-4 pb-3 pt-1 relative">
      <Tooltip v-if="paramOverflow && paramScroll > 0">
        <TooltipTrigger as-child>
          <Button variant="ghost" :class="pillCls" class="!px-0 w-7 shrink-0" @click="scrollParams(-120)"><ChevronLeft class="size-4" /></Button>
        </TooltipTrigger>
        <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">向左滚动</TooltipContent>
      </Tooltip>
      <div ref="paramRowRef" class="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto" style="scrollbar-width:none" @scroll="updateParamOverflow">
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" :class="pillCls" class="w-[86px]"><Sparkles class="size-3.5 text-[#3b82f6]" />{{ typeLabel }}<ChevronDown class="size-3.5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" class="w-44 rounded-xl border border-white/10 bg-[#191919] py-1">
            <DropdownMenuItem v-for="t in typeOptions" :key="t.value" class="px-3 py-2 text-sm" :class="typeValue === t.value ? 'text-white font-medium' : 'text-zinc-300'" @click="pickType(t.value)">{{ t.label }}<Check v-if="typeValue === t.value" class="size-3.5" /></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ModelPicker :kind="kind" :selected="modelId" @pick="pickModel">
          <Button variant="ghost" :class="pillCls" :style="{ width: kind === 'video' ? '190px' : '104px' }" class="shrink-0"><template v-if="kind === 'video'">即梦 {{ modelName }}<Plus class="size-2.5 align-super text-[#3b82f6]" /></template><template v-else>{{ modelName }}<Sparkles v-if="kind === 'audio'" class="size-3.5 text-[#3b82f6]" /></template><ChevronDown class="size-3.5" /></Button>
        </ModelPicker>
        <!-- 图片态：智能比例（复测：5 个比例格 + 5 个尺寸选项；智能/2:3/3:2/21:9/自定义不在本次弹窗内） -->
        <DropdownMenu v-if="kind === 'image'">
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" :class="pillCls" class="w-[136px]">智能比例 {{ resolution }}<ChevronDown class="size-3.5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" class="w-[480px] h-[280px] rounded-2xl border border-white/10 bg-[#191919] p-4">
            <p class="text-[16px] leading-6 text-white">智能比例</p>
            <div class="flex gap-2.5 mt-3">
              <Button v-for="r in RATIO_OPTIONS" :key="r" variant="ghost" class="h-[88px] w-[88px] flex-col gap-2 rounded-xl px-0"
                :class="ratio === r ? 'bg-[#2a2a2a] hover:bg-[#2a2a2a]' : 'hover:bg-white/5'" @click="ratio = r">
                <span class="block border-2 rounded-[2px]" :class="ratio === r ? 'border-white' : 'border-zinc-500'" :style="ratioBoxStyle(r)" />
                <span class="text-[13px]" :class="ratio === r ? 'text-white' : 'text-zinc-400'">{{ r }}</span>
              </Button>
            </div>
            <div class="flex gap-2.5 mt-3">
              <Button v-for="s in SIZE_OPTIONS" :key="s" variant="ghost" class="h-10 w-[88px] rounded-full px-0 text-[13px]"
                :class="resolution === s ? 'bg-[#2a2a2a] text-white font-medium hover:bg-[#2a2a2a]' : 'text-zinc-400 hover:bg-white/5'" @click="resolution = s">{{ s }}</Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
        <!-- 图片态：数量（复测：宽约 310px、高约 80px；单行 8 个数字格，每格约 36×36px、圆角 8px，选中“4”为深灰底白字） -->
        <DropdownMenu v-if="kind === 'image'">
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" :class="pillCls" class="w-[54px]">{{ count }}张<ChevronDown class="size-3.5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" class="w-[310px] h-20 rounded-xl border border-white/10 bg-[#191919] flex items-center justify-center gap-1.5 px-3">
            <Button v-for="n in 8" :key="n" variant="ghost" size="icon" class="h-9 w-9 rounded-lg text-[13px]" :class="count === n ? 'bg-[#2a2a2a] text-white font-medium hover:bg-[#2a2a2a]' : 'text-zinc-400 hover:bg-white/5'" @click="count = n">{{ n }}</Button>
          </DropdownMenuContent>
        </DropdownMenu>
        <!-- 图片态：自动背景（复测：宽约 285px、高约 50px；单行 3 个 pill 自动/白色/黑色，每约 85×36px，选中“自动”为深灰底白字；
             上次记自动/保留背景/透明背景是错的，按本次改） -->
        <DropdownMenu v-if="kind === 'image'">
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" :class="pillCls" class="w-[104px]">{{ background === '自动' ? '自动背景' : background }}<ChevronDown class="size-3.5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" class="w-[285px] h-[50px] rounded-xl border border-white/10 bg-[#191919] flex items-center justify-center gap-1.5 px-2">
            <Button v-for="b in backgrounds" :key="b" variant="ghost" class="h-9 w-[85px] rounded-full px-0 text-[13px]" :class="background === b ? 'bg-[#2a2a2a] text-white font-medium hover:bg-[#2a2a2a]' : 'text-zinc-400 hover:bg-white/5'" @click="background = b">{{ b }}</Button>
          </DropdownMenuContent>
        </DropdownMenu>
        <!-- 图片态：仅图标的竖排/对齐小按钮约 28×30px（功能未识别，点按无可见变化） -->
        <Tooltip v-if="kind === 'image'">
          <TooltipTrigger as-child>
            <Button variant="ghost" :class="pillCls" class="!px-0 w-7 shrink-0"><ArrowUpDown class="size-4" /></Button>
          </TooltipTrigger>
          <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">竖排/对齐</TooltipContent>
        </Tooltip>
        <!-- 视频态：全能参考 -->
        <DropdownMenu v-if="kind === 'video'">
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" :class="pillCls">{{ refMode }}<ChevronDown class="size-3.5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" class="w-48 rounded-xl border border-white/10 bg-[#191919] py-1">
            <DropdownMenuItem v-for="r in refModes" :key="r" class="px-3 py-2 text-sm" :class="refMode === r ? 'text-white font-medium bg-[#2a2a2a]' : 'text-zinc-300'" @click="refMode = r">{{ r }}<Check v-if="refMode === r" class="size-3.5" /></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <!-- 视频态：比例/分辨率 -->
        <DropdownMenu v-if="kind === 'video'">
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" :class="pillCls">{{ videoRatio }}·{{ videoRes }}<Plus class="size-2.5 align-super text-[#3b82f6]" /><ChevronDown class="size-3.5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" class="w-72 rounded-xl border border-white/10 bg-[#191919] p-3">
            <p class="text-xs text-zinc-500 mb-2">画面比例（无“智能”）</p>
            <div class="flex flex-wrap gap-1.5">
              <Button v-for="r in videoRatios" :key="r" variant="ghost" size="sm" class="h-auto rounded-full bg-white/5 px-2.5 py-1 text-xs" :class="videoRatio === r ? 'bg-[#2a2a2a] text-white hover:bg-[#2a2a2a]' : 'text-zinc-300 hover:bg-white/5'" @click="videoRatio = r">{{ r }}</Button>
            </div>
            <p class="text-xs text-zinc-500 mt-3 mb-2">分辨率</p>
            <div class="flex flex-wrap gap-1.5">
              <Button v-for="res in ['480P', '720P']" :key="res" variant="ghost" size="sm" class="h-auto rounded-full bg-white/5 px-2.5 py-1 text-xs" :class="videoRes === res ? 'bg-[#2a2a2a] text-white hover:bg-[#2a2a2a]' : 'text-zinc-300 hover:bg-white/5'" @click="videoRes = res">{{ res }}<Sparkles class="size-3" /></Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
        <!-- 视频态：数量 1-4 -->
        <DropdownMenu v-if="kind === 'video'">
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" :class="pillCls">{{ videoCount }}个<ChevronDown class="size-3.5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" class="w-40 rounded-xl border border-white/10 bg-[#191919] p-2">
            <div class="flex flex-wrap gap-1.5">
              <Button v-for="n in 4" :key="n" variant="ghost" size="sm" class="h-auto rounded-full bg-white/5 px-2.5 py-1 text-xs" :class="videoCount === n ? 'bg-[#2a2a2a] text-white hover:bg-[#2a2a2a]' : 'text-zinc-300 hover:bg-white/5'" @click="videoCount = n">{{ n }}个</Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
        <!-- 视频态：时长（复测第 7 条：不是常驻滑块，通过“5s”按钮弹出滑块弹窗；
             宽约 390px、高约 95px，圆角约 16px；标题“选择视频生成时长”约 14px；
             滑块轨道约 250×6px、灰色，白色圆形滑块手柄约 14px；刻度 0/5/10/15，右侧数字输入框约 95×36px，范围 4–15） -->
        <Popover v-if="kind === 'video'">
          <PopoverTrigger as-child>
            <Button variant="ghost" :class="pillCls">{{ duration }}s<ChevronDown class="size-3.5" /></Button>
          </PopoverTrigger>
          <PopoverContent side="top" align="start" class="w-[390px] h-[95px] rounded-2xl border border-white/10 bg-[#191919] px-4 py-3">
            <div class="flex items-center justify-between">
              <p class="text-[14px] text-white">选择视频生成时长</p>
              <span class="flex items-center gap-1 text-[13px] text-zinc-300"><Input v-model.number="durationInput" type="number" min="4" max="15" class="w-[95px] h-9 rounded-lg bg-white/5 border border-white/10 px-2 text-center text-zinc-100" /> s</span>
            </div>
            <Slider :model-value="[duration]" :min="0" :max="15" :step="1" class="mt-2 w-[250px]" @update:model-value="(v) => { duration = v?.[0] ?? duration }" />
            <div class="flex justify-between w-[250px] text-[11px] text-zinc-500 mt-0.5"><span>0</span><span>5</span><span>10</span><span>15</span></div>
          </PopoverContent>
        </Popover>
        <!-- 效果预设（图片/视频态；音频态无此控件） -->
        <EffectPreset v-if="kind !== 'audio'" :kind="kind === 'video' ? 'video' : 'image'">
          <Button variant="ghost" :class="pillCls" class="w-[78px] shrink-0">效果预设</Button>
        </EffectPreset>
        <!-- 音频态：全能配音下拉（复测：宽约 184px、高约 165px，圆角约 12px；
             4 行 全能配音/配音/音效/音乐，行高约 41px，左侧小图标+约 14px 文字，选中行底色 #2a2a2a、右侧白色对勾；
             上次记全能配音/文本朗读/视频翻译/声音分离是错的，按本次改） -->
        <DropdownMenu v-if="kind === 'audio'">
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" :class="pillCls">{{ audioMode }}<ChevronDown class="size-3.5" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" class="w-[184px] h-[165px] rounded-xl border border-white/10 bg-[#191919] py-1">
            <DropdownMenuItem v-for="(m, i) in AUDIO_DUB_OPTIONS" :key="m" class="w-full flex items-center gap-2 px-3 h-[41px] text-[14px] text-left"
              :class="audioMode === m ? 'bg-[#2a2a2a] text-white' : 'text-zinc-300'" @click="pickDubMode(m)">
              <component :is="dubIcons[i]" class="size-4 shrink-0 text-zinc-500" /><span class="flex-1">{{ m }}</span><Check v-if="audioMode === m" class="size-3.5 shrink-0 text-white" />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <VoiceLibrary v-if="kind === 'audio' && !isAudioSubMode" @pick="onVoicePick">
          <Button variant="ghost" :class="pillCls" class="shrink-0">音色库</Button>
        </VoiceLibrary>
        <!-- @：圆形约 28×28px（子模式下消失） -->
        <Popover v-if="kind !== 'audio' || !isAudioSubMode" v-model:open="showAt">
          <PopoverTrigger as-child>
            <Button variant="ghost" class="flex h-7 w-7 items-center justify-center rounded-full bg-white/5 p-0 text-zinc-200 hover:bg-white/10"><AtSign class="size-4" /></Button>
          </PopoverTrigger>
          <!-- @ 浮层（复测）：宽约 372px、高约 265px，圆角约 16px，背景 #1e1e1e；标题“输入“@”引用素材”约 14px 灰字；
               中央为空态图标+“你还没有创建过主体”约 14px 灰字；底部“+创建主体”按钮约 100×36px、圆角 8px、深灰描边、灰白字 -->
          <PopoverContent side="top" align="end" class="w-[372px] h-[265px] rounded-2xl border border-white/10 bg-[#191919] p-4 flex flex-col">
            <p class="text-[14px] text-zinc-400">输入“@”引用素材</p>
            <div class="flex-1 flex flex-col items-center justify-center gap-2">
              <span class="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-zinc-500"><CircleDashed class="size-6" /></span>
              <p class="text-[14px] text-zinc-400">你还没有创建过主体</p>
            </div>
            <div class="flex justify-center">
              <Button variant="outline" class="w-[100px] h-9 rounded-lg border-zinc-600 text-zinc-200 text-[13px] hover:bg-white/5" @click="ui.showToast('创建主体')"><Plus class="size-3.5" />创建主体</Button>
            </div>
          </PopoverContent>
        </Popover>
        <!-- 优化提示词：视频/音频态有提示词后出现 -->
        <Button v-if="kind !== 'image' && prompt.trim()" variant="ghost" :class="pillCls" class="shrink-0 relative" @click="optimizePrompt">优化提示词
          <span v-if="kind === 'audio'" class="absolute -top-8 left-0 whitespace-nowrap rounded-md bg-zinc-700 px-2 py-1 text-[11px] text-zinc-200">试一试优化提示词</span>
        </Button>
      </div>
      <Tooltip v-if="paramOverflow && paramScroll < paramMaxScroll">
        <TooltipTrigger as-child>
          <Button variant="ghost" :class="pillCls" class="!px-0 w-7 shrink-0" @click="scrollParams(120)"><ChevronRight class="size-4" /></Button>
        </TooltipTrigger>
        <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">向右滚动</TooltipContent>
      </Tooltip>
      <!-- 价格：点后向上弹出价格浮层（复测第 5 条，三态尺寸与行内容各不相同） -->
      <Popover v-model:open="showPrice">
        <PopoverTrigger as-child>
          <Button variant="ghost" class="h-[30px] shrink-0 gap-1 whitespace-nowrap px-1 text-[13px] hover:text-white">
            <template v-if="kind === 'image'"><Diamond class="size-3 text-zinc-400" /><span class="text-white">4/张</span> <span class="text-zinc-500 line-through">5/张</span></template>
            <template v-else-if="kind === 'video'"><Diamond class="size-3 text-zinc-400" /><span class="text-white">{{ duration * 6 }}</span> <span class="text-zinc-500 line-through">{{ duration * 9 }}</span></template>
            <template v-else-if="isAudioSubMode"><span class="text-white">0</span></template>
            <template v-else><Diamond class="size-3 text-zinc-400" /><span class="text-white">72</span> <span class="text-zinc-500 line-through">90</span></template>
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" align="end" class="rounded-2xl border border-white/10 bg-[#191919] p-4 text-left" :class="kind === 'image' ? 'w-[330px] h-[225px]' : kind === 'video' ? 'w-[295px] h-[255px]' : 'w-[335px] h-[210px]'">
          <template v-if="kind === 'image'">
            <p class="h-9 flex items-center justify-between text-[14px] text-zinc-200"><span>Seedream 5.5</span><span><Diamond class="mr-0.5 inline size-3 align-middle text-zinc-400" />5/张</span></p>
            <p class="h-9 flex items-center justify-between text-[14px] text-zinc-200"><span>可享优惠 <Badge class="text-[11px] px-1.5 py-0.5 rounded bg-blue-500/90 text-white">积分8折</Badge></span><span><Diamond class="mr-0.5 inline size-3 align-middle text-zinc-400" />-1/张</span></p>
            <p class="h-9 flex items-center justify-between text-[14px] text-zinc-200"><span>合计</span><span><Diamond class="mr-0.5 inline size-3 align-middle text-zinc-400" />4/张 <span class="text-zinc-500 line-through">5/张</span></span></p>
            <div class="flex items-center justify-between mt-3">
              <Button variant="link" class="h-auto p-0 text-left text-[13px] text-[#3b82f6]" @click="ui.showToast('订阅者使用 Seedream 5.5 时，积分用量可省 20%')">订阅者使用 Seedream 5.5 时，积分用量可省 20%</Button>
              <Button class="shrink-0 ml-2 rounded-full bg-white text-black text-[13px] px-3 py-1.5 h-auto hover:bg-zinc-200" @click="ui.showToast('升级会员')">升级</Button>
            </div>
          </template>
          <template v-else-if="kind === 'video'">
            <p class="h-9 flex items-center justify-between text-[14px] text-zinc-200"><span>即梦 Seedance 2.0 mini</span><span><Diamond class="mr-0.5 inline size-3 align-middle text-zinc-400" />45</span></p>
            <p class="h-9 flex items-center justify-between text-[14px] text-zinc-200"><span>可享优惠 <Badge class="text-[11px] px-1.5 py-0.5 rounded bg-blue-500/90 text-white">积分6.7折</Badge></span><span><Diamond class="mr-0.5 inline size-3 align-middle text-zinc-400" />-15</span></p>
            <p class="h-9 flex items-center justify-between text-[14px] text-zinc-200"><span>合计</span><span><Diamond class="mr-0.5 inline size-3 align-middle text-zinc-400" />{{ duration * 6 }} <span class="text-zinc-500 line-through">{{ duration * 9 }}</span></span></p>
            <p class="text-[12px] leading-5 text-zinc-500 mt-1">按秒计价，此模型输入参考视频时长计入总时长</p>
            <div class="flex items-center justify-between mt-3">
              <Button variant="link" class="h-auto p-0 text-left text-[13px] text-[#3b82f6]" @click="ui.showToast('订阅者使用 Seedance 2.0 mini 时，积分用量可省 33%')">订阅者使用 Seedance 2.0 mini 时，积分用量可省 33%</Button>
              <Button class="shrink-0 ml-2 rounded-full bg-white text-black text-[13px] px-3 py-1.5 h-auto hover:bg-zinc-200" @click="ui.showToast('升级会员')">升级</Button>
            </div>
          </template>
          <template v-else>
            <p class="h-9 flex items-center justify-between text-[14px] text-zinc-200"><span>音频生成</span><span><Diamond class="mr-0.5 inline size-3 align-middle text-zinc-400" />90</span></p>
            <p class="h-9 flex items-center justify-between text-[14px] text-zinc-200"><span>可享优惠 <Badge class="text-[11px] px-1.5 py-0.5 rounded bg-blue-500/90 text-white">积分8折</Badge></span><span><Diamond class="mr-0.5 inline size-3 align-middle text-zinc-400" />-18</span></p>
            <p class="h-9 flex items-center justify-between text-[14px] text-zinc-200"><span>优惠后合计</span><span><Diamond class="mr-0.5 inline size-3 align-middle text-zinc-400" />72 <span class="text-zinc-500 line-through">90</span></span></p>
            <p class="text-[12px] leading-5 text-zinc-500 mt-1">按最终生成时长计费，积分消耗区间约 1–72，随内容复杂度浮动</p>
          </template>
        </PopoverContent>
      </Popover>
      <!-- 生成按钮（复测第 6 条）：圆形，直径约 36px；空态底色深灰约 #262626，内为向上箭头（白色/浅灰，约 16px）；
           有文字后底色变纯白 #fff，箭头变黑色，尺寸、位置不变 -->
      <Tooltip>
        <TooltipTrigger as-child>
          <Button class="h-9 w-9 shrink-0 rounded-full disabled:cursor-not-allowed disabled:opacity-100"
            :class="prompt.trim() && !generating ? 'bg-white text-black hover:bg-zinc-200' : 'bg-[#262626] text-white/80 hover:bg-[#262626]'"
            :disabled="!prompt.trim() || generating" @click="submit"><ArrowUp class="size-4" /></Button>
        </TooltipTrigger>
        <TooltipContent class="border border-white/10 bg-[#2a2a2a] text-white">{{ generating ? '生成中' : '生成' }}</TooltipContent>
      </Tooltip>
    </div>
    <div v-if="generating" class="h-1 rounded-b-[20px] bg-white/5 overflow-hidden"><div class="h-full bg-[#3b82f6]" :style="{ width: progress + '%' }" /></div>
    <p v-if="lastResult" class="px-4 pb-3 text-xs text-emerald-400"><Check class="mr-1 inline size-3.5 align-middle" />已生成：{{ lastResult }}，已扣 {{ costText }} 积分</p>
    </template>
  </div>

  <!-- 技能快捷入口行（仅首页显示；加载时先出 4 条灰色骨架条） -->
  <div v-if="showSkills && context === 'home'" class="w-full max-w-[1199px] mx-auto mt-3">
    <div v-if="skillLoading" class="flex gap-2">
      <Skeleton v-for="i in 4" :key="i" class="h-7 w-32" />
    </div>
    <div v-else class="flex items-center gap-2 flex-wrap text-xs">
      <Button v-for="s in skills" :key="s.label" variant="ghost" size="sm" class="rounded-full bg-white/5 border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 h-auto" @click="fillSkill(s.label)">{{ s.label }}<Badge v-if="s.badge" class="text-[10px] px-1 py-0 rounded" :class="s.badge === 'New' ? 'bg-blue-500/90 text-white' : 'bg-orange-500/90 text-white'">{{ s.badge }}</Badge></Button>
      <Button variant="ghost" size="sm" class="h-auto rounded-full border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-300" @click="go('/explore')">更多技能<ChevronRight class="size-3.5" /></Button>
    </div>
  </div>
  </TooltipProvider>
</template>
<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { mockGenerate } from '../api/mock'
import { AUDIO_DUB_OPTIONS, GEN_AUDIO_MODELS, GEN_IMAGE_MODELS, GEN_VIDEO_MODELS, RATIO_OPTIONS, SIZE_OPTIONS } from '../mock/generate'
import { useUiStore } from '../stores/ui'
import { useUserStore } from '../stores/user'
import EffectPreset from './EffectPreset.vue'
import ModelPicker from './ModelPicker.vue'
import VoiceLibrary from './VoiceLibrary.vue'
import { ArrowUp, ArrowUpDown, AtSign, Check, ChevronDown, ChevronLeft, ChevronRight, CircleDashed, Diamond, Mic, Music, Music2, Plus, Sparkles } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const props = withDefaults(defineProps<{ kind?: 'image' | 'video' | 'audio'; showSkills?: boolean; context?: 'home' | 'generate'; loading?: boolean; mode?: 'agent' | 'generate' }>(), { kind: 'image', showSkills: false, context: 'home', loading: false, mode: 'generate' })
// 首页用 Agent 模式（mode="agent"）；图片生成那套参数条只留在生成页（mode="generate"）。
// 切换生成/画布不在输入框里，由 HomeView 在标题下放独立药丸。
const kind = computed(() => props.kind)
const router = useRouter()
const ui = useUiStore()
const user = useUserStore()
const prompt = ref('')
const generating = ref(false)
const progress = ref(0)
const lastResult = ref('')
const showPrice = ref(false)
const showAt = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const paramRowRef = ref<HTMLDivElement | null>(null)
const modelId = ref(props.kind === 'image' ? 'seedream-5.5' : props.kind === 'video' ? 'seedance-2.0-mini' : 'seed-audio-1.5')
// 视频态参考图小缩略图（试一试点卡片主体后出现）
const videoRef = ref(false)
// 参数行 pill 统一样式（shadcn Button 上叠加；第 1 步实测收紧后的宽度）
const pillCls = 'h-[32px] rounded-full bg-white/5 hover:bg-white/10 text-[13px] text-zinc-300 px-2.5 inline-flex items-center justify-center gap-1 whitespace-nowrap'

// 图片态参数（复测 2026-12-10 14:19–14:22）
// 比例默认 16:9（复测未给出默认比例；试一试联动改 16:9·1.5K，默认取 16:9，见代码注释）；
const ratio = ref<(typeof RATIO_OPTIONS)[number]>('16:9')
const resolution = ref<(typeof SIZE_OPTIONS)[number]>('1.5K')
const count = ref(4)
const backgrounds = ['自动', '白色', '黑色'] as const
const background = ref<(typeof backgrounds)[number]>('自动')
// 比例格里的空心矩形框：按比例给宽高（格内约 48×36px 区域内按比例缩放）
function ratioBoxStyle(r: string) {
  const map: Record<string, string> = { '1:1': 'width:32px;height:32px', '3:4': 'width:27px;height:36px', '4:3': 'width:36px;height:27px', '16:9': 'width:40px;height:22px', '9:16': 'width:22px;height:40px' }
  return map[r] ?? 'width:32px;height:32px'
}

// 视频态参数（上次普查；复测未重测比例/分辨率弹窗，保留）
const refModes = ['全能参考', '首尾帧', '智能多帧', '智能编辑 Beta', '超长视频 Beta', '视频复刻 Beta'] as const
const refMode = ref<(typeof refModes)[number]>('全能参考')
const videoRatios = ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'] as const
const videoRatio = ref<(typeof videoRatios)[number]>('16:9')
const videoRes = ref<'480P' | '720P'>('720P')
const videoCount = ref(1)
const duration = ref(5)
const durationInput = computed({ get: () => duration.value, set: (v: number) => { duration.value = Math.min(15, Math.max(0, Number.isNaN(v) ? 5 : v)) } })

// 音频态参数（复测）：全能配音下拉为 全能配音/配音/音效/音乐；
// 声音分离/视频翻译是占位文案内嵌 pill 切的子模式（audioSubMode），与下拉分开：
// 子模式下占位变、音色库/@ 消失、价格变“0”（上次普查行为保留）
// 音频配音下拉左侧图标：全能配音/配音/音效/音乐
const dubIcons = [Sparkles, Mic, Music, Music2]
const audioMode = ref<(typeof AUDIO_DUB_OPTIONS)[number]>('全能配音')
const audioSubMode = ref<'' | '声音分离' | '视频翻译'>('')
const isAudioSubMode = computed(() => audioSubMode.value !== '')
function setAudioSubMode(m: '声音分离' | '视频翻译') { audioSubMode.value = m }
function pickDubMode(m: (typeof AUDIO_DUB_OPTIONS)[number]) {
  audioMode.value = m
  audioSubMode.value = ''
}

const skillLoading = ref(true)
// 技能行（按 Vc 最新截图补齐，去掉“打开对话·推荐”）
const skills = [
  { label: '/ 创意视频复刻', badge: '', fill: '创意视频复刻 上传参考视频或粘贴链接，生成同款创意视频' },
  { label: '/ SeedAudio 1.5 音色定制', badge: 'New', fill: 'SeedAudio-角色音色定制 描述角色和说话特点，如总是慢半拍开口的少年药师。' },
  { label: '/ 电商详情页', badge: 'Hot', fill: '电商详情页 上传产品图并补充卖点，生成带图文排版的电商详情页' },
  { label: '/ 反差带货视频', badge: 'New', fill: '反差带货视频 上传产品图，生成反差风格的带货短视频' },
  { label: '/ 韩系短剧导演', badge: 'New', fill: '韩系短剧导演 描述故事梗概，生成韩系短剧分镜与画面' },
  { label: '/ 叙事短片导演', badge: '', fill: '叙事短片导演 描述主题与情绪，生成叙事短片' },
  { label: '/ 系列套图', badge: '', fill: '系列套图 描述角色与剧情，生成系列套图分镜' },
]
// 首页 Agent 模式状态
const isAgent = computed(() => props.context === 'home' && props.mode === 'agent')
const agentMode = ref<'agent' | 'manual'>('agent')
const autoMode = ref(true)
const listening = ref(false)
const agentRatio = ref('智能')
const typeOptions = [
  { value: 'agentic', label: 'Agent 模式' }, { value: 'image', label: '图片生成' }, { value: 'video', label: '视频生成' },
  { value: 'music', label: '音乐生成' }, { value: 'audio', label: '音频生成' }, { value: 'digitalHuman', label: '数字人' },
  { value: 'actionCopy', label: '动作模仿' }, { value: 'model3d', label: '3D生成' },
] as const
const typeValue = ref<string>(props.kind)
const typeLabel = computed(() => typeOptions.find((t) => t.value === typeValue.value)?.label ?? '图片生成')
const placeholder = computed(() =>
  kind.value === 'image' ? '上传参考图、输入文字或 @ 主体，描述你想生成的图片。'
  : kind.value === 'video' ? '上传最多 12 个参考素材、输入文字或 @ 参考内容，自由组合图、文、音、视频多元素，定义精彩互动。例如：@图片1 模仿 @视频1 的动作，音色参考 @音频1。'
  : audioSubMode.value === '声音分离' ? '一键拆分音频或视频内多条音色分轨，或自定义拆分为多条音轨'
  : audioSubMode.value === '视频翻译' ? '上传视频，一键翻译视频中的语言'
  : '')
const allModels = [...GEN_IMAGE_MODELS, ...GEN_VIDEO_MODELS, ...GEN_AUDIO_MODELS]
const modelName = computed(() => allModels.find((m) => m.id === modelId.value)?.name ?? modelId.value)
// 视频态价格按秒计价：5s→30/45，7s→42/63（每秒 6/9 积分，上次普查试一试联动）
const costText = computed(() => kind.value === 'image' ? '4' : kind.value === 'video' ? String(duration.value * 6) : '3')
// 优化提示词与左右滚动：参数行内容超出可视宽时才出现滚动箭头（第 1 步实测修复：
// 图片态内容 746px > 可视 593px，效果预设/@ 被 overflow-x-auto 藏到滚动区外，且图片态从不显示滚动按钮，
// 所以 Vc 看不到它们；现把间距/宽度收紧到图片态刚好放得下，视频态仍超宽时按官方行为显示向右滚动箭头）
const paramOverflow = ref(false)
const paramScroll = ref(0)
const paramMaxScroll = ref(0)
function updateParamOverflow() {
  const el = paramRowRef.value
  if (!el) return
  paramOverflow.value = el.scrollWidth > el.clientWidth + 1
  paramScroll.value = el.scrollLeft
  paramMaxScroll.value = Math.max(0, el.scrollWidth - el.clientWidth)
}

watch(kind, (k) => {
  modelId.value = k === 'image' ? 'seedream-5.5' : k === 'video' ? 'seedance-2.0-mini' : 'seed-audio-1.5'
  typeValue.value = k
  showPrice.value = false; showAt.value = false
  if (k === 'video') { duration.value = 5; videoRef.value = false }
  if (k === 'audio') { audioMode.value = '全能配音'; audioSubMode.value = '' }
  nextTick(updateParamOverflow)
})

function onEsc(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  showPrice.value = false; showAt.value = false
}
onMounted(() => {
  setTimeout(() => { skillLoading.value = false }, 600)
  window.addEventListener('keydown', onEsc)
  nextTick(updateParamOverflow)
  window.addEventListener('resize', updateParamOverflow)
})
onUnmounted(() => { window.removeEventListener('keydown', onEsc); window.removeEventListener('resize', updateParamOverflow) })

function go(to: string) { router.push(to) }
function focusTextarea() { (textareaRef.value as unknown as { $el?: HTMLTextAreaElement })?.$el?.focus() ?? (textareaRef.value as unknown as HTMLTextAreaElement)?.focus?.() }
function scrollParams(dx: number) { paramRowRef.value?.scrollBy({ left: dx, behavior: 'smooth' }); setTimeout(updateParamOverflow, 350) }
function onUpload(e: Event) {
  const files = (e.target as HTMLInputElement).files
  // 复测异常注意：上次普查中点上传参考后出现失败态是异常状态，不是初始状态，这里不复现失败态；
  // 未选文件时静默，选了文件给提示。
  if (files && files.length > 0) ui.showToast(`已选择参考素材 ${files[0].name}`)
  ;(e.target as HTMLInputElement).value = ''
}
function pickType(v: string) {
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
  if (id === modelId.value) return
  modelId.value = id
  ui.showToast('部分参数不受支持，已恢复此模型上次设置')
}
function onVoicePick(name: string) {
  ui.showToast(`已选择音色 ${name}`)
}
function fillSkill(label: string) {
  const s = skills.find((x) => x.label === label)
  if (!s) return
  prompt.value = s.fill
}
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
  duration.value = 7 // 上次普查：时长联动改为 7s，价格随之变为 42/63
  videoRef.value = true
}
defineExpose({ fillPrompt, applyImageTry, applyVideoTry, setAudioMode: (m: string) => { if (m === '声音分离' || m === '视频翻译') audioSubMode.value = m as '声音分离' | '视频翻译' }, setVideoDuration: (n: number) => { duration.value = n } })
</script>
