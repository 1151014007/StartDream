<!-- 画布编辑器（2026-12-10 15:50–15:56 官方普查逐项重做）
     事件约定：FlowNode 是 Vue Flow 节点组件，自定义 emit 不会回传父级，所以节点内
     需要父级处理的操作经 window CustomEvent 回传：
     - stardream:canvas-add-menu {nodeId, x, y}  点右侧 source ＋ 弹“添加节点”菜单
     - stardream:canvas-tags-menu {nodeId, x, y} 点标题旁标签图标弹 Canvas tags 工具条
     - stardream:canvas-pick-file {}            触发系统文件选择（不实际上传）
     - stardream:canvas-open-import {context, nodeId} 打开“导入资产”弹窗；带 context（layer/text）时为带复选的资产选择
     - stardream:canvas-pick-mode {nodeId, kind} 进入拾取模式（图层编辑“添加图片 → 从画布选择”与文本“添加参考 → 从画布选择”共用同一套）
     - stardream:canvas-open-studio {}          打开角色造型室弹窗
     - stardream:canvas-node-changed {}         节点数据改动后触发保存
     - stardream:canvas-delete-edge {edgeId}    连线中段剪刀按钮删连线（无确认，改动前 pushHistory，可 Ctrl+Z 恢复）
     连线删除撤销直接用 A 路历史模块 useCanvasHistory（pushHistory/doUndo），不另建快照栈。
     动效：全部直接出现/消失，不加过渡动画。未测到的数值只写代码注释，不编进界面。 -->
