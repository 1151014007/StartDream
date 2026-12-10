<template>
  <!-- 节点外层：标题在卡片上方约 24px 处；节点内事件经 window CustomEvent 回传父级
       （Vue Flow 不转发节点组件的自定义 emit），约定见 CanvasEditorView.vue 顶部注释。 -->
  <div class="relative select-none" :style="{ width: nodeWidth + 'px' }">
    <!-- 文本节点：卡片上方居中三项 pill（背景色 / 全屏 / 下载，选中时显示） -->
    <div v-if="kind === 'text' && selected" class="absolute -top-[68px] left-1/2 -translate-x-1/2 z-20">
      <div class="relative">
        <div class="h-7 rounded-full bg-[#2a2a2a] border border-white/10 text-xs text-zinc-200 flex items-center justify-center">
          <button class="px-3 h-full rounded-full hover:bg-white/5" @click.stop="showBgColors = !showBgColors">背景色</button>
          <span class="w-px h-3 bg-white/10" />
          <button class="px-3 h-full rounded-full hover:bg-white/5" @click.stop="toast('全屏编辑')">全屏</button>
          <span class="w-px h-3 bg-white/10" />
          <button class="px-3 h-full rounded-full hover:bg-white/5" @click.stop="toast('下载文本')">下载</button>
        </div>
        <div v-if="showBgColors" class="absolute left-1/2 -translate-x-1/2 -top-11 w-[180px] h-[35px] rounded-full bg-[#2a2a2a] border border-white/10 flex items-center justify-center gap-2 px-2">
          <button v-for="c in bgColors" :key="c.value" class="w-5 h-5 rounded-full border border-white/20 flex items-center justify-center text-white" :style="{ background: c.value || '#262626' }" :title="c.name" @click.stop="pickBgColor(c.value)">
            <Check v-if="(data.bgColor || '') === c.value" class="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>

    <!-- 便签工具条：选中时在卡片上方浮现（2026-12-10 普查原样 8 项：颜色/加粗/删除线/倾斜/下划线/字号/添加表情/显示作者） -->
    <div v-if="kind === 'note' && selected" ref="stickyToolbarRef" class="absolute -top-[52px] left-1/2 -translate-x-1/2 z-20" data-testid="sticky-toolbar">
      <div class="relative">
        <div class="h-8 rounded-full bg-[#2a2a2a] border border-white/10 text-xs text-zinc-200 flex items-center justify-center whitespace-nowrap shadow-lg">
          <button class="px-2.5 h-full rounded-full hover:bg-white/5 flex items-center gap-1" :class="showNoteColor ? 'bg-white/10' : ''" data-testid="sticky-color" title="颜色" @click.stop="toggleNotePop('color')">
            <span class="w-3.5 h-3.5 rounded-full border border-white/30" :style="{ background: noteColorHex }" />颜色
          </button>
          <span class="w-px h-3 bg-white/10" />
          <button class="px-2.5 h-full font-bold" :class="noteBold ? 'bg-white/15 text-white' : 'hover:bg-white/5'" data-testid="sticky-bold" title="加粗" @click.stop="toggleNoteFmt('bold')">B</button>
          <button class="px-2.5 h-full line-through" :class="noteStrike ? 'bg-white/15 text-white' : 'hover:bg-white/5'" data-testid="sticky-strike" title="删除线" @click.stop="toggleNoteFmt('strike')">S</button>
          <button class="px-2.5 h-full italic" :class="noteItalic ? 'bg-white/15 text-white' : 'hover:bg-white/5'" data-testid="sticky-italic" title="倾斜" @click.stop="toggleNoteFmt('italic')">I</button>
          <button class="px-2.5 h-full underline" :class="noteUnderline ? 'bg-white/15 text-white' : 'hover:bg-white/5'" data-testid="sticky-underline" title="下划线" @click.stop="toggleNoteFmt('underline')">U</button>
          <span class="w-px h-3 bg-white/10" />
          <button class="px-2.5 h-full rounded-full hover:bg-white/5" :class="showNoteSize ? 'bg-white/10' : ''" data-testid="sticky-fontsize" :title="`字号：${noteFontSizeLabel}`" @click.stop="toggleNotePop('size')">{{ noteFontSizeLabel }}</button>
          <span class="w-px h-3 bg-white/10" />
          <button class="px-2 h-full rounded-full hover:bg-white/5" :class="noteReaction ? 'bg-white/15 text-white' : ''" data-testid="sticky-emoji" title="添加表情" @click.stop="toggleNotePop('emoji')"><Smile class="h-4 w-4" /></button>
          <button class="px-2.5 h-full rounded-full hover:bg-white/5" :class="noteShowAuthor ? 'bg-white/15 text-white' : ''" data-testid="sticky-author" :title="noteShowAuthor ? '隐藏作者' : '显示作者'" @click.stop="toggleNoteAuthor">{{ noteShowAuthor ? '隐藏作者' : '显示作者' }}</button>
        </div>
        <!-- 颜色弹窗：Neutral/Cyan/Indigo/Purple/Orange/Yellow（当前打勾），点后变色并自动关闭 -->
        <div v-if="showNoteColor" class="absolute left-1/2 -translate-x-1/2 w-[210px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1 z-30" :class="notePopDown ? 'top-[40px]' : 'bottom-[40px]'" data-testid="sticky-color-pop">
          <button v-for="c in NOTE_COLORS" :key="c.name" class="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-zinc-200 hover:bg-white/5" @click.stop="pickNoteColor(c.name)">
            <span class="w-5 h-5 rounded-full border border-white/20" :style="{ background: c.hex }" />
            <span class="flex-1 text-left">{{ c.name }}</span>
            <Check v-if="noteColorName === c.name" class="h-3.5 w-3.5" />
          </button>
        </div>
        <!-- 字号下拉：自动/小字/正文/标题/大标题，Esc 关闭 -->
        <div v-if="showNoteSize" class="absolute left-1/2 -translate-x-1/2 w-[150px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1 z-30" :class="notePopDown ? 'top-[40px]' : 'bottom-[40px]'" data-testid="sticky-fontsize-pop">
          <button v-for="s in NOTE_FONT_SIZES" :key="s.key" class="w-full flex items-center px-3 py-2 text-[13px] text-zinc-200 hover:bg-white/5" @click.stop="pickNoteFontSize(s.key)">
            <span class="flex-1 text-left">{{ s.label }}</span>
            <Check v-if="noteFontSizeKey === s.key" class="h-3.5 w-3.5" />
          </button>
        </div>
        <!-- 表情弹窗：6 个，点后在便签底部贴反应簇（不在正文插入），再点取消 -->
        <div v-if="showNoteEmoji" class="absolute left-1/2 -translate-x-1/2 rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg p-2 z-30 flex gap-1" :class="notePopDown ? 'top-[40px]' : 'bottom-[40px]'" data-testid="sticky-emoji-pop">
          <button v-for="e in NOTE_EMOJIS" :key="e" class="w-9 h-9 rounded-lg text-xl hover:bg-white/10 flex items-center justify-center" :class="noteReaction === e ? 'bg-white/15' : ''" @click.stop="pickNoteReaction(e)">{{ e }}</button>
        </div>
      </div>
    </div>

    <!-- 标题行 -->
    <div class="flex items-center gap-1.5 h-6 mb-1 px-0.5 text-[13px] text-zinc-200">
      <component :is="kindIcon" class="w-4 h-4 text-zinc-300" />
      <input v-if="renaming" v-model="labelInput" class="w-24 bg-[#2a2a2a] border border-white/20 rounded px-1 py-0.5 text-xs outline-none" @blur="finishRename" @keydown.enter="finishRename" @click.stop />
      <span v-else class="truncate">{{ data.label }}</span>
      <!-- 标签圆点：Add tags 后标题右侧出现对应色圆点 -->
      <span v-if="data.tag" class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ background: tagColorByKey(String(data.tag)) }" :title="tagNameByKey(String(data.tag))" />
      <span class="flex-1" />
      <button class="text-zinc-500 hover:text-zinc-200 leading-none" title="Add tags" data-testid="node-tags-btn" @click.stop="openTagsMenu"><Tag class="h-3.5 w-3.5" /></button>
      <button class="text-zinc-500 hover:text-zinc-200 leading-none" title="重命名" @click.stop="startRename"><Pencil class="h-3.5 w-3.5" /></button>
    </div>

    <!-- 卡片 -->
    <div class="relative rounded-lg overflow-visible" :class="selected ? 'outline outline-1 outline-white/80' : 'outline outline-1 outline-transparent'" :style="cardStyle">
      <!-- 8 个缩放手柄（选中态，纯展示） -->
      <template v-if="selected">
        <span v-for="p in handlePositions" :key="p" class="absolute w-2.5 h-2.5 bg-white rounded-[2px] z-20 pointer-events-none" :style="handleStyle(p)" />
      </template>

      <!-- 文本 -->
      <div v-if="kind === 'text'" class="rounded-lg min-h-[120px] flex items-center justify-center p-4" :style="{ background: String(data.bgColor || '#262626') }">
        <textarea v-if="editingText" v-model="textInput" rows="3" class="w-full bg-transparent outline-none resize-none text-sm text-zinc-200 text-center placeholder:text-zinc-500" placeholder="双击编辑文本" @blur="finishTextEdit" @keydown.enter.exact.prevent="finishTextEdit" @click.stop />
        <p v-else class="text-sm text-zinc-500 text-center leading-relaxed" @dblclick.stop="startTextEdit">{{ String(data.prompt || '双击编辑文本') }}</p>
      </div>

      <!-- 图片 -->
      <div v-else-if="kind === 'image'" class="rounded-lg bg-[#1e1e1e] min-h-[180px] flex flex-col items-center justify-center gap-2 text-zinc-500">
        <ImageIcon class="w-6 h-6" />
        <p class="text-[13px]">暂无图片</p>
      </div>

      <!-- 视频 16:9 -->
      <div v-else-if="kind === 'video'" class="rounded-lg bg-[#1e1e1e] aspect-video flex flex-col items-center justify-center gap-2 text-zinc-500">
        <Video class="w-7 h-7" />
        <p class="text-[13px]">暂无视频</p>
      </div>

      <!-- 音频 -->
      <div v-else-if="kind === 'audio'" class="rounded-lg bg-[#1e1e1e] min-h-[120px] flex flex-col items-center justify-center gap-2 text-zinc-500">
        <AudioLines class="w-6 h-6" />
        <p class="text-[13px]">暂无音频</p>
      </div>

      <!-- 主体 -->
      <div v-else-if="kind === 'subject'" class="rounded-lg bg-[#1e1e1e] min-h-[200px] p-4 text-[13px]">
        <p class="text-zinc-200">@ 主体 1 <button class="text-zinc-500 hover:text-zinc-200" @click.stop="toast('编辑主体')"><Pencil class="h-3.5 w-3.5" /></button></p>
        <p class="text-zinc-500 mt-2">添加描述…</p>
        <div class="mt-6 space-y-2 text-center">
          <button class="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200" @click.stop="emitWin('stardream:canvas-open-studio')">生成新角色</button>
          <button class="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200" @click.stop="emitWin('stardream:canvas-open-studio')">导入主体</button>
          <button class="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200" @click.stop="pickFile"><Plus class="mr-1 inline h-3.5 w-3.5" :stroke-width="2" />添加素材</button>
        </div>
      </div>

      <!-- 3D 模型 -->
      <div v-else-if="kind === 'model3d'" class="rounded-lg bg-[#1e1e1e] min-h-[180px] flex flex-col items-center justify-center gap-2 text-zinc-500">
        <Box class="w-6 h-6" />
        <p class="text-[13px]">暂无3D 模型</p>
      </div>

      <!-- 导演台 -->
      <div v-else-if="kind === 'director'" class="rounded-lg bg-[#1e1e1e] min-h-[160px] p-5 flex flex-col items-center justify-center gap-3 text-center">
        <p class="text-[13px] text-zinc-400 leading-relaxed">在 3D 空间中设计角色、机位与镜头</p>
        <button class="px-4 py-2 rounded-full bg-white text-black text-[13px] hover:bg-zinc-200" @click.stop="emitWin('stardream:canvas-open-director')">进入导演台</button>
      </div>

      <!-- 图层编辑 -->
      <div v-else-if="kind === 'layer'" class="rounded-lg bg-[#1e1e1e] min-h-[160px] p-5 flex flex-col items-center justify-center gap-2 text-center relative">
        <p class="text-sm text-zinc-200">多图融合</p>
        <p class="text-[13px] text-zinc-500">添加图片，创作融合画面</p>
        <button class="mt-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-[13px] text-zinc-200" data-testid="layer-add-image" @click.stop="showLayerMenu = !showLayerMenu">添加图片</button>
        <!-- 添加图片菜单（2026-12-10 普查原样 3 项）：上传图片 / 从资产库添加 / 从画布选择 -->
        <div v-if="showLayerMenu" class="absolute left-1/2 -translate-x-1/2 top-full mt-2 z-30 w-[200px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1 text-left" data-testid="layer-add-menu">
          <button class="w-full text-left px-3 py-2.5 text-[13px] text-zinc-200 hover:bg-white/5" data-testid="layer-menu-upload" @click.stop="layerPick('upload')">上传图片</button>
          <button class="w-full text-left px-3 py-2.5 text-[13px] text-zinc-200 hover:bg-white/5" data-testid="layer-menu-asset" @click.stop="layerPick('asset')">从资产库添加</button>
          <button class="w-full text-left px-3 py-2.5 text-[13px] text-zinc-200 hover:bg-white/5" data-testid="layer-menu-canvas" @click.stop="layerPick('canvas')">从画布选择</button>
        </div>
        <p v-if="layerImages.length" class="text-[12px] text-zinc-400">已添加 {{ layerImages.length }} 张图片</p>
      </div>

      <!-- 便签：卡内只剩正文 + 反应簇 + 作者；工具条在卡片上方浮现（见上），卡片左右两侧为尺寸切换按钮 -->
      <div v-else-if="kind === 'note'" class="rounded-lg text-zinc-800 flex flex-col" :style="{ background: noteColorHex, minHeight: noteSizePx + 'px' }">
        <textarea v-if="editingNote" v-model="noteInput" rows="8" class="flex-1 bg-transparent outline-none resize-none p-3 placeholder:text-zinc-500" :style="noteTextStyle" placeholder="双击编辑便签" @blur="finishNoteEdit" @click.stop />
        <p v-else class="flex-1 p-3 leading-relaxed" :style="hasNoteText ? noteTextStyle : {}" @dblclick.stop="startNoteEdit">{{ String(data.prompt || '双击编辑便签') }}</p>
        <!-- 反应簇：点表情后贴在便签底部，不插入正文 -->
        <div v-if="noteReaction" class="px-3 pb-2">
          <span class="inline-flex items-center rounded-full bg-black/10 px-2 py-1 text-base leading-none">{{ noteReaction }}</span>
        </div>
        <!-- 作者：点“显示作者”后右下角出现头像 + 用户名 -->
        <div v-if="noteShowAuthor" class="flex items-center justify-end gap-1.5 px-3 pb-2.5 text-[12px] text-zinc-700">
          <span class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-medium text-white" :style="{ background: user.user.avatarColor }">{{ user.user.name.slice(0, 1) }}</span>
          <span>{{ user.user.name }}</span>
        </div>
        <!-- 尺寸标：官方便签右下角“320×320” -->
        <div class="flex justify-end px-2 pb-1">
          <span class="text-[11px] text-zinc-500">{{ noteSizePx }}×{{ noteSizePx }}</span>
        </div>
      </div>

      <!-- 时间线 -->
      <div v-else-if="kind === 'timeline'" class="rounded-lg bg-[#1e1e1e] h-[210px] p-3 flex flex-col text-[12px]">
        <div class="flex items-center gap-1.5 text-zinc-400">
          <button class="flex items-center gap-1 px-2 py-1 rounded hover:bg-white/5 disabled:opacity-40" disabled title="分割"><Scissors class="w-3.5 h-3.5" />分割</button>
          <button class="flex items-center gap-1 px-2 py-1 rounded hover:bg-white/5 disabled:opacity-40" disabled title="删除"><Trash2 class="w-3.5 h-3.5" />删除</button>
          <button class="flex items-center gap-1 px-2 py-1 rounded hover:bg-white/5 disabled:opacity-40" disabled title="添加文字"><Type class="w-3.5 h-3.5" />添加文字</button>
          <button class="flex items-center gap-1 px-2 py-1 rounded hover:bg-white/5 disabled:opacity-40" disabled title="智能字幕"><Captions class="w-3.5 h-3.5" />智能字幕</button>
          <span class="flex-1" />
          <button class="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center" title="播放" @click.stop="toast('播放时间线')"><Play class="h-3.5 w-3.5" fill="currentColor" /></button>
          <span class="text-zinc-300">00:00 / 00:00</span>
          <span class="flex-1" />
          <button class="px-2 py-1 rounded hover:bg-white/5" title="导出时间线" @click.stop="toast('导出时间线')"><Download class="w-3.5 h-3.5" /></button>
          <button class="px-2 py-1 rounded hover:bg-white/5" @click.stop="toast('全屏编辑')">全屏编辑</button>
          <button class="px-2 py-1 rounded hover:bg-white/5" title="静音" @click.stop="toast('静音')"><VolumeX class="w-3.5 h-3.5" /></button>
        </div>
        <!-- 刻度尺 00:00–00:30 -->
        <div class="relative h-5 mt-2 mx-1 border-b border-white/10">
          <span v-for="t in ['00:00', '00:05', '00:10', '00:15', '00:20', '00:25', '00:30']" :key="t" class="absolute -top-0.5 text-[11px] text-zinc-500" :style="{ left: rulerPos(t) }">{{ t }}</span>
          <span class="absolute top-0 bottom-0 w-px bg-red-500" style="left: 0" />
        </div>
        <!-- 轨道区：只有 1 条视频轨 -->
        <div class="relative flex-1 mt-2 rounded bg-[#262626] flex items-center justify-center">
          <div class="relative">
            <button class="text-[13px] text-zinc-400 hover:text-zinc-200" @click.stop="showTlMenu = !showTlMenu"><Plus class="mr-1 inline h-3.5 w-3.5" :stroke-width="2" />添加素材到时间线</button>
            <div v-if="showTlMenu" class="absolute left-1/2 -translate-x-1/2 bottom-8 z-30 w-[230px] rounded-xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1 text-left">
              <button class="w-full text-left px-3 py-2.5 text-[13px] text-zinc-200 hover:bg-white/5" @click.stop="tlPick('file')">本地上传</button>
              <button class="w-full text-left px-3 py-2.5 text-[13px] text-zinc-200 hover:bg-white/5" @click.stop="tlPick('import')">从资产库添加</button>
              <button class="w-full text-left px-3 py-2.5 text-[13px] text-zinc-200 hover:bg-white/5" @click.stop="tlPick('canvas')">从画布选择</button>
            </div>
          </div>
        </div>
        <p class="text-center text-[11px] text-zinc-500 mt-1.5">拖动片段可调整顺序，也可按 Shift + 左右方向键。</p>
      </div>

      <!-- 便签尺寸切换：卡片左右两侧各一个（Switch sticky note size，选中时显示），两种尺寸间切换 -->
      <template v-if="kind === 'note' && selected">
        <button class="absolute top-1/2 -translate-y-1/2 -left-3.5 z-20 w-7 h-7 rounded-full bg-white text-zinc-800 shadow flex items-center justify-center" title="Switch sticky note size" data-testid="sticky-size-left" @click.stop="toggleNoteSize"><ArrowLeftRight class="h-3.5 w-3.5" /></button>
        <button class="absolute top-1/2 -translate-y-1/2 -right-3.5 z-20 w-7 h-7 rounded-full bg-white text-zinc-800 shadow flex items-center justify-center" title="Switch sticky note size" data-testid="sticky-size-right" @click.stop="toggleNoteSize"><ArrowLeftRight class="h-3.5 w-3.5" /></button>
      </template>

      <!-- 连接点：官方——便签完全没有＋；导演台/图层编辑/时间线只有左侧＋；其余节点左右各一
           （2026-12-10 画布普查：便签“全画布唯一没有连接点的节点”；导演台/图层编辑/时间线“只有左侧＋、无右侧＋”） -->
      <Handle v-if="kind !== 'note'" type="target" :position="Position.Left" class="tl-handle" @click.stop="onTargetHandleClick">
        <Plus class="h-3 w-3 text-zinc-800" :stroke-width="2.5" />
      </Handle>
      <Handle v-if="kind !== 'note' && !['director', 'layer', 'timeline'].includes(kind)" type="source" :position="Position.Right" class="tl-handle" @click.stop="onSourceHandleClick">
        <Plus class="h-3 w-3 text-zinc-800" :stroke-width="2.5" />
      </Handle>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import { ArrowLeftRight, AudioLines, Box, Captions, Check, Clapperboard, Download, Image as ImageIcon, Layers, ListVideo, Music, Pencil, Play, Plus, Scissors, Smile, StickyNote, Tag, Trash2, Type, User, Video, VolumeX } from 'lucide-vue-next'
