<!-- 角色造型室弹窗（1200×720）：依据画布第二轮按钮普查。
     页签：我的角色库 / 角色造型；按钮：生成新角色 / 导入已有素材（下拉 3 项）/ 从模板创建；
     筛选：时间维度（古代/近代/年代/现代）/ 年龄 / 性别，加载更多。
     模板 20 个：内向女高/豪门婆婆/老练刑警/都市女主/帮派打手/深沉权臣/宅院祖母/伪善千金/
     运动学长/务实父亲/文静长女/固执财主/强势祖母/刑侦探员/老辣头目/强势总裁/质朴农妇/
     潜伏卧底/硬派港警/明辨判官；选“现代”剩 12 个模板（新增青春男主）。
     模板详情：肖像特写 + 三视图、音色波形 + 试听、删除 / 添加到画布 / 使用模板。
     “生成新角色”开创建角色弹窗（添加参考/提示词/分辨率 2K、“此功能为VIP专属”、
     6 原价9 折扣3 积分6.7折）。
     “导入已有素材”下拉：导入主体 / 从资产库选择（图片页签、搜索、时间/筛选，8 张图，
     收藏提示只读模式不允许更改，已选择 0 个素材、添加参考置灰）/ 本地添加。 -->
<template>
  <div class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center" @click.self="emit('close')">
    <div class="w-[1200px] max-w-[94vw] h-[720px] max-h-[92vh] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
      <!-- 头部 -->
      <div class="flex items-center gap-2 px-5 py-4 border-b border-white/10">
        <button v-for="t in (['library', 'templates'] as const)" :key="t" class="px-3 py-1.5 rounded-full text-[13px]" :class="tab === t ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="tab = t; detail = null">{{ t === 'library' ? '我的角色库' : '角色造型' }}</button>
        <span class="flex-1" />
        <button class="px-3 py-1.5 rounded-full bg-white text-black text-[13px] hover:bg-zinc-200" @click="showCreate = true">生成新角色</button>
        <div class="relative">
          <button class="px-3 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-200 hover:bg-white/10" @click="importMenuOpen = !importMenuOpen">导入已有素材 <ChevronDown class="ml-1 inline h-3.5 w-3.5" /></button>
          <div v-if="importMenuOpen" class="absolute right-0 top-full mt-1 z-20 w-44 rounded-xl border border-white/10 bg-[#232329] py-1 shadow-lg">
            <button class="w-full text-left px-3 py-2.5 text-[13px] text-zinc-200 hover:bg-white/5" @click="importMenuOpen = false; showImportSubject = true">导入主体</button>
            <button class="w-full text-left px-3 py-2.5 text-[13px] text-zinc-200 hover:bg-white/5" @click="importMenuOpen = false; showImportAssets = true">从资产库选择</button>
            <button class="w-full text-left px-3 py-2.5 text-[13px] text-zinc-200 hover:bg-white/5" @click="importMenuOpen = false; importFileInput?.click()">本地添加</button>
          </div>
        </div>
        <button class="px-3 py-1.5 rounded-full bg-white/5 text-[13px] text-zinc-200 hover:bg-white/10" @click="tab = 'templates'; detail = null">从模板创建</button>
        <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400 flex items-center justify-center" @click="emit('close')"><X class="h-4 w-4" /></button>
      </div>
      <input ref="importFileInput" type="file" accept="image/*,video/*,audio/*" class="hidden" @change="onLocalImport" />

      <!-- ============ 模板详情 ============ -->
      <div v-if="detail" class="flex-1 overflow-y-auto">
        <div class="px-5 pt-4">
          <button class="text-[13px] text-[#3b82f6] hover:underline" @click="detail = null">‹ 返回角色造型室</button>
        </div>
        <div class="flex gap-6 px-5 py-4">
          <!-- 肖像特写 + 三视图 -->
          <div class="w-[420px] shrink-0">
            <div class="h-[300px] rounded-2xl border border-white/10 flex flex-col items-center justify-center gap-2" :style="{ background: detail.tone }">
              <span class="text-[64px] font-bold text-white/90">{{ detail.name.slice(0, 1) }}</span>
              <span class="text-sm text-white/80">肖像特写 · {{ detail.name }}</span>
            </div>
            <div class="grid grid-cols-3 gap-3 mt-3">
              <div v-for="v in ['正面', '侧面', '背面']" :key="v" class="h-[150px] rounded-xl border border-white/10 flex flex-col items-center justify-center gap-1.5" :style="{ background: detail.tone }">
                <span class="text-[28px] font-bold text-white/80">{{ detail.name.slice(0, 1) }}</span>
                <span class="text-xs text-white/70">{{ v }}</span>
              </div>
            </div>
          </div>
          <!-- 右侧信息：标签 + 音色波形 + 试听 + 操作 -->
          <div class="flex-1 min-w-0">
            <h3 class="text-xl font-medium text-white">{{ detail.name }}</h3>
            <p class="text-[13px] text-zinc-400 mt-1">{{ detail.era }} · {{ detail.age }} · {{ detail.gender }}性</p>
            <p class="text-[13px] text-zinc-300 mt-3 leading-relaxed">{{ detail.desc }}</p>
            <div class="mt-6">
              <p class="text-[13px] text-zinc-400 mb-2">音色</p>
              <div class="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-4 py-3">
                <button class="shrink-0 flex h-9 w-9 items-center justify-center rounded-full bg-white text-black" :title="playing ? '停止试听' : '试听'" @click="toggleListen">
                  <Pause v-if="playing" class="h-4 w-4" fill="currentColor" /><Play v-else class="h-4 w-4" fill="currentColor" />
                </button>
                <div class="flex flex-1 items-end gap-[3px] h-10">
                  <span v-for="(h, i) in waveBars(detail.name)" :key="i" class="w-[3px] rounded-full" :class="playing ? 'bg-[#3b82f6]' : 'bg-zinc-500'" :style="{ height: h + 'px' }" />
                </div>
                <span class="text-xs shrink-0" :class="playing ? 'text-[#3b82f6]' : 'text-zinc-500'">{{ playing ? '试听中…' : '试听' }}</span>
              </div>
            </div>
            <div class="flex gap-2 mt-8">
              <button class="px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-[13px] text-red-400" @click="deleteDetail">删除</button>
              <button class="px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-[13px] text-zinc-200" @click="addToCanvas(detail)">添加到画布</button>
              <button class="px-5 py-2.5 rounded-full bg-white text-black text-[13px] hover:bg-zinc-200" @click="useTemplate(detail)">使用模板</button>
            </div>
          </div>
        </div>
      </div>

      <!-- ============ 我的角色库 ============ -->
      <div v-else-if="tab === 'library'" class="flex-1 overflow-y-auto px-5 py-4">
        <div v-if="library.length === 0" class="h-full flex flex-col items-center justify-center text-center">
          <div class="w-full max-w-[560px] rounded-2xl border border-white/10 bg-[#232329] px-6 py-8">
            <p class="text-lg font-medium text-white">打造你的专属角色</p>
            <p class="text-[13px] text-zinc-400 mt-2 leading-relaxed">创建一次，随处使用。角色可在画布、视频与短剧中保持一致的形象与音色。</p>
            <div class="flex justify-center gap-2 mt-5">
              <button class="px-4 py-2 rounded-full bg-white text-black text-[13px] hover:bg-zinc-200" @click="showCreate = true">生成新角色</button>
              <button class="px-4 py-2 rounded-full bg-white/5 text-[13px] text-zinc-200 hover:bg-white/10" @click="importMenuOpen = true">导入已有素材</button>
            </div>
          </div>
          <p class="text-[13px] text-zinc-500 mt-6">暂无角色，点击上方按钮创建你的第一个角色</p>
        </div>
        <div v-else class="grid grid-cols-5 gap-4">
          <article v-for="c in library" :key="c.name" class="cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#16161b] hover:border-white/25" @click="detail = c">
            <div class="flex h-[150px] items-center justify-center" :style="{ background: c.tone }">
              <span class="text-[40px] font-bold text-white/90">{{ c.name.slice(0, 1) }}</span>
            </div>
            <div class="px-3 py-2.5">
              <p class="truncate text-sm font-medium text-white">{{ c.name }}</p>
              <p class="mt-0.5 text-xs text-zinc-400">{{ c.era }} · {{ c.age }} · {{ c.gender }}性</p>
            </div>
          </article>
        </div>
      </div>

      <!-- ============ 角色造型（模板） ============ -->
      <div v-else class="flex-1 flex flex-col overflow-hidden">
        <div class="flex items-center gap-2 px-5 py-3">
          <input v-model="searchText" class="w-56 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-[13px] outline-none placeholder:text-zinc-500" placeholder="搜索角色模板…" />
          <div class="relative" v-for="f in filterDefs" :key="f.key">
            <button class="px-2.5 py-1.5 rounded-full text-xs" :class="filters[f.key] ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="openFilter = openFilter === f.key ? null : f.key">
              {{ f.label }}：{{ filters[f.key] || '全部' }} <ChevronDown class="ml-1 inline h-3 w-3" />
            </button>
            <div v-if="openFilter === f.key" class="absolute left-0 top-full mt-1 z-20 w-36 rounded-xl border border-white/10 bg-[#232329] py-1 shadow-lg">
              <button v-for="o in f.options" :key="o" class="w-full text-left px-3 py-2 text-[13px] hover:bg-white/5" :class="filters[f.key] === o || (!filters[f.key] && o === '全部') ? 'text-white' : 'text-zinc-300'" @click="filters[f.key] = o === '全部' ? '' : o; openFilter = null">{{ o }}<span v-if="filters[f.key] === o || (!filters[f.key] && o === '全部')"> <Check class="ml-1 inline h-3.5 w-3.5" /></span></button>
            </div>
          </div>
          <button v-if="hasFilter" class="px-2.5 py-1.5 rounded-full bg-white/5 text-xs text-zinc-300 hover:bg-white/10" @click="clearFilters">清除</button>
          <span class="flex-1" />
          <span class="text-xs text-zinc-500">内容由 AI 生成</span>
        </div>
        <div class="flex-1 overflow-y-auto px-5 pb-4">
          <div v-if="visibleTemplates.length" class="grid grid-cols-5 gap-4">
            <article v-for="t in visibleTemplates" :key="t.name" class="cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#16161b] hover:border-white/25" @click="detail = t">
              <div class="flex h-[150px] items-center justify-center" :style="{ background: t.tone }">
                <span class="text-[40px] font-bold text-white/90">{{ t.name.slice(0, 1) }}</span>
              </div>
              <div class="px-3 py-2.5">
                <p class="truncate text-sm font-medium text-white">{{ t.name }}</p>
                <p class="mt-0.5 text-xs text-zinc-400">{{ t.era }} · {{ t.age }} · {{ t.gender }}性</p>
              </div>
            </article>
          </div>
          <p v-else class="text-center text-[13px] text-zinc-500 py-16">未找到匹配的角色模板</p>
          <div v-if="filteredTemplates.length > visibleCount" class="flex justify-center mt-5">
            <button class="px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-[13px] text-zinc-200" @click="visibleCount += 12">加载更多</button>
          </div>
        </div>
      </div>

      <!-- ============ 创建你的专属角色 ============ -->
      <div v-if="showCreate" class="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center" @click.self="showCreate = false">
        <div class="w-[560px] max-w-[94vw] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
          <div class="flex items-center px-5 py-4 border-b border-white/10">
            <p class="text-base font-medium flex-1">创建你的专属角色</p>
            <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400 flex items-center justify-center" @click="showCreate = false"><X class="h-4 w-4" /></button>
          </div>
          <div class="px-5 py-4 space-y-4">
            <div>
              <p class="text-[13px] text-zinc-300 mb-2">添加参考</p>
              <button class="w-full h-[72px] rounded-xl border border-dashed border-white/20 flex items-center justify-center gap-2 text-[13px] text-zinc-400 hover:bg-white/5" @click="createFileInput?.click()">
                <Plus class="h-4 w-4" />{{ createRefName || '上传参考图' }}
              </button>
              <input ref="createFileInput" type="file" accept="image/*" class="hidden" @change="onCreateRef" />
            </div>
            <div>
              <p class="text-[13px] text-zinc-300 mb-2">提示词</p>
              <textarea v-model="createPrompt" rows="3" class="w-full rounded-xl bg-white/5 border border-white/10 p-3 text-[14px] outline-none resize-none placeholder:text-zinc-500" placeholder="描述角色的外貌、气质与着装…" />
            </div>
            <div class="flex items-center justify-between text-[13px]">
              <span class="text-zinc-400">分辨率</span>
              <span class="px-3 py-1.5 rounded-full bg-white/5 text-zinc-200">2K</span>
            </div>
            <p class="flex items-center gap-1.5 text-[13px] text-amber-400"><Crown class="h-4 w-4" />此功能为VIP专属</p>
            <div class="flex items-end justify-between rounded-xl bg-white/5 border border-white/10 px-4 py-3">
              <div class="text-[13px] text-zinc-300">
                <p><span class="text-xl font-medium text-white">6</span> 积分</p>
                <p class="text-xs text-zinc-500 mt-1">原价 <span class="line-through">9</span> · 折扣 3 · 积分6.7折</p>
              </div>
              <button class="px-6 py-2.5 rounded-full bg-white text-black text-[13px] hover:bg-zinc-200" @click="confirmCreate">创建</button>
            </div>
          </div>
        </div>
      </div>

      <!-- ============ 导入主体 ============ -->
      <div v-if="showImportSubject" class="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center" @click.self="showImportSubject = false">
        <div class="w-[480px] max-w-[94vw] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
          <div class="flex items-center px-5 py-4 border-b border-white/10">
            <p class="text-base font-medium flex-1">导入主体</p>
            <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400 flex items-center justify-center" @click="showImportSubject = false"><X class="h-4 w-4" /></button>
          </div>
          <p class="text-[13px] text-zinc-500 text-center py-16">没有可用主体</p>
          <div class="flex justify-end px-5 py-4 border-t border-white/10">
            <button class="px-6 py-2.5 rounded-full bg-white text-black text-[13px] disabled:opacity-40" disabled>确认</button>
          </div>
        </div>
      </div>

      <!-- ============ 从资产库选择 ============ -->
      <div v-if="showImportAssets" class="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center" @click.self="showImportAssets = false">
        <div class="w-[800px] max-w-[94vw] h-[600px] max-h-[92vh] rounded-2xl bg-[#1e1e1e] border border-white/10 flex flex-col overflow-hidden">
          <div class="flex items-center px-5 py-4 border-b border-white/10">
            <p class="text-base font-medium flex-1">从资产库选择</p>
            <button class="w-8 h-8 rounded-lg hover:bg-white/10 text-zinc-400 flex items-center justify-center" @click="showImportAssets = false"><X class="h-4 w-4" /></button>
          </div>
          <div class="flex items-center gap-2 px-5 pt-3">
            <button v-for="t in ['图片', '视频', '音频', '文档']" :key="t" class="px-3 py-1.5 rounded-full text-[13px]" :class="assetType === t ? 'bg-white text-black' : 'bg-white/5 text-zinc-300'" @click="assetType = t">{{ t }}</button>
            <span class="flex-1" />
            <input v-model="assetSearch" class="w-56 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-[13px] outline-none placeholder:text-zinc-500" placeholder="搜索…" />
            <button class="px-2.5 py-1.5 rounded-full bg-white/5 text-xs text-zinc-300" @click="ui.showToast('时间筛选')">时间</button>
            <button class="px-2.5 py-1.5 rounded-full bg-white/5 text-xs text-zinc-300" @click="ui.showToast('筛选')">筛选</button>
          </div>
          <div class="flex-1 overflow-y-auto px-5 py-4">
            <div v-if="assetType === '图片'" class="grid grid-cols-4 gap-3">
              <div v-for="a in filteredAssets" :key="a.name" class="relative cursor-pointer overflow-hidden rounded-xl border" :class="selectedAsset === a.name ? 'border-white' : 'border-white/10 hover:border-white/30'" @click="selectedAsset = selectedAsset === a.name ? '' : a.name">
                <div class="h-[120px] flex items-center justify-center" :style="{ background: a.tone }">
                  <span class="text-white/70 text-sm">{{ a.name }}</span>
                </div>
                <button class="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center text-zinc-200" title="收藏" @click.stop="ui.showToast('只读模式不允许更改')"><Star class="h-3.5 w-3.5" /></button>
                <span v-if="selectedAsset === a.name" class="absolute top-2 left-2 w-5 h-5 rounded-full bg-white text-black flex items-center justify-center"><Check class="h-3.5 w-3.5" /></span>
              </div>
            </div>
            <p v-else class="text-center text-[13px] text-zinc-500 py-16">暂无素材</p>
          </div>
          <div class="flex items-center justify-between px-5 py-4 border-t border-white/10">
            <span class="text-[13px] text-zinc-400">已选择 {{ selectedAsset ? 1 : 0 }} 个素材</span>
            <button class="px-6 py-2.5 rounded-full bg-white text-black text-[13px] disabled:opacity-40" :disabled="!selectedAsset" @click="showImportAssets = false; ui.showToast(`已添加参考：${selectedAsset}`)">添加参考</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, ChevronDown, Crown, Pause, Play, Plus, Star, X } from 'lucide-vue-next'