<template>
  <div class="h-full flex flex-col bg-[#0a0a0a] text-zinc-100 relative overflow-hidden">
    <!-- ============ 顶栏：高约 44px 黑底 ============ -->
    <header class="h-11 shrink-0 flex items-center gap-1.5 px-3 bg-[#0a0a0a] border-b border-white/10 text-sm relative z-40">
      <button class="shrink-0 flex items-center justify-center w-7 h-7 rounded-lg hover:bg-white/10" title="返回画布首页" @click="router.push('/canvas-home')">
        <StarLogo :size="28" :show-name="false" />
      </button>
      <div class="relative">
        <div class="flex items-center">
          <input v-model="title" class="bg-transparent font-medium outline-none w-32 px-1 text-[14px]" @change="titleEdited = true; save()" />
          <button class="p-1 rounded hover:bg-white/10 text-zinc-400" title="项目" @click="togglePanel('project')"><ChevronDown class="w-4 h-4" /></button>
        </div>
        <!-- 项目列表面板 约 260×400 -->
        <div v-if="panel === 'project'" class="absolute left-0 top-[38px] z-50 w-[260px] h-[400px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg flex flex-col overflow-hidden">
          <p class="px-3 py-2.5 text-xs text-zinc-500">项目列表</p>
          <div class="flex-1 overflow-y-auto px-1.5">
            <div v-for="c in canvasStore.canvases" :key="c.id" class="group relative flex items-center gap-2 px-2 py-2.5 rounded-lg hover:bg-white/5 cursor-pointer" @click="openProject(c.id)">
              <span class="flex-1 truncate text-[13px]">{{ c.title }}</span>
              <span v-if="c.id === String(route.params.id)" class="text-xs text-zinc-500">✓</span>
              <button class="hidden h-6 w-6 items-center justify-center rounded-full text-zinc-300 hover:bg-white/10 group-hover:flex" title="更多操作" @click.stop="projectMenuId = projectMenuId === c.id ? '' : c.id">…</button>
              <!-- 更多操作：在新窗口打开 / 复制项目 -->
              <div v-if="projectMenuId === c.id" class="absolute right-1 top-[38px] z-50 w-[180px] rounded-xl border border-white/10 bg-[#232329] py-1 shadow-lg" @click.stop>
                <button class="block w-full px-3 py-2.5 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="openProjectInNewWindow(c.id)">在新窗口打开</button>
                <button class="block w-full px-3 py-2.5 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="copyProjectFromList(c)">复制项目</button>
              </div>
            </div>
            <p v-if="canvasStore.canvases.length === 0" class="text-xs text-zinc-500 px-2 py-3">暂无项目</p>
          </div>
          <button class="m-2 rounded-lg bg-white/5 hover:bg-white/10 py-2 text-[13px]" @click="newCanvas">+ 新建画布</button>
        </div>
      </div>
      <button class="shrink-0 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-[13px] text-zinc-300" @click="togglePanel('assets')">资产管理</button>

      <span class="flex-1" />

      <!-- 建第一个节点后才出现：节点数 + 保存状态 + 分享 + 更多 -->
      <template v-if="nodes.length > 0">
        <div class="relative">
          <button class="px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-[13px] text-zinc-300" @click="togglePanel('nodecount')">节点 {{ nodes.length }}</button>
          <!-- 节点下拉 约 200×290 -->
          <div v-if="panel === 'nodecount'" class="absolute right-0 top-[38px] z-50 w-[200px] h-[290px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg flex flex-col overflow-hidden">
            <div class="flex-1 overflow-y-auto py-1">
              <template v-for="(group, g) in nodesByKind" :key="g">
                <p class="px-3 pt-2 pb-1 text-[11px] text-zinc-500">{{ g }}</p>
                <button v-for="n in group" :key="n.id" class="w-full text-left px-3 py-2.5 text-[13px] text-zinc-200 hover:bg-white/5 truncate" @click="locateNode(n); panel = null">{{ nodeLabel(n) }}</button>
              </template>
            </div>
            <button class="border-t border-white/10 py-2.5 text-[13px] text-zinc-300 hover:bg-white/5" @click="openProjectInfo('basic')">查看项目信息</button>
          </div>
        </div>
        <span v-for="g in tagGroups" :key="g.key" class="text-xs text-zinc-400 px-1 whitespace-nowrap" data-testid="canvas-tags-summary">Tags in this canvas：{{ g.name }}，{{ g.count }} objects</span>
        <span class="text-xs text-zinc-500 px-1">{{ saving ? '保存中…' : '已保存' }}</span>
        <div class="relative">
          <button class="px-3 py-1.5 rounded-full bg-[#2a2a2a] hover:bg-white/15 text-[13px] text-white" @click="togglePanel('share')">分享</button>
          <!-- 分享面板：右侧约 390px（按第二轮普查） -->
          <div v-if="panel === 'share'" class="absolute right-0 top-[40px] z-50 w-[390px] rounded-2xl border border-white/10 bg-[#1e1e1e] shadow-lg p-4 flex flex-col">
            <p class="text-base font-medium">分享画布</p>
            <p class="text-[13px] text-zinc-400 mt-2 break-all">{{ shareLink }}</p>
            <button class="mt-3 w-full py-2.5 rounded-full bg-white text-black text-[13px] hover:bg-zinc-200" @click="copyShareLink">复制链接</button>
            <div class="relative mt-3">
              <button class="w-full flex items-center justify-between rounded-lg bg-white/5 px-3 py-2.5 text-[13px]" @click="shareScopeOpen = !shareScopeOpen">
                <span>{{ shareScope }}</span><ChevronDown class="w-4 h-4 text-zinc-400" />
              </button>
              <div v-if="shareScopeOpen" class="absolute left-0 right-0 top-full mt-1 rounded-lg border border-white/10 bg-[#1e1e1e] py-1 z-10">
                <button class="w-full text-left px-3 py-2.5 text-[13px] text-white hover:bg-white/5" @click="shareScope = '仅自己可访问'; shareScopeOpen = false">仅自己可访问 <Check v-if="shareScope === '仅自己可访问'" class="ml-1 inline h-3.5 w-3.5" /></button>
                <button class="w-full text-left px-3 py-2.5 text-[13px] text-white hover:bg-white/5" @click="shareScope = '获得此链接的任何人'; shareScopeOpen = false">获得此链接的任何人 <Check v-if="shareScope === '获得此链接的任何人'" class="ml-1 inline h-3.5 w-3.5" /></button>
              </div>
            </div>
            <p class="text-xs text-zinc-500 mt-3">{{ shareScopeDesc }}</p>
            <div class="mt-auto pt-4">
              <p class="text-[13px] text-zinc-300">创建团队，与成员在画布实时协作</p>
              <button class="mt-2 w-full py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-[13px] text-zinc-200" @click="panel = null">创建团队</button>
            </div>
          </div>
        </div>
        <div class="relative">
          <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-300 flex items-center justify-center" title="更多" @click="togglePanel('more')"><MoreHorizontal class="h-5 w-5" /></button>
          <!-- 更多菜单 约 210×80 -->
          <div v-if="panel === 'more'" class="absolute right-0 top-[38px] z-50 w-[210px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1">
            <button class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" @click="openProjectInfo('basic')">项目信息</button>
            <button class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" @click="duplicateProject">复制项目</button>
          </div>
        </div>
      </template>

      <!-- 搜索 -->
      <div class="relative">
        <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-300 flex items-center justify-center" title="搜索" @click="togglePanel('search')"><Search class="w-[18px] h-[18px]" /></button>
        <!-- 搜索面板 约 260×770（按第二轮普查：13 个页签带计数，横向滚动 + Next） -->
        <div v-if="panel === 'search'" class="absolute right-0 top-[40px] z-50 w-[260px] h-[min(770px,calc(100vh-60px))] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg flex flex-col overflow-hidden">
          <div class="p-3">
            <input v-model="searchText" class="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-[13px] outline-none placeholder:text-zinc-500" placeholder="搜索节点…" />
          </div>
          <div class="flex items-center gap-1 px-3 pb-2 text-xs">
            <div ref="searchTabsRef" class="flex gap-1 overflow-x-auto whitespace-nowrap" style="scrollbar-width: none">
              <button v-for="t in searchTabs" :key="t.key" class="shrink-0 px-2.5 py-1 rounded-full" :class="searchTab === t.key ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="searchTab = t.key">{{ t.label }}<span v-if="t.showCount"> {{ t.count }}</span></button>
            </div>
            <button class="shrink-0 w-6 h-6 rounded-full bg-white/5 text-zinc-300 hover:bg-white/10 flex items-center justify-center" title="Next" @click="scrollSearchTabs"><ChevronRight class="h-3.5 w-3.5" /></button>
          </div>
          <div class="flex-1 overflow-y-auto px-1.5 pb-2">
            <p v-if="searchLoading" class="text-xs text-zinc-500 px-2 py-3">Searching canvas…</p>
            <template v-else>
              <button v-for="(n, i) in filteredSearchNodes" :key="n.id" class="w-full flex items-center gap-2 px-2 py-2.5 rounded-lg hover:bg-white/5 text-left" @click="locateNode(n)">
                <span class="text-xs text-zinc-500 w-6">{{ i + 1 }}</span>
                <span class="flex-1 truncate text-[13px]">{{ nodeLabel(n) }}</span>
              </button>
              <p v-if="filteredSearchNodes.length === 0" class="text-xs text-zinc-500 px-2 py-3">未找到匹配节点</p>
            </template>
          </div>
        </div>
      </div>
      <!-- 生成历史 -->
      <div class="relative">
        <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-300 flex items-center justify-center" title="生成历史" @click="togglePanel('history')"><Clock class="w-[18px] h-[18px]" /></button>
        <!-- 生成历史面板：右侧约 320px（按第二轮普查） -->
        <div v-if="panel === 'history'" class="absolute right-0 top-[40px] z-50 w-[320px] h-[200px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg flex flex-col overflow-hidden">
          <div class="flex items-center px-4 pt-3 pb-2">
            <p class="text-[15px] font-medium text-white flex-1">生成历史</p>
            <button class="text-[13px] text-[#3b82f6] hover:underline" @click="openProjectInfo('cost')">积分明细 ›</button>
          </div>
          <div class="flex items-center gap-1 px-3 text-xs">
            <button v-for="t in ['全部', '图片', '视频', '音频', '3D模型']" :key="t" class="px-2.5 py-1 rounded-full" :class="historyTab === t ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="historyTab = t">{{ t }}</button>
          </div>
          <div class="flex-1 flex items-center justify-center text-[13px] text-zinc-500">暂无生成历史</div>
        </div>
      </div>

      <!-- 积分超市 / 开通会员：对话面板打开时变为两个小图标 -->
      <template v-if="!chatOpen">
        <button class="px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-[13px] text-zinc-300" @click="ui.showPoints = true">积分超市</button>
        <button class="px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-[13px] text-zinc-300" @click="ui.showMembership = true">开通会员</button>
      </template>
      <template v-else>
        <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-300 flex items-center justify-center" title="积分超市" @click="ui.showPoints = true"><Gem class="w-[18px] h-[18px]" /></button>
        <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-300 flex items-center justify-center" title="开通会员" @click="ui.showMembership = true"><Crown class="w-[18px] h-[18px]" /></button>
      </template>
      <span class="text-[13px] text-zinc-200 px-1">◆{{ user.user.credits }}</span>
      <button class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium text-white" :style="{ background: user.user.avatarColor }" title="头像" @click="ui.showToast('个人中心')">{{ user.user.name.slice(0, 1) }}</button>
    </header>

    <!-- ============ 画布区 ============ -->
    <div ref="canvasWrapRef" class="flex-1 relative min-h-0" @dblclick="onCanvasDblClick" @click="onWrapClick" @contextmenu.prevent="onNodeContextMenu">
      <VueFlow v-model:nodes="nodes" :edges="styledEdges" :node-types="nodeTypes" :edge-types="edgeTypes"
        :min-zoom="0.1" :max-zoom="2.5" :default-zoom="1" :fit-view-on-init="false"
        :delete-key-code="null" :nodes-draggable="!panMode" class="absolute inset-0 bg-[#0a0a0a]" :class="panMode ? 'cursor-grab active:cursor-grabbing' : ''"
        :connection-line-type="ConnectionLineType.Straight" :connection-line-style="{ stroke: '#3b82f6', strokeWidth: 1.5 }"
        @node-click="onNodeClick" @pane-click="onPaneClick" @connect="onConnect" @connect-start="onConnectStart" @connect-end="onConnectEnd" @update:edges="onEdgesUpdate"
        @nodes-change="onChanged" @edges-change="onChanged">
        <Background variant="dots" :gap="24" :size="1.5" pattern-color="#3a3a3a" />
        <!-- 小地图：在左下角缩放控件组上方打开（位置见底部 style），节点小方块、黄色便签、连线可见；内拖可平移主画布 -->
        <MiniMap v-if="showMinimap" pannable zoomable position="bottom-left" :width="200" :height="140" :node-color="minimapNodeColor" class="!bg-[#161a24]" />
      </VueFlow>
      <!-- 连线渐变定义：选中态边 stroke 用 url(#edge-gradient) -->
      <svg width="0" height="0" class="absolute"><defs>
        <linearGradient id="edge-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#3b82f6" /><stop offset="1" stop-color="#22d3ee" />
        </linearGradient>
      </defs></svg>

      <!-- 空画布：彩色渐变点阵 + 中央文案 -->
      <div v-if="nodes.length === 0" class="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        <div class="absolute w-[470px] h-[500px] left-[730px] top-[230px] rounded-full" :style="gradientDotsStyle" />
        <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <p class="text-white text-[20px]">双击画布</p>
          <p class="text-zinc-500 text-[15px] mt-1.5">创建节点</p>
        </div>
      </div>

      <!-- 左侧竖工具条：收起 48px，悬停展开 145px（直接出现，无过渡） -->
      <div class="absolute left-3 top-3 z-30 rounded-xl bg-[#1e1e1e] border border-white/10 py-1.5"
        :class="toolbarHover ? 'w-[145px]' : 'w-12'" @mouseenter="toolbarHover = true" @mouseleave="toolbarHover = false; toolboxOpen = false">
        <button v-for="t in toolList" :key="t.key" class="w-full h-[42px] flex items-center gap-2.5 px-3 text-zinc-200 hover:bg-white/5" @click="onToolClick(t)">
          <component :is="t.icon" class="w-5 h-5 shrink-0" />
          <span v-if="toolbarHover" class="text-[13px] whitespace-nowrap flex-1 text-left">{{ t.label }}</span>
          <span v-if="t.beta && toolbarHover" class="text-[11px] text-zinc-500">Beta</span>
        </button>
      </div>
      <!-- 导演工具箱飞出菜单 约 225×200 -->
      <div v-if="toolboxOpen" class="absolute left-[165px] top-[330px] z-40 w-[225px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1.5">
        <p class="px-3 py-1.5 text-xs text-zinc-500">导演工具箱</p>
        <button v-for="x in ['相机', '配色', '风格', '运镜']" :key="x" class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" @click="openToolboxItem(x)">{{ x }}</button>
      </div>

      <!-- 资产管理侧栏 310px（按 2026-12-10 画布第二轮按钮普查实测） -->
      <div v-if="panel === 'assets'" class="absolute left-0 top-0 bottom-0 z-30 bg-[#111111] border-r border-white/10 flex flex-col" :class="pickMode ? 'w-[360px]' : 'w-[310px]'">
        <div class="flex items-center gap-2 px-3 pt-3">
          <button v-for="t in ['画布资产', '全部资产']" :key="t" class="px-2.5 py-1 rounded-full text-xs" :class="assetTab === t ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="assetTab = t; assetFilterOpen = false; assetLayoutOpen = false; allAssetFilterOpen = false">{{ t }}</button>
          <span class="flex-1" />
          <button class="text-zinc-400 hover:text-white" @click="panel = null"><X class="h-4 w-4" /></button>
        </div>
        <!-- 引用搜索模式：只读搜索框 + Close search，多选/布局隐藏 -->
        <template v-if="assetRefNodeId">
          <div class="px-3 pt-2.5">
            <input readonly value="查看引用该节点的资产" class="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-[13px] outline-none text-zinc-300" />
          </div>
          <div class="flex gap-1.5 px-3 py-2.5 text-xs">
            <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300" @click="exitRefSearch">Close search</button>
          </div>
          <div class="flex-1 overflow-y-auto px-3 pb-3 grid grid-cols-2 gap-2 content-start">
            <div v-for="n in refNodes" :key="n.id" class="rounded-lg bg-[#1e1e1e] border border-white/5 p-3 relative">
              <p class="text-[13px] truncate">{{ nodeLabel(n) }}</p>
              <p class="text-[11px] text-zinc-500 mt-0.5">{{ kindLabel(String(n.data.type)) }}</p>
            </div>
            <p v-if="refNodes.length === 0" class="col-span-2 text-xs text-zinc-500 py-4 text-center">未找到匹配节点</p>
          </div>
        </template>

        <!-- ======== 画布资产页 ======== -->
        <template v-else-if="assetTab === '画布资产'">
          <div class="px-3 pt-2.5">
            <input v-model="assetSearch" class="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-[13px] outline-none placeholder:text-zinc-500" placeholder="搜索节点…" />
          </div>
          <div class="relative flex gap-1.5 px-3 py-2.5 text-xs">
            <button v-if="!assetSearchMode" class="px-2.5 py-1 rounded-full" :class="assetMulti ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="assetMulti = !assetMulti; assetSelected = []">多选</button>
            <button class="px-2.5 py-1 rounded-full" :class="assetFilterOpen ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="assetFilterOpen = !assetFilterOpen; assetLayoutOpen = false">筛选</button>
            <button v-if="!assetSearchMode" class="px-2.5 py-1 rounded-full" :class="assetLayoutOpen ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="assetLayoutOpen = !assetLayoutOpen; assetFilterOpen = false">布局</button>
            <!-- 筛选弹窗：节点类型 9 复选框 + 标签类型 5 色 -->
            <div v-if="assetFilterOpen" class="absolute left-3 top-[42px] z-40 w-[270px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg p-3 text-[13px]">
              <p class="text-xs text-zinc-500 mb-2">节点类型</p>
              <div class="space-y-1">
                <label v-for="f in assetFilterTypes" :key="f.key" class="flex cursor-pointer items-center gap-2 rounded px-1 py-1.5 hover:bg-white/5">
                  <input v-model="assetTypeSel" type="checkbox" :value="f.key" class="h-4 w-4 accent-white" />
                  <span class="flex-1 text-zinc-200">{{ f.label }}</span><span class="text-xs text-zinc-500">{{ f.count }}</span>
                </label>
              </div>
              <p class="text-xs text-zinc-500 mt-3 mb-2">标签类型</p>
              <div class="flex flex-wrap gap-2">
                <button v-for="tag in ASSET_TAGS" :key="tag.name" class="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px]" :class="assetTagSel.includes(tag.name) ? 'border-white bg-white/10 text-white' : 'border-white/10 bg-white/5 text-zinc-300'" @click="toggleAssetTag(tag.name)">
                  <span class="h-2.5 w-2.5 rounded-full" :style="{ background: tag.color }" />{{ tag.name }}
                </button>
              </div>
              <button class="mt-3 w-full rounded-lg bg-white/5 py-2 text-[13px] text-zinc-300 hover:bg-white/10" @click="assetTypeSel = []; assetTagSel = []">清空筛选</button>
            </div>
            <!-- 布局菜单 -->
            <div v-if="assetLayoutOpen" class="absolute left-3 top-[42px] z-40 w-[220px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1.5 text-[13px]">
              <button class="w-full text-left px-3 py-2.5 hover:bg-white/5" @click="assetLayout = 'list'; assetLayoutOpen = false">列表视图<span v-if="assetLayout === 'list'"> ✓</span></button>
              <button class="w-full text-left px-3 py-2.5 hover:bg-white/5" @click="assetLayout = 'grid'; assetLayoutOpen = false">宫格视图<span v-if="assetLayout === 'grid'"> ✓</span></button>
              <div class="border-t border-white/10 my-1" />
              <button class="w-full text-left px-3 py-2.5 hover:bg-white/5" @click="assetLayoutOpen = false; ui.showToast('已展开全部编组')">展开全部编组</button>
              <button class="w-full text-left px-3 py-2.5 hover:bg-white/5" @click="assetLayoutOpen = false; ui.showToast('已收起全部编组')">收起全部编组</button>
            </div>
          </div>
          <!-- 多选工具条 -->
          <div v-if="assetMulti" class="flex items-center gap-1.5 px-3 pb-2.5 text-xs">
            <span class="text-zinc-300">已选{{ assetSelected.length }}项</span>
            <span class="flex-1" />
            <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300 hover:bg-white/10" @click="ui.showToast('添加到…')">添加到…</button>
            <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-500" disabled title="下载">下载</button>
            <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-500" disabled title="此功能暂不可用，请稍后重试。">删除</button>
          </div>
          <div class="flex-1 overflow-y-auto px-3 pb-3 content-start" :class="effectiveAssetLayout === 'grid' ? 'grid grid-cols-4 gap-2' : 'space-y-1.5'">
            <div v-for="n in filteredAssetNodes" :key="n.id" class="group relative rounded-lg bg-[#1e1e1e] border border-white/5 hover:border-white/20 cursor-pointer" :class="[(effectiveAssetLayout === 'grid' ? 'aspect-square flex flex-col items-center justify-center gap-1 p-1' : 'flex flex-nowrap items-center gap-2 px-2.5 py-2'), pickMode ? 'opacity-50 cursor-not-allowed' : '']" @click="pickMode ? undefined : (assetMulti ? toggleAssetSelect(n.id) : locateNode(n))">
              <input v-if="assetMulti && !pickMode" type="checkbox" :checked="assetSelected.includes(n.id)" class="absolute left-1.5 top-1.5 h-3.5 w-3.5 accent-white" @click.stop="toggleAssetSelect(n.id)" />
              <component :is="assetKindIcon(String(n.data.type))" class="h-5 w-5 shrink-0 text-zinc-400" />
              <p class="text-[12px] truncate whitespace-nowrap text-zinc-200" :class="effectiveAssetLayout === 'grid' ? 'max-w-full text-center' : 'flex-1 min-w-0'">{{ nodeLabel(n) }}</p>
              <p v-if="effectiveAssetLayout === 'list' && !pickMode" class="shrink-0 text-[11px] text-zinc-500">{{ kindLabel(String(n.data.type)) }}</p>
              <!-- 拾取模式：各项置灰并注明原因（原始节点“无法引用原始节点”，其余“暂不支持此类型”） -->
              <p v-if="pickMode" class="shrink-0 whitespace-nowrap text-[11px] text-zinc-500">{{ pickReason(n) }}</p>
              <button v-if="!pickMode" class="absolute right-1 top-1 hidden rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-zinc-200 group-hover:block" @click.stop="assetOpMenu = assetOpMenu === n.id ? null : n.id">操作</button>
              <div v-if="assetOpMenu === n.id" class="absolute right-1 top-7 z-40 w-[140px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1 text-left">
                <button class="block w-full px-3 py-2 text-left text-[13px] hover:bg-white/5" @click.stop="assetOpMenu = null; locateNode(n)">定位节点</button>
                <button class="block w-full px-3 py-2 text-left text-[13px] hover:bg-white/5" @click.stop="assetOpMenu = null; duplicateAssetNode(n)">复制副本</button>
                <button class="block w-full px-3 py-2 text-left text-[13px] text-red-400 hover:bg-white/5" @click.stop="assetOpMenu = null; deleteAssetNode(n)">删除</button>
              </div>
            </div>
            <p v-if="filteredAssetNodes.length === 0" class="text-xs text-zinc-500 py-4 text-center" :class="effectiveAssetLayout === 'grid' ? 'col-span-4' : ''">没有匹配的资产</p>
          </div>
        </template>

        <!-- ======== 全部资产页 ======== -->
        <template v-else>
          <div class="flex items-center gap-2 px-3 pt-2.5">
            <div class="relative">
              <button class="flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-2.5 py-2 text-[13px] text-zinc-200" @click="allAssetTypeOpen = !allAssetTypeOpen">{{ allAssetType }} <ChevronDown class="h-3.5 w-3.5 text-zinc-400" /></button>
              <div v-if="allAssetTypeOpen" class="absolute left-0 top-[38px] z-40 w-[140px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1">
                <button v-for="t in ['图片', '视频', '音频', '文档', '主体', '画布']" :key="t" class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" :class="allAssetType === t ? 'text-white' : 'text-zinc-300'" @click="allAssetType = t; allAssetTypeOpen = false">{{ t }}<span v-if="allAssetType === t"> ✓</span></button>
              </div>
            </div>
            <div class="relative flex-1">
              <input v-model="allAssetSearch" class="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-[13px] outline-none placeholder:text-zinc-500" placeholder="搜索资产…" />
            </div>
            <button class="shrink-0 rounded-lg bg-white/5 border border-white/10 px-2.5 py-2 text-[13px] text-zinc-300" @click="allAssetFilterOpen = !allAssetFilterOpen; allAssetTypeOpen = false">筛选</button>
          </div>
          <!-- 全部资产筛选弹窗：日期 / 收藏 / 分辨率 / 比例 -->
          <div v-if="allAssetFilterOpen" class="relative z-40 mx-3 mt-2 rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg p-3 text-[13px]">
            <p class="text-xs text-zinc-500 mb-2">日期</p>
            <div class="flex flex-wrap gap-1.5">
              <button v-for="d in ['全部', '最近一周', '最近一个月', '最近三个月']" :key="d" class="rounded-full px-2.5 py-1 text-[12px]" :class="allAssetDate === d ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="allAssetDate = d">{{ d }}</button>
            </div>
            <label class="mt-3 flex cursor-pointer items-center gap-2 text-zinc-200"><input v-model="allAssetFav" type="checkbox" class="h-4 w-4 accent-white" />收藏</label>
            <p class="text-xs text-zinc-500 mt-3 mb-2">分辨率</p>
            <div class="flex flex-wrap gap-1.5">
              <button v-for="r in ['全部', '1K', '2K', '4K', '8K']" :key="r" class="rounded-full px-2.5 py-1 text-[12px]" :class="allAssetRes === r ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="allAssetRes = r">{{ r }}</button>
            </div>
            <p class="text-xs text-zinc-500 mt-3 mb-2">比例</p>
            <div class="flex flex-wrap gap-1.5">
              <button v-for="r in ['全部', '21:9', '16:9', '3:2', '4:3', '1:1', '3:4', '2:3', '9:16']" :key="r" class="rounded-full px-2.5 py-1 text-[12px]" :class="allAssetRatio === r ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="allAssetRatio = r">{{ r }}</button>
            </div>
          </div>
          <div class="flex items-center gap-1.5 px-3 py-2.5 text-xs">
            <button class="px-2.5 py-1 rounded-full" :class="allAssetMulti ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="allAssetMulti = !allAssetMulti; allAssetSelected = []">多选</button>
            <span v-if="allAssetMulti" class="text-zinc-300">已选{{ allAssetSelected.length }}项</span>
            <span class="flex-1" />
            <template v-if="allAssetMulti">
              <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300" @click="ui.showToast('添加到…')">添加到…</button>
              <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-500" disabled title="下载">下载</button>
              <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300" @click="allAssetMulti = false; allAssetSelected = []">取消选择</button>
            </template>
          </div>
          <div class="flex-1 overflow-y-auto px-3 pb-3 grid grid-cols-4 gap-2 content-start">
            <div v-for="a in filteredAllAssets" :key="a.id" class="group relative aspect-square rounded-lg bg-[#1e1e1e] border border-white/5 hover:border-white/20 cursor-pointer overflow-hidden" @click="allAssetMulti ? toggleAllAssetSelect(a.id) : addAllAsset(a)">
              <input v-if="allAssetMulti" type="checkbox" :checked="allAssetSelected.includes(a.id)" class="absolute left-1.5 top-1.5 z-10 h-3.5 w-3.5 accent-white" @click.stop="toggleAllAssetSelect(a.id)" />
              <div class="flex h-full flex-col items-center justify-center gap-1 p-1">
                <component :is="assetKindIcon(a.kind)" class="h-5 w-5 text-zinc-400" />
                <p class="w-full truncate text-center text-[11px] text-zinc-200">{{ a.name }}</p>
                <p class="text-[10px] text-zinc-500">{{ a.date }}</p>
              </div>
              <button class="absolute right-1 top-1 hidden h-5 w-5 items-center justify-center rounded-full bg-white text-black group-hover:flex" title="添加到画布" @click.stop="addAllAsset(a)">＋</button>
            </div>
            <p v-if="filteredAllAssets.length === 0" class="col-span-4 text-xs text-zinc-500 py-4 text-center">没有匹配的资产</p>
          </div>
        </template>
      </div>

      <!-- 左下角缩放控件组（4 个按钮：选择工具/小地图/显示连线/百分比） -->
      <div class="absolute left-4 bottom-4 z-20 flex items-center gap-1">
        <!-- 选择工具 / 抓手工具：点后变手形按下态（平移模式），再点恢复“选择工具” -->
        <button class="h-9 px-2.5 rounded-lg bg-[#1e1e1e] border border-white/10 hover:bg-white/10 flex items-center gap-1.5 text-xs" :class="panMode ? 'bg-white/15 text-white' : 'text-zinc-300'" :title="panMode ? '抓手工具' : '选择工具'" @click="panMode = !panMode">
          <Hand v-if="panMode" class="w-4 h-4" /><MousePointer2 v-else class="w-4 h-4" />{{ panMode ? '抓手' : '选择' }}
        </button>
        <button class="h-9 w-9 rounded-lg bg-[#1e1e1e] border border-white/10 flex items-center justify-center hover:bg-white/10" :class="showMinimap ? 'bg-white/15 text-white' : 'text-zinc-400'" title="小地图" @click="showMinimap = !showMinimap"><MapIcon class="w-4 h-4" /></button>
        <button class="h-9 w-9 rounded-lg bg-[#1e1e1e] border border-white/10 flex items-center justify-center hover:bg-white/10" :class="showEdges ? 'bg-white/15 text-white' : 'text-zinc-500'" title="显示连线" @click="toggleEdges"><Link2 class="w-4 h-4" /></button>
        <div class="relative">
          <!-- 百分比本身是可编辑输入框：输入数字 + 回车即设置缩放，非法值忽略；点开菜单后小地图面板自动关闭 -->
          <input ref="zoomInputRef" v-model="zoomInputText" class="h-9 w-[64px] rounded-lg bg-[#1e1e1e] border border-white/10 text-xs text-zinc-200 text-center outline-none hover:bg-white/10 focus:border-white/30" title="Set zoom percentage" aria-label="Set zoom percentage" @click.stop="toggleZoomMenu" @keydown.enter="commitZoomInput" @blur="syncZoomInput" />
          <!-- 缩放菜单 7 项：点开后保持打开可连续点，每点一项立即生效（无缩放过渡动画） -->
          <div v-if="zoomMenuOpen" class="absolute left-0 bottom-[44px] w-[215px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1.5 text-[13px]">
            <button class="w-full flex justify-between px-3 py-2.5 hover:bg-white/5" @click="doZoom('in')"><span>放大视图</span><span class="text-zinc-500 text-xs">Ctrl++</span></button>
            <button class="w-full flex justify-between px-3 py-2.5 hover:bg-white/5" @click="doZoom('out')"><span>缩小视图</span><span class="text-zinc-500 text-xs">Ctrl+-</span></button>
            <button class="w-full flex justify-between px-3 py-2.5 hover:bg-white/5" @click="doZoom('fit')"><span>适配画布</span><span class="text-zinc-500 text-xs">Shift+1</span></button>
            <button class="w-full flex items-center justify-between gap-2 px-3 py-2.5 hover:bg-white/5 disabled:opacity-45" :disabled="selectedCount === 0" @click="doZoom('fitSelected')">
              <span>缩放至选中项</span>
              <span v-if="selectedCount === 0" class="text-zinc-500 text-[11px] text-right">请先选择至少一个画布元素</span>
              <span v-else class="text-zinc-500 text-xs">Shift+2</span>
            </button>
            <button class="w-full flex justify-between px-3 py-2.5 hover:bg-white/5" @click="doZoom('50')"><span>缩放至50%</span><span class="text-zinc-500 text-xs" /></button>
            <button class="w-full flex justify-between px-3 py-2.5 hover:bg-white/5" @click="doZoom('100')"><span>缩放至100%</span><span class="text-zinc-500 text-xs">Ctrl+1</span></button>
            <button class="w-full flex justify-between px-3 py-2.5 hover:bg-white/5" @click="doZoom('200')"><span>缩放至200%</span><span class="text-zinc-500 text-xs" /></button>
          </div>
        </div>
      </div>

      <!-- 拾取模式：顶部蓝条 + 底部提示（图层编辑/文本添加参考共用，见 PickModeBar） -->
      <PickModeBar v-if="pickMode" @exit="exitPickMode" />

      <!-- 右下角“与 AI 对话” -->
      <button v-if="!chatOpen" class="absolute right-4 bottom-4 z-20 w-[135px] h-10 rounded-full bg-[#2a2a2a] border border-white/10 hover:bg-white/15 flex items-center justify-center gap-1.5 text-[13px]" @click="chatOpen = true">
        <Sparkles class="w-4 h-4 text-[#3b82f6]" />与 AI 对话
      </button>

      <!-- ============ 底部参数面板（选中节点时浮动出现；左侧 272px 侧栏已删） ============ -->
      <div v-if="selectedNode && bottomPanelKind" class="absolute left-1/2 -translate-x-1/2 bottom-4 z-20 w-[680px] max-w-[92%] max-h-[46%] overflow-y-auto rounded-2xl border border-white/10 bg-[#191919] shadow-lg">
        <!-- 文本节点：底部面板分折叠态 / 展开态（官方原样） -->
        <template v-if="bottomPanelKind === 'text'">
          <div class="p-4" data-testid="text-panel">
            <!-- 折叠态：Generate text 行 -->
            <template v-if="!textPanelExpanded">
              <div class="flex items-center gap-2">
                <span class="text-[13px] font-medium text-zinc-200">Generate text</span>
                <span class="flex-1" />
                <button class="px-2.5 py-1 rounded-full bg-white/5 text-xs text-zinc-500" disabled title="复制提示词">复制提示词</button>
                <button class="px-2.5 py-1 rounded-full bg-white/5 text-xs text-zinc-300 hover:bg-white/10" data-testid="text-expand-btn" @click="textPanelExpanded = true">展开文本生成器</button>
              </div>
              <div class="flex items-center gap-2 mt-3 text-[13px]">
                <span class="text-zinc-400">参考内容</span>
                <span v-for="r in textRefs" :key="r" class="flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-xs text-zinc-200">{{ r }}<button class="text-zinc-400 hover:text-white" @click="removeTextRef(r)"><X class="h-3 w-3" /></button></span>
                <div class="relative">
                  <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300 hover:bg-white/10" data-testid="text-add-ref" @click="textRefOpen = !textRefOpen">添加参考</button>
                  <div v-if="textRefOpen" class="absolute left-0 top-[30px] w-44 rounded-xl border border-white/10 bg-[#1e1e1e] py-1 z-30" data-testid="text-ref-menu">
                    <button class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" data-testid="text-ref-upload" @click="textRefPick('upload')">上传参考内容</button>
                    <button class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" data-testid="text-ref-asset" @click="textRefPick('asset')">从资产库添加</button>
                    <button class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" data-testid="text-ref-canvas" @click="textRefPick('canvas')">从画布选择</button>
                  </div>
                </div>
              </div>
              <textarea v-model="textPrompt" rows="2" class="w-full mt-2.5 rounded-xl bg-white/5 border border-white/10 p-3 text-[14px] outline-none resize-none placeholder:text-zinc-500" placeholder="输入提示词…" />
              <div class="flex items-center gap-2 mt-2">
                <div class="relative">
                  <button class="px-2.5 py-1 rounded-full bg-white/5 text-xs text-[#3b82f6]" @click="toggleDrop('textModel')">Doubao 2.0 Lite <ChevronDown class="ml-1 inline h-3.5 w-3.5" /></button>
                  <div v-if="openDrop === 'textModel'" class="absolute left-0 bottom-[30px] w-44 rounded-xl border border-white/10 bg-[#1e1e1e] py-1 text-[13px]">
                    <button class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5 bg-[#2a2a2a] text-white" @click="textModel = 'Doubao 2.0 Lite'; openDrop = null">Doubao 2.0 Lite <Check class="ml-1 inline h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <span class="flex-1" />
                <button class="px-5 py-2 rounded-full bg-white text-black text-[13px] disabled:opacity-40" :disabled="!textPrompt.trim()" title="输入要生成的有效提示词" @click="sendTextNode">生成</button>
              </div>
              <p v-if="!textPrompt.trim()" class="text-xs text-zinc-500 mt-2">输入要生成的有效提示词</p>
            </template>
            <!-- 展开态：大编辑器 -->
            <template v-else>
              <div class="flex items-center gap-2">
                <span class="text-[13px] font-medium text-zinc-200">文本生成器</span>
                <span class="flex-1" />
                <button class="px-2.5 py-1 rounded-full bg-white/5 text-xs text-zinc-300 hover:bg-white/10" data-testid="text-collapse-btn" @click="textPanelExpanded = false">收起文本生成器</button>
              </div>
              <textarea v-model="textPrompt" rows="6" class="w-full mt-3 rounded-xl bg-white/5 border border-white/10 p-3 text-[14px] outline-none resize-none placeholder:text-zinc-500" placeholder="描述你想写什么。添加文字、图像、视频、音频或 Markdown 文件作为参考。" />
              <div class="flex items-center gap-2 mt-2">
                <div class="relative">
                  <button class="px-2.5 py-1 rounded-full bg-white/5 text-xs text-[#3b82f6]" @click="toggleDrop('textModel')">Doubao 2.0 Lite <ChevronDown class="ml-1 inline h-3.5 w-3.5" /></button>
                  <div v-if="openDrop === 'textModel'" class="absolute left-0 bottom-[30px] w-44 rounded-xl border border-white/10 bg-[#1e1e1e] py-1 text-[13px]">
                    <button class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5 bg-[#2a2a2a] text-white" @click="textModel = 'Doubao 2.0 Lite'; openDrop = null">Doubao 2.0 Lite <Check class="ml-1 inline h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <span class="flex-1" />
                <button class="w-9 h-9 rounded-full text-base leading-none" :class="textPrompt.trim() ? 'bg-white text-black' : 'bg-[#262626] text-white/70'" :disabled="!textPrompt.trim()" title="发送" @click="sendTextNode"><ArrowUp class="h-4 w-4" :stroke-width="2" /></button>
              </div>
            </template>
          </div>
        </template>

        <!-- 图片节点 -->
        <template v-else-if="bottomPanelKind === 'image'">
          <div class="p-3">
            <div class="flex items-center gap-1.5 text-[13px]">
              <button v-for="t in ['相机', '配色', '风格']" :key="t" class="px-2.5 py-1 rounded-full hover:bg-white/5" :class="imgTab === t ? 'bg-white/10 text-white' : 'text-zinc-300'" @click="openImgTab(t)">{{ t }}</button>
              <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300" @click="pickFile"><Plus class="mr-1 inline h-3.5 w-3.5" :stroke-width="2" />参考</button>
            </div>
            <!-- 连线后：参考资料行 -->
            <div v-if="imageRefSource" class="flex items-center gap-2 mt-2.5 rounded-lg bg-white/5 px-3 py-2 text-[13px]">
              <span class="text-zinc-400">参考资料：</span>
              <span class="text-zinc-200">{{ imageRefSource.label }}</span>
              <span class="text-[11px] px-1.5 py-0.5 rounded bg-white/10 text-zinc-400">Disabled</span>
              <span class="text-zinc-500">空文本节点</span>
              <span class="flex-1" />
              <button class="text-zinc-400 hover:text-white text-xs" @click="removeImageRef">Remove</button>
            </div>
            <div class="flex items-start gap-2 mt-2.5">
              <button class="shrink-0 w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-lg text-zinc-300" title="上传参考" @click="pickFile"><Plus class="h-4 w-4" :stroke-width="2" /></button>
              <textarea v-model="imagePrompt" rows="2" class="flex-1 bg-transparent outline-none resize-none text-[14px] placeholder:text-zinc-500" placeholder="上传参考图、输入文字或 @ 主体，描述你想生成的图片" />
            </div>
            <div class="flex items-center gap-2 mt-2">
              <div class="relative">
                <button class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300" @click="toggleDrop('imgModel')">{{ imageModel }} <ChevronDown class="ml-1 inline h-3.5 w-3.5" /></button>
                <div v-if="openDrop === 'imgModel'" class="absolute left-0 bottom-[36px] w-[430px] max-h-[420px] overflow-y-auto rounded-2xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1 z-30">
                  <div class="p-2.5"><input v-model="modelSearch" class="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-[13px] outline-none placeholder:text-zinc-500" placeholder="搜索模型…" /></div>
                  <div class="flex items-center justify-between px-3 pb-1.5 text-xs text-zinc-500"><span>多选</span><span class="text-zinc-600">关</span></div>
                  <button v-for="m in filteredImageModels" :key="m" class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" :class="imageModel === m ? 'bg-[#2a2a2a] text-white' : 'text-zinc-300'" @click="imageModel = m; openDrop = null">{{ m }}<span v-if="imageModel === m"> <Check class="ml-1 inline h-3.5 w-3.5" /></span></button>
                </div>
              </div>
              <div class="relative">
                <button class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300" @click="toggleDrop('imgSize')">智能比例 · {{ imageRes }} · {{ imageCount }}张 <ChevronDown class="ml-1 inline h-3.5 w-3.5" /></button>
                <div v-if="openDrop === 'imgSize'" class="absolute left-0 bottom-[36px] w-[440px] rounded-2xl border border-white/10 bg-[#1e1e1e] shadow-lg p-4 z-30">
                  <p class="text-xs text-zinc-500 mb-2">比例</p>
                  <div class="flex flex-wrap gap-1.5">
                    <button v-for="r in IMAGE_RATIOS" :key="r" class="px-3 py-1.5 rounded-full text-[13px]" :class="imageRatio === r ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="imageRatio = r">{{ r }}</button>
                  </div>
                  <p class="text-xs text-zinc-500 mt-3 mb-2">分辨率</p>
                  <div class="flex gap-1.5">
                    <button v-for="r in ['2K', '4K']" :key="r" class="px-3 py-1.5 rounded-full text-[13px]" :class="imageRes === r ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="imageRes = r">{{ r }}</button>
                  </div>
                  <p class="text-xs text-zinc-500 mt-3 mb-2">数量</p>
                  <div class="flex gap-1.5">
                    <button v-for="n in 8" :key="n" class="w-9 h-9 rounded-lg text-[13px]" :class="imageCount === n ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="imageCount = n">{{ n }}</button>
                  </div>
                </div>
              </div>
              <button class="w-7 h-7 rounded-full bg-white/5 text-[13px] text-zinc-200 hover:bg-white/10" title="@" @click="ui.showToast('@ 添加主体')">@</button>
              <span class="flex-1" />
              <span class="text-[13px] text-zinc-300">◆3/张</span>
              <button class="ml-1 w-9 h-9 rounded-full text-base leading-none" :class="imagePrompt.trim() ? 'bg-white text-black' : 'bg-[#262626] text-white/70'" :disabled="!imagePrompt.trim()" title="生成" @click="sendImageNode"><ArrowUp class="h-4 w-4" :stroke-width="2" /></button>
            </div>
          </div>
        </template>

        <!-- 视频节点 -->
        <template v-else-if="bottomPanelKind === 'video'">
          <div class="p-3">
            <div class="flex items-center gap-1.5 text-[13px]">
              <button v-for="t in ['配色', '风格', '运镜']" :key="t" class="px-2.5 py-1 rounded-full hover:bg-white/5" :class="vidTab === t ? 'bg-white/10 text-white' : 'text-zinc-300'" @click="openVidTab(t)">{{ t }}</button>
              <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300" @click="pickFile">添加 <Plus class="ml-1 inline h-3.5 w-3.5" :stroke-width="2" /></button>
            </div>
            <div class="flex items-start gap-2 mt-2.5">
              <button class="shrink-0 w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-lg text-zinc-300" title="上传参考" @click="pickFile"><Plus class="h-4 w-4" :stroke-width="2" /></button>
              <textarea v-model="videoPrompt" rows="2" class="flex-1 bg-transparent outline-none resize-none text-[14px] placeholder:text-zinc-500" placeholder="上传参考图、输入文字或 @ 主体，描述你想生成的视频" />
            </div>
            <div class="flex items-center gap-2 mt-2 flex-wrap">
              <div class="relative">
                <button class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300" @click="toggleDrop('vidModel')">即梦 {{ videoModel }} <ChevronDown class="ml-1 inline h-3.5 w-3.5" /></button>
                <div v-if="openDrop === 'vidModel'" class="absolute left-0 bottom-[36px] w-[430px] max-h-[500px] overflow-y-auto rounded-2xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1 z-30">
                  <button v-for="m in VIDEO_MODELS" :key="m.name" class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5 disabled:opacity-40" :class="videoModel === m.name ? 'bg-[#2a2a2a] text-white' : 'text-zinc-300'" :disabled="m.disabled" @click="pickVideoModel(m)">
                    {{ m.name }}<span v-if="videoModel === m.name"> <Check class="ml-1 inline h-3.5 w-3.5" /></span>
                    <span v-if="m.note" class="block text-[11px] text-zinc-500">{{ m.note }}</span>
                  </button>
                  <div class="border-t border-white/10 px-3 py-2.5 text-[12px] text-zinc-400">
                    <p>当前 24 / 原价 36 / 优惠 12 / 积分6.7折</p>
                    <button class="text-[#3b82f6] mt-1" @click="ui.showToast('显示折扣详情')">显示折扣详情</button>
                  </div>
                </div>
              </div>
              <div class="relative">
                <button class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300" @click="toggleDrop('vidSize')">{{ videoRatio }} {{ videoRes }} {{ videoCount }}个 <ChevronDown class="ml-1 inline h-3.5 w-3.5" /></button>
                <div v-if="openDrop === 'vidSize'" class="absolute left-0 bottom-[36px] w-[300px] rounded-2xl border border-white/10 bg-[#1e1e1e] shadow-lg p-4 z-30">
                  <p class="text-xs text-zinc-500 mb-2">比例</p>
                  <div class="flex flex-wrap gap-1.5">
                    <button v-for="r in ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16']" :key="r" class="px-3 py-1.5 rounded-full text-[13px]" :class="videoRatio === r ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="videoRatio = r">{{ r }}</button>
                  </div>
                  <p class="text-xs text-zinc-500 mt-3 mb-2">分辨率</p>
                  <div class="flex gap-1.5">
                    <button v-for="r in ['480P', '720P']" :key="r" class="px-3 py-1.5 rounded-full text-[13px]" :class="videoRes === r ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="videoRes = r">{{ r }}</button>
                  </div>
                  <p class="text-xs text-zinc-500 mt-3 mb-2">数量</p>
                  <div class="flex gap-1.5">
                    <button v-for="n in 4" :key="n" class="px-3 py-1.5 rounded-full text-[13px]" :class="videoCount === n ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="videoCount = n">{{ n }}个</button>
                  </div>
                </div>
              </div>
              <div class="relative">
                <button class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300" @click="toggleDrop('vidRef')">{{ videoRefMode }} <ChevronDown class="ml-1 inline h-3.5 w-3.5" /></button>
                <div v-if="openDrop === 'vidRef'" class="absolute left-0 bottom-[36px] w-44 rounded-xl border border-white/10 bg-[#1e1e1e] py-1 z-30">
                  <button v-for="r in ['全能参考', '首尾帧', '智能多帧']" :key="r" class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" :class="videoRefMode === r ? 'bg-[#2a2a2a] text-white' : ''" @click="videoRefMode = r; openDrop = null">{{ r }}<span v-if="videoRefMode === r"> <Check class="ml-1 inline h-3.5 w-3.5" /></span></button>
                </div>
              </div>
              <div class="relative">
                <button class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300" @click="toggleDrop('vidDur')">{{ videoDuration }}s <ChevronDown class="ml-1 inline h-3.5 w-3.5" /></button>
                <div v-if="openDrop === 'vidDur'" class="absolute left-0 bottom-[36px] w-[300px] rounded-2xl border border-white/10 bg-[#1e1e1e] shadow-lg p-4 z-30">
                  <div class="flex items-center justify-between text-[13px]"><span>选择视频生成时长</span><span class="flex items-center gap-1"><input v-model.number="videoDuration" type="number" min="0" max="15" class="w-16 rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-center outline-none" /> s</span></div>
                  <input v-model.number="videoDuration" type="range" min="0" max="15" step="1" class="w-full mt-3 accent-white" />
                  <div class="flex justify-between text-[11px] text-zinc-500"><span>0</span><span>5</span><span>10</span><span>15</span></div>
                </div>
              </div>
              <button class="w-7 h-7 rounded-full bg-white/5 text-[13px] text-zinc-200 hover:bg-white/10" title="@" @click="ui.showToast('@ 添加主体')">@</button>
              <span class="flex-1" />
              <span class="text-[13px]"><span class="text-white">◆24</span> <span class="text-zinc-500 line-through">36</span></span>
              <button class="ml-1 w-9 h-9 rounded-full text-base leading-none" :class="videoPrompt.trim() ? 'bg-white text-black' : 'bg-[#262626] text-white/70'" :disabled="!videoPrompt.trim()" title="生成" @click="sendVideoNode"><ArrowUp class="h-4 w-4" :stroke-width="2" /></button>
            </div>
          </div>
        </template>

        <!-- 音频节点：独立表单 -->
        <template v-else-if="bottomPanelKind === 'audio'">
          <div class="p-4">
            <div class="flex items-start justify-between gap-2">
              <label class="text-[13px] text-zinc-300">提示词</label>
              <div class="flex gap-2 text-xs">
                <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-500" disabled title="复制提示词">复制提示词</button>
                <button class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300 hover:bg-white/10" @click="ui.showToast('展开音频生成器')">展开音频生成器</button>
              </div>
            </div>
            <textarea v-model="audioPrompt" rows="3" class="w-full mt-2 rounded-xl bg-white/5 border border-white/10 p-3 text-[14px] outline-none resize-none placeholder:text-zinc-500" placeholder="请输入你想生成的说话内容" />
            <div class="flex items-center gap-2 mt-3 flex-wrap">
              <span class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300">创作类型 音频生成</span>
              <span class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300">选择模型 Seed TTS</span>
              <button class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300 hover:bg-white/10" @click="voiceOpen = true">音色 {{ audioVoice }} <ChevronDown class="ml-1 inline h-3.5 w-3.5" /></button>
              <span class="flex-1" />
              <span class="text-[13px] text-zinc-300">◆1</span>
              <button class="ml-1 px-5 py-2 rounded-full bg-white text-black text-[13px] disabled:opacity-40" :disabled="!audioPrompt.trim()" title="请输入提示词" @click="sendAudioNode">生成</button>
            </div>
            <p v-if="!audioPrompt.trim()" class="text-xs text-zinc-500 mt-2">请输入提示词</p>
          </div>
        </template>

        <!-- 3D 节点：底部表单 -->
        <template v-else-if="bottomPanelKind === 'model3d'">
          <div class="p-4">
            <p class="text-[13px] text-zinc-300">参考图</p>
            <div class="flex gap-2 mt-2">
              <button v-for="v in MODEL3D_VIEWS" :key="v" class="flex-1 h-[72px] rounded-xl border text-[12px] flex flex-col items-center justify-center gap-1" :class="model3dViews.includes(v) ? 'border-white/40 bg-white/5 text-zinc-200' : 'border-white/10 bg-white/5 text-zinc-500'" @click="toggleModel3dView(v)">
                {{ v }}<span v-if="v === '正视'" class="text-[11px] text-red-400">必填</span>
              </button>
            </div>
            <textarea rows="2" disabled class="w-full mt-3 rounded-xl bg-white/5 border border-white/10 p-3 text-[14px] outline-none resize-none placeholder:text-zinc-500" placeholder="提示词（图生3D 暂不支持文字提示词）" />
            <div class="flex items-center gap-2 mt-3 flex-wrap">
              <span class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300">Seed3D 3.0</span>
              <span class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300">中 · 标准</span>
              <span class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300">图生3D</span>
              <span class="px-2.5 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-300">glb</span>
              <span class="flex-1" />
              <span class="text-[13px]"><span class="text-white">◆50</span> <span class="text-zinc-500 line-through">84</span> <span class="text-[11px] text-[#3b82f6]">6折</span></span>
              <button class="ml-1 px-5 py-2 rounded-full bg-white text-black text-[13px] disabled:opacity-40" disabled title="仅支持图生3D生成，请先添加一张正视图作为参考。">生成</button>
            </div>
            <p class="text-xs text-zinc-500 mt-2">仅支持图生3D生成，请先添加一张正视图作为参考。</p>
          </div>
        </template>

        <!-- 导演台 / 图层编辑 / 便签：简化 Agent 输入框 -->
        <template v-else-if="bottomPanelKind === 'simple'">
          <div class="p-3 flex items-center gap-2">
            <button class="shrink-0 w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-lg text-zinc-300" title="添加" @click="pickFile"><Plus class="h-4 w-4" :stroke-width="2" /></button>
            <input v-model="simplePrompt" class="flex-1 bg-transparent outline-none text-[14px] placeholder:text-zinc-500" placeholder="描述你想创作的内容…" @keydown.enter="sendSimpleNode" />
            <button class="w-9 h-9 rounded-full text-base leading-none" :class="simplePrompt.trim() ? 'bg-white text-black' : 'bg-[#262626] text-white/70'" :disabled="!simplePrompt.trim()" title="发送" @click="sendSimpleNode"><ArrowUp class="h-4 w-4" :stroke-width="2" /></button>
          </div>
        </template>
      </div>

      <!-- ============ 右侧“与 AI 对话”面板（见 components/canvas/ChatPanel.vue） ============ -->
      <ChatPanel
        v-if="chatOpen"
        :nodes="nodes.map((n) => ({ id: n.id, label: nodeLabel(n), type: String(n.data.type) }))"
        :selected-node-label="selectedNode && !chatChipDismissed ? nodeLabel(selectedNode) : ''"
        @close="chatOpen = false"
        @pick-file="pickFile"
      />

      <!-- ============ 双击创建菜单 约 250×565 ============ -->
      <div v-if="dblMenu" class="absolute z-40 w-[250px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1.5" :style="{ left: dblMenu.x + 'px', top: dblMenu.y + 'px' }">
        <p class="px-3 py-1.5 text-[11px] text-zinc-500">新建节点</p>
        <div v-for="item in dblMenuItems" :key="item.key" class="relative" @mouseenter="item.key === 'toolbox' ? (dblToolboxHover = true) : (dblToolboxHover = false)">
          <button class="w-full h-10 flex items-center gap-2.5 px-3 text-[13px] hover:bg-white/5 text-left" @click="onDblMenuPick(item)">
            <component :is="item.icon" class="w-5 h-5 text-zinc-300" />
            <span class="flex-1">{{ item.label }}</span>
            <span v-if="item.key === 'toolbox'" class="text-[11px] px-1.5 py-0.5 rounded bg-[#3b82f6] text-white">New</span>
            <span v-if="item.key === 'toolbox'" class="text-zinc-500">＞</span>
          </button>
          <!-- 导演工具箱子菜单 约 195×165 -->
          <div v-if="item.key === 'toolbox' && dblToolboxHover" class="absolute left-full top-0 ml-1 w-[195px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1.5">
            <button v-for="x in ['相机', '配色', '风格', '运镜']" :key="x" class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" @click="openToolboxItem(x)">{{ x }}</button>
          </div>
        </div>
      </div>

      <!-- ============ 右侧＋“添加节点”菜单 ============ -->
      <div v-if="handleMenu" class="absolute z-40 w-[250px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1.5" :style="{ left: handleMenu.x + 'px', top: handleMenu.y + 'px' }">
        <p class="px-3 py-1.5 text-[11px] text-zinc-500">添加节点</p>
        <button v-for="item in handleMenuItems" :key="item.key" class="w-full flex items-center gap-2.5 px-3 py-2.5 text-[13px] text-left hover:bg-white/5 disabled:opacity-45" :disabled="item.disabled" @click="onHandleMenuPick(item)">
          <component :is="item.icon" class="w-5 h-5 text-zinc-300" />
          <span class="flex-1">{{ item.label }}</span>
          <span v-if="item.reason" class="text-[11px] text-zinc-500 text-right max-w-[130px]">{{ item.reason }}</span>
        </button>
      </div>

      <!-- ============ Canvas tags 工具条 ============ -->
      <div v-if="tagsMenu" class="absolute z-40 w-[220px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1.5" :style="{ left: tagsMenu.x + 'px', top: tagsMenu.y + 'px' }" data-testid="tags-menu">
        <p class="px-3 py-1.5 text-[11px] text-zinc-500">Canvas tags</p>
        <button class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" @click="clearAllTags">全部清空</button>
        <button v-for="t in CANVAS_TAG_COLORS" :key="t.key" class="w-full flex items-center gap-2 px-3 py-2.5 text-[13px] hover:bg-white/5 text-left" @click="toggleTag(t.key)">
          <span class="w-3 h-3 rounded-full shrink-0" :style="{ background: t.color }" />
          <span class="flex-1">{{ tagLabelFor(tagsMenu.nodeId, t.key, t.name) }}</span>
        </button>
      </div>

      <!-- ============ 节点右键菜单 9 项（位置跟随鼠标） ============ -->
      <div v-if="ctxMenu" class="absolute z-50 w-[250px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1.5" :style="{ left: ctxMenu.x + 'px', top: ctxMenu.y + 'px' }" data-testid="context-menu">
        <button class="w-full flex justify-between px-3 py-2.5 text-[13px] hover:bg-white/5" @click="ctxCopy"><span>复制</span><span class="text-zinc-500 text-xs">Ctrl+C</span></button>
        <button class="w-full flex justify-between px-3 py-2.5 text-[13px] hover:bg-white/5" @click="ctxDuplicate"><span>复制副本</span><span class="text-zinc-500 text-xs">Ctrl+D</span></button>
        <button class="w-full flex justify-between px-3 py-2.5 text-[13px] hover:bg-white/5" @click="ctxPaste"><span>粘贴</span><span class="text-zinc-500 text-xs">Ctrl+V</span></button>
        <button class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" @click="ctxViewReferences">查看引用节点</button>
        <div class="relative" @mouseenter="openSaveSubmenu" @mouseleave="ctxSaveSubOpen = false">
          <button class="w-full flex justify-between px-3 py-2.5 text-[13px] hover:bg-white/5"><span>保存到其他画布</span><span class="text-zinc-500">›</span></button>
          <!-- 保存到其他画布子菜单：顶部搜索框，先 8 行加载骨架约 3 秒再列画布 -->
          <div v-if="ctxSaveSubOpen" class="absolute left-full top-0 ml-1 w-[260px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1.5" data-testid="save-submenu">
            <div class="px-2.5 pb-1.5">
              <input v-model="ctxSaveSearch" class="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-[13px] outline-none placeholder:text-zinc-500" placeholder="请输入项目名称" />
            </div>
            <template v-if="ctxSaveLoading">
              <div v-for="i in 8" :key="i" class="px-3 py-2.5 flex items-center gap-2">
                <span class="w-24 h-3 rounded bg-white/10" />
                <span class="text-[12px] text-zinc-500">准备就绪……</span>
              </div>
            </template>
            <template v-else>
              <button v-for="c in filteredSaveCanvases" :key="c.id" class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5 truncate" @click="ctxSaveToCanvas(c)">{{ c.title }}</button>
              <p v-if="filteredSaveCanvases.length === 0" class="text-xs text-zinc-500 px-3 py-2.5">没有找到画布</p>
            </template>
          </div>
        </div>
        <button class="w-full text-left px-3 py-2.5 text-[13px] hover:bg-white/5" @click="ctxDownload">下载</button>
        <button class="w-full flex justify-between px-3 py-2.5 text-[13px] hover:bg-white/5 disabled:opacity-45" :disabled="!history.canRedo()" @click="ctxRedo"><span>重做</span><span class="text-zinc-500 text-xs">{{ history.canRedo() ? 'Ctrl+Shift+Z' : '无需重做操作' }}</span></button>
        <button class="w-full flex justify-between px-3 py-2.5 text-[13px] hover:bg-white/5" @click="ctxUndo"><span>撤销</span><span class="text-zinc-500 text-xs">Ctrl+Z</span></button>
        <button class="w-full flex justify-between px-3 py-2.5 text-[13px] text-red-400 hover:bg-white/5" @click="ctxDelete"><span>删除</span><span class="text-zinc-500 text-xs">⌫</span></button>
      </div>
    </div>

    <!-- ============ 弹窗：角色造型室 1200×720（见 components/canvas/CharacterStudio.vue） ============ -->
    <CharacterStudio v-if="studioOpen" @close="studioOpen = false" @add-to-canvas="onStudioAddToCanvas" />

    <!-- ============ 弹窗：项目信息（基础信息 / 积分消耗 / 积分信息） ============ -->
    <ProjectInfoModal v-if="projectInfoOpen" :project="canvasStore.current" :initial-view="projectInfoView" @close="projectInfoOpen = false" />

    <!-- ============ 弹窗：相机（导演工具箱）800×590 ============ -->
    <div v-if="cameraOpen" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center" @click.self="cameraOpen = false">
      <div class="w-[800px] max-w-[94vw] h-[590px] max-h-[92vh] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
        <div class="flex items-center px-5 py-4 border-b border-white/10"><p class="text-base font-medium flex-1">相机</p><button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400" @click="cameraOpen = false"><X class="h-4 w-4" /></button></div>
        <div class="flex-1 overflow-y-auto p-5 space-y-6">
          <div v-for="g in CAMERA_GROUPS" :key="g.title">
            <p class="text-[13px] text-zinc-400 mb-2.5">{{ g.title }}</p>
            <div class="flex flex-wrap gap-2">
              <button v-for="o in g.options" :key="o" class="px-4 py-2 rounded-full text-[13px] border" :class="cameraSel[g.title] === o ? 'bg-white text-black border-white' : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'" @click="cameraSel[g.title] = o">{{ o }}</button>
            </div>
          </div>
        </div>
        <div class="flex justify-end px-5 py-4 border-t border-white/10">
          <button class="px-6 py-2.5 rounded-full bg-white text-black text-[13px] hover:bg-zinc-200" @click="cameraOpen = false; ui.showToast('已确认相机设置')">确认</button>
        </div>
      </div>
    </div>

    <!-- ============ 弹窗：导入资产 800×600 ============ -->
    <div v-if="importOpen" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center" @click.self="importOpen = false">
      <div class="w-[800px] max-w-[94vw] h-[600px] max-h-[92vh] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
        <div class="flex items-center gap-2 px-5 py-4 border-b border-white/10">
          <p class="text-base font-medium flex-1">导入资产</p>
          <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400" @click="importOpen = false"><X class="h-4 w-4" /></button>
        </div>
        <div class="flex items-center gap-2 px-5 pt-3">
          <button v-for="t in ['资产', '主体', '画布']" :key="t" class="px-3 py-1.5 rounded-full text-[13px]" :class="importTab === t ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="importTab = t">{{ t }}</button>
          <span class="flex-1" />
          <input v-model="importSearch" class="w-56 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-[13px] outline-none placeholder:text-zinc-500" placeholder="搜索…" />
        </div>
        <div class="flex gap-2 px-5 py-3 text-xs">
          <button v-for="t in ['图片', '视频', '音频', '文档']" :key="t" class="px-2.5 py-1 rounded-full" :class="importType === t ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="importType = t">{{ t }}</button>
        </div>
        <!-- 带上下文（图层编辑/文本“从资产库添加”）时列出已有资产复选；无上下文时保持空态 -->
        <div v-if="importContext" class="flex-1 overflow-y-auto px-5 pb-5">
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button v-for="n in importableNodes" :key="n.id" class="flex items-center gap-3 rounded-xl border px-3 py-3 text-left" :class="importSelected.includes(n.id) ? 'border-white bg-white/10' : 'border-white/10 bg-white/5 hover:bg-white/10'" @click="toggleImportSelect(n.id)">
              <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded border" :class="importSelected.includes(n.id) ? 'border-white bg-white text-black' : 'border-white/30 text-transparent'"><Check class="h-3.5 w-3.5" /></span>
              <span class="min-w-0 flex-1"><span class="block truncate text-[13px] text-zinc-200">{{ nodeLabel(n) }}</span><span class="block text-[11px] text-zinc-500">{{ kindLabel(String(n.data.type)) }}</span></span>
            </button>
          </div>
          <p v-if="importableNodes.length === 0" class="py-8 text-center text-[13px] text-zinc-500">暂无可导入的资产</p>
        </div>
        <div v-else class="flex-1 flex items-center justify-center text-[13px] text-zinc-500">暂无可导入的资产</div>
        <div class="flex items-center justify-between px-5 py-4 border-t border-white/10">
          <span class="text-[13px] text-zinc-400">已选择 {{ importSelected.length }} 个素材</span>
          <button v-if="importContext" class="px-6 py-2.5 rounded-full bg-white text-black text-[13px] disabled:opacity-40" :disabled="importSelected.length === 0" data-testid="import-confirm" @click="confirmImport">确认</button>
          <button v-else class="px-6 py-2.5 rounded-full bg-white text-black text-[13px] disabled:opacity-40" disabled>确认</button>
        </div>
      </div>
    </div>

    <!-- ============ 弹窗：配色 / 风格 / 运镜 800×590 ============ -->
    <div v-if="effectPopup === 'color'" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center" @click.self="effectPopup = null">
      <div class="w-[800px] max-w-[94vw] h-[590px] max-h-[92vh] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
        <div class="flex items-center px-5 py-4 border-b border-white/10"><p class="text-base font-medium flex-1">配色</p><button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400" @click="effectPopup = null"><X class="h-4 w-4" /></button></div>
        <div class="flex-1 overflow-y-auto p-5">
          <div class="grid grid-cols-4 gap-3">
            <button class="h-[120px] rounded-xl border border-dashed border-white/20 flex flex-col items-center justify-center gap-1 text-zinc-400 hover:bg-white/5" @click="ui.showToast('创建配色')"><Plus class="w-5 h-5" /><span class="text-[13px]">创建配色</span></button>
            <button v-for="c in COLOR_CARDS" :key="c" class="rounded-xl border overflow-hidden text-left" :class="pickedColor === c ? 'border-white' : 'border-white/10 hover:border-white/30'" @click="pickedColor = c">
              <span class="block h-[72px]" :style="{ background: colorCardGradient(c) }" />
              <span class="flex items-center justify-between px-2.5 py-2">
                <span class="text-[12px] text-zinc-200 truncate">{{ c }}</span>
                <MoreHorizontal class="h-4 w-4 text-zinc-500" />
              </span>
              <span class="flex gap-1 px-2.5 pb-2">
                <span v-for="i in 8" :key="i" class="w-2.5 h-2.5 rounded-full" :style="{ background: colorDot(c, i) }" />
              </span>
            </button>
          </div>
        </div>
        <div class="flex justify-end px-5 py-4 border-t border-white/10">
          <button class="px-6 py-2.5 rounded-full bg-white text-black text-[13px] disabled:opacity-40" :disabled="!pickedColor" @click="effectPopup = null; ui.showToast(`已选择配色 ${pickedColor}`)">确认</button>
        </div>
      </div>
    </div>

    <div v-if="effectPopup === 'style'" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center" @click.self="effectPopup = null">
      <div class="w-[800px] max-w-[94vw] h-[590px] max-h-[92vh] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
        <div class="flex items-center px-5 py-4 border-b border-white/10"><p class="text-base font-medium flex-1">风格</p><button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400" @click="effectPopup = null"><X class="h-4 w-4" /></button></div>
        <div class="flex-1 flex items-center justify-center gap-3 px-5">
          <button class="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center" @click="styleIdx = (styleIdx + STYLE_LIST.length - 1) % STYLE_LIST.length"><ChevronLeft class="h-5 w-5" /></button>
          <div class="flex items-end gap-3">
            <div class="w-[120px] h-[180px] rounded-xl border border-white/10 opacity-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]" :style="{ background: styleGradient(styleIdx - 1) }" />
            <div class="w-[260px] h-[300px] rounded-xl border border-white/10 flex items-end p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]" :style="{ background: styleGradient(styleIdx) }">
              <p class="text-base font-medium">{{ STYLE_LIST[styleIdx] }}</p>
            </div>
            <div class="w-[120px] h-[180px] rounded-xl border border-white/10 opacity-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]" :style="{ background: styleGradient(styleIdx + 1) }" />
          </div>
          <button class="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center" @click="styleIdx = (styleIdx + 1) % STYLE_LIST.length"><ChevronRight class="h-5 w-5" /></button>
        </div>
        <div class="flex justify-center gap-1.5 pb-2">
          <button v-for="(_, i) in STYLE_LIST" :key="i" class="w-2 h-2 rounded-full" :class="styleIdx === i ? 'bg-white' : 'bg-white/25'" @click="styleIdx = i" />
        </div>
        <div class="flex justify-end px-5 py-4 border-t border-white/10">
          <button class="px-6 py-2.5 rounded-full bg-white text-black text-[13px] disabled:opacity-40" disabled title="请选择风格">确认</button>
        </div>
      </div>
    </div>

    <div v-if="effectPopup === 'cameraMove'" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center" @click.self="effectPopup = null">
      <div class="w-[800px] max-w-[94vw] h-[590px] max-h-[92vh] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
        <div class="flex items-center px-5 py-4 border-b border-white/10"><p class="text-base font-medium flex-1">运镜</p><button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400" @click="effectPopup = null"><X class="h-4 w-4" /></button></div>
        <div class="flex-1 overflow-y-auto p-5">
          <div class="grid grid-cols-5 gap-3">
            <button v-for="m in CAMERA_MOVES" :key="m" class="h-[92px] rounded-xl border text-[13px] text-zinc-200" :class="pickedMove === m ? 'border-white bg-white/10' : 'border-white/10 bg-white/5 hover:bg-white/10'" @click="pickedMove = m">{{ m }}</button>
          </div>
        </div>
        <div class="flex justify-end px-5 py-4 border-t border-white/10">
          <button class="px-6 py-2.5 rounded-full bg-white text-black text-[13px] disabled:opacity-40" disabled title="请选择运镜">确认</button>
        </div>
      </div>
    </div>

    <!-- ============ 弹窗：音色 1200×720 ============ -->
    <div v-if="voiceOpen" class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center" @click.self="voiceOpen = false">
      <div class="w-[1200px] max-w-[94vw] h-[720px] max-h-[92vh] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
        <div class="flex items-center gap-2 px-5 py-4 border-b border-white/10">
          <button v-for="t in ['全部音色', '我的音色', '收藏']" :key="t" class="px-3 py-1.5 rounded-full text-[13px]" :class="voiceTab === t ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="voiceTab = t">{{ t }}</button>
          <span class="flex-1" />
          <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400" @click="voiceOpen = false"><X class="h-4 w-4" /></button>
        </div>
        <div class="flex gap-2 px-5 py-3 text-xs">
          <span v-for="f in ['性别', '年龄', '语言', '声音特点']" :key="f" class="px-2.5 py-1 rounded-full bg-white/5 text-zinc-300">{{ f }} <ChevronDown class="ml-1 inline h-3 w-3" /></span>
        </div>
        <div class="flex-1 overflow-y-auto px-5 pb-5">
          <div class="grid grid-cols-2 gap-2">
            <div v-for="v in VOICE_LIST" :key="v" role="button" tabindex="0" class="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2.5 text-left" :class="audioVoice === v ? 'border-white/40' : ''" @click="audioVoice = v; voiceOpen = false" @keydown.enter="audioVoice = v; voiceOpen = false" @keydown.space.prevent="audioVoice = v; voiceOpen = false">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3b82f6]/15 text-[#3b82f6]"><Play class="h-4 w-4" fill="currentColor" /></span>
              <span class="flex-1 text-[13px] text-zinc-200">{{ v }}<span v-if="audioVoice === v"> <Check class="ml-1 inline h-3.5 w-3.5" /></span></span>
              <button type="button" class="shrink-0 hover:text-zinc-200" :class="favoriteVoices.has(v) ? 'text-yellow-400' : 'text-zinc-500'" :title="favoriteVoices.has(v) ? '取消收藏' : '收藏音色'" @click.stop="toggleVoiceFavorite(v)"><Star class="h-4 w-4" :fill="favoriteVoices.has(v) ? 'currentColor' : 'none'" /></button>
              <button type="button" class="shrink-0 text-xs text-zinc-500 hover:text-zinc-200" @click.stop="ui.showToast('设置音色')">设置</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <input ref="fileInput" type="file" class="hidden" @change="onFilePicked" />

    <!-- 导演台全屏工作台 -->
    <DirectorStudio v-if="directorOpen" @close="directorOpen = false" />
  </div>
</template>
<script setup lang="ts">
import { Background } from '@vue-flow/background'
import { MiniMap } from '@vue-flow/minimap'
import { VueFlow, useVueFlow, ConnectionLineType } from '@vue-flow/core'
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import type { Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowUp, AudioLines, Box, Check, ChevronDown, ChevronLeft, ChevronRight, Clapperboard, Clock,
  Crown, Gem, Hand, Image as ImageIcon, Layers, LibraryBig, Link2, ListVideo, Map as MapIcon, MonitorPlay,
  MoreHorizontal, MousePointer2, Play, Plus, Search, Shirt, Sparkles,
  Star, StickyNote, Type, Upload, User, Video, X,
} from 'lucide-vue-next'
import { mockCopyNodesToCanvas, mockGenerate, mockSaveCanvas } from '../api/mock'
import type { CanvasNodeData, CanvasNodeKind } from '../types'
import { useCanvasStore } from '../stores/canvas'
import { useUiStore } from '../stores/ui'
import { useUserStore } from '../stores/user'
import DirectorStudio from '../components/canvas/DirectorStudio.vue'
import CanvasEdge from '../components/canvas/CanvasEdge.vue'
import FlowNode from '../components/canvas/FlowNode.vue'
import PickModeBar from '../components/canvas/PickModeBar.vue'
import CharacterStudio from '../components/canvas/CharacterStudio.vue'
import ProjectInfoModal from '../components/canvas/ProjectInfoModal.vue'
import ChatPanel from '../components/canvas/ChatPanel.vue'
import { CANVAS_TAG_COLORS, tagNameByKey, useCanvasHistory } from '../components/canvas/useCanvasHistory'
import StarLogo from '../components/StarLogo.vue'

const route = useRoute()
const router = useRouter()
const canvasStore = useCanvasStore()
const ui = useUiStore()
const user = useUserStore()
const { addNodes, addEdges, removeNodes, removeEdges, fitView, project, zoomIn, zoomOut, zoomTo, setCenter, setViewport, viewport, getSelectedNodes, getSelectedEdges } = useVueFlow()

const nodes = ref<any[]>([])
const edges = ref<any[]>([])
const nodeTypes = {
  text: FlowNode, image: FlowNode, video: FlowNode, audio: FlowNode, timeline: FlowNode,
  subject: FlowNode, model3d: FlowNode, director: FlowNode, layer: FlowNode, note: FlowNode,
} as Record<string, Component>
// 连线用自定义边类型 canvasEdge：中段剪刀删除按钮（见 CanvasEdge.vue）
const edgeTypes = { canvasEdge: CanvasEdge } as Record<string, Component>
// 拖新连线：connect-start 记源节点，connect-end 落空白处弹“添加节点”菜单
let dragSourceId: string | null = null
let connectSucceeded = false
let suppressHandleClickUntil = 0
// 拖连线松开后，pointerup 后的 click 会落在 pane 上，pane-click 与外层 onWrapClick
// 会立刻把刚弹出的“添加节点”菜单关掉；压住这一次关闭
let suppressMenuCloseUntil = 0
const canvasWrapRef = ref<HTMLElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const title = ref('未命名项目')
const titleEdited = ref(false)
const saving = ref(false)
const zoom = ref(1)
const panel = ref<string | null>(null) // project | assets | search | history | share | more | nodecount
const shareScopeOpen = ref(false)
const toolbarHover = ref(false)
const toolboxOpen = ref(false)
const studioOpen = ref(false)
// 项目信息弹窗（“查看项目信息”/“更多→项目信息”/生成历史“积分明细”共用）
const projectInfoOpen = ref(false)
const projectInfoView = ref<'basic' | 'cost' | 'credits'>('basic')
function openProjectInfo(view: 'basic' | 'cost' | 'credits') {
  projectInfoView.value = view
  projectInfoOpen.value = true
  panel.value = null
}
// 项目列表每行悬停“…”更多操作菜单
const projectMenuId = ref('')
// 分享权限：仅自己可访问 / 获得此链接的任何人
const shareScope = ref('仅自己可访问')
const shareScopeDesc = computed(() => (shareScope.value === '仅自己可访问' ? '只有你可以通过此链接访问画布。' : '获得此链接的任何人都可以访问画布。'))
const shareLink = computed(() => window.location.href)
// 搜索框输入后先显示“Searching canvas…”加载态再出结果
const searchLoading = ref(false)
let searchTimer: ReturnType<typeof setTimeout> | undefined
// 搜索页签横向滚动（Next 到末尾回开头）
const searchTabsRef = ref<HTMLElement | null>(null)
function scrollSearchTabs() {
  const el = searchTabsRef.value
  if (!el) return
  if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) el.scrollTo({ left: 0 })
  else el.scrollBy({ left: 120 })
}
const cameraOpen = ref(false)
const importOpen = ref(false)
const importTab = ref('资产')
const importType = ref('图片')
const importSearch = ref('')
// “从资产库添加”带上下文打开导入资产弹窗：复选已有资产（当前画布节点）、确认添加
const importContext = ref<{ kind: 'layer' | 'text'; nodeId: string } | null>(null)
const importSelected = ref<string[]>([])
const importableNodes = computed(() => (importContext.value ? nodes.value.filter((n) => n.id !== importContext.value!.nodeId) : []))
function toggleImportSelect(id: string) {
  importSelected.value = importSelected.value.includes(id) ? importSelected.value.filter((x) => x !== id) : [...importSelected.value, id]
}
function confirmImport() {
  if (!importContext.value) return
  const picked = nodes.value.filter((n) => importSelected.value.includes(n.id))
  const target = nodes.value.find((n) => n.id === importContext.value!.nodeId)
  if (!target) { importOpen.value = false; return }
  if (importContext.value.kind === 'layer') {
    const cur = Array.isArray(target.data.layerImages) ? [...(target.data.layerImages as string[])] : []
    for (const p of picked) { const l = nodeLabel(p); if (!cur.includes(l)) cur.push(l) }
    target.data.layerImages = cur
    toast(`已添加 ${picked.length} 张图片到图层编辑`)
  } else {
    const cur = Array.isArray(target.data.textRefs) ? [...(target.data.textRefs as string[])] : []
    for (const p of picked) { const l = nodeLabel(p); if (!cur.includes(l)) cur.push(l) }
    target.data.textRefs = cur
    toast(`已添加 ${picked.length} 个参考内容`)
  }
  importOpen.value = false
  scheduleSave()
}
watch(importOpen, (v) => { if (!v) { importContext.value = null; importSelected.value = [] } })
const effectPopup = ref<'color' | 'style' | 'cameraMove' | null>(null)
const voiceOpen = ref(false)
const favoriteVoices = reactive(new Set<string>())
function toggleVoiceFavorite(v: string) {
  if (favoriteVoices.has(v)) { favoriteVoices.delete(v); ui.showToast(`已取消收藏音色 ${v}`) }
  else { favoriteVoices.add(v); ui.showToast(`已收藏音色 ${v}`) }
}
const voiceTab = ref('全部音色')
const chatOpen = ref(false)
const showMinimap = ref(false)
const showEdges = ref(true)
// 显示连线开关关闭再开启后，连线由亮青色变为灰色细线（官方原样，不“修正”）：
// 重开时置 edgesDimmed，下次选中节点/连线或新建连线时恢复高亮
const edgesDimmed = ref(false)
// 选择工具 / 抓手工具（平移模式）切换
const panMode = ref(false)
const zoomMenuOpen = ref(false)
// 百分比是可编辑输入框：输入数字 + 回车即设置缩放，非法值忽略
const zoomInputText = ref('100%')
const zoomInputRef = ref<HTMLInputElement | null>(null)
const openDrop = ref<string | null>(null)
const dblMenu = ref<{ x: number; y: number; fx: number; fy: number } | null>(null)
const dblToolboxHover = ref(false)
const handleMenu = ref<{ x: number; y: number; sourceId: string } | null>(null)
const selectedNode = ref<any>(null)
const selectedEdgeId = ref<string | null>(null)
// 画布级撤销/重做：结构性改动前 push 当前快照（见 useCanvasHistory.ts）
const history = useCanvasHistory()
const clipboardNode = ref<any>(null)
// Add tags：Canvas tags 工具条（FlowNode 标题旁标签图标点开）
const tagsMenu = ref<{ x: number; y: number; nodeId: string } | null>(null)
// 节点右键菜单（位置跟随鼠标）
const ctxMenu = ref<{ x: number; y: number; nodeId: string } | null>(null)
const ctxSaveSubOpen = ref(false)
const ctxSaveLoading = ref(false)
const ctxSaveSearch = ref('')
let ctxSaveTimer: ReturnType<typeof setTimeout> | undefined
// 资产管理侧栏引用搜索模式（右键菜单“查看引用节点”打开）
const assetRefNodeId = ref<string | null>(null)
const searchText = ref('')
const searchTab = ref('all')
// 搜索框输入后先显示“Searching canvas…”加载态再出结果
watch(searchText, () => {
  searchLoading.value = true
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { searchLoading.value = false }, 400)
})
const historyTab = ref('全部')
const assetTab = ref('画布资产')
const assetSearch = ref('')
// 资产管理侧栏：画布资产（多选/筛选/布局）与全部资产状态
const directorOpen = ref(false)
const assetMulti = ref(false)
const assetSelected = ref<string[]>([])
const assetFilterOpen = ref(false)
const assetLayoutOpen = ref(false)
const assetLayout = ref<'grid' | 'list'>('grid')
const assetTypeSel = ref<string[]>([])
const assetTagSel = ref<string[]>([])
const assetOpMenu = ref<string | null>(null)
const allAssetType = ref('图片')
const allAssetTypeOpen = ref(false)
const allAssetSearch = ref('')
const allAssetFilterOpen = ref(false)
const allAssetDate = ref('全部')
const allAssetFav = ref(false)
const allAssetRes = ref('全部')
const allAssetRatio = ref('全部')
const allAssetMulti = ref(false)
const allAssetSelected = ref<string[]>([])
const chatChipDismissed = ref(false)
let nodeSeq = 0
let saveTimer: ReturnType<typeof setTimeout> | undefined
const kindCounters = ref<Record<string, number>>({})

// ---------- 常量：按 2026-12-10 普查实测列表，不编造 ----------
const KIND_LABEL: Record<string, string> = {
  text: '文本', image: '图片', video: '视频', audio: '音频', timeline: '时间线',
  subject: '主体', model3d: '3D模型', director: '导演台', layer: '图层编辑', note: '便签',
}
const NODE_SIZE: Record<string, [number, number]> = {
  text: [330, 150], image: [330, 210], video: [590, 360], audio: [330, 150], timeline: [1200, 240],
  subject: [330, 230], model3d: [330, 210], director: [330, 190], layer: [330, 190], note: [320, 350],
}
const IMAGE_MODELS = ['Seedream 5.5', 'Seedream 5.0 Pro', '即梦 ImageMax 1.0 Beta', '图片模型 N-3.0', '图片模型 2.6 Flash Beta', '2.6 Pro Beta', '2.5 Flash Beta', '图片美学模型 V8.2', 'Seedream 5.0 Flash', 'Seedream 5.0 Lite', 'Anycook 1.0', 'Seedream 4.7', 'Seedream 4.5']
const IMAGE_RATIOS = ['智能', '1:1', '3:4', '16:9', '4:3', '9:16', '2:3', '3:2', '21:9']
const VIDEO_MODELS = [
  { name: 'Seedance 2.5' }, { name: 'Seedance 2.5样片' }, { name: 'Seedance 2.5 Flash' },
  { name: 'HappyWan' }, { name: 'HappyWan Prime' }, { name: 'Seedance 2.0 VIP' },
  { name: 'Seedance 2.0 Fast VIP' }, { name: 'Seedance 2.0 mini' },
  { name: 'Seedance 1.0 Fast', disabled: true, note: '已使用全能参考，请先关闭全能参考再切换。' },
  { name: '影灵4.0' }, { name: 'Wan 3.0 Prime' }, { name: 'Wan 3.0' },
  { name: 'HappyHorse 1.1' }, { name: 'HappyHorse 1.0' },
  { name: 'Vidu Q4' }, { name: 'Vidu Q3' }, { name: 'Vidu Q2' },
]
const MODEL3D_VIEWS = ['正视', '后视', '左视', '右视', '顶视', '底视']
const COLOR_CARDS = ['日系清新', '雾蓝米白', '复古糖果', '暖黄灰褐', '冷青琥珀', '南法假日', '沙漠史诗', '复古好莱坞', '幻彩史诗', '过期暖黄', '琥珀棕褐', '法式红绿', '墨绿暖黄', '灰绿砖红', '韩系冷青', '赛博冷绿', '灰蓝海岸', '米黄天蓝', '青橙', '港片霓虹', '孔雀蓝', '单色蓝', '暗黑冷', '单色红', '绛红紫灰', '都市暮色蓝', '黑白纪实']
const STYLE_LIST = ['复古对称美学', '3D动画风', '治愈日漫风', '港夜迷离风', '哥特式恐怖', '邵氏武侠风', '丧尸列车', '美式迷幻青春', '台湾偶像剧', '异常阈限空间']
const CAMERA_MOVES = ['迎面跟拍', '侧面跟拍', '镜头左移', '镜头右移', '镜头上移', '镜头下移', '急速推进', '急速后移', 'FPV穿越机', '一镜到底', '盘旋抬升', '手持拍摄', '低角度环绕', '第一视角', '希区柯克', '子弹时间', '快速摇摄', '定格抽帧', '焦点转移', '机械臂']
const VOICE_LIST = ['云龙哥', '沉稳男声', '随性女声', '元气少女', '米老哥', '重庆小伙', '动漫海绵', '阳光男生', '温柔淑女', '西安掌柜', '粤语男声', '东北老铁', '知性女声', '四郎', '台湾女生', '天津小哥', '熊二', 'TVB女声', '黛玉', '台湾男生', '顾姐', '懒小羊', '猴哥', '港普男声', '京腔', '老婆婆', '咆哮哥']
const CAMERA_GROUPS = [
  { title: '相机', options: ['黑白纪实', 'Y2K卡片机', '自动', '现代数字', '电影胶片'] },
  { title: '镜头', options: ['鱼眼广角', '漏光', '自动', '干净锐利', '银幕电影'] },
  { title: '焦距', options: ['85', '135', '自动', '24', '35mm'] },
  { title: '光圈', options: ['f4中', 'f11深', '自动', 'f1.4浅', 'f4中'] },
]

// 左侧 14 个工具（角色造型室/导演工具箱/资产库/上传是工具不是节点）
const toolList = [
  { key: 'text', kind: 'text' as CanvasNodeKind, label: '文本', icon: Type },
  { key: 'image', kind: 'image' as CanvasNodeKind, label: '图片', icon: ImageIcon },
  { key: 'video', kind: 'video' as CanvasNodeKind, label: '视频', icon: Video },
  { key: 'audio', kind: 'audio' as CanvasNodeKind, label: '音频', icon: AudioLines },
  { key: 'timeline', kind: 'timeline' as CanvasNodeKind, label: '时间线', icon: ListVideo },
  { key: 'subject', kind: 'subject' as CanvasNodeKind, label: '主体', icon: User },
  { key: 'studio', kind: null, label: '角色造型室', icon: Shirt },
  { key: 'model3d', kind: 'model3d' as CanvasNodeKind, label: '3D模型', icon: Box },
  { key: 'toolbox', kind: null, label: '导演工具箱', icon: Clapperboard },
  { key: 'director', kind: 'director' as CanvasNodeKind, label: '导演台', icon: MonitorPlay, beta: true },
  { key: 'layer', kind: 'layer' as CanvasNodeKind, label: '图层编辑', icon: Layers },
  { key: 'note', kind: 'note' as CanvasNodeKind, label: '便签', icon: StickyNote },
  { key: 'assetlib', kind: null, label: '资产库', icon: LibraryBig },
  { key: 'upload', kind: null, label: '上传', icon: Upload },
]
// 双击菜单：工具箱只弹子菜单不建节点；另有从资产库选择 / 本地上传
const dblMenuItems = [
  { key: 'text', kind: 'text' as CanvasNodeKind, label: '文本', icon: Type },
  { key: 'image', kind: 'image' as CanvasNodeKind, label: '图片', icon: ImageIcon },
  { key: 'video', kind: 'video' as CanvasNodeKind, label: '视频', icon: Video },
  { key: 'audio', kind: 'audio' as CanvasNodeKind, label: '音频', icon: AudioLines },
  { key: 'timeline', kind: 'timeline' as CanvasNodeKind, label: '时间线', icon: ListVideo },
  { key: 'subject', kind: 'subject' as CanvasNodeKind, label: '主体', icon: User },
  { key: 'model3d', kind: 'model3d' as CanvasNodeKind, label: '3D模型', icon: Box },
  { key: 'toolbox', kind: null, label: '导演工具箱', icon: Clapperboard },
  { key: 'director', kind: 'director' as CanvasNodeKind, label: '导演台', icon: MonitorPlay },
  { key: 'layer', kind: 'layer' as CanvasNodeKind, label: '图层编辑', icon: Layers },
  { key: 'note', kind: 'note' as CanvasNodeKind, label: '便签', icon: StickyNote },
  { key: 'assetlib', kind: null, label: '从资产库选择', icon: LibraryBig },
  { key: 'upload', kind: null, label: '本地上传', icon: Upload },
]
// 右侧＋“添加节点”菜单：下游允许 5 类，其余置灰并注明原因；无便签/资产库/上传项
const handleMenuItems = [
  { key: 'text', kind: 'text' as CanvasNodeKind, label: '文本', icon: Type, disabled: false, reason: '' },
  { key: 'image', kind: 'image' as CanvasNodeKind, label: '图片', icon: ImageIcon, disabled: false, reason: '' },
  { key: 'video', kind: 'video' as CanvasNodeKind, label: '视频', icon: Video, disabled: false, reason: '' },
  { key: 'audio', kind: 'audio' as CanvasNodeKind, label: '音频', icon: AudioLines, disabled: false, reason: '' },
  { key: 'model3d', kind: 'model3d' as CanvasNodeKind, label: '3D模型', icon: Box, disabled: false, reason: '' },
  { key: 'timeline', kind: 'timeline' as CanvasNodeKind, label: '时间线', icon: ListVideo, disabled: true, reason: '素材信息仍在加载中，请稍后重试。' },
  { key: 'subject', kind: 'subject' as CanvasNodeKind, label: '主体', icon: User, disabled: true, reason: '没有可用的就绪资源' },
  { key: 'director', kind: 'director' as CanvasNodeKind, label: '导演台', icon: MonitorPlay, disabled: true, reason: '无法连接这些节点' },
  { key: 'layer', kind: 'layer' as CanvasNodeKind, label: '图层编辑', icon: Layers, disabled: true, reason: '没有可用的就绪资源' },
]

// ---------- 基础 ----------
function kindLabel(t: string) { return KIND_LABEL[t] ?? '节点' }
function nodeLabel(n: any) { return String(n?.data?.label ?? '') }
function uid() { return 'n-' + Date.now().toString(36) + '-' + (++nodeSeq) }
function toast(msg: string) { ui.showToast(msg) }
function togglePanel(name: string) {
  panel.value = panel.value === name ? null : name
  dblMenu.value = null; handleMenu.value = null; zoomMenuOpen.value = false
}
function toggleDrop(name: string) { openDrop.value = openDrop.value === name ? null : name }
function pickFile() { fileInput.value?.click() }
function onFilePicked(e: Event) {
  const files = (e.target as HTMLInputElement).files
  if (files && files.length > 0) toast(`已选择文件 ${files[0].name}`)
  ;(e.target as HTMLInputElement).value = ''
}

// 空画布中央彩色渐变点阵：黄绿→蓝渐变 + 更大更亮的点（mask 点阵，近似实现）
const gradientDotsStyle = computed(() => ({
  background: 'linear-gradient(to bottom, #facc15 0%, #4ade80 45%, #3b82f6 100%)',
  WebkitMaskImage: 'radial-gradient(circle 2.6px at 13px 13px, black 98%, transparent 100%)',
  maskImage: 'radial-gradient(circle 2.6px at 13px 13px, black 98%, transparent 100%)',
  WebkitMaskSize: '26px 26px',
  maskSize: '26px 26px',
}))

// ---------- 节点创建 ----------
function defaultModel(kind: CanvasNodeKind) {
  return kind === 'image' ? 'Seedream 5.0 Lite' : kind === 'video' ? 'Seedance 2.0 mini'
    : kind === 'audio' ? 'Seed TTS' : kind === 'text' ? 'Doubao 2.0 Lite'
    : kind === 'model3d' ? 'Seed3D 3.0' : ''
}
function centerFlowPos(kind: CanvasNodeKind) {
  const rect = canvasWrapRef.value?.getBoundingClientRect()
  const [w, h] = NODE_SIZE[kind] ?? [330, 200]
  const p = rect ? project({ x: rect.width / 2, y: rect.height / 2 }) : { x: 400, y: 300 }
  return { x: p.x - w / 2, y: p.y - h / 2 }
}
function addNode(kind: CanvasNodeKind, pos?: { x: number; y: number }, label?: string) {
  pushHistory()
  const p = pos ?? centerFlowPos(kind)
  const n = (kindCounters.value[kind] ?? 0) + 1
  kindCounters.value[kind] = n
  // 选中态同步：只设应用层 selectedNode 不会让 Vue Flow 选中节点，
  // 卡片白边/8 手柄/上方 pill 都依赖 Vue Flow 的 selected，必须同时置 true；
  // 先取消其它节点的 Vue Flow 选中态，保证单选，三者同显同隐
  for (const e of nodes.value) e.selected = false
  const node: any = {
    id: uid(), type: kind, position: p, selected: true,
    data: { label: label ?? `${kindLabel(kind)} ${n}`, type: kind, prompt: '', model: defaultModel(kind), status: 'idle' },
  }
  addNodes([node])
  selectedNode.value = node
  chatChipDismissed.value = false
  scheduleSave()
  // 新建节点后缩放自动缩小以容纳全部节点（瞬间跳变，无动画）
  nextTick(() => fitView({ padding: 0.2, duration: 0 }))
  return node
}
function onToolClick(t: (typeof toolList)[number]) {
  if (t.key === 'studio') { studioOpen.value = true; return }
  if (t.key === 'toolbox') { toolboxOpen.value = !toolboxOpen.value; return }
  if (t.key === 'assetlib') { importOpen.value = true; return }
  if (t.key === 'upload') { pickFile(); return }
  if (t.kind) addNode(t.kind)
}
function onDblMenuPick(item: (typeof dblMenuItems)[number]) {
  if (item.key === 'toolbox') return // 只弹子菜单，不建节点
  const m = dblMenu.value
  dblMenu.value = null
  if (item.key === 'assetlib') { importOpen.value = true; return }
  if (item.key === 'upload') { pickFile(); return }
  if (item.kind && m) addNode(item.kind, { x: m.fx, y: m.fy })
}
function onHandleMenuPick(item: (typeof handleMenuItems)[number]) {
  if (item.disabled || !item.kind || !handleMenu.value) return
  const src = nodes.value.find((n) => n.id === handleMenu.value!.sourceId)
  handleMenu.value = null
  if (!src) return
  const node = addNode(item.kind, { x: src.position.x + 460, y: src.position.y })
  const edge: any = { id: `e-${Date.now()}`, source: src.id, target: node.id, style: { stroke: '#3a3a3a', strokeWidth: 1 } }
  addEdges([edge])
  toast(`Connection created from ${nodeLabel(src)} to ${nodeLabel(node)}.`)
  scheduleSave()
}
function openToolboxItem(x: string) {
  toolboxOpen.value = false; dblMenu.value = null; dblToolboxHover.value = false
  if (x === '相机') cameraOpen.value = true
  else if (x === '配色') effectPopup.value = 'color'
  else if (x === '风格') effectPopup.value = 'style'
  else if (x === '运镜') effectPopup.value = 'cameraMove'
}

// ---------- 画布事件 ----------
function onCanvasDblClick(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (target.closest('.vue-flow__node') || target.closest('.vue-flow__edge')) return
  const rect = canvasWrapRef.value?.getBoundingClientRect()
  if (!rect) return
  const p = project({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  panel.value = null; handleMenu.value = null; zoomMenuOpen.value = false; openDrop.value = null
  dblMenu.value = { x: e.clientX - rect.left, y: e.clientY - rect.top, fx: p.x, fy: p.y }
}
function onWrapClick() {
  // 拖连线松开后那次落在 pane 上的 click 不关菜单（见 suppressMenuCloseUntil）
  if (Date.now() < suppressMenuCloseUntil) return
  // 点画布空白区域时收起浮动菜单（菜单内按钮先于冒泡执行完自己的处理）
  if (dblMenu.value || handleMenu.value) { dblMenu.value = null; handleMenu.value = null }
  ctxMenu.value = null; tagsMenu.value = null
}
function onNodeClick(e: { node: any }) {
  if (pickMode.value) return // 拾取模式下画布节点均不可引用，不改选中（节点另置 selectable=false，防 Vue Flow 内部选中）
  selectedNode.value = e.node
  chatChipDismissed.value = false
  dblMenu.value = null; handleMenu.value = null
}
function onPaneClick() {
  // 拖连线松开后那次落在 pane 上的 click 不关菜单（见 suppressMenuCloseUntil）
  if (Date.now() < suppressMenuCloseUntil) return
  selectedNode.value = null
  selectedEdgeId.value = null
  dblMenu.value = null; handleMenu.value = null; zoomMenuOpen.value = false; openDrop.value = null
  ctxMenu.value = null; tagsMenu.value = null
}
// Vue Flow 1.48 没有 selection-change 事件：选中态只经 nodes-change/edges-change 的
// select 变更回传到 store，父级 selectedNode/selectedEdgeId 在此用 store 的选中
// getter 同步（连线高亮、剪刀按钮、缩放至选中项置灰都依赖它；之前接的
// @selection-change 从未触发，点连线选中后 selectedEdgeId 一直为空）
// Vue Flow 1.48 在 SVG <g> 连线上渲染的是驼峰 tabIndex 属性，浏览器不认，
// 连线无法 Tab 聚焦，键盘 Enter/Space 选中也就不可用；在此补一个小写 tabindex。
// （无障碍描述本身由 Vue Flow 内置 aria-describedby 提供）
function fixEdgeTabindex() {
  nextTick(() => {
    document.querySelectorAll('.vue-flow__edge').forEach((el) => {
      if (el.getAttribute('tabindex') === null) el.setAttribute('tabindex', '0')
    })
  })
}
watch(getSelectedNodes, (ns) => {
  selectedNode.value = nodes.value.find((n) => n.id === ns[0]?.id) ?? null
  if (selectedNode.value) { chatChipDismissed.value = false; edgesDimmed.value = false }
})
watch(getSelectedEdges, (es) => {
  selectedEdgeId.value = es[0]?.id ?? null
  if (es.length > 0) edgesDimmed.value = false
  fixEdgeTabindex()
})
// 节点/连线变动后触发保存（A 路重构时误删此处定义，模板仍在引用，恢复）
function onChanged() { fixEdgeTabindex(); scheduleSave() }
// 选中节点数（缩放至选中项 0 选中时置灰）
const selectedCount = computed(() => nodes.value.filter((n) => n.selected).length)
// 连线样式（计算属性派生，而非直接改 edges 数组——实测直接改数组 Vue Flow 不重渲染样式）：
// 任一端点节点被选中时亮蓝-青渐变 2px + 轻微辉光；否则细暗灰 1px；
// 显示连线开关关闭再开启后，连线呈灰色细线（官方原样），直至下次选中恢复
const styledEdges = computed(() => {
  const selectedNodeIds = new Set<string>()
  if (selectedNode.value) selectedNodeIds.add(selectedNode.value.id)
  return edges.value.map((e: any) => ({
    ...e,
    type: 'canvasEdge',
    hidden: !showEdges.value,
    style: edgesDimmed.value
      ? { stroke: '#3a3a3a', strokeWidth: 1 }
      : e.id === selectedEdgeId.value || selectedNodeIds.has(e.source) || selectedNodeIds.has(e.target)
        ? { stroke: 'url(#edge-gradient)', strokeWidth: 2, filter: 'drop-shadow(0 0 4px rgba(59,130,246,0.55))' }
        : { stroke: '#3a3a3a', strokeWidth: 1 },
  }))
})
function onEdgesUpdate(v: any[]) {
  // 只存回连线本身（id/source/target/handle），派生样式由 styledEdges 计算，不存
  edges.value = v.map((e: any) => ({ id: e.id, source: e.source, target: e.target, sourceHandle: e.sourceHandle, targetHandle: e.targetHandle }))
}
function onConnect(params: any) {
  pushHistory()
  connectSucceeded = true
  edgesDimmed.value = false
  const src = nodes.value.find((n) => n.id === params.source)
  const tgt = nodes.value.find((n) => n.id === params.target)
  const edge: any = {
    id: `e-${Date.now()}`, source: params.source, target: params.target,
    sourceHandle: params.sourceHandle ?? undefined, targetHandle: params.targetHandle ?? undefined,
    style: { stroke: '#3a3a3a', strokeWidth: 1 },
  }
  addEdges([edge])
  if (src && tgt) toast(`Connection created from ${nodeLabel(src)} to ${nodeLabel(tgt)}.`)
  scheduleSave()
}
// （连线样式已改为 styledEdges 计算属性派生，此处不再直接改数组）
// 拖新连线：从节点右侧＋按住拖出；connect-start 记源节点，connect-end 落点决定去向
function onConnectStart(e: { event?: MouseEvent; nodeId?: string; handleId?: string | null; handleType?: string }) {
  if (!e.nodeId) return
  dragSourceId = e.nodeId
  connectSucceeded = false
}
function onConnectEnd(e: MouseEvent | TouchEvent | undefined) {
  const src = dragSourceId
  const ok = connectSucceeded
  dragSourceId = null
  connectSucceeded = false
  // 连到有效目标时 onConnect 已建连线，不弹菜单；只在松开落空白处弹“添加节点”菜单
  if (!src || ok) return
  const ev = e as MouseEvent | undefined
  if (!ev || ev.clientX === undefined) return
  const rect = canvasWrapRef.value?.getBoundingClientRect()
  if (!rect) return
  dblMenu.value = null; panel.value = null
  handleMenu.value = { x: ev.clientX - rect.left + 12, y: ev.clientY - rect.top - 10, sourceId: src }
  // 拖拽松开后还会冒出一次 handle 的 click，压住它，避免菜单被拉回＋点位置
  suppressHandleClickUntil = Date.now() + 400
  // 同一次松开后的 click 还会落在 pane 上，pane-click 与外层 onWrapClick 会立刻
  // 把菜单关掉；压住这一次关闭（500ms 内有效的 pane click 不关菜单）
  suppressMenuCloseUntil = Date.now() + 500
}
function toggleEdges() {
  showEdges.value = !showEdges.value
  // 官方原样：关后重开，连线由亮青色变为灰色细线（不“修正”）
  if (showEdges.value) edgesDimmed.value = true
  else edgesDimmed.value = false
}
// 小地图节点色：便签黄色，其余灰色小方块
function minimapNodeColor(n: any) {
  return String(n?.data?.type) === 'note' ? '#fde68a' : '#52525b'
}
function locateNode(n: any) {
  const [w, h] = NODE_SIZE[String(n.data.type)] ?? [330, 200]
  setCenter(n.position.x + w / 2, n.position.y + h / 2, { zoom: 1, duration: 0 })
  panel.value = null
  // 与 addNode 同步选中态：Vue Flow selected 置 true，否则只有底部面板出现
  for (const e of nodes.value) e.selected = false
  n.selected = true
  selectedNode.value = n
}

// ---------- 缩放 ----------
// 菜单点开后保持打开可连续点，每点一项立即生效（无缩放过渡动画）
function doZoom(action: string) {
  if (action === 'in') zoomIn({ duration: 0 })
  else if (action === 'out') zoomOut({ duration: 0 })
  else if (action === 'fit') fitView({ padding: 0.2, duration: 0 })
  else if (action === 'fitSelected' && selectedNode.value) fitView({ nodes: [selectedNode.value.id], padding: 0.2, duration: 0 })
  else if (action === '50') zoomTo(0.5, { duration: 0 })
  else if (action === '100') zoomTo(1, { duration: 0 })
  else if (action === '200') zoomTo(2, { duration: 0 })
}
// 点百分比菜单后小地图面板自动关闭
function toggleZoomMenu() {
  zoomMenuOpen.value = !zoomMenuOpen.value
  if (zoomMenuOpen.value) showMinimap.value = false
  zoomInputRef.value?.select()
}
// 百分比输入框：输入数字 + 回车即设置缩放，非法值忽略并恢复当前值
function commitZoomInput() {
  const raw = zoomInputText.value.replace('%', '').trim()
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 10 || n > 250) { syncZoomInput(); return }
  zoomTo(n / 100, { duration: 0 })
}
function syncZoomInput() {
  zoomInputText.value = `${Math.round(zoom.value * 100)}%`
}

// ---------- 派生 ----------
const nodesByKind = computed(() => {
  const groups: Record<string, any[]> = {}
  for (const n of nodes.value) {
    const g = kindLabel(String(n.data.type))
    ;(groups[g] ??= []).push(n)
  }
  return groups
})
// 搜索面板页签（按第二轮普查原样）：全部/图片/视频/音频/3D模型/文本/主体/时间线/
// 便签/导演工具箱/导演台/组/其他。图层编辑节点计入“其他”；“组”页签按官方自己的小异常
// 原样返回空（即使图层编辑节点类型就是组），不“修正”；导演工具箱无对应节点，也为空。
// 导演工具箱与组两项按官方不显示计数。
const searchTabs = computed(() => {
  const count = (k: string) => nodes.value.filter((n) => String(n.data.type) === k).length
  const named = ['image', 'video', 'audio', 'model3d', 'text', 'subject', 'timeline', 'note', 'director']
  const other = nodes.value.length - named.reduce((s, k) => s + count(k), 0)
  return [
    { key: 'all', label: '全部', count: nodes.value.length, showCount: true },
    { key: 'image', label: '图片', count: count('image'), showCount: true },
    { key: 'video', label: '视频', count: count('video'), showCount: true },
    { key: 'audio', label: '音频', count: count('audio'), showCount: true },
    { key: 'model3d', label: '3D模型', count: count('model3d'), showCount: true },
    { key: 'text', label: '文本', count: count('text'), showCount: true },
    { key: 'subject', label: '主体', count: count('subject'), showCount: true },
    { key: 'timeline', label: '时间线', count: count('timeline'), showCount: true },
    { key: 'note', label: '便签', count: count('note'), showCount: true },
    { key: 'toolbox', label: '导演工具箱', count: 0, showCount: false },
    { key: 'director', label: '导演台', count: count('director'), showCount: true },
    { key: 'group', label: '组', count: 0, showCount: false },
    { key: 'other', label: '其他', count: other, showCount: true },
  ]
})
const filteredSearchNodes = computed(() => {
  const q = searchText.value.trim()
  return nodes.value.filter((n) => {
    const k = String(n.data.type)
    if (searchTab.value === 'toolbox' || searchTab.value === 'group') return false
    if (searchTab.value === 'other') {
      if (['image', 'video', 'audio', 'model3d', 'text', 'subject', 'timeline', 'note', 'director'].includes(k)) return false
    } else if (searchTab.value !== 'all' && k !== searchTab.value) return false
    return !q || nodeLabel(n).includes(q)
  })
})
const assetSearchMode = computed(() => assetSearch.value.trim() !== '')
const ASSET_TAGS = [
  { name: '青绿', color: '#0f766e' },
  { name: '靛蓝', color: '#3730a3' },
  { name: '紫', color: '#6b21a8' },
  { name: '橙', color: '#9a3412' },
  { name: '黄', color: '#a16207' },
]
// 筛选弹窗节点类型 9 项（按普查：图片/视频/音频/文本/主体/时间线/便签/导演台/其他）
const assetFilterTypes = computed(() => {
  const count = (k: string) => nodes.value.filter((n) => String(n.data.type) === k).length
  const named = ['image', 'video', 'audio', 'text', 'subject', 'timeline', 'note', 'director']
  const other = nodes.value.length - named.reduce((s, k) => s + count(k), 0)
  const labels: Record<string, string> = { image: '图片', video: '视频', audio: '音频', text: '文本', subject: '主体', timeline: '时间线', note: '便签', director: '导演台' }
  return [...named.map((k) => ({ key: k, label: labels[k], count: count(k) })), { key: 'other', label: '其他', count: other }]
})
function assetKindIcon(kind: string) {
  const map: Record<string, unknown> = {
    text: Type, image: ImageIcon, video: Video, audio: AudioLines, timeline: ListVideo,
    subject: User, model3d: Box, director: Clapperboard, layer: Layers, note: StickyNote, canvas: LibraryBig,
  }
  return map[kind] ?? Type
}
function toggleAssetSelect(id: string) {
  assetSelected.value = assetSelected.value.includes(id)
    ? assetSelected.value.filter((x) => x !== id)
    : [...assetSelected.value, id]
}
function toggleAssetTag(name: string) {
  assetTagSel.value = assetTagSel.value.includes(name)
    ? assetTagSel.value.filter((x) => x !== name)
    : [...assetTagSel.value, name]
}
function duplicateAssetNode(n: any) {
  const kind = String(n.data.type) as CanvasNodeKind
  const c = (kindCounters.value[kind] ?? 0) + 1
  kindCounters.value[kind] = c
  const copy: any = {
    id: uid(), type: kind,
    position: { x: n.position.x + 40, y: n.position.y + 40 },
    data: { ...(n.data as Record<string, unknown>), label: `${kindLabel(kind)} ${c}` },
  }
  addNodes([copy])
  scheduleSave()
}
function deleteAssetNode(n: any) {
  removeNodes([n.id])
  if (selectedNode.value?.id === n.id) selectedNode.value = null
  scheduleSave()
}
// 全部资产：按类型生成的资产条目（日期/分辨率/比例用于筛选）
const ALL_ASSET_SAMPLES: { type: string; kind: string; name: string; date: string; res: string; ratio: string; fav: boolean }[] = [
  { type: '图片', kind: 'image', name: '白猫窗台', date: '2026-12-09', res: '2K', ratio: '9:16', fav: true },
  { type: '图片', kind: 'image', name: '秋日山景', date: '2026-12-08', res: '2K', ratio: '16:9', fav: false },
  { type: '图片', kind: 'image', name: '海边日落', date: '2026-12-05', res: '4K', ratio: '16:9', fav: true },
  { type: '图片', kind: 'image', name: '城市夜景', date: '2026-12-02', res: '1K', ratio: '21:9', fav: false },
  { type: '图片', kind: 'image', name: '古风少女', date: '2026-11-28', res: '2K', ratio: '3:4', fav: false },
  { type: '图片', kind: 'image', name: '产品海报', date: '2026-11-22', res: '2K', ratio: '1:1', fav: false },
  { type: '图片', kind: 'image', name: '森林小径', date: '2026-11-13', res: '4K', ratio: '4:3', fav: false },
  { type: '图片', kind: 'image', name: '星空延时', date: '2026-10-20', res: '8K', ratio: '21:9', fav: false },
  { type: '视频', kind: 'video', name: '海边漫步', date: '2026-12-09', res: '720P', ratio: '16:9', fav: true },
  { type: '视频', kind: 'video', name: '山间云雾', date: '2026-12-06', res: '720P', ratio: '9:16', fav: false },
  { type: '视频', kind: 'video', name: '城市快剪', date: '2026-11-26', res: '1080P', ratio: '16:9', fav: false },
  { type: '音频', kind: 'audio', name: '旁白配音', date: '2026-12-08', res: '1K', ratio: '1:1', fav: false },
  { type: '音频', kind: 'audio', name: '背景音乐', date: '2026-11-20', res: '1K', ratio: '1:1', fav: true },
  { type: '文档', kind: 'text', name: '短剧脚本', date: '2026-12-07', res: '1K', ratio: '1:1', fav: false },
  { type: '文档', kind: 'text', name: '分镜大纲', date: '2026-11-15', res: '1K', ratio: '1:1', fav: false },
  { type: '主体', kind: 'subject', name: '女主角', date: '2026-12-09', res: '2K', ratio: '3:4', fav: true },
  { type: '主体', kind: 'subject', name: '男主角', date: '2026-11-30', res: '2K', ratio: '3:4', fav: false },
]
const filteredAllAssets = computed(() => {
  const q = allAssetSearch.value.trim()
  const today = new Date('2026-12-10T00:00:00')
  const within = (d: string, days: number) => (today.getTime() - new Date(d + 'T00:00:00').getTime()) / 86400000 <= days
  if (allAssetType.value === '画布') {
    return canvasStore.canvases
      .filter((c) => !q || c.title.includes(q))
      .map((c) => ({ id: `canvas-${c.id}`, canvasId: c.id, kind: 'canvas', name: c.title, date: c.createdAt, res: '', ratio: '', fav: false }))
  }
  return ALL_ASSET_SAMPLES.filter((a) => a.type === allAssetType.value)
    .filter((a) => !q || a.name.includes(q))
    .filter((a) => allAssetDate.value === '全部'
      || (allAssetDate.value === '最近一周' && within(a.date, 7))
      || (allAssetDate.value === '最近一个月' && within(a.date, 30))
      || (allAssetDate.value === '最近三个月' && within(a.date, 90)))
    .filter((a) => !allAssetFav.value || a.fav)
    .filter((a) => allAssetRes.value === '全部' || a.res === allAssetRes.value)
    .filter((a) => allAssetRatio.value === '全部' || a.ratio === allAssetRatio.value)
    .map((a, i) => ({ id: `${a.type}-${i}`, canvasId: '', kind: a.kind, name: a.name, date: a.date, res: a.res, ratio: a.ratio, fav: a.fav }))
})
function toggleAllAssetSelect(id: string) {
  allAssetSelected.value = allAssetSelected.value.includes(id)
    ? allAssetSelected.value.filter((x) => x !== id)
    : [...allAssetSelected.value, id]
}
function addAllAsset(a: { canvasId: string; kind: string; name: string }) {
  if (a.canvasId) { openProject(a.canvasId); return }
  const kind = (['text', 'image', 'video', 'audio', 'subject'].includes(a.kind) ? a.kind : 'image') as CanvasNodeKind
  const node = addNode(kind)
  node.data.prompt = a.name
  toast(`已将「${a.name}」添加到画布`)
}
const filteredAssetNodes = computed(() => {
  const q = assetSearch.value.trim()
  return nodes.value.filter((n) => {
    if (assetTypeSel.value.length > 0) {
      const k = String(n.data.type)
      const key = ['image', 'video', 'audio', 'text', 'subject', 'timeline', 'note', 'director'].includes(k) ? k : 'other'
      if (!assetTypeSel.value.includes(key)) return false
    }
    if (assetTagSel.value.length > 0) {
      const tags = (n.data.tags as string[] | undefined) ?? []
      if (!assetTagSel.value.some((t) => tags.includes(t))) return false
    }
    return !q || nodeLabel(n).includes(q)
  })
})
const bottomPanelKind = computed((): string | null => {
  if (!selectedNode.value) return null
  const k = String(selectedNode.value.data.type)
  if (['text', 'image', 'video', 'audio', 'model3d'].includes(k)) return k
  if (['director', 'layer', 'note'].includes(k)) return 'simple'
  return null // 主体 / 时间线无底部参数面板
})
// 图片节点连线后：文本→图片的参考资料行
const imageRefSource = computed(() => {
  if (!selectedNode.value || String(selectedNode.value.data.type) !== 'image') return null
  const edge = edges.value.find((e) => e.target === selectedNode.value.id)
  if (!edge) return null
  const src = nodes.value.find((n) => n.id === edge.source)
  if (!src || String(src.data.type) !== 'text') return null
  return { label: nodeLabel(src), edgeId: edge.id }
})
function removeImageRef() {
  if (!imageRefSource.value) return
  pushHistory()
  removeEdges([imageRefSource.value.edgeId])
  scheduleSave()
}

// ---------- 底部面板本地态（随选中节点同步；输入时写回节点 data.prompt） ----------
const textPrompt = ref('')
const textModel = ref('Doubao 2.0 Lite')
const textPanelExpanded = ref(false)
const textRefOpen = ref(false)
// 文本节点参考内容（“添加参考”后写入节点 data.textRefs，随保存透传；× 移除）
const textRefs = computed(() => {
  const v = selectedNode.value?.data?.textRefs
  return Array.isArray(v) ? (v as string[]) : []
})
function textRefPick(which: 'upload' | 'asset' | 'canvas') {
  textRefOpen.value = false
  if (!selectedNode.value) return
  if (which === 'upload') pickFile()
  else if (which === 'asset') { importContext.value = { kind: 'text', nodeId: selectedNode.value.id }; importSelected.value = []; importOpen.value = true }
  else enterPickMode(selectedNode.value.id, 'text')
}
function removeTextRef(r: string) {
  if (!selectedNode.value) return
  selectedNode.value.data.textRefs = textRefs.value.filter((x) => x !== r)
  scheduleSave()
}
const imgTab = ref('相机')
const imagePrompt = ref('')
const imageModel = ref('Seedream 5.0 Lite')
const modelSearch = ref('')
const imageRatio = ref('智能')
const imageRes = ref('2K')
const imageCount = ref(1)
const vidTab = ref('配色')
const videoPrompt = ref('')
const videoModel = ref('Seedance 2.0 mini')
const videoRatio = ref('16:9')
const videoRes = ref('720P')
const videoCount = ref(1)
const videoDuration = ref(4)
const videoRefMode = ref('全能参考')
const audioPrompt = ref('')
const audioVoice = ref('云龙哥')
const model3dViews = ref<string[]>([])
const simplePrompt = ref('')
const pickedColor = ref('')
const pickedMove = ref('')
const styleIdx = ref(0)
const cameraSel = ref<Record<string, string>>({ 相机: '自动', 镜头: '自动', 焦距: '自动', 光圈: '自动' })

const filteredImageModels = computed(() => {
  const q = modelSearch.value.trim()
  return IMAGE_MODELS.filter((m) => !q || m.includes(q))
})
watch(selectedNode, (n) => {
  const p = String(n?.data?.prompt ?? '')
  textPrompt.value = p; imagePrompt.value = p; videoPrompt.value = p; audioPrompt.value = p; simplePrompt.value = p
  textPanelExpanded.value = false; textRefOpen.value = false
})
watch(textPrompt, (v) => { if (selectedNode.value && String(selectedNode.value.data.type) === 'text') { selectedNode.value.data.prompt = v; scheduleSave() } })
watch(imagePrompt, (v) => { if (selectedNode.value && String(selectedNode.value.data.type) === 'image') { selectedNode.value.data.prompt = v; scheduleSave() } })
watch(videoPrompt, (v) => { if (selectedNode.value && String(selectedNode.value.data.type) === 'video') { selectedNode.value.data.prompt = v; scheduleSave() } })
watch(audioPrompt, (v) => { if (selectedNode.value && String(selectedNode.value.data.type) === 'audio') { selectedNode.value.data.prompt = v; scheduleSave() } })
watch(simplePrompt, (v) => { if (selectedNode.value && ['director', 'layer', 'note'].includes(String(selectedNode.value.data.type))) { selectedNode.value.data.prompt = v; scheduleSave() } })

function openImgTab(t: string) {
  imgTab.value = t
  if (t === '配色') effectPopup.value = 'color'
  else if (t === '风格') effectPopup.value = 'style'
  else if (t === '相机') cameraOpen.value = true
}
function openVidTab(t: string) {
  vidTab.value = t
  if (t === '配色') effectPopup.value = 'color'
  else if (t === '风格') effectPopup.value = 'style'
  else if (t === '运镜') effectPopup.value = 'cameraMove'
}
function pickVideoModel(m: { name: string; disabled?: boolean }) {
  if (m.disabled) return
  videoModel.value = m.name
  openDrop.value = null
  toast('部分参数不受支持，已恢复此模型上次设置')
}
function toggleModel3dView(v: string) {
  model3dViews.value = model3dViews.value.includes(v)
    ? model3dViews.value.filter((x) => x !== v)
    : [...model3dViews.value, v]
}
// 配色卡：顶部深色底 + 下方 8 个色点承载配色身份（未测得官方每卡配色）
const PALETTES = ['#f59e0b,#ef4444', '#60a5fa,#f8fafc', '#f472b6,#fbbf24', '#a16207,#78716c', '#5eead4,#f59e0b', '#fde68a,#38bdf8', '#d97706,#78350f', '#dc2626,#111827', '#a78bfa,#ec4899', '#fbbf24,#92400e', '#92400e,#78350f', '#dc2626,#166534', '#166534,#f59e0b', '#a8a29e,#b91c1c', '#67e8f9,#0f766e', '#22d3ee,#1e293b', '#60a5fa,#e0f2fe', '#fde68a,#38bdf8', '#fb923c,#3b82f6', '#ec4899,#1e1b4b', '#38bdf8,#1e3a8a', '#3b82f6,#1e3a8a', '#0f172a,#334155', '#ef4444,#7f1d1d', '#7c3aed,#f5d0fe', '#1e293b,#64748b', '#000000,#ffffff']
function hashStr(s: string) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h }
function colorCardGradient(_c: string) {
  return '#1a1a1e'
}
function colorDot(c: string, i: number) {
  const [a, b] = (PALETTES[(hashStr(c) + i) % PALETTES.length]).split(',')
  return i % 2 ? a : b
}
const STYLE_GRADIENTS = ['#1e1e1e', '#1a1a1e', '#1c1a1a', '#1a1c1a', '#1b1b1f', '#1d1b1a', '#171717', '#1e1c1a', '#1a1a1c', '#1c1c1e']
function styleGradient(idx: number) {
  const i = ((idx % STYLE_LIST.length) + STYLE_LIST.length) % STYLE_LIST.length
  return STYLE_GRADIENTS[i]
}

// ---------- 生成（mock，不调真实接口；空提示词时按钮置灰） ----------
async function runMockGenerate(kind: 'image' | 'video' | 'audio', prompt: string, model: string, cost: number) {
  const n = selectedNode.value
  if (!n) return
  n.data.status = 'generating'
  await mockGenerate(kind, prompt, model, (t) => { n.data.progress = t.progress })
  n.data.status = 'done'
  user.spendCredits(cost)
  scheduleSave()
  toast(`已生成（mock），已扣 ${cost} 积分`)
}
function sendTextNode() { if (textPrompt.value.trim()) toast('已保存文本') }
function sendImageNode() { if (imagePrompt.value.trim()) runMockGenerate('image', imagePrompt.value, imageModel.value, 3) }
function sendVideoNode() { if (videoPrompt.value.trim()) runMockGenerate('video', videoPrompt.value, videoModel.value, 24) }
function sendAudioNode() { if (audioPrompt.value.trim()) runMockGenerate('audio', audioPrompt.value, 'Seed TTS', 1) }
function sendSimpleNode() { if (simplePrompt.value.trim()) toast('已发送') }

// ---------- 对话面板（mock 回复；Esc 不能关闭） ----------
// ---------- 顶栏操作 ----------
async function copyShareLink() {
  try { await navigator.clipboard.writeText(window.location.href); toast('已复制画布链接') }
  catch { toast('复制失败，请手动复制链接') }
  panel.value = null // 复制后面板自动关闭（官方原样）
}
async function newCanvas() {
  const item = await canvasStore.createCanvas('未命名项目')
  panel.value = null
  router.push(`/canvas/${item.id}`)
}
function openProject(id: string) {
  panel.value = null
  if (id !== String(route.params.id)) router.push(`/canvas/${id}`)
}
async function duplicateProject() {
  panel.value = null
  await copyProjectById(String(route.params.id), title.value)
  toast('已复制项目')
}
// 复制项目：新建同名副本画布（含原节点数据），不跳转、不切换当前画布
async function copyProjectById(id: string, titleText: string) {
  const src = canvasStore.canvases.find((c) => c.id === id)
  const copy = await canvasStore.createCanvas(`${titleText} 副本`)
  if (src) {
    copy.data = {
      nodes: src.data.nodes.map((n) => ({ ...n, id: `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}` })),
      edges: [],
    }
    copy.nodeCount = copy.data.nodes.length
    await mockSaveCanvas(copy)
  }
  return copy
}
// 项目列表“更多操作”：在新窗口打开 / 复制项目
function openProjectInNewWindow(id: string) {
  window.open(`/canvas/${id}`, '_blank')
  projectMenuId.value = ''
  panel.value = null
}
async function copyProjectFromList(c: { id: string; title: string }) {
  projectMenuId.value = ''
  panel.value = null
  await copyProjectById(c.id, c.title)
  toast('已复制项目')
}

// ---------- 保存 / 加载 ----------
function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => save(), 800)
}
// 便签/图层/文本的扩展字段（CanvasNodeData 未定义这些字段时经透传保存，见 save/load；不改 mock 签名，多余字段随 JSON 落盘）
const NODE_EXTRA_KEYS = ['noteColor', 'noteBold', 'noteStrike', 'noteItalic', 'noteUnderline', 'noteFontSize', 'noteReaction', 'noteShowAuthor', 'noteSize', 'layerImages', 'textRefs']
function pickNodeExtras(src: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const k of NODE_EXTRA_KEYS) if (src[k] !== undefined) out[k] = src[k]
  return out
}
async function save() {
  if (!canvasStore.current) return
  saving.value = true
  // 顶栏显示的是项目名（默认“未命名项目”），画布列表里仍是画布名；只有用户亲手改过标题才回写画布名
  if (titleEdited.value) canvasStore.renameCurrent(title.value)
  canvasStore.setCurrentData(
    nodes.value.map((n) => ({
      id: n.id, type: (n.data.type as CanvasNodeKind) ?? 'text', x: n.position.x, y: n.position.y,
      label: String(n.data.label ?? ''), prompt: String(n.data.prompt ?? ''), model: String(n.data.model ?? ''),
      status: (n.data.status as 'idle' | 'generating' | 'done') ?? 'idle', bgColor: String(n.data.bgColor ?? '') || undefined,
      // 标签随节点保存：写进 mock 保存的节点数据（不改 mock 签名，多余字段随 JSON 落盘）
      ...(n.data.tag ? { tag: String(n.data.tag) } : {}),
      // 便签样式 / 图层图片 / 文本参考随节点保存
      ...pickNodeExtras(n.data as Record<string, unknown>),
    })),
    edges.value.map((e) => ({ id: e.id, source: e.source, target: e.target })),
  )
  await canvasStore.saveCurrent()
  saving.value = false
}
// 旧类型映射：character -> subject，scene -> model3d；未知旧类型丢弃
function mapLegacyType(t: string): CanvasNodeKind | null {
  if (t === 'character') return 'subject'
  if (t === 'scene') return 'model3d'
  if (['text', 'image', 'video', 'audio', 'timeline', 'subject', 'model3d', 'director', 'layer', 'note'].includes(t)) return t as CanvasNodeKind
  return null
}
// ---------- 连线键盘操作 ----------
// Vue Flow 1.48.2 的 EdgeWrapper 把 keydown 写成 onKeyDown（大写 D），Vue 将其转成
// 永不触发的 key-down 事件；连线聚焦时 Enter/Space 选中、Delete 删除由父级 onKey 承接。
// （Tab 聚焦见 fixEdgeTabindex；无障碍描述由 Vue Flow 内置 aria-describedby 提供）
function focusedEdgeId(): string | null {
  const el = (document.activeElement as HTMLElement | null)?.closest?.('.vue-flow__edge') as HTMLElement | null
  return el?.dataset?.id ?? null
}
// 程序选中连线：经 edges/nodes 的 selected 走 props 同步进 Vue Flow store
// （与 Esc 取消选中的既有路径一致；同时清掉节点选中，与鼠标点连线同义）
function selectEdge(id: string) {
  for (const n of nodes.value) n.selected = false
  for (const e of edges.value) e.selected = e.id === id
  selectedEdgeId.value = id
  edgesDimmed.value = false
}
function deleteSelectedNodeOrEdge() {
  // 删除无二次确认、立即生效、可 Ctrl+Z 恢复（改动前先 push 历史快照）
  pushHistory()
  if (selectedEdgeId.value) {
    removeEdges([selectedEdgeId.value])
    selectedEdgeId.value = null
    scheduleSave()
    return
  }
  if (selectedNode.value) {
    removeNodes([selectedNode.value.id])
    selectedNode.value = null
    scheduleSave()
  }
}
function duplicateSelected() {
  const n = selectedNode.value
  if (!n) return
  pushHistory()
  const kind = String(n.data.type) as CanvasNodeKind
  const c = (kindCounters.value[kind] ?? 0) + 1
  kindCounters.value[kind] = c
  const copy: any = {
    id: uid(), type: kind,
    position: { x: n.position.x + 40, y: n.position.y + 40 },
    data: { ...(n.data as Record<string, unknown>), label: `${kindLabel(kind)} ${c}` },
  }
  addNodes([copy])
  scheduleSave()
}