import { useUiStore } from '../../stores/ui'
import { useUserStore } from '../../stores/user'
import { tagColorByKey, tagNameByKey } from './useCanvasHistory'

const props = defineProps<{ id: string; data: Record<string, unknown>; selected?: boolean }>()
const ui = useUiStore()
const user = useUserStore()
const kind = computed(() => String(props.data.type ?? 'text'))

const nodeWidth = computed(() => {
  if (kind.value === 'video') return 590
  if (kind.value === 'timeline') return 1200
  if (kind.value === 'note') return String(props.data.noteSize ?? 'large') === 'small' ? 240 : 320
  return 330
})
const cardStyle = computed(() => {
  if (kind.value === 'note') return {}
  if (kind.value === 'timeline') return {}
  return {}
})
const kindIcon = computed(() => {
  const map: Record<string, unknown> = {
    text: Type, image: ImageIcon, video: Video, audio: AudioLines, timeline: ListVideo,
    subject: User, model3d: Box, director: Clapperboard, layer: Layers, note: StickyNote,
  }
  return map[kind.value] ?? Type
})

// 8 个缩放手柄位置：四角 + 四边中点（纯展示）
const handlePositions = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
function handleStyle(p: string): Record<string, string> {
  const base: Record<string, string> = { transform: 'translate(-50%,-50%)' }
  const pos: Record<string, Record<string, string>> = {
    nw: { left: '0', top: '0' }, n: { left: '50%', top: '0' }, ne: { left: '100%', top: '0' },
    e: { left: '100%', top: '50%' }, se: { left: '100%', top: '100%' }, s: { left: '50%', top: '100%' },
    sw: { left: '0', top: '100%' }, w: { left: '0', top: '50%' },
  }
  return { ...base, ...pos[p] }
}