import { useUiStore } from '../../stores/ui'

const emit = defineEmits<{ close: []; addToCanvas: [name: string] }>()
const ui = useUiStore()

interface Template {
  name: string
  era: '古代' | '近代' | '年代' | '现代'
  age: '少年' | '青年' | '中年' | '老年'
  gender: '男' | '女'
  desc: string
  tone: string
  copy?: boolean
}

// 20 个模板（时代/年龄/性别按名称语义归类；选“现代”剩 12 个，含新增的青春男主）
const BASE_TEMPLATES: Template[] = [
  { name: '内向女高', era: '现代', age: '少年', gender: '女', desc: '安静内敛的女高中生，话不多，眼神里藏着细腻的心事。', tone: 'linear-gradient(135deg,#334155,#1e293b)' },
  { name: '豪门婆婆', era: '年代', age: '老年', gender: '女', desc: '出身豪门的老夫人，仪态端方，一句话就能定下家里的规矩。', tone: 'linear-gradient(135deg,#7c2d12,#451a03)' },
  { name: '老练刑警', era: '近代', age: '中年', gender: '男', desc: '办了半辈子案子的老刑警，眼神一扫就知道谁在说谎。', tone: 'linear-gradient(135deg,#1e3a5f,#0f172a)' },
  { name: '都市女主', era: '现代', age: '青年', gender: '女', desc: '干练利落的都市女性，踩着高跟鞋也能跑赢时间。', tone: 'linear-gradient(135deg,#831843,#3b0764)' },
  { name: '帮派打手', era: '近代', age: '青年', gender: '男', desc: '街头出身的打手，讲义气，下手狠，认死理。', tone: 'linear-gradient(135deg,#450a0a,#1c1917)' },
  { name: '深沉权臣', era: '古代', age: '中年', gender: '男', desc: '朝堂之上的权臣，喜怒不形于色，落子之前已算尽三步。', tone: 'linear-gradient(135deg,#312e81,#1e1b4b)' },
  { name: '宅院祖母', era: '古代', age: '老年', gender: '女', desc: '深宅大院里的老祖母，慈眉善目，却是全家真正的掌舵人。', tone: 'linear-gradient(135deg,#713f12,#422006)' },
  { name: '伪善千金', era: '现代', age: '青年', gender: '女', desc: '人前温婉得体的千金小姐，人后另有一副面孔。', tone: 'linear-gradient(135deg,#9d174d,#500724)' },
  { name: '运动学长', era: '现代', age: '青年', gender: '男', desc: '阳光开朗的运动系学长，球场上永远是最亮眼的那个。', tone: 'linear-gradient(135deg,#065f46,#022c22)' },
  { name: '务实父亲', era: '现代', age: '中年', gender: '男', desc: '沉默寡言却把家里扛在肩上的父亲，爱都藏在行动里。', tone: 'linear-gradient(135deg,#374151,#111827)' },
  { name: '文静长女', era: '现代', age: '青年', gender: '女', desc: '温柔文静的长女，懂事得让人心疼，是家里的定海神针。', tone: 'linear-gradient(135deg,#155e75,#083344)' },
  { name: '固执财主', era: '古代', age: '老年', gender: '男', desc: '守财如命的老财主，算盘打得比谁都精，认准的事九头牛拉不回。', tone: 'linear-gradient(135deg,#854d0e,#422006)' },
  { name: '强势祖母', era: '古代', age: '老年', gender: '女', desc: '说一不二的大家长，拐杖一顿，满屋子的人都得听她的。', tone: 'linear-gradient(135deg,#7f1d1d,#450a0a)' },
  { name: '刑侦探员', era: '现代', age: '青年', gender: '男', desc: '年轻敏锐的刑侦探员，细节控，现场的一根头发都逃不过他的眼睛。', tone: 'linear-gradient(135deg,#1e40af,#172554)' },
  { name: '老辣头目', era: '近代', age: '中年', gender: '男', desc: '江湖上摸爬滚打出来的头目，笑面虎，一句话就能定人生死。', tone: 'linear-gradient(135deg,#3f3f46,#18181b)' },
  { name: '强势总裁', era: '现代', age: '中年', gender: '男', desc: '雷厉风行的总裁，谈判桌上从不让步，唯独对在意的人破例。', tone: 'linear-gradient(135deg,#0f766e,#134e4a)' },
  { name: '质朴农妇', era: '现代', age: '中年', gender: '女', desc: '勤劳质朴的农家妇女，手上有茧，心里有光。', tone: 'linear-gradient(135deg,#a16207,#451a03)' },
  { name: '潜伏卧底', era: '现代', age: '青年', gender: '男', desc: '潜伏在暗处的卧底，白天是普通人，夜里才露出真面目。', tone: 'linear-gradient(135deg,#4c1d95,#1e1b4b)' },
  { name: '硬派港警', era: '现代', age: '青年', gender: '男', desc: '硬派果敢的香港警察，正义感爆棚，追起人来不要命。', tone: 'linear-gradient(135deg,#0c4a6e,#082f49)' },
  { name: '明辨判官', era: '古代', age: '中年', gender: '男', desc: '铁面无私的判官，断案如神，黑白在他面前分得清清楚楚。', tone: 'linear-gradient(135deg,#111827,#000000)' },
]
// 仅在“现代”筛选下出现的新增模板
const MODERN_EXTRA: Template = { name: '青春男主', era: '现代', age: '青年', gender: '男', desc: '意气风发的青春男主，笑起来有光，是故事里自带主角光环的人。', tone: 'linear-gradient(135deg,#0369a1,#0c4a6e)' }