// ---------- 画布级撤销/重做（useCanvasHistory，见 src/components/canvas/useCanvasHistory.ts） ----------
function snapshotState() { return { nodes: nodes.value, edges: edges.value } }
function pushHistory() { history.push(snapshotState()) }
function recomputeCounters() {
  kindCounters.value = {}
  for (const n of nodes.value) {
    const m = /(\d+)\s*$/.exec(String(n.data.label ?? ''))
    if (m) {
      const k = String(n.data.type)
      kindCounters.value[k] = Math.max(kindCounters.value[k] ?? 0, Number(m[1]))
    }
  }
}
function applySnapshot(snap: { nodes: any[]; edges: any[] }) {
  nodes.value = JSON.parse(JSON.stringify(snap.nodes))
  edges.value = JSON.parse(JSON.stringify(snap.edges))
  recomputeCounters()
  selectedNode.value = nodes.value.find((n) => n.selected) ?? null
  selectedEdgeId.value = null
  scheduleSave()
}
function doUndo() {
  const snap = history.undo(snapshotState())
  if (snap) applySnapshot(snap as { nodes: any[]; edges: any[] })
}
function doRedo() {
  const snap = history.redo(snapshotState())
  if (snap) applySnapshot(snap as { nodes: any[]; edges: any[] })
}

