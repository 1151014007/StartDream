<!-- AI 对话面板（画布编辑器右下角“与 AI 对话”打开的右侧抽屉）
     依据：即梦官网调研 2026-12-09 末尾“画布第二轮按钮普查 / 左下角缩放控件与右下角‘与 AI 对话’”整段。
     动效：全部直接出现/消失，不加过渡动画。 -->
<template>
  <div
    data-testid="chat-panel"
    :class="floating ? 'fixed z-50 shadow-2xl rounded-2xl overflow-hidden' : 'absolute right-0 top-0 bottom-0 z-40 border-l border-white/10'"
    :style="floating ? { left: floatPos.x + 'px', top: floatPos.y + 'px', width: floatSize.w + 'px', height: floatSize.h + 'px' } : { width: dockWidth + 'px' }"
    class="bg-[#111111] text-zinc-100 flex flex-col"
  >
    <!-- 停靠态左侧调宽条 -->
    <div
      v-if="!floating"
      class="absolute left-0 top-0 bottom-0 w-1 cursor-ew-resize z-10 hover:bg-white/20"
      title="调整对话面板大小"
      @mousedown.prevent="startDockResize"
    />
    <!-- 浮窗四向调大小手柄 -->
    <template v-if="floating">
      <div class="absolute right-0 top-0 bottom-0 w-1.5 cursor-ew-resize z-10" @mousedown.prevent="(e: MouseEvent) => startFloatResize(e, 'e')" />
      <div class="absolute left-0 right-0 bottom-0 h-1.5 cursor-ns-resize z-10" @mousedown.prevent="(e: MouseEvent) => startFloatResize(e, 's')" />
      <div class="absolute right-0 bottom-0 w-4 h-4 cursor-nwse-resize z-10" @mousedown.prevent="(e: MouseEvent) => startFloatResize(e, 'se')" />
    </template>

    <!-- ============ 顶栏 ============ -->
    <div
      class="flex items-center gap-2 px-3 py-2.5 border-b border-white/10 shrink-0 select-none"
      :class="floating ? 'cursor-move' : ''"
      @mousedown="floating ? startFloatDrag($event) : undefined"
    >
      <template v-if="!floating">
        <span class="text-[14px] font-medium">新会话</span>
        <button class="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[13px] text-zinc-300" title="会话列表" disabled>会话列表</button>
        <button class="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[13px] text-zinc-300" title="新建会话" @click="newSession">新建会话</button>
        <span class="flex-1" />
        <button data-testid="chat-to-float" class="px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-[13px] text-zinc-300" title="切换到浮窗" @click.stop="toFloat">切换到浮窗</button>
        <button data-testid="chat-close" class="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-zinc-400" title="收起" @click.stop="$emit('close')"><X class="w-4 h-4" /></button>
      </template>
      <template v-else>
        <button data-testid="chat-drag-handle" class="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[13px] text-zinc-300 cursor-move" title="移动对话面板" @mousedown.stop="startFloatDrag">移动对话面板</button>
        <span class="text-[14px] font-medium">新会话</span>
        <span class="flex-1" />
        <button data-testid="chat-dock" class="px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-[13px] text-zinc-300" title="固定到侧边栏" @click.stop="toDock">固定到侧边栏</button>
        <button data-testid="chat-close" class="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-zinc-400" title="收起" @click.stop="$emit('close')"><X class="w-4 h-4" /></button>
      </template>
    </div>

    <!-- ============ 中间：探索更多专业创作模式 / 消息 ============ -->
    <div class="flex-1 overflow-y-auto p-4 min-h-0">
      <div v-if="messages.length === 0" class="pt-2 text-center">
        <p class="text-base text-zinc-200">探索更多专业创作模式</p>
        <div v-if="pillsLoading" class="mt-4 text-[13px] text-zinc-500">加载中</div>
        <!-- 技能 pill：换行重排；浮窗默认 640×400 时中间区很矮，收紧上下间距保证 5 个 pill 两行全部在首屏可见、不被底部输入框裁切 -->
        <div v-else class="flex flex-wrap justify-center gap-2 mt-2" data-testid="chat-skill-pills">
          <button
            v-for="p in PILLS"
            :key="p.label"
            :data-testid="'chat-pill-' + p.chip"
            class="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[13px] hover:bg-white/10 disabled:opacity-50 flex items-center gap-1.5"
            :disabled="addingSkill !== null"
            @click="addSkillPill(p)"
          >
            <Loader2 v-if="addingSkill === p.label" class="w-3.5 h-3.5 animate-spin" />
            <span v-if="addingSkill !== null && addingSkill !== p.label" class="text-zinc-500">正在添加技能</span>
            <span v-else>{{ p.label }}</span>
            <span v-if="p.badge && addingSkill === null" class="text-[10px] px-1 rounded" :class="p.badge === 'Hot' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'">{{ p.badge }}</span>
          </button>
        </div>
        <div class="flex gap-2 mt-4 text-xs">
          <button class="flex-1 py-2 rounded-lg bg-white/5 text-zinc-500" disabled title="仅支持新建一个空会话">会话列表</button>
          <button class="flex-1 py-2 rounded-lg bg-white/5 text-zinc-500" disabled title="仅支持新建一个空会话">新建会话</button>
        </div>
      </div>
      <div v-else class="space-y-3 text-sm">
        <div v-for="m in messages" :key="m.id" class="rounded-xl px-3 py-2.5 leading-relaxed whitespace-pre-wrap" :class="m.role === 'user' ? 'bg-[#3b82f6]/15 ml-8' : 'bg-white/5 mr-8'">{{ m.text }}</div>
      </div>
    </div>

    <!-- ============ 创作设置底部弹窗（在输入框上方展开，底部按钮始终可见可点） ============ -->
    <div v-if="settingsOpen" data-testid="chat-create-settings" class="shrink-0 mx-3 mb-2 rounded-2xl border border-white/10 bg-[#1e1e1e] flex flex-col overflow-hidden max-h-[46%]">
      <div class="flex items-center gap-2 px-4 pt-3">
        <p class="text-[14px] font-medium flex-1">创作设置</p>
        <button class="w-7 h-7 rounded-lg hover:bg-white/10 text-zinc-400 flex items-center justify-center" title="关闭" @click="settingsOpen = false"><X class="h-4 w-4" /></button>
      </div>
      <div class="flex gap-1.5 px-4 pt-2">
        <button v-for="t in (['视频', '图片'] as const)" :key="t" :data-testid="'chat-settings-tab-' + t" class="px-3 py-1.5 rounded-full text-[13px]" :class="settingsTab === t ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="settingsTab = t">{{ t }}</button>
        <span class="flex-1" />
        <span class="text-[11px] text-zinc-500 self-center">第 {{ settingsGroup + 1 }} 组生成参数</span>
      </div>
      <div class="flex-1 overflow-y-auto px-4 py-3 space-y-4 min-h-0">
        <div>
          <p class="text-xs text-zinc-500 mb-2">模型</p>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="m in settingsModels" :key="m.name"
              class="px-3 py-1.5 rounded-full text-[13px] flex items-center gap-1"
              :class="settingsModelValue === m.name ? 'bg-white text-black' : 'bg-white/5 text-zinc-300 hover:bg-white/10'"
              @click="setSettingsModel(m.name)"
            >
              {{ m.name }}<Check v-if="settingsModelValue === m.name" class="w-3.5 h-3.5" />
              <span v-if="m.standardOnly" class="text-[10px] px-1 py-px rounded bg-white/10 text-zinc-400">Standard-only</span>
            </button>
          </div>
        </div>
        <div>
          <p class="text-xs text-zinc-500 mb-2">比例</p>
          <div class="flex flex-wrap gap-1.5">
            <button v-for="r in settingsRatios" :key="r" class="px-3 py-1.5 rounded-full text-[13px]" :class="settingsRatioValue === r ? 'bg-white text-black' : 'bg-white/5 text-zinc-300 hover:bg-white/10'" @click="setSettingsRatio(r)">{{ r }}<Check v-if="settingsRatioValue === r" class="ml-1 inline h-3.5 w-3.5" /></button>
          </div>
        </div>
        <div>
          <p class="text-xs text-zinc-500 mb-2">清晰度</p>
          <div class="flex flex-wrap gap-1.5">
            <button v-for="r in settingsRes" :key="r.name" class="px-3 py-1.5 rounded-full text-[13px] flex items-center gap-1" :class="settingsResValue === r.name ? 'bg-white text-black' : 'bg-white/5 text-zinc-300 hover:bg-white/10'" @click="setSettingsRes(r.name)">
              {{ r.name }}<Check v-if="settingsResValue === r.name" class="w-3.5 h-3.5" />
              <span v-if="r.standardOnly" class="text-[10px] px-1 py-px rounded bg-white/10 text-zinc-400">Standard-only</span>
            </button>
          </div>
        </div>
      </div>
      <div class="shrink-0 border-t border-white/10 px-4 py-3">
        <button data-testid="chat-settings-next-group" class="w-full py-2.5 rounded-full bg-white text-black text-[13px] hover:bg-zinc-200" @click="settingsGroup = settingsGroup === 0 ? 1 : 0">{{ settingsGroup === 0 ? '下一组生成参数' : '上一组生成参数' }}</button>
      </div>
    </div>

    <!-- ============ 底部输入框 ============ -->
    <div class="p-3 border-t border-white/10 shrink-0 relative">
      <!-- 引用参考 @ 浮层 -->
      <div v-if="mentionOpen" data-testid="chat-mention" class="absolute left-3 right-3 bottom-full mb-2 rounded-2xl border border-white/10 bg-[#1e1e1e] shadow-lg overflow-hidden z-30">
        <div class="flex items-center px-4 py-3 border-b border-white/10">
          <p class="text-[14px] font-medium flex-1">输入“@”引用素材</p>
          <button class="w-7 h-7 rounded-lg hover:bg-white/10 text-zinc-400 flex items-center justify-center" @click="mentionOpen = false"><X class="h-4 w-4" /></button>
        </div>
        <div class="flex max-h-[280px]">
          <div class="w-[180px] shrink-0 border-r border-white/10 py-1.5">
            <p class="px-3 py-1.5 text-[11px] text-zinc-500">添加参考</p>
            <button
              v-for="c in MENTION_CATS" :key="c.key"
              class="w-full flex items-center justify-between px-3 py-2.5 text-[13px] text-left hover:bg-white/5"
              :class="mentionCat === c.key ? 'bg-white/5 text-white' : 'text-zinc-300'"
              @mouseenter="mentionCat = c.key"
              @click="mentionCat = c.key"
            >
              <span>{{ c.label }}</span><ChevronRight class="w-4 h-4 text-zinc-500" />
            </button>
          </div>
          <div class="flex-1 overflow-y-auto py-1.5 min-w-0">
            <template v-if="mentionNodes.length === 0">
              <p class="px-3 py-3 text-[13px] text-zinc-500">没有相关内容</p>
            </template>
            <button
              v-for="n in mentionNodes" :key="n.id"
              :data-testid="'chat-mention-node-' + n.label"
              class="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] text-left hover:bg-white/5"
              @click="pickMentionNode(n)"
            >
              <span class="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center text-[11px] text-white" :style="{ background: nodeThumb(n) }">{{ kindShort(n.type) }}</span>
              <span class="flex-1 truncate text-zinc-200">{{ n.label }}</span>
              <span v-if="isMentioned(n.label)" class="text-[11px] text-[#3b82f6]">已选 ✓</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 自动模式下拉 -->
      <div v-if="autoOpen" data-testid="chat-auto-mode" class="absolute left-3 right-3 bottom-full mb-2 rounded-2xl border border-white/10 bg-[#1e1e1e] shadow-lg py-1.5 z-30 max-h-[300px] overflow-y-auto">
        <button
          v-for="m in AUTO_MODELS" :key="m"
          :data-testid="'chat-auto-' + m"
          class="w-full flex items-center gap-2 px-3 py-2.5 text-[13px] text-left hover:bg-white/5"
          :class="autoModel === m ? 'text-white' : 'text-zinc-300'"
          @click="autoModel = m; autoOpen = false"
        >
          <span class="flex-1">{{ m }}</span>
          <Check v-if="autoModel === m" class="w-4 h-4 text-[#3b82f6]" />
        </button>
      </div>

      <div class="rounded-2xl border border-white/10 bg-[#1e1e1e] p-3">
        <!-- 已选芯片行：技能芯片 / 引用芯片 -->
        <div v-if="chips.length > 0 || selectedNodeLabel" class="flex flex-wrap items-center gap-1.5 mb-2">
          <span v-for="(c, i) in chips" :key="c.kind + c.name + i" data-testid="chat-chip" class="flex items-center gap-1 px-2 py-1 rounded-full bg-[#3b82f6]/20 text-[#7db4ff] text-xs">
            {{ c.kind === 'mention' ? '@' : '' }}{{ c.name }}
            <button class="flex items-center justify-center text-zinc-400 hover:text-white" title="移除" @click="chips.splice(i, 1)"><X class="h-3 w-3" /></button>
          </span>
          <span v-if="selectedNodeLabel && !nodeChipDismissed" class="flex items-center gap-1 px-2 py-1 rounded-full bg-white/10 text-xs text-zinc-200">
            {{ selectedNodeLabel }}
            <button class="flex items-center justify-center text-zinc-400 hover:text-white" @click="nodeChipDismissed = true"><X class="h-3 w-3" /></button>
          </span>
          <span v-if="showTabHint" class="ml-1 text-[11px] text-zinc-500">按 <kbd class="px-1 py-px rounded bg-white/10 text-zinc-300 text-[10px]">Tab</kbd> 使用技能</span>
        </div>
        <textarea
          v-model="inputText"
          rows="2"
          data-testid="chat-input"
          class="w-full bg-transparent outline-none resize-none text-[14px] placeholder:text-zinc-500"
          placeholder="输入想法、剧本或上传参考，支持“/”使用技能，@添加主体，和 Agent 一起创作"
          @keydown.tab.prevent="onTabKey"
          @keydown.escape="closePopovers"
        />
        <div class="flex items-center gap-1 mt-1">
          <button class="w-7 h-7 rounded-full hover:bg-white/10 text-zinc-300 flex items-center justify-center" title="添加" @click="$emit('pick-file')"><Plus class="h-4 w-4" :stroke-width="2" /></button>
          <button data-testid="chat-create-settings-btn" class="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-xs text-zinc-300" title="创作设置" @click="settingsOpen = !settingsOpen; mentionOpen = false; autoOpen = false">创作设置</button>
          <button data-testid="chat-use-skill-btn" class="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-xs text-zinc-300" title="使用技能" @click="skillModalOpen = true; mentionOpen = false; autoOpen = false">使用技能</button>
          <button data-testid="chat-mention-btn" class="w-7 h-7 rounded-full hover:bg-white/10 text-zinc-300 flex items-center justify-center text-[13px]" title="引用参考" @click="mentionOpen = !mentionOpen; autoOpen = false; settingsOpen = false">@</button>
          <span class="flex-1" />
          <span class="relative">
            <button data-testid="chat-auto-btn" class="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-xs text-zinc-300 flex items-center gap-1.5" title="自动模式" @click="autoOpen = !autoOpen; mentionOpen = false">
              {{ autoModel }}
              <span v-if="autoModel === '自动模式'" class="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" title="New model available" />
              <ChevronDown class="w-3.5 h-3.5 text-zinc-500" />
            </button>
            <span v-if="autoModel === '自动模式'" class="absolute -top-5 left-0 whitespace-nowrap text-[11px] text-[#3b82f6]">New model available</span>
          </span>
          <button data-testid="chat-send" class="w-8 h-8 rounded-full text-sm leading-none flex items-center justify-center" :class="canSend ? 'bg-white text-black' : 'bg-[#262626] text-white/70'" :disabled="!canSend" title="发送消息" @click="sendChat"><ArrowUp class="h-4 w-4" :stroke-width="2" /></button>
        </div>
      </div>
      <p class="text-[11px] text-zinc-600 text-center mt-2">以上内容由 AI 生成</p>
    </div>
  </div>

  <!-- ============ “使用技能”弹窗：选择技能 ============ -->
  <div v-if="skillModalOpen" data-testid="chat-use-skill-modal" class="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center" @click.self="skillModalOpen = false">
    <div class="w-[640px] max-w-[94vw] max-h-[86vh] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
      <div class="flex items-center px-5 py-4 border-b border-white/10">
        <p class="text-base font-medium flex-1">选择技能</p>
        <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400 flex items-center justify-center" @click="skillModalOpen = false"><X class="h-4 w-4" /></button>
      </div>
      <div class="px-5 pt-3">
        <input v-model="skillSearch" data-testid="chat-skill-search" class="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-[13px] outline-none placeholder:text-zinc-500" placeholder="搜索技能…" />
      </div>
      <div class="flex-1 overflow-y-auto px-2 py-2 min-h-0">
        <button
          v-for="s in filteredSkills" :key="s.name"
          :data-testid="'chat-skill-item-' + s.name"
          class="w-full flex items-start gap-3 px-3 py-3 rounded-xl text-left hover:bg-white/5"
          @click="pickSkill(s)"
        >
          <span class="w-9 h-9 rounded-lg bg-[#3b82f6]/15 text-[#7db4ff] shrink-0 flex items-center justify-center text-[13px] font-medium">{{ s.name.slice(0, 1) }}</span>
          <span class="flex-1 min-w-0">
            <span class="block text-[14px] text-zinc-100">{{ s.name }}</span>
            <span class="block text-[12px] text-zinc-500 mt-0.5 leading-relaxed">{{ s.desc }}</span>
          </span>
          <span v-if="s.more" class="text-[12px] text-zinc-400 shrink-0 mt-1">更多选项 ›</span>
        </button>
        <p v-if="filteredSkills.length === 0" class="text-[13px] text-zinc-500 text-center py-6">没有找到相关技能</p>
      </div>
      <div class="flex items-center gap-2 px-5 py-3.5 border-t border-white/10">
        <button class="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-[13px] text-zinc-200" @click="skillModalOpen = false">新建技能</button>
        <button class="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-[13px] text-zinc-200" @click="skillModalOpen = false">管理技能</button>
        <span class="flex-1" />
        <span class="text-[11px] text-zinc-500">{{ filteredSkills.length }} 个技能</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { ArrowUp, Check, ChevronDown, ChevronRight, Loader2, Plus, X } from 'lucide-vue-next'