function toast(msg: string) { ui.showToast(msg) }
function emitWin(name: string, detail: Record<string, unknown> = {}) {
  window.dispatchEvent(new CustomEvent(name, { detail: { nodeId: props.id, ...detail } }))
}
function nodeChanged() { emitWin('stardream:canvas-node-changed') }
function pickFile() { emitWin('stardream:canvas-pick-file') }

// 连接点：点右侧 source ＋ 弹出“添加节点”菜单（父级监听）；左侧 target ＋ 仅提示
function onSourceHandleClick(e: MouseEvent) {
  emitWin('stardream:canvas-add-menu', { x: e.clientX, y: e.clientY })
}
function onTargetHandleClick() { /* 拖拽连线入口，单击无操作 */ }

// Add tags：标题旁标签图标，点开编辑器的 Canvas tags 工具条（父级监听）
function openTagsMenu(e: MouseEvent) {
  emitWin('stardream:canvas-tags-menu', { x: e.clientX, y: e.clientY })
}

// 重命名
const renaming = ref(false)
const labelInput = ref('')
function startRename() { labelInput.value = String(props.data.label ?? ''); renaming.value = true }
function finishRename() {
  if (labelInput.value.trim()) { props.data.label = labelInput.value.trim(); nodeChanged() }
  renaming.value = false
}