// ---------- 复制 / 粘贴（Ctrl+C / Ctrl+V） ----------
// 复制写两份：会话内剪贴板（即时粘贴）+ 系统剪贴板（跨画布 / 跨页面粘贴，
// 系统剪贴板不可用时静默回退到会话内剪贴板）。粘贴时会话内无内容则读系统剪贴板。
const CLIPBOARD_PAYLOAD = 'stardream-node-v1'
async function writeSystemClipboard(payload: unknown) {
  try { await navigator.clipboard.writeText(JSON.stringify(payload)) } catch { /* 剪贴板不可用时回退会话内剪贴板 */ }
}
function copyNode(n: any) {
  if (!n) return
  clipboardNode.value = JSON.parse(JSON.stringify({ type: String(n.data.type), data: n.data }))
  void writeSystemClipboard({ kind: CLIPBOARD_PAYLOAD, ...clipboardNode.value })
  toast('已复制')
}
async function pasteNode() {
  if (!clipboardNode.value) {
    try {
      const text = await navigator.clipboard.readText()
      const payload = JSON.parse(text) as { kind?: string; type?: string; data?: Record<string, unknown> }
      if (payload?.kind === CLIPBOARD_PAYLOAD && payload.type && payload.data) {
        clipboardNode.value = { type: payload.type, data: payload.data }
      }
    } catch { /* 读不到系统剪贴板时按无内容处理 */ }
  }
  if (!clipboardNode.value) { toast('没有可粘贴的内容'); return }
  pushHistory()
  const kind = clipboardNode.value.type as CanvasNodeKind
  const c = (kindCounters.value[kind] ?? 0) + 1
  kindCounters.value[kind] = c
  const base = selectedNode.value
  for (const e of nodes.value) e.selected = false
  const copy: any = {
    id: uid(), type: kind, selected: true,
    position: { x: (base?.position.x ?? 200) + 40, y: (base?.position.y ?? 120) + 40 },
    data: { ...(clipboardNode.value.data as Record<string, unknown>), label: `${kindLabel(kind)} ${c}` },
  }
  addNodes([copy])
  selectedNode.value = copy
  scheduleSave()
}