export interface ChatCanvasNode { id: string; label: string; type: string }
const props = defineProps<{ nodes: ChatCanvasNode[]; selectedNodeLabel?: string }>()
defineEmits<{ (e: 'close'): void; (e: 'pick-file'): void }>()

const EXAMPLE = '解释一下这个技能的使用方法'

// ---------- 技能 pill ----------
interface Pill { label: string; chip: string; badge?: string }
const PILLS: Pill[] = [
  { label: '/ 视频反解', chip: '视频反解', badge: 'New' },
  { label: '/ 剧本资产一站成片', chip: '剧本资产视频一条龙创作', badge: 'Hot' },
  { label: '/ 电影广告全能导演', chip: '一图成片-电影广告全能导演', badge: 'Hot' },
  { label: '/ 角色四视图', chip: '人物四视图' },
  { label: '/ 微表情导演', chip: 'AI演员微表情导演' },
]
const pillsLoading = ref(true)
const addingSkill = ref<string | null>(null)
let addTimer: ReturnType<typeof setTimeout> | undefined
onMounted(() => { setTimeout(() => { pillsLoading.value = false }, 1200) })

// ---------- 输入与芯片 ----------
const inputText = ref('')
const chips = ref<{ kind: 'skill' | 'mention'; name: string }[]>([])
const showTabHint = ref(false)
const nodeChipDismissed = ref(false)
watch(() => props.selectedNodeLabel, () => { nodeChipDismissed.value = false })
const canSend = computed(() => inputText.value.trim().length > 0 || chips.value.length > 0)

