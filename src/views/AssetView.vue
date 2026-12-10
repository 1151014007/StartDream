<template>
  <div class="max-w-6xl mx-auto px-6 py-10">
    <h1 class="text-[26px] font-bold">资产和主体</h1>
    <div class="flex items-center gap-2 mt-5 flex-wrap">
      <Tabs v-model="tab">
        <TabsList class="bg-transparent p-0 gap-1.5 h-auto">
          <TabsTrigger v-for="t in ['全部', '图片', '视频', '音频', '画布', '主体']" :key="t" :value="t" class="rounded-full px-3 py-1.5 text-sm h-auto flex-none" :class="tab === t ? 'bg-white text-black hover:text-black' : 'text-zinc-400 hover:text-white'">{{ t }}</TabsTrigger>
        </TabsList>
      </Tabs>
      <span class="flex-1" />
      <Input v-model="keyword" class="rounded-full border-white/10 bg-[#191919] dark:bg-[#191919] px-4 h-9 text-sm w-56 focus-visible:border-[#3b82f6]" placeholder="搜索资产名称" />
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="outline" size="sm" class="rounded-full h-7 px-2.5 text-xs border-white/10 dark:border-white/10 bg-transparent dark:bg-transparent hover:bg-white/5 dark:hover:bg-white/5">{{ typeSel }}<ChevronDown class="size-3.5 text-zinc-400" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-44 rounded-xl">
          <DropdownMenuItem v-for="t in typeOptions" :key="t" class="px-3 py-2 text-sm" :class="typeSel === t ? 'text-white font-medium' : 'text-zinc-300'" @click="pickType(t)">{{ t }}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="outline" size="sm" class="rounded-full h-7 px-2.5 text-xs border-white/10 dark:border-white/10 bg-transparent dark:bg-transparent hover:bg-white/5 dark:hover:bg-white/5">{{ timeSel }}<ChevronDown class="size-3.5 text-zinc-400" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-44 rounded-xl">
          <DropdownMenuItem v-for="t in timeOptions" :key="t" class="px-3 py-2 text-sm" :class="timeSel === t ? 'text-white font-medium' : 'text-zinc-300'" @click="timeSel = t">{{ t }}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>

    <!-- 主体 Tab 空态 -->
    <div v-if="tab === '主体'" class="mt-6">
      <div v-if="subjects.length === 0" class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
        <Button variant="outline" class="aspect-square rounded-2xl border-2 border-dashed border-white/10 dark:border-white/10 bg-transparent dark:bg-transparent hover:border-[#3b82f6] hover:bg-transparent dark:hover:bg-transparent h-auto flex-col gap-2 text-zinc-400 hover:text-white" @click="openCreateSubject">
          <Plus class="size-7" /><span class="text-sm">新建主体</span>
        </Button>
      </div>
      <div v-else class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
        <div v-for="s in subjects" :key="s.id" class="relative aspect-square rounded-2xl border border-line flex items-end p-3 text-sm font-medium bg-[#1a1a1e] overflow-hidden"><span class="absolute inset-x-0 top-0 h-px bg-white/10" /><span class="absolute inset-0" :style="{ background: 'radial-gradient(90% 90% at 30% 15%, rgba(255,255,255,0.07), transparent 60%)' }" /><span class="relative">{{ s.name }}</span></div>
        <Button variant="outline" class="aspect-square rounded-2xl border-2 border-dashed border-white/10 dark:border-white/10 bg-transparent dark:bg-transparent hover:border-[#3b82f6] hover:bg-transparent dark:hover:bg-transparent h-auto flex-col gap-2 text-zinc-400 hover:text-white" @click="openCreateSubject"><Plus class="size-7" /><span class="text-sm">新建主体</span></Button>
      </div>
    </div>

    <!-- 画布 Tab：本账号画布网格（与画布首页“最近画布”同源）；
         卡片“更多”菜单 5 项：重命名 / 收藏 / 复制项目 / 复制到团队空间（带子菜单箭头）/ 删除 -->
    <div v-else-if="tab === '画布'" class="mt-6">
      <div v-if="canvases.length" class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <article
          v-for="c in canvases"
          :key="c.id"
          class="relative cursor-pointer rounded-2xl border border-white/10 bg-[#16161b] hover:border-white/25"
          @click="openCanvasEditor(c.id)"
        >
          <div class="flex h-28 items-end bg-[#1a1a1e] p-3 rounded-t-2xl overflow-hidden">
            <span v-if="canvasRenamingId === c.id" class="w-full" @click.stop>
              <input
                v-model="canvasRenameText"
                autofocus
                class="w-full rounded-lg border border-white/20 bg-black/40 px-2 py-1 text-sm text-white outline-none"
                @keydown.enter="confirmCanvasRename(c)"
                @keydown.esc="canvasRenamingId = ''"
                @blur="confirmCanvasRename(c)"
              />
            </span>
            <span v-else class="truncate text-sm font-medium text-white">{{ c.title }}</span>
            <Star v-if="favoriteCanvases.has(c.id)" class="ml-2 size-4 shrink-0 fill-yellow-400 text-yellow-400" />
          </div>
          <div class="flex items-center justify-between px-3 py-3 text-xs text-zinc-400">
            <span>{{ c.createdAt }}</span>
            <span>{{ c.nodeCount }} 个节点</span>
          </div>
          <button
            :data-testid="`asset-canvas-more-${c.id}`"
            class="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-zinc-200 hover:bg-black/70"
            title="更多"
            @click.stop="toggleCanvasMenu(c.id)"
          ><MoreHorizontal class="size-4" /></button>
          <div v-if="openCanvasMenuId === c.id" data-testid="asset-canvas-menu" class="absolute right-2 top-9 z-30 w-44 overflow-hidden rounded-xl border border-white/10 bg-[#232329] py-1 shadow-lg" @click.stop>
            <button class="block w-full px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="startCanvasRename(c)">重命名</button>
            <button class="block w-full px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="toggleCanvasFavorite(c)">{{ favoriteCanvases.has(c.id) ? '取消收藏' : '收藏' }}</button>
            <button class="block w-full px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="duplicateCanvasProject(c)">复制项目</button>
            <button class="flex w-full items-center justify-between px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5" @click="copyCanvasToTeam(c)">复制到团队空间 <ChevronRight class="size-4 text-zinc-500" /></button>
            <button class="block w-full px-3 py-2 text-left text-[13px] text-red-400 hover:bg-white/5" @click="deleteCanvasProject(c)">删除</button>
          </div>
        </article>
      </div>
      <p v-else class="text-center text-sm text-zinc-500 py-10">暂无画布，新建一个开始创作</p>
    </div>

    <!-- 资产列表 -->
    <div v-else class="mt-6">
      <div class="flex gap-1.5 mb-4">
        <Button v-for="k in ['图片', '视频', '3D', '音频', '文档']" :key="k" variant="outline" size="sm" class="rounded-full h-7 px-2.5 text-xs" :class="subKind === k ? 'bg-white text-black border-white hover:bg-zinc-200 hover:text-black dark:bg-white dark:border-white' : 'border-white/10 dark:border-white/10 bg-transparent dark:bg-transparent text-zinc-300 hover:bg-white/5 dark:hover:bg-white/5'" @click="subKind = k">{{ k }}</Button>
        <span class="flex-1" />
        <Button variant="outline" size="sm" class="rounded-full h-7 px-2.5 text-xs border-white/10 dark:border-white/10 bg-transparent dark:bg-transparent hover:bg-white/5 dark:hover:bg-white/5" @click="toast('筛选')"><SlidersHorizontal class="size-3.5" />筛选</Button>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="outline" size="sm" class="rounded-full h-7 px-2.5 text-xs border-white/10 dark:border-white/10 bg-transparent dark:bg-transparent hover:bg-white/5 dark:hover:bg-white/5">{{ timeSel }}<ChevronDown class="size-3.5 text-zinc-400" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="w-44 rounded-xl">
            <DropdownMenuItem v-for="t in timeOptions" :key="t" class="px-3 py-2 text-sm" :class="timeSel === t ? 'text-white font-medium' : 'text-zinc-300'" @click="timeSel = t">{{ t }}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="outline" size="sm" class="rounded-full h-7 px-2.5 text-xs border-white/10 dark:border-white/10 bg-transparent dark:bg-transparent hover:bg-white/5 dark:hover:bg-white/5">{{ sortSel }}<ChevronDown class="size-3.5 text-zinc-400" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="w-44 rounded-xl">
            <DropdownMenuItem v-for="s in sortOptions" :key="s" class="px-3 py-2 text-sm" :class="sortSel === s ? 'text-white font-medium' : 'text-zinc-300'" @click="sortSel = s">{{ s }}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
        <div v-for="a in filtered" :key="a.id" class="card group relative" @click="openDetail(a)">
          <div class="aspect-square flex items-end p-2.5 relative bg-[#1a1a1e]">
            <span class="absolute inset-x-0 top-0 h-px bg-white/10" />
            <span class="absolute inset-0" :style="{ background: 'radial-gradient(90% 90% at 30% 15%, rgba(255,255,255,0.07), transparent 60%)' }" />
            <input type="checkbox" class="absolute top-2 left-2 w-4 h-4 accent-[#3b82f6] opacity-0 group-hover:opacity-100 transition-opacity" @click.stop />
            <Button variant="ghost" size="icon-xs" class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/40 dark:hover:bg-black/40" :class="a.fav ? 'opacity-100 text-white' : 'text-zinc-300'" @click.stop="a.fav = !a.fav"><Star class="size-4" :class="a.fav ? 'fill-white text-white' : ''" /></Button>
            <Badge v-if="a.duration" variant="secondary" class="absolute bottom-2 right-2 text-[11px] px-1.5 py-0.5 bg-black/60 border-transparent rounded-md">{{ a.duration }}</Badge>
            <span class="relative text-xs font-medium drop-shadow truncate">{{ a.name }}</span>
          </div>
          <div class="px-2.5 py-2 text-[11px] text-zinc-500 flex justify-between"><span>{{ a.model }}</span><span>{{ a.date }}</span></div>
        </div>
      </div>
      <p v-if="filtered.length === 0" class="text-center text-sm text-zinc-500 py-10">该分类下暂无资产</p>
    </div>
  </div>

  <!-- 资产详情右侧抽屉 -->
  <Sheet :open="detail !== null" @update:open="(v) => { if (!v) detail = null }">
    <SheetContent side="right" :show-close-button="false" class="w-[520px] max-w-[94vw] sm:max-w-[520px] bg-[#1e1e1e] border-white/10 p-0 gap-0">
      <SheetTitle class="sr-only">{{ detail?.name ?? '资产详情' }}</SheetTitle>
      <div class="flex items-center gap-2 px-4 py-3 border-b border-white/10 text-sm">
        <Button variant="ghost" size="sm" class="rounded-full h-7 px-3" @click="detail = null">收起</Button><span class="flex-1" />
        <Button variant="ghost" size="sm" class="rounded-full h-7 px-3" @click="toast('下载')">下载</Button>
        <Button variant="ghost" size="sm" class="rounded-full h-7 px-3" @click="detail && (detail.fav = !detail.fav)"><Star class="size-3.5" :class="detail?.fav ? 'fill-white text-white' : ''" />{{ detail?.fav ? '已收藏' : '收藏' }}</Button>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="ghost" size="sm" class="rounded-full h-7 px-3">更多<ChevronDown class="size-3.5 text-zinc-400" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="w-48 rounded-xl">
            <DropdownMenuItem v-for="m in moreMenu" :key="m" class="px-3 py-2 text-sm text-zinc-300" @click="toast(m)">{{ m }}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="ghost" size="icon-sm" class="rounded-full" @click="detail = null"><X class="size-4" /></Button>
      </div>
      <div class="flex-1 overflow-y-auto p-4">
        <div class="relative aspect-[9/16] max-h-72 mx-auto rounded-xl flex items-center justify-center text-sm bg-[#1a1a1e] overflow-hidden"><span class="absolute inset-x-0 top-0 h-px bg-white/10" /><span class="absolute inset-0" :style="{ background: 'radial-gradient(90% 90% at 30% 15%, rgba(255,255,255,0.07), transparent 60%)' }" /><span class="relative">{{ detail?.name }}</span></div>
        <p class="text-xs text-zinc-500 mt-4">提示词</p>
        <p class="text-sm mt-1 leading-relaxed">{{ detail?.prompt }}</p>
        <p class="text-xs text-zinc-500 mt-4">模型 {{ detail?.model }} · {{ detail?.ratio }} · {{ detail?.resolution }}<span v-if="detail?.duration"> · {{ detail.duration }}</span></p>
        <details class="mt-3 text-sm"><summary class="cursor-pointer text-zinc-400">详细信息</summary><p class="text-xs text-zinc-500 mt-2">创建于 {{ detail?.date }} · 资产 ID {{ detail?.id }}</p></details>
        <div class="flex flex-wrap gap-1.5 mt-5">
          <Button v-for="op in ops" :key="op" variant="outline" size="sm" class="rounded-full h-7 px-3 text-xs border-white/10 dark:border-white/10 bg-transparent dark:bg-transparent hover:bg-white/5 dark:hover:bg-white/5" @click="toast(op)">{{ op }}</Button>
        </div>
      </div>
    </SheetContent>
  </Sheet>

  <!-- 新建主体弹窗 -->
  <Dialog v-model:open="showCreateSubject">
    <DialogContent class="w-full max-w-sm sm:max-w-sm bg-[#1e1e1e] border-white/10 rounded-2xl p-6 gap-0">
      <DialogTitle class="font-semibold text-lg">新建主体</DialogTitle>
      <Input v-model="subjectName" class="w-full mt-4 h-10 rounded-xl border-white/10 bg-[#191919] dark:bg-[#191919] focus-visible:border-[#3b82f6]" placeholder="主体名称" @keydown.enter="confirmCreateSubject" />
      <div class="flex gap-2 mt-5">
        <Button variant="ghost" class="flex-1 rounded-full" @click="showCreateSubject = false">取消</Button>
        <Button class="flex-1 rounded-full disabled:bg-[#2a2a2a] disabled:text-zinc-500 disabled:opacity-100" :disabled="!subjectName.trim()" @click="confirmCreateSubject">创建</Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast as sonnerToast } from 'vue-sonner'