// 文本节点：双击编辑文字，改后保存到 data.prompt
const editingText = ref(false)
const textInput = ref('')
function startTextEdit() { textInput.value = String(props.data.prompt ?? ''); editingText.value = true }
function finishTextEdit() { props.data.prompt = textInput.value; editingText.value = false; nodeChanged() }

// 文本背景色：无颜色（默认深灰）/青绿/靛蓝/紫/橙/黄
const showBgColors = ref(false)
const bgColors = [
  { name: '无颜色', value: '' },
  { name: '青绿色', value: '#0f766e' },
  { name: '靛蓝色', value: '#3730a3' },
  { name: '紫色', value: '#6b21a8' },
  { name: '橙色', value: '#9a3412' },
  { name: '黄色', value: '#a16207' },
]
function pickBgColor(v: string) {
  props.data.bgColor = v
  showBgColors.value = false
  nodeChanged()
}

// 便签编辑
const editingNote = ref(false)
const noteInput = ref('')
function startNoteEdit() { noteInput.value = String(props.data.prompt ?? ''); editingNote.value = true }
function finishNoteEdit() { props.data.prompt = noteInput.value; editingNote.value = false; nodeChanged() }

// 便签工具条（2026-12-10 普查原样）：颜色 6 色 / 加粗 / 删除线 / 倾斜 / 下划线 / 字号 5 档 / 表情 6 个 / 显示作者
// 字段存进节点 data（父级 save/load 经透传持久化），改后触发保存
const NOTE_COLORS = [
  { name: 'Neutral', hex: '#f4f4f5' },
  { name: 'Cyan', hex: '#cffafe' },
  { name: 'Indigo', hex: '#e0e7ff' },
  { name: 'Purple', hex: '#ede9fe' },
  { name: 'Orange', hex: '#ffedd5' },
  { name: 'Yellow', hex: '#fde68a' },
]
const NOTE_FONT_SIZES = [
  { key: 'auto', label: '自动', px: 14 },
  { key: 'small', label: '小字', px: 12 },
  { key: 'body', label: '正文', px: 16 },
  { key: 'title', label: '标题', px: 20 },
  { key: 'large', label: '大标题', px: 24 },
]
const NOTE_EMOJIS = ['👍', '❤️', '🔥', '🎉', '✅', '🚀']
const noteColorName = computed(() => String(props.data.noteColor ?? 'Yellow'))
const noteColorHex = computed(() => NOTE_COLORS.find((c) => c.name === noteColorName.value)?.hex ?? '#fde68a')
const noteBold = computed(() => props.data.noteBold === true)
const noteStrike = computed(() => props.data.noteStrike === true)
const noteItalic = computed(() => props.data.noteItalic === true)
const noteUnderline = computed(() => props.data.noteUnderline === true)
const noteFontSizeKey = computed(() => String(props.data.noteFontSize ?? 'auto'))
const noteFontSizeLabel = computed(() => NOTE_FONT_SIZES.find((s) => s.key === noteFontSizeKey.value)?.label ?? '自动')
const noteReaction = computed(() => String(props.data.noteReaction ?? ''))
const noteShowAuthor = computed(() => props.data.noteShowAuthor === true)
const noteSizePx = computed(() => String(props.data.noteSize ?? 'large') === 'small' ? 240 : 320)
const hasNoteText = computed(() => String(props.data.prompt ?? '').trim().length > 0)
const noteTextStyle = computed(() => {
  const size = NOTE_FONT_SIZES.find((s) => s.key === noteFontSizeKey.value)?.px ?? 14
  const deco = [noteStrike.value ? 'line-through' : '', noteUnderline.value ? 'underline' : ''].filter(Boolean).join(' ')
  return { fontSize: size + 'px', fontWeight: noteBold.value ? 700 : 400, fontStyle: noteItalic.value ? 'italic' : 'normal', textDecoration: deco || 'none' }
})
const showNoteColor = ref(false)
const showNoteSize = ref(false)
const showNoteEmoji = ref(false)
// 便签弹窗展开方向：默认向上；便签贴近画布顶部、工具条离视口顶不足 260px 时向下展开，防顶出视口
const stickyToolbarRef = ref<HTMLElement | null>(null)
const notePopDown = ref(false)
function updateNotePopDirection() {
  void nextTick(() => {
    const top = stickyToolbarRef.value?.getBoundingClientRect().top ?? 999
    notePopDown.value = top < 260
  })
}
function setNoteField(key: string, value: unknown) { props.data[key] = value; nodeChanged() }
function toggleNotePop(which: 'color' | 'size' | 'emoji') {
  showNoteColor.value = which === 'color' ? !showNoteColor.value : false
  showNoteSize.value = which === 'size' ? !showNoteSize.value : false
  showNoteEmoji.value = which === 'emoji' ? !showNoteEmoji.value : false
  if (showNoteColor.value || showNoteSize.value || showNoteEmoji.value) updateNotePopDirection()
}
function toggleNoteFmt(which: 'bold' | 'strike' | 'italic' | 'underline') {
  const key = { bold: 'noteBold', strike: 'noteStrike', italic: 'noteItalic', underline: 'noteUnderline' }[which]
  setNoteField(key, !(props.data[key] === true))
}
function pickNoteColor(name: string) { setNoteField('noteColor', name); showNoteColor.value = false }
function pickNoteFontSize(key: string) { setNoteField('noteFontSize', key); showNoteSize.value = false }
function pickNoteReaction(e: string) { setNoteField('noteReaction', noteReaction.value === e ? '' : e); showNoteEmoji.value = false }
function toggleNoteAuthor() { setNoteField('noteShowAuthor', !noteShowAuthor.value) }
function toggleNoteSize() { setNoteField('noteSize', String(props.data.noteSize ?? 'large') === 'small' ? 'large' : 'small') }