function applySkillChip(chipName: string) {
  chips.value = chips.value.filter((c) => c.kind !== 'skill')
  chips.value.unshift({ kind: 'skill', name: chipName })
  inputText.value = EXAMPLE
  showTabHint.value = true
}
function addSkillPill(p: Pill) {
  if (addingSkill.value) return
  addingSkill.value = p.label
  addTimer = setTimeout(() => {
    addingSkill.value = null
    applySkillChip(p.chip)
  }, 3000)
}
function onTabKey() {
  if (showTabHint.value) showTabHint.value = false
}

// ---------- 消息 ----------
const messages = ref<{ id: string; role: 'user' | 'ai'; text: string }[]>([])
let msgSeq = 0
function newSession() {
  messages.value = []
  inputText.value = ''
  chips.value = []
  showTabHint.value = false
}
function sendChat() {
  if (!canSend.value) return
  const parts = [...chips.value.map((c) => (c.kind === 'mention' ? '@' : '') + c.name)]
  if (inputText.value.trim()) parts.push(inputText.value.trim())
  const text = parts.join(' ')
  messages.value.push({ id: 'm-' + (++msgSeq), role: 'user', text })
  inputText.value = ''
  chips.value = []
  showTabHint.value = false
  setTimeout(() => {
    messages.value.push({ id: 'm-' + (++msgSeq), role: 'ai', text: '已收到，我来帮你把这个想法拆成可执行的创作步骤：先定脚本与分镜，再准备角色与参考素材，最后按顺序生成。' })
  }, 600)
}

