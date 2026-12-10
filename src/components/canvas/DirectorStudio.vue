<template>
  <!-- 3D 导演台全屏工作台（按 2026-12-10 画布第二轮按钮普查实测还原）
       3D 视口本身为深色网格舞台呈现，不做真 3D 渲染；全部面板、按钮、数值均可交互。 -->
  <div class="fixed inset-0 z-[100] flex flex-col bg-[#0a0a0a] text-zinc-100">
    <!-- ======== 加载骨架屏（约 4 秒） ======== -->
    <div v-if="loading" class="absolute inset-0 z-[120] flex flex-col items-center justify-center gap-4 bg-[#0a0a0a]">
      <p class="text-[15px] text-zinc-200">正在加载导演台…</p>
      <div class="w-[420px] space-y-3">
        <div class="h-4 rounded bg-white/10" />
        <div class="h-[220px] rounded-xl bg-white/5" />
        <div class="flex gap-3"><div class="h-4 flex-1 rounded bg-white/10" /><div class="h-4 flex-1 rounded bg-white/10" /></div>
      </div>
    </div>

    <!-- ======== 顶栏 ======== -->
    <header class="flex h-11 shrink-0 items-center gap-1.5 border-b border-white/10 bg-[#0a0a0a] px-3 text-[13px]">
      <p class="px-1 text-[15px] font-medium text-white">3D导演台</p>
      <div class="relative">
        <button class="rounded-lg px-2.5 py-1.5 text-zinc-300 hover:bg-white/10" @click="shortcutOpen = !shortcutOpen">快捷键</button>
        <div v-if="shortcutOpen" class="absolute left-0 top-[38px] z-50 w-[280px] rounded-xl border border-white/10 bg-[#1e1e1e] p-3 shadow-lg">
          <p class="mb-2 text-xs text-zinc-500">导演视角操作</p>
          <p class="py-1 text-[13px]">移动视角：Q 下降 / W 前进 / E 上升 / A 向左 / S 后退 / D 向右</p>
          <p class="py-1 text-[13px]">旋转视角：I 上转 / J 左转 / K 下转 / L 右转</p>
          <p class="py-1 text-[13px]">Shift 加速移动</p>
          <p class="py-1 text-[13px]">选择 0 / 移动 1 / 旋转 2 / 缩放 3 / 落到地面 G</p>
        </div>
      </div>
      <button class="rounded-lg px-2.5 py-1.5 text-[#3b82f6] hover:bg-white/10" @click="agentFocus">用 Agent 操作 3D 导演台</button>
      <div class="relative">
        <button class="rounded-lg px-2.5 py-1.5 text-zinc-300 hover:bg-white/10" @click="historyOpen = !historyOpen">版本历史</button>
        <div v-if="historyOpen" class="absolute left-0 top-[38px] z-50 w-[260px] rounded-xl border border-white/10 bg-[#1e1e1e] py-1.5 shadow-lg">
          <button class="w-full px-3 py-2.5 text-left text-[13px] hover:bg-white/5" @click="historyOpen = false; dirty = true">版本 1 · 2026-12-10 · 当前版本 ✓</button>
          <button class="w-full px-3 py-2.5 text-left text-[13px] hover:bg-white/5" @click="historyOpen = false">版本 0 · 初始场景</button>
        </div>
      </div>
      <button class="rounded-lg px-2.5 py-1.5 text-zinc-500" disabled title="未保存">保存（未保存）</button>
      <span class="flex-1" />
      <div class="flex items-center rounded-full bg-white/5 p-0.5">
        <button class="rounded-full px-3 py-1" :class="mode === 'static' ? 'bg-white text-black' : 'text-zinc-300'" @click="switchMode('static')">静态预演 ✓</button>
        <button class="rounded-full px-3 py-1" :class="mode === 'dynamic' ? 'bg-white text-black' : 'text-zinc-300'" @click="switchMode('dynamic')">动态预演</button>
      </div>
      <span class="flex-1" />
      <div class="relative">
        <button class="rounded-lg px-2.5 py-1.5 text-zinc-300 hover:bg-white/10" @click="exportOpen = !exportOpen">导出视频</button>
        <div v-if="exportOpen" class="absolute right-0 top-[38px] z-50 w-[220px] rounded-xl border border-white/10 bg-[#1e1e1e] py-1.5 shadow-lg">
          <button v-for="r in ['720P', '1080P', '4K']" :key="r" class="w-full px-3 py-2.5 text-left text-[13px] hover:bg-white/5" :class="exportRes === r ? 'text-white' : 'text-zinc-300'" @click="exportRes = r">{{ r }}<span v-if="exportRes === r"> ✓</span></button>
          <button class="mx-3 mt-1 w-[calc(100%-24px)] rounded-full bg-white py-2 text-[13px] text-black" @click="exportOpen = false; dirty = true">开始导出</button>
        </div>
      </div>
      <button class="rounded-lg px-2.5 py-1.5 text-zinc-300 hover:bg-white/10" @click="takeShot">拍摄</button>
      <div class="relative">
        <button class="rounded-lg px-2.5 py-1.5 text-zinc-300 hover:bg-white/10" @click="shotsOpen = !shotsOpen">镜头素材<span v-if="shots.length">（{{ shots.length }}）</span></button>
        <div v-if="shotsOpen" class="absolute right-0 top-[38px] z-50 w-[240px] rounded-xl border border-white/10 bg-[#1e1e1e] py-1.5 shadow-lg">
          <p class="px-3 py-1.5 text-xs text-zinc-500">镜头素材</p>
          <p v-for="s in shots" :key="s" class="px-3 py-2 text-[13px] text-zinc-200">{{ s }}</p>
          <p v-if="shots.length === 0" class="px-3 py-2 text-[13px] text-zinc-500">还没有拍摄的镜头，点击“拍摄”添加</p>
        </div>
      </div>
      <button class="rounded-lg bg-white/10 px-3 py-1.5 text-white hover:bg-white/15" @click="onBack">返回画布</button>
    </header>

    <!-- ======== 中部 ======== -->
    <div class="flex min-h-0 flex-1">
      <!-- 左侧资产面板 -->
      <aside class="flex w-[280px] shrink-0 flex-col border-r border-white/10 bg-[#111111]">
        <div class="flex gap-1 px-3 pt-3 text-xs">
          <button v-for="t in ['角色', '物体', '背景', '机位']" :key="t" class="rounded-full px-2.5 py-1" :class="assetTab === t ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="assetTab = t">{{ t }}</button>
        </div>
        <div class="px-3 pt-2.5">
          <input v-model="assetSearch" class="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-[13px] outline-none placeholder:text-zinc-500" :placeholder="assetTab === '角色' ? '搜索素材·角色' : '搜索素材'" />
        </div>
        <div class="flex items-center gap-1.5 px-3 py-2.5 text-xs">
          <button class="rounded-full px-2.5 py-1" :class="assetScope === '全部' ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="assetScope = '全部'">全部</button>
          <button class="rounded-full px-2.5 py-1" :class="assetScope === '我的' ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="assetScope = '我的'">我的</button>
          <span class="flex-1" />
          <button class="rounded-full bg-white px-3 py-1 text-black" @click="addCharacter">添加角色</button>
        </div>
        <p v-if="assetTab === '角色'" class="px-3 pb-1 text-[11px] text-zinc-500">支持使用 Mixamo 骨架的 FBX 角色文件</p>
        <div class="flex-1 overflow-y-auto px-3 pb-3">
          <template v-if="assetTab === '角色'">
            <div class="grid grid-cols-3 gap-2">
              <button v-for="p in filteredPresets" :key="p" class="flex flex-col items-center gap-1 rounded-xl border px-1 py-2.5" :class="selectedPreset === p ? 'border-white bg-white/10' : 'border-white/10 bg-white/5 hover:bg-white/10'" @click="pickPreset(p)">
                <span class="flex h-12 w-8 items-end justify-center overflow-hidden rounded bg-[#242424]"><span class="block h-9 w-5 rounded-t-full bg-zinc-400" /></span>
                <span class="whitespace-nowrap text-center text-[10px] leading-tight text-zinc-200">{{ p }}</span>
              </button>
            </div>
            <p v-if="filteredPresets.length === 0" class="py-4 text-center text-xs text-zinc-500">没有匹配的人偶</p>
          </template>
          <template v-else-if="assetTab === '物体'">
            <div class="grid grid-cols-3 gap-2">
              <button v-for="o in ['桌子', '椅子', '台灯', '花瓶', '书架', '沙发']" :key="o" class="rounded-xl border border-white/10 bg-white/5 px-1 py-3 text-[12px] text-zinc-200 hover:bg-white/10" @click="pickPreset(o)">{{ o }}</button>
            </div>
          </template>
          <template v-else-if="assetTab === '背景'">
            <div class="grid grid-cols-2 gap-2">
              <button v-for="b in ['影棚', '客厅', '街道', '森林']" :key="b" class="rounded-xl border border-white/10 bg-white/5 px-1 py-3 text-[12px] text-zinc-200 hover:bg-white/10" @click="envPreset = b; dirty = true">{{ b }}</button>
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <button v-for="c in ['机位 1', '机位 2']" :key="c" class="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-left text-[13px] text-zinc-200 hover:bg-white/10" @click="selectedCamera = c; dirty = true">{{ c }}</button>
            </div>
          </template>
        </div>
      </aside>

      <!-- 中央 3D 视口 -->
      <main class="relative flex min-w-0 flex-1 flex-col bg-[#171717]">
        <div class="relative flex-1 overflow-hidden" :style="stageStyle">
          <!-- 网格地面 + 人偶 -->
          <div class="absolute inset-x-0 bottom-0 h-[38%] border-t border-white/15" :style="{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)', backgroundSize: '40px 40px' }" />
          <div class="absolute left-1/2 top-[46%] -translate-x-1/2 text-center">
            <div class="mx-auto flex h-[180px] w-[90px] flex-col items-center justify-end">
              <span class="block h-10 w-10 rounded-full bg-zinc-300" />
              <span class="mt-1 block h-24 w-14 rounded-t-2xl bg-zinc-400" />
              <span class="mt-1 flex gap-1"><span class="block h-12 w-3 rounded bg-zinc-500" /><span class="block h-12 w-3 rounded bg-zinc-500" /></span>
            </div>
            <p class="mt-2 text-[13px] text-zinc-300">{{ selectedPreset || '男性·标准' }}</p>
            <p class="text-[11px] text-zinc-500">{{ selectedCamera }} · 导演视角</p>
          </div>
          <!-- 机位·实时预览 -->
          <div class="absolute left-3 top-3 flex items-center gap-2">
            <div class="relative">
              <button class="rounded-lg bg-black/60 px-2.5 py-1.5 text-[12px] text-zinc-200 hover:bg-black/80" @click="camPreviewMenu = !camPreviewMenu">机位·实时预览 ▾</button>
              <div v-if="camPreviewMenu" class="absolute left-0 top-[34px] z-20 w-[180px] rounded-xl border border-white/10 bg-[#1e1e1e] py-1 shadow-lg">
                <button class="w-full px-3 py-2 text-left text-[13px] hover:bg-white/5" @click="camPreviewMenu = false; previewVisible = true">分屏预览 ✓</button>
                <button class="w-full px-3 py-2 text-left text-[13px] hover:bg-white/5" @click="camPreviewMenu = false; previewVisible = false">仅主视图</button>
              </div>
            </div>
            <span class="rounded bg-black/60 px-2 py-1 text-[12px] text-zinc-300">分屏预览</span>
          </div>
          <!-- 预览小窗 -->
          <div v-if="previewVisible" class="absolute right-3 top-3 w-[320px] rounded-xl border border-white/15 bg-[#1e1e1e] p-2" :style="{ width: previewSize + 'px' }">
            <div class="flex items-center justify-between px-1 pb-1.5">
              <span class="text-[12px] text-zinc-300">机位·实时预览</span>
              <button class="text-[12px] text-zinc-400 hover:text-white" @click="previewVisible = false">收起机位预览</button>
            </div>
            <div class="flex h-[120px] items-center justify-center rounded-lg bg-[#242424]" :style="{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px)', backgroundSize: '24px 24px' }">
              <span class="text-[12px] text-zinc-400">{{ selectedCamera }} 实时画面</span>
            </div>
            <div class="mt-2 flex items-center gap-2 px-1 text-[12px] text-zinc-400">
              <span>预览大小</span>
              <input v-model.number="previewSize" type="range" min="160" max="480" step="10" class="flex-1 accent-white" />
              <span class="text-zinc-200">{{ previewSize }}</span>
            </div>
          </div>
          <!-- 视角控制 -->
          <div class="absolute bottom-3 right-3 flex items-center gap-2 rounded-xl bg-black/60 px-3 py-2 text-[12px]">
            <div class="relative">
              <button class="rounded px-2 py-1 text-zinc-200 hover:bg-white/10" @click="viewMenu = !viewMenu">{{ viewMode }} ▾</button>
              <div v-if="viewMenu" class="absolute bottom-[32px] right-0 z-20 w-[160px] rounded-xl border border-white/10 bg-[#1e1e1e] py-1 shadow-lg">
                <button v-for="v in ['导演视角', '第一人称', '俯视', '侧面']" :key="v" class="w-full px-3 py-2 text-left text-[13px] hover:bg-white/5" @click="viewMode = v; viewMenu = false; dirty = true">{{ v }}<span v-if="viewMode === v"> ✓</span></button>
              </div>
            </div>
            <span class="text-zinc-300">视角指示器 {{ yaw }}°/{{ pitch }}°</span>
            <span class="text-zinc-300">FOV {{ fov }}°</span>
            <button class="rounded bg-white/10 px-2 py-1 text-zinc-200 hover:bg-white/20" @click="resetView">重置视角</button>
          </div>
          <!-- 对象工具条 -->
          <div class="absolute bottom-3 left-3 flex items-center gap-1 rounded-xl bg-black/60 p-1 text-[12px]">
            <button v-for="t in toolItems" :key="t.key" class="rounded-lg px-2.5 py-1.5 disabled:opacity-40" :class="tool === t.key ? 'bg-white text-black' : 'text-zinc-200 hover:bg-white/10'" :disabled="t.disabled" :title="t.key" @click="tool = t.key">{{ t.label }} · {{ t.hotkey }}</button>
            <span class="mx-1 h-4 w-px bg-white/15" />
            <button class="rounded-lg px-2.5 py-1.5 text-zinc-200 hover:bg-white/10" @click="viewSettingsOpen = !viewSettingsOpen">视图设置</button>
          </div>
          <div v-if="viewSettingsOpen" class="absolute bottom-[56px] left-3 z-20 w-[240px] rounded-xl border border-white/10 bg-[#1e1e1e] p-3 shadow-lg">
            <p class="mb-2 text-xs text-zinc-500">视图设置</p>
            <label class="flex items-center justify-between py-1.5 text-[13px]">显示网格 <button class="h-5 w-9 rounded-full p-0.5" :class="showGrid ? 'bg-white' : 'bg-white/20'" @click="showGrid = !showGrid; dirty = true"><span class="block h-4 w-4 rounded-full bg-black transition-all" :class="showGrid ? 'ml-4' : 'ml-0'" /></button></label>
            <label class="flex items-center justify-between py-1.5 text-[13px]">显示地面 <button class="h-5 w-9 rounded-full p-0.5" :class="showGround ? 'bg-white' : 'bg-white/20'" @click="showGround = !showGround; dirty = true"><span class="block h-4 w-4 rounded-full bg-black transition-all" :class="showGround ? 'ml-4' : 'ml-0'" /></button></label>
            <div class="flex items-center justify-between py-1.5 text-[13px]"><span>FOV</span><span class="flex items-center gap-1"><button class="w-6 rounded bg-white/10" @click="fov = Math.max(20, fov - 5)">−</button>{{ fov }}°<button class="w-6 rounded bg-white/10" @click="fov = Math.min(90, fov + 5)">＋</button></span></div>
          </div>
        </div>

        <!-- 底部：静态 Agent 输入框 / 动态时间轴 -->
        <div v-if="mode === 'static'" class="shrink-0 border-t border-white/10 bg-[#111111] p-3">
          <div class="mx-auto flex max-w-[860px] items-center gap-2 rounded-2xl border border-white/10 bg-[#1e1e1e] px-3 py-2.5">
            <button class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-zinc-300 hover:bg-white/10" title="上传" @click="dirty = true">＋</button>
            <input ref="agentInputRef" v-model="agentInput" class="flex-1 bg-transparent text-[14px] outline-none placeholder:text-zinc-500" placeholder="说说你的想法或任务，上传参考、输入文字或" @keydown.enter="sendAgent" />
            <button class="flex h-8 w-8 items-center justify-center rounded-full" :class="agentInput.trim() ? 'bg-white text-black' : 'bg-[#262626] text-white/60'" :disabled="!agentInput.trim()" title="发送消息" @click="sendAgent">↑</button>
          </div>
          <p v-if="agentReply" class="mx-auto mt-2 max-w-[860px] text-center text-[12px] text-zinc-400">{{ agentReply }}</p>
        </div>

        <!-- 动态预演时间轴 -->
        <div v-else class="shrink-0 border-t border-white/10 bg-[#111111]">
          <div class="flex items-center gap-2 px-3 py-2 text-[12px]">
            <button class="rounded-lg px-2 py-1 text-zinc-300 hover:bg-white/10" @click="timelineCollapsed = !timelineCollapsed">{{ timelineCollapsed ? '展开' : '折叠' }}</button>
            <button class="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-zinc-400" disabled title="播放">▶</button>
            <button class="rounded-lg px-2 py-1" :class="loopTimeline ? 'bg-white text-black' : 'text-zinc-300 hover:bg-white/10'" @click="loopTimeline = !loopTimeline">循环播放时间轴</button>
            <button class="rounded-lg px-2 py-1" :class="hideNoAnim ? 'bg-white text-black' : 'text-zinc-300 hover:bg-white/10'" @click="hideNoAnim = !hideNoAnim">隐藏无动画对象轨道</button>
            <span class="text-zinc-300">{{ fmtTime(currentFrame) }} · {{ currentFrame }}f/{{ fmtTimeTotal(totalFrames) }}</span>
            <span class="text-zinc-400">帧率 {{ fps }}</span>
            <span class="text-zinc-400">总时长 {{ totalSeconds }} 秒</span>
            <span class="flex-1" />
            <span class="text-zinc-400">时间轴缩放</span>
            <button class="w-6 rounded bg-white/10 text-zinc-200" @click="timelineZoom = Math.max(0.5, timelineZoom - 0.25)">−</button>
            <input v-model.number="timelineZoom" type="range" min="0.5" max="3" step="0.25" class="w-24 accent-white" />
            <button class="w-6 rounded bg-white/10 text-zinc-200" @click="timelineZoom = Math.min(3, timelineZoom + 0.25)">＋</button>
            <button class="rounded bg-white/10 px-2 py-1 text-zinc-200" @click="timelineZoom = 1">重置 1×</button>
          </div>
          <div v-if="!timelineCollapsed" class="border-t border-white/10 px-3 py-2">
            <input v-model.number="currentFrame" type="range" min="0" :max="totalFrames" step="1" class="w-full accent-white" />
            <div class="mt-1 flex items-center gap-2 text-[12px]">
              <button class="rounded-lg px-2 py-1 text-zinc-300 hover:bg-white/10" @click="cameraTrackOpen = !cameraTrackOpen">机位·{{ cameraTrackOpen ? '收起' : '展开' }}</button>
              <span class="rounded bg-white/10 px-2 py-1 text-zinc-200">{{ selectedCamera }}</span>
              <button class="rounded-lg bg-white/10 px-2 py-1 text-zinc-200 hover:bg-white/15" @click="addCameraTrack">机位·添加</button>
              <span class="flex-1" />
              <span class="text-zinc-400">分镜编排</span>
              <button class="rounded-full bg-white px-3 py-1 text-black" @click="addStoryboard">添加分镜</button>
              <button class="rounded-full bg-white/10 px-3 py-1 text-zinc-200 hover:bg-white/15" @click="addStoryboardWithCamera">选择机位并添加分镜</button>
            </div>
            <div v-if="cameraTrackOpen" class="mt-2 space-y-1">
              <div v-for="(t, i) in cameraTracks" :key="t" class="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-[12px] text-zinc-200"><span class="flex-1">{{ t }}</span><span class="text-zinc-500">0:00.00 – 0:20.0</span><span v-if="i === 0" class="text-zinc-500">主轨道</span></div>
            </div>
            <div v-if="storyboards.length" class="mt-2 flex flex-wrap gap-2">
              <span v-for="s in storyboards" :key="s" class="rounded-full bg-white/10 px-3 py-1 text-[12px] text-zinc-200">{{ s }}</span>
            </div>
          </div>
        </div>
      </main>

      <!-- 右侧对象面板与属性面板 -->
      <aside v-if="rightPanelOpen" class="flex w-[280px] shrink-0 flex-col border-l border-white/10 bg-[#111111]">
        <div class="flex items-center gap-2 px-3 pt-3">
          <p class="flex-1 text-[13px] font-medium text-white">对象与属性</p>
          <button class="text-[12px] text-zinc-400 hover:text-white" @click="rightPanelOpen = false">收起对象与属性面板</button>
        </div>
        <div class="px-3 pt-2.5">
          <input v-model="objectSearch" class="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-[13px] outline-none placeholder:text-zinc-500" placeholder="搜索对象" />
        </div>
        <div class="flex-1 overflow-y-auto px-3 py-2.5 text-[13px]">
          <button class="flex w-full items-center gap-2 rounded-lg bg-white/5 px-3 py-2.5 text-left" @click="cameraExpanded = !cameraExpanded">
            <span class="flex-1 text-zinc-200">{{ selectedCamera }} {{ cameraExpanded ? '▾' : '▸' }}</span>
            <span class="rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-zinc-300" @click.stop="dirty = true">聚焦</span>
            <span class="rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-zinc-300" @click.stop="cameraLocked = !cameraLocked">{{ cameraLocked ? '已锁定' : '锁定' }}</span>
            <span class="rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-zinc-300" @click.stop="previewVisible = true">实时预览</span>
          </button>
          <div v-if="cameraExpanded" class="ml-2 mt-1 space-y-1 border-l border-white/10 pl-3 text-zinc-400">
            <p class="py-1">位置 · 0, 1.6, 5</p>
            <p class="py-1">朝向 · {{ yaw }}° / {{ pitch }}°</p>
            <p class="py-1">焦距 · FOV {{ fov }}°</p>
          </div>
          <button v-if="selectedPreset" class="mt-2 flex w-full items-center gap-2 rounded-lg bg-white/5 px-3 py-2.5 text-left text-zinc-200" @click="dirty = true">{{ selectedPreset }}<span class="ml-auto text-[11px] text-zinc-500">角色</span></button>
          <div class="mt-4 border-t border-white/10 pt-3">
            <p class="mb-2 text-xs text-zinc-500">属性</p>
            <div class="space-y-3">
              <div class="flex items-center justify-between"><span class="text-zinc-300">环境预设</span><span class="rounded-full bg-white/10 px-2.5 py-1">{{ envPreset }}</span></div>
              <div class="flex items-center justify-between"><span class="text-zinc-300">背景颜色</span><span class="flex items-center gap-1.5"><span class="h-4 w-4 rounded border border-white/20" style="background:#171717" />#171717</span></div>
              <div class="flex items-center justify-between"><span class="text-zinc-300">地面颜色</span><span class="flex items-center gap-1.5"><span class="h-4 w-4 rounded border border-white/20" style="background:#242424" />#242424</span></div>
              <label class="flex items-center justify-between"><span class="text-zinc-300">显示地面</span><button class="h-5 w-9 rounded-full p-0.5" :class="showGround ? 'bg-white' : 'bg-white/20'" @click="showGround = !showGround; dirty = true"><span class="block h-4 w-4 rounded-full bg-black" :class="showGround ? 'ml-4' : 'ml-0'" /></button></label>
              <div><div class="flex justify-between"><span class="text-zinc-300">地面不透明度</span><span>{{ groundOpacity }}%</span></div><input v-model.number="groundOpacity" type="range" min="0" max="100" class="w-full accent-white" @change="dirty = true" /></div>
              <div><div class="flex justify-between"><span class="text-zinc-300">曝光</span><span>{{ exposure.toFixed(2) }}</span></div><input v-model.number="exposure" type="range" min="0" max="2" step="0.05" class="w-full accent-white" @change="dirty = true" /></div>
              <label class="flex items-center justify-between"><span class="text-zinc-300">显示网格</span><button class="h-5 w-9 rounded-full p-0.5" :class="showGrid ? 'bg-white' : 'bg-white/20'" @click="showGrid = !showGrid; dirty = true"><span class="block h-4 w-4 rounded-full bg-black" :class="showGrid ? 'ml-4' : 'ml-0'" /></button></label>
              <div class="border-t border-white/10 pt-3">
                <p class="mb-2 text-zinc-200">主光</p>
                <div class="flex items-center justify-between py-0.5"><span class="text-zinc-400">灯光颜色</span><span class="flex items-center gap-1.5"><span class="h-4 w-4 rounded border border-white/20 bg-white" />#FFFFFF</span></div>
                <div><div class="flex justify-between py-0.5"><span class="text-zinc-400">强度</span><span>{{ mainLight.toFixed(1) }}</span></div><input v-model.number="mainLight" type="range" min="0" max="10" step="0.1" class="w-full accent-white" @change="dirty = true" /></div>
                <div><div class="flex justify-between py-0.5"><span class="text-zinc-400">水平角度</span><span>{{ mainYaw }}°</span></div><input v-model.number="mainYaw" type="range" min="-180" max="180" class="w-full accent-white" @change="dirty = true" /></div>
                <div><div class="flex justify-between py-0.5"><span class="text-zinc-400">仰角</span><span>{{ mainPitch }}°</span></div><input v-model.number="mainPitch" type="range" min="0" max="90" class="w-full accent-white" @change="dirty = true" /></div>
                <label class="flex items-center justify-between py-1"><span class="text-zinc-400">阴影</span><button class="h-5 w-9 rounded-full p-0.5" :class="mainShadow ? 'bg-white' : 'bg-white/20'" @click="mainShadow = !mainShadow; dirty = true"><span class="block h-4 w-4 rounded-full bg-black" :class="mainShadow ? 'ml-4' : 'ml-0'" /></button></label>
              </div>
              <div class="border-t border-white/10 pt-3">
                <p class="mb-2 text-zinc-200">补光</p>
                <div><div class="flex justify-between py-0.5"><span class="text-zinc-400">强度</span><span>{{ fillLight.toFixed(1) }}</span></div><input v-model.number="fillLight" type="range" min="0" max="10" step="0.1" class="w-full accent-white" @change="dirty = true" /></div>
              </div>
              <div class="border-t border-white/10 pt-3">
                <p class="mb-2 text-zinc-200">轮廓光</p>
                <div><div class="flex justify-between py-0.5"><span class="text-zinc-400">强度</span><span>{{ rimLight.toFixed(1) }}</span></div><input v-model.number="rimLight" type="range" min="0" max="10" step="0.1" class="w-full accent-white" @change="dirty = true" /></div>
              </div>
            </div>
          </div>
        </div>
      </aside>
      <button v-else class="w-8 shrink-0 border-l border-white/10 bg-[#111111] text-[12px] text-zinc-400 hover:text-white" @click="rightPanelOpen = true">展开对象与属性面板</button>
    </div>

    <!-- ======== 帮助弹窗（首次打开） ======== -->
    <div v-if="helpOpen" class="fixed inset-0 z-[130] flex items-center justify-center bg-black/60" @click.self="closeHelp">
      <div class="w-[420px] rounded-2xl border border-white/10 bg-[#1e1e1e] p-5 shadow-lg">
        <div class="flex items-center justify-between">
          <p class="text-base font-medium">导演视角操作</p>
          <button class="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10" @click="closeHelp">✕</button>
        </div>
        <div class="mt-3 space-y-2 text-[13px] text-zinc-300">
          <p>移动视角：Q 下降 / W 前进 / E 上升 / A 向左 / S 后退 / D 向右</p>
          <p>旋转视角：I 上转 / J 左转 / K 下转 / L 右转</p>
          <p>Shift 加速移动</p>
        </div>
        <div class="mt-5 flex justify-end">
          <button class="rounded-full bg-white px-5 py-2 text-[13px] text-black" @click="closeHelp">知道了</button>
        </div>
      </div>
    </div>

    <!-- ======== 动态预演确认框 ======== -->
    <div v-if="dynamicConfirmOpen" class="fixed inset-0 z-[130] flex items-center justify-center bg-black/60" @click.self="dynamicConfirmOpen = false">
      <div class="w-[460px] rounded-2xl border border-white/10 bg-[#1e1e1e] p-5 shadow-lg">
        <div class="flex items-center justify-between">
          <p class="text-base font-medium">将静态预演场景应用于动态预演？</p>
          <button class="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10" @click="dynamicConfirmOpen = false">✕</button>
        </div>
        <p class="mt-3 text-[13px] leading-relaxed text-zinc-400">复制静态预演中的内容，保留演出时间轴，不复制角色姿势。时间轴中的角色须仍在静态预演中。</p>
        <label class="mt-4 flex cursor-pointer items-center gap-2 text-[13px] text-zinc-200">
          <input v-model="coverChecked" type="checkbox" class="h-4 w-4 accent-white" />确认覆盖动态预演场景
        </label>
        <div class="mt-5 flex justify-end gap-2">
          <button class="rounded-full bg-white/10 px-4 py-2 text-[13px] text-zinc-200 hover:bg-white/15" @click="enterDynamic(false)">不同步，直接切换</button>
          <button class="rounded-full bg-white px-4 py-2 text-[13px] text-black disabled:opacity-40" :disabled="!coverChecked" @click="enterDynamic(true)">覆盖并切换</button>
        </div>
      </div>
    </div>

    <!-- ======== 返回画布 · 保存更改确认框 ======== -->
    <div v-if="saveConfirmOpen" class="fixed inset-0 z-[130] flex items-center justify-center bg-black/60" @click.self="saveConfirmOpen = false">
      <div class="w-[460px] rounded-2xl border border-white/10 bg-[#1e1e1e] p-5 shadow-lg">
        <p class="text-base font-medium">保存更改？</p>
        <p class="mt-3 text-[13px] leading-relaxed text-zinc-400">当前有未保存的更改。本地草稿仅保留在当前浏览器，保存到云端后才能跨设备使用。</p>
        <div class="mt-5 flex justify-end gap-2">
          <button class="rounded-full bg-white/10 px-4 py-2 text-[13px] text-zinc-200 hover:bg-white/15" @click="saveConfirmOpen = false">继续编辑</button>
          <button class="rounded-full bg-white/10 px-4 py-2 text-[13px] text-zinc-200 hover:bg-white/15" @click="closeStudio">直接关闭</button>
          <button class="rounded-full bg-white px-4 py-2 text-[13px] text-black" @click="saveAndClose">保存并关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