// 图层编辑“添加图片”菜单：上传图片（系统文件选择框）/ 从资产库添加（导入资产弹窗）/ 从画布选择（拾取模式）
const showLayerMenu = ref(false)
const layerImages = computed(() => (Array.isArray(props.data.layerImages) ? props.data.layerImages as string[] : []))
function layerPick(which: 'upload' | 'asset' | 'canvas') {
  showLayerMenu.value = false
  if (which === 'upload') pickFile()
  else if (which === 'asset') emitWin('stardream:canvas-open-import', { context: 'layer' })
  else emitWin('stardream:canvas-pick-mode', { kind: 'layer' })
}

// Esc 关闭本节点内的浮动弹窗（颜色/字号/表情/背景色/图层菜单/时间线菜单）；父级 Esc 另行处理画布级浮层
function onNoteKeyDown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  showNoteColor.value = false; showNoteSize.value = false; showNoteEmoji.value = false
  showBgColors.value = false; showLayerMenu.value = false; showTlMenu.value = false
}
onMounted(() => window.addEventListener('keydown', onNoteKeyDown))
onUnmounted(() => window.removeEventListener('keydown', onNoteKeyDown))

// 时间线：刻度位置（00:00–00:30 均匀分布）与添加素材菜单
const showTlMenu = ref(false)
function rulerPos(t: string) {
  const sec = Number(t.split(':')[1])
  return `${(sec / 30) * 100}%`
}
function tlPick(which: string) {
  showTlMenu.value = false
  if (which === 'file') pickFile()
  else if (which === 'import') emitWin('stardream:canvas-open-import')
  else toast('从画布选择素材')
}

// 未用到 Music（保留给音频态图标备选时再启用）
void Music
</script>

<style scoped>
.tl-handle {
  width: 20px !important;
  height: 20px !important;
  min-width: 20px !important;
  min-height: 20px !important;
  border-radius: 9999px !important;
  background: #fff !important;
  border: 1px solid rgba(0, 0, 0, 0.2) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  opacity: 0.55;
  cursor: pointer;
}
.vue-flow__node.selected .tl-handle,
.tl-handle:hover {
  opacity: 1;
}
</style>