// ---------- 使用技能弹窗 ----------
interface Skill { name: string; desc: string; more?: boolean }
const SKILLS: Skill[] = [
  { name: 'Goal', desc: '描述你的目标', more: true },
  { name: 'AI演员微表情导演', desc: '按时间轴设计细腻微表情，辅助生成角色表演视频', more: true },
  { name: '人物四视图', desc: '根据人物参考图生成造型统一的角色四视图', more: true },
  { name: '一图成片-电影广告全能导演', desc: '从一张图提炼视觉风格，制作电影、广告等多类型短片', more: true },
  { name: '剧本资产视频一条龙创作', desc: '从创意到剧本、角色资产和分镜，一站式生成短片' },
  { name: '视频反解', desc: '拆解参考视频的镜头与光影，生成可用于复刻和再创作的视频 Prompt' },
  { name: '创作分镜', desc: '为你生成创意转电影级分镜Prompt，内置运镜词典与导演风格库' },
  { name: '一站式营销视频创作', desc: '输入商品信息或推广需求，轻松做出 UGC 带货视频、品牌 TVC 或带货短剧。' },
  { name: '剧情短片', desc: '视频创作标准工作流程，想法创意-剧本-素材-分镜-生成视频全链路' },
  { name: '电商套图', desc: '生成风格统一的商品全套视觉素材，适用于各大电商平台' },
  { name: '海报设计', desc: '生成更有创意的海报内容，擅长营销场景和节日热点' },
  { name: '品牌设计', desc: '根据公司名称、业务与客群，生成品牌 Logo 与视觉方案' },
  { name: '科普视频制作', desc: '输入科学问题或参考资料，生成画面直观、讲解易懂的科普视频' },
]
const skillModalOpen = ref(false)
const skillSearch = ref('')
const filteredSkills = computed(() => {
  const q = skillSearch.value.trim()
  return SKILLS.filter((s) => !q || s.name.includes(q) || s.desc.includes(q))
})
function pickSkill(s: Skill) {
  skillModalOpen.value = false
  applySkillChip(s.name)
}