const emit = defineEmits<{ close: [] }>()

const PRESETS = ['男性·标准', '女性·标准', '男性·少年', '女性·少年', '男性·儿童', '女性·儿童', '男性·纤瘦', '女性·纤瘦', '男性·健壮', '女性·健壮', '男性·丰腴', '女性·丰腴']

const loading = ref(true)
const helpOpen = ref(false)
const mode = ref<'static' | 'dynamic'>('static')
const dirty = ref(false)
const dynamicConfirmOpen = ref(false)
const coverChecked = ref(false)
const saveConfirmOpen = ref(false)
const shortcutOpen = ref(false)
const historyOpen = ref(false)
const exportOpen = ref(false)
const exportRes = ref('1080P')
const shotsOpen = ref(false)
const shots = ref<string[]>([])
const assetTab = ref('角色')
const assetSearch = ref('')
const assetScope = ref('全部')
const selectedPreset = ref('')
const selectedCamera = ref('机位 1')
const cameraExpanded = ref(true)
const cameraLocked = ref(false)
const objectSearch = ref('')
const rightPanelOpen = ref(true)
const previewVisible = ref(true)
const previewSize = ref(320)
const camPreviewMenu = ref(false)
const viewMode = ref('导演视角')
const viewMenu = ref(false)
const yaw = ref(-35)
const pitch = ref(-18)
const fov = ref(50)
const tool = ref('move')
const viewSettingsOpen = ref(false)
const envPreset = ref('影棚')
const showGround = ref(true)
const groundOpacity = ref(50)
const exposure = ref(1.05)
const showGrid = ref(true)
const mainLight = ref(3.4)
const mainYaw = ref(-34)
const mainPitch = ref(51)
const mainShadow = ref(true)
const fillLight = ref(2.1)
const rimLight = ref(1.1)
const agentInput = ref('')
const agentReply = ref('')
const agentInputRef = ref<HTMLInputElement | null>(null)
// 动态预演时间轴
const timelineCollapsed = ref(false)
const loopTimeline = ref(true)
const hideNoAnim = ref(true)
const fps = ref(30)
const totalSeconds = ref(20)
const totalFrames = computed(() => fps.value * totalSeconds.value)
const currentFrame = ref(0)
const timelineZoom = ref(1)
const cameraTrackOpen = ref(true)
const cameraTracks = ref(['机位 1'])
const storyboards = ref<string[]>([])

