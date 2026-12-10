<!-- 客服中心（全局唯一）：右下角浮钮在 App.vue，所有主布局页面共用同一个
     面板 + 智能客服聊天窗。面板：搜索、常用工具、热门问题 5 条、底部“在线客服”
     打开智能客服聊天窗。 -->
<template>
  <div v-if="ui.showSupport" class="fixed inset-0 z-40 bg-black/50" @click="ui.showSupport = false" />
  <aside v-if="ui.showSupport" data-testid="support-panel" class="fixed right-0 top-0 z-50 flex h-full w-[360px] flex-col border-l border-white/10 bg-[#16161b]">
    <div class="flex items-center justify-between border-b border-white/10 px-4 py-4">
      <h2 class="text-[17px] font-semibold text-white">客服中心</h2>
      <button class="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white" title="关闭" @click="ui.showSupport = false"><X class="h-4 w-4" /></button>
    </div>
    <div class="px-4 pt-4">
      <div class="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2">
        <Search class="h-4 w-4 shrink-0 text-zinc-500" />
        <input v-model="supportQuery" class="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500" placeholder="搜索问题" />
      </div>
    </div>
    <div class="flex-1 overflow-y-auto px-4 py-4">
      <h3 class="text-sm font-medium text-zinc-300">常用工具</h3>
      <div class="mt-2 flex flex-wrap gap-2">
        <button v-for="tool in SUPPORT_TOOLS" :key="tool" class="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-[13px] text-zinc-200 hover:bg-white/10" @click="openSupportChat(tool)">{{ tool }}</button>
      </div>
      <div class="mt-6 flex items-center justify-between">
        <h3 class="text-sm font-medium text-zinc-300">服务记录</h3>
        <button class="text-xs text-zinc-500 hover:text-white" @click="ui.showToast('暂无服务记录')">更多</button>
      </div>
      <p class="mt-2 text-[13px] text-zinc-500">暂无服务记录</p>
      <h3 class="mt-6 text-sm font-medium text-zinc-300">热门问题</h3>
      <div class="mt-2">
        <button
          v-for="q in filteredQuestions"
          :key="q"
          class="block w-full border-b border-white/5 py-3 text-left text-sm text-zinc-200 hover:text-white"
          @click="openSupportChat(q)"
        >{{ q }}</button>
        <p v-if="!filteredQuestions.length" class="py-3 text-sm text-zinc-500">没有找到相关问题</p>
      </div>
    </div>
    <div class="border-t border-white/10 p-4">
      <button class="w-full rounded-full bg-white py-2.5 text-sm font-medium text-black hover:bg-zinc-200" @click="openSupportChat()">在线客服</button>
    </div>
  </aside>

  <!-- 智能客服聊天窗：从客服中心面板打开 -->
  <div v-if="showChat" data-testid="support-chat" class="fixed bottom-4 right-[376px] z-50 flex h-[520px] w-[360px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#16161b] shadow-2xl">
    <div class="flex items-center justify-between border-b border-white/10 px-4 py-3">
      <span>
        <span class="block text-[15px] font-semibold text-white">智能客服</span>
        <span class="block text-xs text-emerald-400">在线</span>
      </span>
      <button class="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white" title="关闭" @click="showChat = false"><X class="h-4 w-4" /></button>
    </div>
    <div ref="chatBody" class="flex-1 space-y-3 overflow-y-auto px-4 py-4">
      <div v-for="(msg, i) in chatMessages" :key="i" class="flex" :class="msg.role === 'user' ? 'justify-end' : 'justify-start'">
        <span class="max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed" :class="msg.role === 'user' ? 'bg-white text-black' : 'bg-white/10 text-zinc-100'">{{ msg.text }}</span>
      </div>
    </div>
    <div class="flex gap-2 overflow-x-auto px-4 pb-2" style="scrollbar-width: none">
      <button v-for="chip in CHAT_CHIPS" :key="chip" class="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10" @click="chatInput = chip; chatInputEl?.focus()">{{ chip }}</button>
    </div>
    <div class="flex items-center gap-2 border-t border-white/10 p-3">
      <input
        ref="chatInputEl"
        v-model="chatInput"
        class="w-full rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white outline-none placeholder:text-zinc-500"
        placeholder="请输入您的问题"
        @keydown.enter="sendChat"
      />
      <button class="shrink-0 rounded-full px-4 py-2 text-sm font-medium" :class="chatInput.trim() ? 'bg-white text-black' : 'cursor-default bg-white/10 text-zinc-500'" :disabled="!chatInput.trim()" @click="sendChat">发送</button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { Search, X } from 'lucide-vue-next'
import { useUiStore } from '../stores/ui'

const ui = useUiStore()

const supportQuery = ref('')
const SUPPORT_TOOLS = ['模型相关', '新会员专区', '开发票']
const HOT_QUESTIONS = [
  '如何购买积分？',
  '会员有哪些权益？',
  '生成的内容有水印怎么办？',
  '如何取消自动续费？',
  '画布可以分享给他人吗？',
]
const filteredQuestions = computed(() => {
  const q = supportQuery.value.trim()
  if (!q) return HOT_QUESTIONS
  return HOT_QUESTIONS.filter((x) => x.includes(q))
})

const showChat = ref(false)
const CHAT_CHIPS = ['业务办理', '服务评价', '意见反馈', '开发票', '新会员专区', '模型相关']
const chatMessages = ref<{ role: 'user' | 'bot'; text: string }[]>([
  { role: 'bot', text: '您好，我是即梦智能客服，请问有什么可以帮您？' },
])
const chatInput = ref('')
const chatBody = ref<HTMLElement | null>(null)
const chatInputEl = ref<HTMLInputElement | null>(null)
let chatTimer: ReturnType<typeof setTimeout> | null = null
function scrollChatToBottom() {
  void nextTick(() => {
    const el = chatBody.value
    if (el) el.scrollTop = el.scrollHeight
  })
}
function pushBotReply() {
  if (chatTimer) clearTimeout(chatTimer)
  chatTimer = setTimeout(() => {
    chatMessages.value.push({ role: 'bot', text: '已收到您的问题，正在为您查询相关内容，请稍候。' })
    scrollChatToBottom()
  }, 600)
}
function openSupportChat(prefill?: string) {
  showChat.value = true
  if (prefill) {
    chatMessages.value.push({ role: 'user', text: prefill })
    scrollChatToBottom()
    pushBotReply()
  }
  void nextTick(() => chatInputEl.value?.focus())
}
function sendChat() {
  const text = chatInput.value.trim()
  if (!text) return
  chatMessages.value.push({ role: 'user', text })
  chatInput.value = ''
  scrollChatToBottom()
  pushBotReply()
}

// 面板关闭时聊天窗一并关闭；Esc 先关聊天窗，再关面板
watch(() => ui.showSupport, (v) => { if (!v) showChat.value = false })
function onKeydown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (showChat.value) showChat.value = false
  else if (ui.showSupport) ui.showSupport = false
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  if (chatTimer) clearTimeout(chatTimer)
})
</script>