// ---------- 引用参考 @ ----------
const MENTION_CATS = [
  { key: 'subject', label: '主体' },
  { key: 'image', label: '图片' },
  { key: 'video', label: '视频' },
  { key: 'audio', label: '音频' },
  { key: 'text', label: '文本' },
] as const
const mentionOpen = ref(false)
const mentionCat = ref<string>('subject')
const mentionNodes = computed(() => props.nodes.filter((n) => n.type === mentionCat.value))
function isMentioned(label: string) { return chips.value.some((c) => c.kind === 'mention' && c.name === label) }
function pickMentionNode(n: ChatCanvasNode) {
  if (!isMentioned(n.label)) chips.value.push({ kind: 'mention', name: n.label })
  mentionOpen.value = false
}
function kindShort(t: string) {
  return { subject: '主体', image: '图片', video: '视频', audio: '音频', text: '文本' }[t] ?? '节点'
}
function nodeThumb(n: ChatCanvasNode) {
  const grads = ['linear-gradient(135deg,#0ea5e9,#6366f1)', 'linear-gradient(135deg,#f59e0b,#ef4444)', 'linear-gradient(135deg,#10b981,#0ea5e9)', 'linear-gradient(135deg,#8b5cf6,#ec4899)', 'linear-gradient(135deg,#64748b,#334155)']
  let h = 0
  for (const c of n.label) h = (h * 31 + c.charCodeAt(0)) % grads.length
  return grads[h]
}