import { ChevronDown, ChevronRight, MoreHorizontal, Plus, SlidersHorizontal, Star, X } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { mockCreateSubject, mockListAssets, mockListSubjects, mockSaveCanvas } from '../api/mock'
import type { AssetItem, CanvasProject, SubjectItem } from '../types'
import { useCanvasStore } from '../stores/canvas'

const router = useRouter()
const canvasStore = useCanvasStore()

const tab = ref('全部')
const subKind = ref('图片')
const keyword = ref('')
const assets = ref<AssetItem[]>([])
const subjects = ref<SubjectItem[]>([])
const detail = ref<AssetItem | null>(null)
const showCreateSubject = ref(false)
const subjectName = ref('我的主体')
const typeOptions = ['全部类型', '图片', '视频', '3D', '音频', '文档']
const typeSel = ref('全部类型')
const timeOptions = ['全部时间', '今天', '近7天', '近30天']
const timeSel = ref('全部时间')
const sortOptions = ['排序', '默认排序', '最新优先', '名称排序']
const sortSel = ref('排序')

const filtered = computed(() => {
  let list = assets.value
  if (tab.value === '图片') list = list.filter((a) => a.kind === 'image')
  else if (tab.value === '视频') list = list.filter((a) => a.kind === 'video')
  else if (tab.value === '音频') list = list.filter((a) => a.kind === 'audio')
  if (subKind.value === '图片') list = list.filter((a) => a.kind === 'image')
  else if (subKind.value === '视频') list = list.filter((a) => a.kind === 'video')
  else if (subKind.value === '音频') list = list.filter((a) => a.kind === 'audio')
  else if (subKind.value === '文档') list = list.filter((a) => a.kind === 'doc')
  if (keyword.value.trim()) list = list.filter((a) => a.name.includes(keyword.value))
  return list
})
const ops = computed(() => detail.value?.kind === 'video'
  ? ['用作参考视频', '在画布中编辑', '局部重拍', '智能超清', '视频延长', '视频编辑', '补帧', '视频翻译', '声音分离', '对口型', '全能配音', '擦除字幕 New', '重新编辑', '重新生成', '在生成页定位']
  : ['生成视频', '在画布中编辑', '用作参考图', '智能超清', '多角度 New', '智能改图', '细节修复', '局部重绘', '抠图', '扩图', '消除笔', '对口型', '重新编辑', '重新生成', '在生成页定位'])
