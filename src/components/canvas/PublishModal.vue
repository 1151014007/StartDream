<!-- 发布短片弹窗：依据画布第二轮按钮普查（画布作品只读预览内“发布短片”）。
     我的作品*上传本地视频、作品封面*从视频中选择置灰/本地上传、作品标题*、
     作品分类*最多2个、作品简介 0/500、允许下载开关开、发布置灰（必填项未填满时禁用）。 -->
<template>
  <div class="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center" @click.self="emit('close')">
    <div class="w-[560px] max-w-[94vw] max-h-[92vh] overflow-y-auto rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col">
      <div class="flex items-center px-5 py-4 border-b border-white/10">
        <p class="text-base font-medium flex-1">发布短片</p>
        <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400 flex items-center justify-center" @click="emit('close')"><X class="h-4 w-4" /></button>
      </div>
      <div class="px-5 py-4 space-y-5 text-[13px]">
        <!-- 我的作品 -->
        <div>
          <p class="text-zinc-200 mb-2">我的作品 <span class="text-red-400">*</span></p>
          <button class="w-full h-[72px] rounded-xl border border-dashed border-white/20 flex items-center justify-center gap-2 text-zinc-400 hover:bg-white/5" @click="workFileInput?.click()">
            <Upload class="h-4 w-4" />{{ workName || '上传本地视频' }}
          </button>
          <input ref="workFileInput" type="file" accept="video/*" class="hidden" @change="onWorkPicked" />
        </div>
        <!-- 作品封面 -->
        <div>
          <p class="text-zinc-200 mb-2">作品封面 <span class="text-red-400">*</span></p>
          <div class="flex gap-2">
            <button class="flex-1 py-2.5 rounded-full bg-white/5 text-zinc-500 disabled:opacity-40" :disabled="!workName" @click="coverFromVideo">从视频中选择</button>
            <button class="flex-1 py-2.5 rounded-full bg-white/5 text-zinc-200 hover:bg-white/10" @click="coverFileInput?.click()">本地上传</button>
          </div>
          <p v-if="coverName" class="text-xs text-zinc-400 mt-2">封面：{{ coverName }}</p>
          <input ref="coverFileInput" type="file" accept="image/*" class="hidden" @change="onCoverPicked" />
        </div>
        <!-- 作品标题 -->
        <div>
          <p class="text-zinc-200 mb-2">作品标题 <span class="text-red-400">*</span></p>
          <input v-model="title" class="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 outline-none placeholder:text-zinc-500" placeholder="给你的短片起个标题" />
        </div>
        <!-- 作品分类 -->
        <div>
          <p class="text-zinc-200 mb-2">作品分类 <span class="text-red-400">*</span><span class="text-xs text-zinc-500 ml-1">最多2个</span></p>
          <div class="flex flex-wrap gap-2">
            <button v-for="c in CATEGORIES" :key="c" class="px-3 py-1.5 rounded-full text-[13px]" :class="categories.includes(c) ? 'bg-white text-black' : 'bg-white/5 text-zinc-300 hover:bg-white/10'" @click="toggleCategory(c)">{{ c }}</button>
          </div>
        </div>
        <!-- 作品简介 -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <p class="text-zinc-200">作品简介</p>
            <span class="text-xs text-zinc-500">{{ intro.length }}/500</span>
          </div>
          <textarea v-model="intro" rows="3" maxlength="500" class="w-full rounded-xl bg-white/5 border border-white/10 p-3 outline-none resize-none placeholder:text-zinc-500" placeholder="介绍一下你的短片…" />
        </div>
        <!-- 允许下载 -->
        <div class="flex items-center justify-between">
          <span class="text-zinc-200">允许下载</span>
          <button class="relative w-11 h-6 rounded-full transition-colors" :class="allowDownload ? 'bg-[#3b82f6]' : 'bg-white/15'" role="switch" :aria-checked="allowDownload" @click="allowDownload = !allowDownload">
            <span class="absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all" :class="allowDownload ? 'left-[22px]' : 'left-0.5'" />
          </button>
        </div>
      </div>
      <div class="flex justify-end px-5 py-4 border-t border-white/10">
        <button class="px-8 py-2.5 rounded-full bg-white text-black text-[13px] disabled:opacity-40" :disabled="!canPublish" @click="publish">发布</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Upload, X } from 'lucide-vue-next'
import { useUiStore } from '../../stores/ui'

const emit = defineEmits<{ close: [] }>()
const ui = useUiStore()

const CATEGORIES = ['短剧', '短片', '广告', '动画', 'AI图片', 'AI音乐', '壁纸', '头像', '表情包', '动效', '设计']
const workName = ref('')
const coverName = ref('')
const title = ref('')
const categories = ref<string[]>([])
const intro = ref('')
const allowDownload = ref(true)
const workFileInput = ref<HTMLInputElement | null>(null)
const coverFileInput = ref<HTMLInputElement | null>(null)

function onWorkPicked(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) workName.value = f.name
  ;(e.target as HTMLInputElement).value = ''
}
function onCoverPicked(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) coverName.value = f.name
  ;(e.target as HTMLInputElement).value = ''
}
function coverFromVideo() {
  if (workName.value) coverName.value = `从视频中选择（${workName.value}）`
}
function toggleCategory(c: string) {
  if (categories.value.includes(c)) categories.value = categories.value.filter((x) => x !== c)
  else if (categories.value.length < 2) categories.value = [...categories.value, c]
}
const canPublish = computed(() => !!workName.value && !!title.value.trim() && categories.value.length > 0)
function publish() {
  if (!canPublish.value) return
  ui.showToast('已发布')
  emit('close')
}
</script>