const tab = ref<'library' | 'templates'>('templates')
const detail = ref<Template | null>(null)
const searchText = ref('')
const filters = ref({ era: '', age: '', gender: '' })
const openFilter = ref<string | null>(null)
const visibleCount = ref(12)
const deletedNames = ref<Set<string>>(new Set())
const library = ref<Template[]>([])
const playing = ref(false)
let playTimer: ReturnType<typeof setTimeout> | undefined

const filterDefs = [
  { key: 'era', label: '时间维度', options: ['全部', '古代', '近代', '年代', '现代'] },
  { key: 'age', label: '年龄', options: ['全部', '少年', '青年', '中年', '老年'] },
  { key: 'gender', label: '性别', options: ['全部', '男', '女'] },
] as const
const hasFilter = computed(() => !!(filters.value.era || filters.value.age || filters.value.gender || searchText.value))
function clearFilters() {
  filters.value = { era: '', age: '', gender: '' }
  searchText.value = ''
}

const filteredTemplates = computed(() => {
  // 官方小异常按原样：现代筛选下新增“青春男主”，其余维度下只有原 20 个
  const pool = filters.value.era === '现代' ? [...BASE_TEMPLATES, MODERN_EXTRA] : BASE_TEMPLATES
  return pool.filter((t) => {
    if (deletedNames.value.has(t.name)) return false
    if (filters.value.era && t.era !== filters.value.era) return false
    if (filters.value.age && t.age !== filters.value.age) return false
    if (filters.value.gender && t.gender !== filters.value.gender) return false
    if (searchText.value.trim() && !t.name.includes(searchText.value.trim())) return false
    return true
  })
})
const visibleTemplates = computed(() => filteredTemplates.value.slice(0, visibleCount.value))