// ---------- Add tags ----------
const tagGroups = computed(() => {
  const counts = new Map<string, number>()
  for (const n of nodes.value) {
    const t = String(n.data.tag ?? '')
    if (t) counts.set(t, (counts.get(t) ?? 0) + 1)
  }
  return [...counts.entries()].map(([key, count]) => ({ key, name: tagNameByKey(key), count }))
})
function tagLabelFor(nodeId: string, key: string, name: string) {
  const n = nodes.value.find((x) => x.id === nodeId)
  return n && String(n.data.tag ?? '') === key ? `移除${name}` : `添加${name}`
}
function toggleTag(key: string) {
  const m = tagsMenu.value
  if (!m) return
  const n = nodes.value.find((x) => x.id === m.nodeId)
  if (!n) return
  pushHistory()
  n.data.tag = String(n.data.tag ?? '') === key ? undefined : key
  tagsMenu.value = null
  scheduleSave()
}
function clearAllTags() {
  pushHistory()
  for (const n of nodes.value) n.data.tag = undefined
  tagsMenu.value = null
  scheduleSave()
}

// ---------- 节点右键菜单 ----------
function selectNode(n: any) {
  for (const e of nodes.value) e.selected = false
  n.selected = true
  selectedNode.value = n
  chatChipDismissed.value = false
}
function onNodeContextMenu(e: MouseEvent) {
  const el = (e.target as HTMLElement).closest('.vue-flow__node')
  if (!el) { ctxMenu.value = null; return }
  const node = nodes.value.find((n) => n.id === el.getAttribute('data-id'))
  if (!node) return
  selectNode(node)
  const rect = canvasWrapRef.value?.getBoundingClientRect()
  if (!rect) return
  const x = Math.min(e.clientX - rect.left, Math.max(0, rect.width - 270))
  const y = Math.min(e.clientY - rect.top, Math.max(0, rect.height - 380))
  ctxMenu.value = { x, y, nodeId: node.id }
  ctxSaveSubOpen.value = false
  tagsMenu.value = null; dblMenu.value = null; handleMenu.value = null
}
function ctxNode() {
  return nodes.value.find((n) => n.id === ctxMenu.value?.nodeId) ?? selectedNode.value
}
function closeCtx() {
  ctxMenu.value = null
  ctxSaveSubOpen.value = false
  if (ctxSaveTimer) clearTimeout(ctxSaveTimer)
}
function ctxCopy() { copyNode(ctxNode()); closeCtx() }
function ctxDuplicate() {
  const n = ctxNode()
  closeCtx()
  if (n) { selectedNode.value = n; duplicateSelected() }
}
function ctxPaste() { pasteNode(); closeCtx() }
function ctxUndo() { closeCtx(); doUndo() }
function ctxRedo() { closeCtx(); doRedo() }
function ctxDelete() {
  const n = ctxNode()
  closeCtx()
  if (!n) return
  selectedNode.value = n
  deleteSelectedNodeOrEdge()
}
function ctxDownload() {
  const n = ctxNode()
  closeCtx()
  if (!n) return
  const blob = new Blob([JSON.stringify(n.data, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${String(n.data.label ?? '节点')}.json`
  a.click()
  URL.revokeObjectURL(a.href)
  toast('已下载')
}
function ctxViewReferences() {
  const n = ctxNode()
  closeCtx()
  if (!n) return
  assetRefNodeId.value = n.id
  panel.value = 'assets'
}
function exitRefSearch() { assetRefNodeId.value = null }
const refNodes = computed(() => {
  // 引用该节点的资产 = 以该节点为参考来源的节点（出边的目标，如图片节点引用了文本节点）；
  // 无则显示“未找到匹配节点”（与官方一致：文本1→图片1 时，图片1 的引用为空）
  if (!assetRefNodeId.value) return []
  const ids = new Set<string>()
  for (const e of edges.value) {
    if (e.source === assetRefNodeId.value) ids.add(e.target)
  }
  return nodes.value.filter((n) => ids.has(n.id))
})
const filteredSaveCanvases = computed(() => {
  const q = ctxSaveSearch.value.trim()
  return canvasStore.canvases.filter((c) => !q || c.title.includes(q))
})
function openSaveSubmenu() {
  ctxSaveSubOpen.value = true
  ctxSaveSearch.value = ''
  ctxSaveLoading.value = true
  if (ctxSaveTimer) clearTimeout(ctxSaveTimer)
  ctxSaveTimer = setTimeout(() => { ctxSaveLoading.value = false }, 3000)
}
// 节点转画布快照格式（与 save() 里的映射一致：标签 + 便签/图层/文本扩展字段随节点落盘）
function toCanvasNodeData(n: any): CanvasNodeData {
  return {
    id: n.id, type: (n.data.type as CanvasNodeKind) ?? 'text', x: n.position.x, y: n.position.y,
    label: String(n.data.label ?? ''), prompt: String(n.data.prompt ?? ''), model: String(n.data.model ?? ''),
    status: (n.data.status as 'idle' | 'generating' | 'done') ?? 'idle', bgColor: String(n.data.bgColor ?? '') || undefined,
    ...(n.data.tag ? { tag: String(n.data.tag) } : {}),
    ...pickNodeExtras(n.data as Record<string, unknown>),
  } as CanvasNodeData
}
// 保存到其他画布：真实跨画布复制节点（经 mockCopyNodesToCanvas 落盘），
// 跳到目标画布即可看到；选当前画布时直接在本画布复制一个副本。
async function ctxSaveToCanvas(c: { id: string; title: string }) {
  const n = ctxNode()
  closeCtx()
  if (!n) return
  if (c.id === String(route.params.id)) {
    selectedNode.value = n
    duplicateSelected()
    toast('已在当前画布复制副本')
    return
  }
  const target = await mockCopyNodesToCanvas(c.id, [toCanvasNodeData(n)])
  if (!target) { toast('目标画布不存在'); return }
  await canvasStore.loadCanvases()
  toast(`已复制到“${c.title}”`)
}
function onKey(e: KeyboardEvent) {
  const tag = (document.activeElement?.tagName ?? '').toLowerCase()
  const typing = tag === 'input' || tag === 'textarea'
  // 连线聚焦时 Enter/Space 选中（Vue Flow 1.48.2 自带的连线 keydown 不触发，见 selectEdge 上方注释）
  const fEdgeId = focusedEdgeId()
  if (fEdgeId && !typing && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectEdge(fEdgeId); return }
  if ((e.key === 'Delete' || e.key === 'Backspace') && !typing) {
    if (pickMode.value) return
    e.preventDefault()
    // 焦点在连线上、且当前无任何选中时，先选中该连线再删
    if (!selectedEdgeId.value && !selectedNode.value && fEdgeId) selectEdge(fEdgeId)
    deleteSelectedNodeOrEdge()
    return
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && !typing) { e.preventDefault(); duplicateSelected(); return }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !typing) { e.preventDefault(); doUndo(); return }
  if ((e.ctrlKey || e.metaKey) && !typing && ((e.shiftKey && e.key.toLowerCase() === 'z') || e.key.toLowerCase() === 'y')) { e.preventDefault(); doRedo(); return }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && !typing) { e.preventDefault(); copyNode(selectedNode.value); return }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v' && !typing) { e.preventDefault(); pasteNode(); return }
  if (e.key === 'Escape') {
    // 拾取模式优先退出（与顶部蓝条 × 同效）；Esc 关闭浮层/菜单/弹窗；不能关闭对话面板；同时取消连线选中
    if (pickMode.value) { exitPickMode(); return }
    dblMenu.value = null; handleMenu.value = null; zoomMenuOpen.value = false; openDrop.value = null
    panel.value = null; effectPopup.value = null; voiceOpen.value = false; cameraOpen.value = false
    importOpen.value = false; studioOpen.value = false; ctxMenu.value = null; tagsMenu.value = null
    projectInfoOpen.value = false // 项目信息弹窗也随 Esc 关闭（否则会一直盖住顶栏）
    textRefOpen.value = false
    selectedEdgeId.value = null
    for (const ed of edges.value) ed.selected = false
    return
  }
  if (typing) return
  if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) { e.preventDefault(); zoomIn({ duration: 0 }); return }
  if ((e.ctrlKey || e.metaKey) && e.key === '-') { e.preventDefault(); zoomOut({ duration: 0 }); return }
  if ((e.ctrlKey || e.metaKey) && e.key === '1') { e.preventDefault(); setViewport({ x: viewport.value.x, y: viewport.value.y, zoom: 1 }); return }
  if (e.shiftKey && e.key === '!') { e.preventDefault(); fitView({ padding: 0.2, duration: 0 }); return }
  if (e.shiftKey && e.key === '@') { e.preventDefault(); if (selectedNode.value) fitView({ nodes: [selectedNode.value.id], padding: 0.2, duration: 0 }); return }
  if (e.key.toLowerCase() === 'f') { fitView({ padding: 0.2, duration: 0 }) }
}
watch(viewport, (v) => { zoom.value = v.zoom }, { deep: true })
// 缩放变化时同步百分比输入框（正在输入时不抢写）
watch(zoom, (v) => {
  if (document.activeElement !== zoomInputRef.value) zoomInputText.value = `${Math.round(v * 100)}%`
})

// ---------- 拾取模式（图层编辑“添加图片 → 从画布选择”与文本“添加参考 → 从画布选择”共用同一套） ----------
// 进入时资产栏自动打开、取消画布选中（避免底部参数面板遮挡底部提示）、节点置不可选（防 Vue Flow 内部选中）；
// 资产栏各项置灰：原始节点“无法引用原始节点”，其余“暂不支持此类型”（图片节点在此处同样显示暂不支持，因其尚无图片资源，官方原样）。
// 退出：顶部蓝条 × 或 Esc；Delete 在拾取模式下不删节点（见 onKey）。
const pickMode = ref<{ originId: string; originKind: 'layer' | 'text' } | null>(null)
// 拾取模式资产栏强制列表布局：宫格每格太窄会把名称截断、原因文案折行
const effectiveAssetLayout = computed(() => (pickMode.value ? 'list' : assetLayout.value))
function enterPickMode(originId: string, originKind: 'layer' | 'text') {
  pickMode.value = { originId, originKind }
  panel.value = 'assets'
  assetTab.value = '画布资产'
  for (const n of nodes.value) { n.selected = false; n.selectable = false }
  selectedNode.value = null
  selectedEdgeId.value = null
  dblMenu.value = null; handleMenu.value = null; zoomMenuOpen.value = false; openDrop.value = null; textRefOpen.value = false
}
function exitPickMode() {
  pickMode.value = null
  for (const n of nodes.value) n.selectable = true
}
function pickReason(n: any): string {
  if (!pickMode.value) return ''
  return n.id === pickMode.value.originId ? '无法引用原始节点' : '暂不支持此类型'
}
function onWinPickMode(e: Event) {
  const d = (e as CustomEvent).detail as { nodeId: string; kind: string }
  enterPickMode(d.nodeId, d.kind === 'text' ? 'text' : 'layer')
}

// FlowNode 经 window 事件回传的操作
function onWinAddMenu(e: Event) {
  // 拖连线松开后冒出的 handle click（connect-end 已在落点弹过菜单）直接忽略
  if (Date.now() < suppressHandleClickUntil) return
  const d = (e as CustomEvent).detail as { nodeId: string; x: number; y: number }
  const rect = canvasWrapRef.value?.getBoundingClientRect()
  if (!rect) return
  dblMenu.value = null; panel.value = null
  handleMenu.value = { x: d.x - rect.left + 12, y: d.y - rect.top - 10, sourceId: d.nodeId }
}
// CanvasEdge 中段剪刀按钮删连线：无确认、直接删除，改动前 pushHistory，可 Ctrl+Z 恢复
function onWinDeleteEdge(e: Event) {
  const d = (e as CustomEvent).detail as { edgeId: string }
  if (!d?.edgeId) return
  pushHistory()
  removeEdges([d.edgeId])
  selectedEdgeId.value = null
  scheduleSave()
}
function onWinTagsMenu(e: Event) {
  const d = (e as CustomEvent).detail as { nodeId: string; x: number; y: number }
  const rect = canvasWrapRef.value?.getBoundingClientRect()
  if (!rect) return
  ctxMenu.value = null; dblMenu.value = null; handleMenu.value = null
  tagsMenu.value = {
    x: Math.min(d.x - rect.left, Math.max(0, rect.width - 240)),
    y: Math.min(d.y - rect.top, Math.max(0, rect.height - 300)),
    nodeId: d.nodeId,
  }
}
function onWinPickFile() { pickFile() }
function onWinOpenImport(e: Event) {
  const d = (e as CustomEvent).detail as { context?: string; nodeId?: string } | undefined
  if (d?.context === 'layer' || d?.context === 'text') {
    importContext.value = { kind: d.context, nodeId: d.nodeId ?? '' }
    importSelected.value = []
  } else {
    importContext.value = null
    importSelected.value = []
  }
  importOpen.value = true
}
function onWinOpenStudio() { studioOpen.value = true }
function onWinOpenDirector() { directorOpen.value = true }
function onWinNodeChanged() { scheduleSave() }
// 角色造型室“添加到画布”：在画布新建同名主体节点
function onStudioAddToCanvas(name: string) {
  studioOpen.value = false
  addNode('subject', undefined, name)
}

// 路由切画布时重载：编辑器组件在画布间复用，onMounted 只跑一次；
// 没有这层监听，从源画布跳到目标画布仍显示源画布内容（跨画布复制后“跳过去能看到”的前提）。
async function loadProject(id: string) {
  await canvasStore.loadCanvases()
  const projectData = await canvasStore.openCanvas(id)
  if (projectData) {
    title.value = projectData.title === '未命名画布' ? '未命名项目' : projectData.title
    kindCounters.value = {}
    const loaded: any[] = []
    for (const n of projectData.data.nodes) {
      const mapped = mapLegacyType(n.type)
      if (!mapped) continue // 未知旧类型丢弃
      loaded.push({
        id: n.id, type: mapped, position: { x: n.x, y: n.y },
        data: { label: n.label, type: mapped, prompt: n.prompt ?? '', model: n.model ?? defaultModel(mapped), status: n.status ?? 'idle', bgColor: n.bgColor, tag: (n as unknown as Record<string, unknown>).tag as string | undefined, ...pickNodeExtras(n as unknown as Record<string, unknown>) },
      })
      const m = /(\d+)\s*$/.exec(n.label)
      if (m) kindCounters.value[mapped] = Math.max(kindCounters.value[mapped] ?? 0, Number(m[1]))
    }
    nodes.value = loaded
    edges.value = projectData.data.edges.map((e) => ({ id: e.id, source: e.source, target: e.target, style: { stroke: '#3a3a3a', strokeWidth: 1 } }))
    nodeSeq = nodes.value.length
    fixEdgeTabindex()
  } else {
    toast('画布不存在，已返回画布首页')
    router.push('/canvas-home')
  }
}
watch(() => route.params.id, (id) => {
  if (!id || id === canvasStore.current?.id) return
  selectedNode.value = null
  selectedEdgeId.value = null
  panel.value = null
  ctxMenu.value = null
  kindCounters.value = {}
  void loadProject(String(id))
})
onMounted(async () => {
  await loadProject(String(route.params.id))
  window.addEventListener('keydown', onKey)
  window.addEventListener('stardream:canvas-add-menu', onWinAddMenu)
  window.addEventListener('stardream:canvas-delete-edge', onWinDeleteEdge)
  window.addEventListener('stardream:canvas-tags-menu', onWinTagsMenu)
  window.addEventListener('stardream:canvas-pick-file', onWinPickFile)
  window.addEventListener('stardream:canvas-open-import', onWinOpenImport)
  window.addEventListener('stardream:canvas-pick-mode', onWinPickMode)
  window.addEventListener('stardream:canvas-open-studio', onWinOpenStudio)
  window.addEventListener('stardream:canvas-open-director', onWinOpenDirector)
  window.addEventListener('stardream:canvas-node-changed', onWinNodeChanged)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('stardream:canvas-add-menu', onWinAddMenu)
  window.removeEventListener('stardream:canvas-delete-edge', onWinDeleteEdge)
  window.removeEventListener('stardream:canvas-tags-menu', onWinTagsMenu)
  window.removeEventListener('stardream:canvas-pick-file', onWinPickFile)
  window.removeEventListener('stardream:canvas-open-import', onWinOpenImport)
  window.removeEventListener('stardream:canvas-pick-mode', onWinPickMode)
  window.removeEventListener('stardream:canvas-open-studio', onWinOpenStudio)
  window.removeEventListener('stardream:canvas-open-director', onWinOpenDirector)
  window.removeEventListener('stardream:canvas-node-changed', onWinNodeChanged)
  if (saveTimer) clearTimeout(saveTimer)
  if (searchTimer) clearTimeout(searchTimer)
})
</script>
<style scoped>
.vue-flow { background: #0a0a0a; }
.vue-flow__minimap { background: #161a24 !important; }
/* 小地图面板：在左下角缩放控件组上方打开（控件组高 36px + 底部 16px + 间距） */
:deep(.vue-flow__minimap) {
  left: 16px !important;
  right: auto !important;
  bottom: 60px !important;
  top: auto !important;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
}
</style>