const toolItems = [
  { key: 'select', label: '选择', hotkey: '0', disabled: false },
  { key: 'move', label: '移动', hotkey: '1', disabled: false },
  { key: 'rotate', label: '旋转', hotkey: '2', disabled: false },
  { key: 'scale', label: '缩放', hotkey: '3', disabled: false },
  { key: 'ground', label: '落到地面', hotkey: 'G', disabled: true },
]
const filteredPresets = computed(() => {
  const q = assetSearch.value.trim()
  return PRESETS.filter((p) => !q || p.includes(q))
})
const stageStyle = computed(() => ({ background: '#171717' }))
function fmtTime(frame: number) {
  const s = frame / fps.value
  const m = Math.floor(s / 60)
  return `${m}:${(s % 60).toFixed(2).padStart(5, '0')}`
}
function fmtTimeTotal(frame: number) {
  const s = frame / fps.value
  const m = Math.floor(s / 60)
  return `${m}:${(s % 60).toFixed(1)}`
}
function pickPreset(p: string) { selectedPreset.value = p; dirty.value = true }
function addCharacter() { selectedPreset.value = '男性·标准'; dirty.value = true }
function resetView() { yaw.value = -35; pitch.value = -18; fov.value = 50; viewMode.value = '导演视角'; dirty.value = true }
function agentFocus() { agentInputRef.value?.focus() }
function sendAgent() {
  if (!agentInput.value.trim()) return
  agentReply.value = `已收到「${agentInput.value}」，导演台 Agent 正在理解你的想法…`
  agentInput.value = ''
  dirty.value = true
}
function takeShot() { shots.value.push(`镜头 ${shots.value.length + 1} · ${selectedCamera}`); dirty.value = true; shotsOpen.value = true }
function switchMode(m: 'static' | 'dynamic') {
  if (m === mode.value) return
  if (m === 'dynamic') { coverChecked.value = false; dynamicConfirmOpen.value = true; return }
  mode.value = 'static'
}
function enterDynamic(_cover: boolean) {
  dynamicConfirmOpen.value = false
  mode.value = 'dynamic'
  dirty.value = true
}
function addCameraTrack() { cameraTracks.value.push(`机位 ${cameraTracks.value.length + 1}`); dirty.value = true }
function addStoryboard() { storyboards.value.push(`分镜 ${storyboards.value.length + 1}`); dirty.value = true }
function addStoryboardWithCamera() { storyboards.value.push(`分镜 ${storyboards.value.length + 1} · ${selectedCamera}`); dirty.value = true }
function onBack() {
  if (dirty.value) { saveConfirmOpen.value = true; return }
  emit('close')
}
function closeStudio() { saveConfirmOpen.value = false; emit('close') }
function saveAndClose() { saveConfirmOpen.value = false; dirty.value = false; emit('close') }
function closeHelp() {
  helpOpen.value = false
  try { localStorage.setItem('stardream-director-help-seen', '1') } catch { /* ignore */ }
}
onMounted(() => {
  setTimeout(() => {
    loading.value = false
    let seen = false
    try { seen = localStorage.getItem('stardream-director-help-seen') === '1' } catch { seen = false }
    if (!seen) helpOpen.value = true
  }, 4000)
})
</script>