// 音色波形：按名字哈希生成 28 根固定高度的波形柱
function waveBars(name: string) {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997
  const bars: number[] = []
  let s = h
  for (let i = 0; i < 28; i++) {
    s = (s * 9301 + 49297) % 233280
    bars.push(8 + Math.floor((s / 233280) * 30))
  }
  return bars
}
function toggleListen() {
  playing.value = !playing.value
  if (playTimer) clearTimeout(playTimer)
  if (playing.value) playTimer = setTimeout(() => { playing.value = false }, 3000)
}

function useTemplate(t: Template) {
  const copy: Template = { ...t, name: `${t.name} 副本`, copy: true }
  if (!library.value.some((x) => x.name === copy.name)) library.value.unshift(copy)
  detail.value = null
  tab.value = 'library'
}
function addToCanvas(t: Template) {
  emit('addToCanvas', `${t.name} 副本`)
}
function deleteDetail() {
  if (!detail.value) return
  const d = detail.value
  if (d.copy) library.value = library.value.filter((x) => x.name !== d.name)
  else deletedNames.value.add(d.name)
  detail.value = null
}

// ---------- 生成新角色 ----------
const showCreate = ref(false)
const createPrompt = ref('')
const createRefName = ref('')
const createFileInput = ref<HTMLInputElement | null>(null)
function onCreateRef(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) createRefName.value = f.name
  ;(e.target as HTMLInputElement).value = ''
}
function confirmCreate() {
  const name = createPrompt.value.trim().slice(0, 8) || '我的角色'
  library.value.unshift({
    name, era: '现代', age: '青年', gender: '女',
    desc: createPrompt.value.trim() || '自定义创建的专属角色。',
    tone: 'linear-gradient(135deg,#3b82f6,#1e3a8a)', copy: true,
  })
  showCreate.value = false
  createPrompt.value = ''
  createRefName.value = ''
  tab.value = 'library'
}