// ---------- 自动模式 ----------
const AUTO_MODELS = [
  '自动模式', 'Doubao 2.1 Lite', 'Doubao 2.1 Pro 限免5次', 'GLM 5.3 Flash 限免', 'GLM 5.4 限免5次',
  'MiniMax M4 限免5次', 'Deepseek V4.1 Flash 限免5次', 'Deepseek V4 Pro', 'Qwen 3.8 Max 限免5次', 'Qwen 4 Max', 'Kimi K3.1 Pro',
]
const autoModel = ref('自动模式')
const autoOpen = ref(false)

// ---------- 创作设置 ----------
const settingsOpen = ref(false)
const settingsTab = ref<'视频' | '图片'>('视频')
const settingsGroup = ref(0)
interface ModelOpt { name: string; standardOnly?: boolean }
const VIDEO_MODELS: ModelOpt[] = [
  { name: '智能模型' },
  { name: '即梦 Seedance 2.5' }, { name: '即梦 Seedance 2.5样片模式', standardOnly: true },
  { name: '即梦 Seedance 2.5 Flash' }, { name: 'HappyWan' }, { name: 'HappyWan Prime', standardOnly: true },
  { name: '即梦 Seedance 2.0 VIP', standardOnly: true }, { name: '即梦 Seedance 2.0 Fast VIP', standardOnly: true },
  { name: '即梦 Seedance 2.0 mini' }, { name: '即梦 Seedance 1.0 Fast', standardOnly: true },
  { name: '影灵4.0', standardOnly: true }, { name: 'Wan 3.0 Prime', standardOnly: true }, { name: 'Wan 3.0', standardOnly: true },
  { name: 'HappyHorse 1.1', standardOnly: true }, { name: 'HappyHorse 1.0', standardOnly: true },
  { name: 'Vidu Q4', standardOnly: true }, { name: 'Vidu Q3', standardOnly: true }, { name: 'Vidu Q2', standardOnly: true },
]
const IMAGE_MODELS: ModelOpt[] = [
  { name: '智能模型' },
  { name: 'Seedream 5.5' }, { name: 'Seedream 5.0 Pro' }, { name: '即梦 ImageMax 1.0', standardOnly: true },
  { name: '图片模型 N-3.0', standardOnly: true }, { name: '图片模型 2.6 Flash', standardOnly: true },
  { name: '图片模型 2.6 Pro', standardOnly: true }, { name: '图片模型 2.5 Flash', standardOnly: true },
  { name: '图片美学模型 V8.2', standardOnly: true }, { name: 'Seedream 5.0 Flash', standardOnly: true },
  { name: 'Seedream 5.0 Lite', standardOnly: true }, { name: 'Anycook 1.0', standardOnly: true },
  { name: 'Seedream 4.7', standardOnly: true }, { name: 'Seedream 4.5', standardOnly: true },
]
const VIDEO_RATIOS = ['智能', '21:9', '16:9', '4:3', '1:1', '3:4', '9:16', '4:5', '5:4', '9:21']
const IMAGE_RATIOS = ['智能', '1:1', '3:4', '16:9', '4:3', '9:16', '2:3', '3:2', '21:9', '9:21', '4:5', '5:4', '1:2', '2:1', '1:3', '3:1']
const VIDEO_RES: ModelOpt[] = [
  { name: '智能' }, { name: '480P' }, { name: '720P' },
  { name: '1080P', standardOnly: true }, { name: '4K', standardOnly: true }, { name: '2K', standardOnly: true },
]
const IMAGE_RES: ModelOpt[] = [
  { name: '智能' }, { name: '1.5K' }, { name: '2K' },
  { name: '3K', standardOnly: true }, { name: '4K', standardOnly: true }, { name: '1K' }, { name: '8K', standardOnly: true },
]
const videoModel = ref('智能模型')
const videoRatio = ref('智能')
const videoRes = ref('智能')
const imageModel = ref('智能模型')
const imageRatio = ref('智能')
const imageRes = ref('智能')
const settingsModels = computed(() => (settingsTab.value === '视频' ? VIDEO_MODELS : IMAGE_MODELS))
const settingsRatios = computed(() => (settingsTab.value === '视频' ? VIDEO_RATIOS : IMAGE_RATIOS))
const settingsRes = computed(() => (settingsTab.value === '视频' ? VIDEO_RES : IMAGE_RES))
const settingsModelValue = computed(() => (settingsTab.value === '视频' ? videoModel.value : imageModel.value))
const settingsRatioValue = computed(() => (settingsTab.value === '视频' ? videoRatio.value : imageRatio.value))
const settingsResValue = computed(() => (settingsTab.value === '视频' ? videoRes.value : imageRes.value))
function setSettingsModel(v: string) { if (settingsTab.value === '视频') videoModel.value = v; else imageModel.value = v }
function setSettingsRatio(v: string) { if (settingsTab.value === '视频') videoRatio.value = v; else imageRatio.value = v }
function setSettingsRes(v: string) { if (settingsTab.value === '视频') videoRes.value = v; else imageRes.value = v }