const moreMenu = computed(() => detail.value?.kind === 'video'
  ? ['用作参考视频', '创建主体', '发布', '删除', '举报', '复制到团队空间']
  : ['复制', '用作参考图', '创建主体', '发布', '删除', '举报', '复制到团队空间'])

function toast(msg: string) { sonnerToast(msg) }
function openDetail(a: AssetItem) { detail.value = a }

/* 画布 Tab：网格卡“更多”菜单 5 项（重命名 / 收藏 / 复制项目 / 复制到团队空间 / 删除）。
   画布首页“最近画布”卡保持 3 项（见 CanvasHomeView.vue），不在这里改。 */
const canvases = computed(() => canvasStore.canvases)
const openCanvasMenuId = ref('')
const canvasRenamingId = ref('')
const canvasRenameText = ref('')
const favoriteCanvases = reactive(new Set<string>())
function openCanvasEditor(id: string) { router.push(`/canvas/${id}`) }
function toggleCanvasMenu(id: string) {
  openCanvasMenuId.value = openCanvasMenuId.value === id ? '' : id
}
function startCanvasRename(c: CanvasProject) {
  canvasRenamingId.value = c.id
  canvasRenameText.value = c.title
  openCanvasMenuId.value = ''
}
async function confirmCanvasRename(c: CanvasProject) {
  if (canvasRenamingId.value !== c.id) return
  canvasRenamingId.value = ''
  const title = canvasRenameText.value.trim()
  if (title && title !== c.title) {
    c.title = title
    await mockSaveCanvas(c)
  }
}
function toggleCanvasFavorite(c: CanvasProject) {
  openCanvasMenuId.value = ''
  if (favoriteCanvases.has(c.id)) favoriteCanvases.delete(c.id)
  else favoriteCanvases.add(c.id)
}
async function duplicateCanvasProject(c: CanvasProject) {
  openCanvasMenuId.value = ''
  const copy = await canvasStore.createCanvas(`${c.title} 副本`)
  copy.data = {
    nodes: c.data.nodes.map((n) => ({ ...n, id: `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}` })),
    edges: [],
  }
  copy.nodeCount = copy.data.nodes.length
  await mockSaveCanvas(copy)
  toast(`已复制为“${copy.title}”`)
}
function copyCanvasToTeam(c: CanvasProject) {
  openCanvasMenuId.value = ''
  toast(`“${c.title}”已复制到团队空间`)
}
async function deleteCanvasProject(c: CanvasProject) {
  openCanvasMenuId.value = ''
  await canvasStore.deleteCanvas(c.id)
  toast(`已删除“${c.title}”`)
}
function pickType(t: string) {
  typeSel.value = t
  subKind.value = t === '全部类型' ? '3D' : t
}
function openCreateSubject() {
  subjectName.value = '我的主体'
  showCreateSubject.value = true
}
async function confirmCreateSubject() {
  const name = subjectName.value.trim()
  if (!name) return
  showCreateSubject.value = false
  subjects.value.push(await mockCreateSubject(name))
}
onMounted(async () => {
  assets.value = await mockListAssets()
  subjects.value = await mockListSubjects()
  if (!canvasStore.loaded) await canvasStore.loadCanvases()
})
</script>