// ---------- 导入已有素材 ----------
const importMenuOpen = ref(false)
const showImportSubject = ref(false)
const showImportAssets = ref(false)
const importFileInput = ref<HTMLInputElement | null>(null)
const assetType = ref('图片')
const assetSearch = ref('')
const selectedAsset = ref('')
const ASSET_IMAGES = [
  { name: '白猫窗台', tone: 'linear-gradient(135deg,#64748b,#334155)' },
  { name: '秋日山道', tone: 'linear-gradient(135deg,#b45309,#78350f)' },
  { name: '海边日落', tone: 'linear-gradient(135deg,#be185d,#7c2d12)' },
  { name: '城市夜景', tone: 'linear-gradient(135deg,#1e3a8a,#0f172a)' },
  { name: '山间晨雾', tone: 'linear-gradient(135deg,#166534,#052e16)' },
  { name: '街角咖啡', tone: 'linear-gradient(135deg,#92400e,#451a03)' },
  { name: '雨后霓虹', tone: 'linear-gradient(135deg,#0e7490,#164e63)' },
  { name: '田野晚风', tone: 'linear-gradient(135deg,#65a30d,#1a2e05)' },
]
const filteredAssets = computed(() => {
  const q = assetSearch.value.trim()
  return ASSET_IMAGES.filter((a) => !q || a.name.includes(q))
})
function onLocalImport(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) ui.showToast(`已导入本地素材：${f.name}`)
  ;(e.target as HTMLInputElement).value = ''
}
</script>