// ---------- 浮窗：拖动 / 调大小 / 停靠 ===========
const floating = ref(false)
const dockWidth = ref(400)
const floatPos = ref({ x: 1240, y: 60 })
const floatSize = ref({ w: 640, h: 400 })
function toFloat() {
  floating.value = true
  floatPos.value = { x: Math.max(40, window.innerWidth - 680), y: 60 }
  floatSize.value = { w: 640, h: 400 }
}
function toDock() { floating.value = false }
function closePopovers() { autoOpen.value = false; mentionOpen.value = false }

function startFloatDrag(e: MouseEvent) {
  const el = e.target as HTMLElement
  if (el.closest('button') && !el.closest('[data-testid="chat-drag-handle"]')) return
  const sx = e.clientX - floatPos.value.x
  const sy = e.clientY - floatPos.value.y
  const move = (ev: MouseEvent) => {
    floatPos.value = {
      x: Math.min(Math.max(0, ev.clientX - sx), window.innerWidth - 120),
      y: Math.min(Math.max(0, ev.clientY - sy), window.innerHeight - 60),
    }
  }
  const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
  window.addEventListener('mousemove', move)
  window.addEventListener('mouseup', up)
}
function startFloatResize(e: MouseEvent, dir: 'e' | 's' | 'se') {
  const sx = e.clientX
  const sy = e.clientY
  const sw = floatSize.value.w
  const sh = floatSize.value.h
  const move = (ev: MouseEvent) => {
    if (dir === 'e' || dir === 'se') floatSize.value.w = Math.min(Math.max(400, sw + ev.clientX - sx), window.innerWidth - floatPos.value.x - 8)
    if (dir === 's' || dir === 'se') floatSize.value.h = Math.min(Math.max(300, sh + ev.clientY - sy), window.innerHeight - floatPos.value.y - 8)
  }
  const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
  window.addEventListener('mousemove', move)
  window.addEventListener('mouseup', up)
}
function startDockResize(e: MouseEvent) {
  const sx = e.clientX
  const sw = dockWidth.value
  const move = (ev: MouseEvent) => { dockWidth.value = Math.min(Math.max(320, sw - (ev.clientX - sx)), 640) }
  const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
  window.addEventListener('mousemove', move)
  window.addEventListener('mouseup', up)
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (autoOpen.value || mentionOpen.value || skillModalOpen.value || settingsOpen.value) {
      autoOpen.value = false; mentionOpen.value = false; skillModalOpen.value = false; settingsOpen.value = false
      e.stopPropagation()
    }
  }
}
onMounted(() => window.addEventListener('keydown', onKey, true))
onUnmounted(() => {
  window.removeEventListener('keydown', onKey, true)
  if (addTimer) clearTimeout(addTimer)
})
</script>
