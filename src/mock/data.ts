// Mock 数据：占位内容，非即梦版权素材。
// 封面为本地生成的通用图（public/covers），不引用任何外部图片。
import type { AssetItem, MessageItem, ModelOption, SubjectItem, WorkItem} from '../types'

/* 调研·普查第 7 节：首页瀑布流各区卡数——短剧漫剧 10、短片 10、广告 9、动画 9、音乐 MV 6。
   短剧 10 张、短片 10 张、音乐 MV 6 张的标题/作者/时长按普查实测；
   广告、动画除实测抽样的 1 张外，其余标题为 mock 占位（未确认具体标题），不要当作实测。 */
export const WORKS: WorkItem[] = [
  // 短剧漫剧 10 张（普查 7.3 全部点开验证）
  { id: 'w-drama-1', title: '持械入宋', author: '我是狮子座🦁', likes: '3.4万', duration: '01:12', category: '短剧漫剧', quality: '1080P' },
  { id: 'w-drama-2', title: '《丑狐》第五集——丑狐与和尚究竟会怎样相遇呢？', author: '夜梦人', likes: '2.1万', duration: '05:00', category: '短剧漫剧', quality: '1080P' },
  { id: 'w-drama-3', title: '她能看见', author: '六娃', likes: '1.7万', duration: '11:26', category: '短剧漫剧', quality: '1080P' },
  { id: 'w-drama-4', title: '长生无忌第二季 03 集', author: '小安 Anleo', likes: '1.5万', duration: '14:38', category: '短剧漫剧', badge: '1080P', quality: '1080P' },
  { id: 'w-drama-5', title: '瑞草学院捉鬼师东京篇第七集', author: '油爆虾', likes: '2.6万', duration: '07:19', category: '短剧漫剧', quality: '720P' },
  { id: 'w-drama-6', title: '重生螳螂，觉醒无限吞噬进化', author: '横渡', likes: '4.2万', duration: '01:10', category: '短剧漫剧', quality: '720P' },
  { id: 'w-drama-7', title: '天气一冷就乱穿衣服不是人之常情吗！', author: '那个JASON啊', likes: '9.8千', duration: '02:40', category: '短剧漫剧', quality: '1080P' },
  { id: 'w-drama-8', title: '双向单恋 01', author: '林小栀', likes: '1.1万', duration: '07:33', category: '短剧漫剧', hasCanvas: false, quality: '1080P' },
  { id: 'w-drama-9', title: '我的铲屎官是法老', author: '沐依岚', likes: '2.2万', duration: '02:24', category: '短剧漫剧', quality: '1080P' },
  { id: 'w-drama-10', title: '我不是丧尸', author: '大浩哥', likes: '3.1千', duration: '03:00', category: '短剧漫剧', hasCanvas: false, quality: '1080P' },
  // 短片 10 张（普查 7.5：区内 10 张标题已列出，仅“5毫米”逐一点开，其余 9 张未逐一点开）
  { id: 'w-short-1', title: '5毫米', author: 'Bao24', likes: '1.2万', duration: '04:50', category: '短片', quality: '1080P' },
  { id: 'w-short-2', title: 'AIGC短片《绞面》｜中式微恐', author: '绞面剧组', likes: '8.8千', duration: '03:20', category: '短片', quality: '1080P' },
  { id: 'w-short-3', title: '元宝！谁让你扒别人红薯的！', author: '元宝', likes: '6.6千', duration: '01:05', category: '短片', quality: '1080P' },
  { id: 'w-short-4', title: '因为爱一个人…', author: '爱一个人', likes: '5.5千', duration: '02:10', category: '短片', quality: '1080P' },
  { id: 'w-short-5', title: '《借一盏灯》', author: '借灯人', likes: '4.4千', duration: '03:45', category: '短片', quality: '1080P' },
  { id: 'w-short-6', title: '小仓鼠的毛茸茸魔法Vlog', author: '小仓鼠', likes: '7.7千', duration: '01:30', category: '短片', quality: '1080P' },
  { id: 'w-short-7', title: '《圆规》', author: '圆规', likes: '3.3千', duration: '02:55', category: '短片', quality: '1080P' },
  { id: 'w-short-8', title: '2009年，我们真的会半夜爬起来偷菜。', author: '偷菜人', likes: '9.9千', duration: '02:20', category: '短片', quality: '1080P' },
  { id: 'w-short-9', title: '【自制动画】聊斋系列之《主母-上》', author: '聊斋组', likes: '2.0万', duration: '06:40', category: '短片', quality: '1080P' },
  { id: 'w-short-10', title: '假如花1000块可以跟去世的亲人打电话，你会打吗?', author: '电话亭', likes: '1.8万', duration: '04:15', category: '短片', quality: '1080P' },
  // 广告 9 张（仅第 1 张实测抽样，其余 8 张标题为占位标题，待实测替换）
  { id: 'w-ad-1', title: 'Seedance2.0 4K TVC', author: '即梦AI', likes: '1.0万', duration: '00:48', category: '广告', quality: '1080P' },
  { id: 'w-ad-2', title: '夏日清凉饮品广告', author: '饮品品牌', likes: '5.3千', duration: '00:15', category: '广告', quality: '1080P' },
  { id: 'w-ad-3', title: '时尚穿搭推广', author: '穿搭号', likes: '3.1千', duration: '00:20', category: '广告', quality: '1080P' },
  { id: 'w-ad-4', title: '新品发布海报', author: '新品组', likes: '2.2千', duration: '00:12', category: '广告', quality: '1080P' },
  { id: 'w-ad-5', title: '城市快闪广告', author: '品牌组', likes: '7.2千', duration: '00:30', category: '广告', quality: '1080P' },
  { id: 'w-ad-6', title: '新品上市推广', author: '品牌组', likes: '6.1千', duration: '00:25', category: '广告', quality: '1080P' },
  { id: 'w-ad-7', title: '品牌故事短片', author: '品牌组', likes: '4.8千', duration: '00:40', category: '广告', quality: '1080P' },
  { id: 'w-ad-8', title: '节日限定广告', author: '品牌组', likes: '3.9千', duration: '00:18', category: '广告', quality: '1080P' },
  { id: 'w-ad-9', title: '生活方式广告', author: '品牌组', likes: '2.7千', duration: '00:22', category: '广告', quality: '1080P' },
  // 动画 9 张（仅第 1 张实测抽样，其余 8 张标题为占位标题，待实测替换）
  { id: 'w-anim-1', title: '《完美花园》', author: 'bling不凝', likes: '1.1万', duration: '04:10', category: '动画', quality: '1080P' },
  { id: 'w-anim-2', title: '星空奇遇记', author: '动画所', likes: '8.0千', duration: '03:30', category: '动画', quality: '1080P' },
  { id: 'w-anim-3', title: '森林小队', author: '动画所', likes: '6.5千', duration: '02:45', category: '动画', quality: '1080P' },
  { id: 'w-anim-4', title: '云端漫游', author: '动画所', likes: '5.0千', duration: '05:10', category: '动画', quality: '1080P' },
  { id: 'w-anim-5', title: '机械心', author: '动画所', likes: '4.2千', duration: '01:50', category: '动画', quality: '1080P' },
  { id: 'w-anim-6', title: '月光信使', author: '动画所', likes: '3.8千', duration: '02:05', category: '动画', quality: '1080P' },
  { id: 'w-anim-7', title: '纸飞机', author: '动画所', likes: '2.9千', duration: '03:15', category: '动画', quality: '1080P' },
  { id: 'w-anim-8', title: '深海来信', author: '动画所', likes: '2.1千', duration: '04:00', category: '动画', quality: '1080P' },
  { id: 'w-anim-9', title: '四季物语', author: '动画所', likes: '1.6千', duration: '01:40', category: '动画', quality: '1080P' },
  // 音乐 MV 6 张（普查 7.5 已列出标题，仅《STORMⅡ-橄榄球队版》逐一点开，其余 5 张未逐一点开）
  { id: 'w-mv-1', title: '《「路西的世界」拼盘菜》', author: '路西', likes: '9.0千', duration: '02:30', category: '音乐 MV', quality: '1080P' },
  { id: 'w-mv-2', title: '《keep real》', author: 'keep real', likes: '7.4千', duration: '02:15', category: '音乐 MV', quality: '1080P' },
  { id: 'w-mv-3', title: '《友情出演》', author: '友情出演', likes: '6.2千', duration: '03:00', category: '音乐 MV', quality: '1080P' },
  { id: 'w-mv-4', title: '《STORMⅡ-橄榄球队版》', author: '胡赛尼', likes: '5.8千', duration: '00:28', category: '音乐 MV', quality: '720P' },
  { id: 'w-mv-5', title: '《Puzzle Mystic-「好运000」》', author: 'Puzzle', likes: '4.5千', duration: '02:50', category: '音乐 MV', quality: '1080P' },
  { id: 'w-mv-6', title: '【MV】仿生小狗会梦见电子天使吗？（爵士说唱《单人狗》）', author: '仿生小狗', likes: '3.6千', duration: '03:25', category: '音乐 MV', quality: '1080P' },
  // 补“秋天”搜索覆盖（mock 追加，非普查实测标题；封面复用本地通用图，不新生成）
  { id: 'w-autumn-1', title: '爬了两小时山，只为看一眼秋天', author: '秋日漫步', likes: '2.3万', duration: '00:30', category: '短片', cover: '/covers/cover-autumn.jpg', quality: '1080P' },
  { id: 'w-autumn-2', title: '秋天会过去，不开心的事也会过去', author: '山间旅人', likes: '1.8万', duration: '00:28', category: '短片', cover: '/covers/cover-landscape-forest.jpg', quality: '1080P' },
  { id: 'w-autumn-3', title: '秋天的第一场落叶雨', author: '落叶集', likes: '9.6千', duration: '01:05', category: '动画', cover: '/covers/cover-landscape-forest.jpg', quality: '1080P' },
]

/* 模型下拉：创作页普查实测图片态推荐模型为 7 项（第 8 个是旧记录误记，已删）；
   即梦 Seedream 分组 11 个已展开（其余 10 个未逐一点选，见漏点自查第 3 条）；
   图片模型 5 个与推荐相同；美学模型 1 个：图片美学模型 V8.2。 */
export const IMAGE_MODELS: ModelOption[] = [
{ id: 'seedream-5.5', name: 'Seedream 5.5', tag: '当前', desc: '图生图 / 文生图 / 海报 / 设计 / 图片编辑，全能创作，支持参考图+主体', group: '推荐'},
{ id: 'seedream-5.0-pro', name: 'Seedream 5.0 Pro', desc: '高质量文生图与图片编辑', group: '推荐'},
{ id: 'imagemax-1.0', name: '即梦 ImageMax 1.0', desc: '图生图 / 文生图 / 海报 / 设计', group: '推荐'},
{ id: 'image-n-3.0', name: '图片模型 N-3.0', tag: 'Beta·New', desc: '图片生成（Beta）', group: '推荐'},
{ id: 'image-2.6-flash', name: '图片模型 2.6 Flash', tag: 'Beta·New', desc: '快速图片生成（Beta）', group: '推荐'},
{ id: 'image-2.6-pro', name: '图片模型 2.6 Pro', tag: 'Beta·New', desc: '高质量图片生成（Beta）', group: '推荐'},
{ id: 'image-2.5-flash', name: '图片模型 2.5 Flash', tag: 'Beta·New', desc: '快速图片生成（Beta）', group: '推荐'},
{ id: 'seedream-aura-5.5', name: 'Seedream Aura 5.5', tag: '内测中', desc: '图片生成（内测中，未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-5.0-aurora', name: 'Seedream 5.0 Aurora', desc: '图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-5.0-flash', name: 'Seedream 5.0 Flash', desc: '快速图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-5.0-lite', name: 'Seedream 5.0 Lite', desc: '轻量图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'anycook-1.0', name: 'Anycook 1.0', desc: '图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-4.7', name: 'Seedream 4.7', desc: '图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-4.5', name: 'Seedream 4.5', tag: '会员', desc: '图片编辑（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-3.1', name: 'Seedream 3.1', tag: '限免 3 次', desc: 'AI创作（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-3.0', name: 'Seedream 3.0', tag: '限免 3 次', desc: 'AI创作（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-4.0', name: 'Seedream 4.0', desc: '图片编辑（未逐一点选）', group: '即梦 Seedream'},
{ id: 'image-aesthetic-v8.2', name: '图片美学模型 V8.2', desc: '美学模型', group: '美学模型'},
{ id: 'doubao-edit', name: '豆包图片编辑', desc: '图片编辑', group: '图片编辑'},
{ id: 'seedream-edit', name: 'Seedream 编辑', desc: '图片编辑', group: '图片编辑'},
]

export const VIDEO_MODELS: ModelOption[] = [
{ id: 'seedance-2.5', name: 'Seedance 2.5', tag: 'SOTA', desc: '4s-30s、480P~4K、图生视频 / 文生视频 / 首尾帧', group: 'Seedance'},
{ id: 'seedance-2.5-flash', name: 'Seedance 2.5 Flash', desc: '更快出片，4s-30s', group: 'Seedance'},
{ id: 'seedance-2.0', name: 'Seedance 2.0', tag: 'VIP会员', desc: '高质量视频生成', group: 'Seedance'},
{ id: 'seedance-2.0-mini', name: 'Seedance 2.0 mini', tag: '当前', desc: '4s-10s、480P~720P', group: 'Seedance'},
{ id: 'seedance-2.0-fast', name: 'Seedance 2.0 Fast', tag: 'VIP会员', desc: '快速视频生成', group: 'Seedance'},
{ id: 'seedance-1.0', name: 'Seedance 1.0', tag: '会员', desc: '视频生成', group: 'Seedance'},
{ id: 'seedance-1.0-fast', name: 'Seedance 1.0 Fast', desc: '快速视频生成', group: 'Seedance'},
{ id: 'video-replica-v1', name: '视频复刻 V1.0', desc: '视频复刻', group: '视频复刻'},
{ id: 'video-replica-lite', name: '视频复刻 lite', desc: '轻量视频复刻', group: '视频复刻'},
{ id: 'happywun-video', name: 'HappyWan', desc: '视频生成', group: 'HappyWan'},
]

export const AUDIO_MODELS: ModelOption[] = [
{ id: 'seed-audio-1.5', name: 'Seed Audio 1.5', tag: '当前', desc: '一句话生成音频，全能配音 / 视频翻译 / 音频分离', group: '音频模型'},
{ id: 'seed-audio-1.0', name: 'Seed Audio 1.0', desc: '音频生成', group: '音频模型'},
]

export const ASSETS: AssetItem[] = [
{ id: 'a1', name: '白猫窗台.png', kind: 'image', date: '11月22日', model: 'Seedream 5.0 Flash', ratio: '9:16', resolution: '2K', prompt: '一只白猫坐在窗台上，午后阳光，治愈系', fav: false},
{ id: 'a2', name: '秋日山路.png', kind: 'image', date: '11月22日', model: 'Seedream 5.5', ratio: '9:16', resolution: '2K', prompt: '秋日山路，金色落叶，电影感', fav: true},
{ id: 'a3', name: '海边日落.png', kind: 'image', date: '11月13日', model: 'Seedream 5.5', ratio: '16:9', resolution: '2K', prompt: '海边日落，暖金色，治愈旅行', fav: false},
{ id: 'a4', name: '国风女主.png', kind: 'image', date: '11月13日', model: 'Seedream 5.5', ratio: '3:4', resolution: '2K', prompt: '国风女主，金色凤凰发簪，朱红腰封', fav: false},
{ id: 'a5', name: '城市夜景.png', kind: 'image', date: '11月13日', model: 'Seedream 5.0', ratio: '16:9', resolution: '1.5K', prompt: '雨夜霓虹街道，电影感', fav: false},
{ id: 'a6', name: '治愈短片.mp4', kind: 'video', date: '11月16日', model: 'Seedance 1.0 Fast', ratio: '16:9', resolution: '720P', prompt: '治愈短片，海边散步，暖金色', duration: '00:05', fav: false},
{ id: 'a7', name: '山间云雾.mp4', kind: 'video', date: '5月26日', model: 'Seedance 1.0', ratio: '16:9', resolution: '720P', prompt: '山间云雾，航拍，空灵', duration: '00:05', fav: true},
{ id: 'a8', name: '配音示例.mp3', kind: 'audio', date: '11月13日', model: 'Seed Audio 1.5', ratio: '—', resolution: '—', prompt: '温柔女声旁白，治愈系', fav: false},
]

export const SUBJECTS: SubjectItem[] = []

export const OFFICIAL_MESSAGES: MessageItem[] = [
{ id: 'm1', title: '即梦桌面端正式上线', time: '6天前'},
{ id: 'm2', title: '即梦 2.0 正式发布', time: '13天前'},
{ id: 'm3', title: '即梦全新推出「短剧工作室」', time: '23天前'},
{ id: 'm4', title: 'Seedance 2.0 Mini 内测开启', time: '24天前'},
{ id: 'm5', title: 'Seedance 2.0 正式上线', time: '31天前'},
{ id: 'm6', title: 'Seedream 5.5 全新上线', time: '38天前'},
{ id: 'm7', title: '即梦 APP 正式上架小米应用商店', time: '42天前'},
{ id: 'm8', title: '即梦APP正式上架 OPPO 应用商店', time: '44天前'},
{ id: 'm9', title: '即梦 2.0 内测招募', time: '51天前'},
{ id: 'm10', title: 'Seedance 1.5 Pro 正式上线', time: '69天前'},
{ id: 'm11', title: '音画合一、Seedance 1.0 pro 上线', time: '77天前'},
{ id: 'm12', title: '即梦AI「即梦画布」上线了', time: '98天前'},
{ id: 'm13', title: '即梦AI上线「动效工作室」', time: '202天前'},
{ id: 'm14', title: '即梦AI上线「智能打光」', time: '330天前'},
{ id: 'm15', title: '点击查看详情', time: '365天前'},
]

export const PLANS = [
// 会员 4 档（2026-12-10 18:46–18:48 实测；与画布首页本地弹窗一致）
{ id: 'basic', name: '基础', price: 393, unit: '/年' },
{ id: 'standard', name: '标准', price: 1099, unit: '/年' },
{ id: 'advanced', name: '高级', price: 5199, unit: '/年' },
{ id: 'super', name: '超级', price: 19656, unit: '/年' },
] as const

export const POINT_PACKS = [
// 本周超值推荐 8 档（2026-12-10 18:46–18:48 实测；与画布首页本地弹窗一致）
{ credits: 160200, price: 3000 }, { credits: 480000, price: 8000 },
{ credits: 328000, price: 8000 }, { credits: 997500, price: 15000 },
{ credits: 630000, price: 15000 }, { credits: 3850000, price: 50000 },
{ credits: 8500000, price: 100000 }, { credits: 42500000, price: 500000 },
]

export const TOOL_GROUPS = [
{ name: '精选', tools: ['图片生成', '视频生成', '角色造型室', '数字人', '动效工作室', '3D生成']},
{ name: '视频', tools: ['视频生成', '视频复刻', '视频翻译', '视频超清', '视频去水印']},
{ name: '图片', tools: ['图片生成', '图片编辑', '图片超清', '图片去水印', '图片抠图', '图片换背景', 'AI设计', '海报生成', '头像生成', '壁纸生成', '表情包生成']},
{ name: '音频', tools: ['AI配音', '音频分离', '视频翻译', '全能配音', '音色库']},
{ name: '营销', tools: ['商品套图', '社媒营销', '创意广告', '营销海报', '产品演示']},
{ name: '镜头 / 其他', tools: ['镜头语言', '运镜', '配色', '风格', '相机', '导演台']},
]

/* 画布首页（/canvas-home）专用数据，见 CanvasHomeView.vue。
   亮点功能 7 项：名称按画布首页普查（2026-12-10 15:50–15:56）实测；
   tone 为深色纯色底（不是渐变色块，不冒充照片）。
   画布作品：前 4 张标题按同一普查实测，其中只有第一张的时长 03:27 在普查中有记录，
   其余时长、作者均为通用填充（作者统一用“即梦创作者”，不编具体账号）；
   后 8 张为下拉加载补的同风格卡，标题为中性短句，非官方标题。 */
export interface CanvasHighlight { name: string; desc: string; tone: string; cover: string }
export const CANVAS_HIGHLIGHTS: CanvasHighlight[] = [
  { name: '提示词反推', desc: '从图片反推提示词', tone: '#2b2118', cover: '/covers/ch-highlight-prompt.jpg' },
  { name: '3D导演台', desc: '3D 场景导演', tone: '#33202a', cover: '/covers/ch-highlight-director.jpg' },
  { name: '图片多角度', desc: '从多个角度查看图片', tone: '#22301f', cover: '/covers/ch-highlight-multiangle.jpg' },
  { name: '深度动作捕捉', desc: '提取视频中的动作', tone: '#262a33', cover: '/covers/ch-highlight-mocap.jpg' },
  { name: '智能打光', desc: '给图片重新打光', tone: '#262626', cover: '/covers/ch-highlight-lighting.jpg' },
  { name: '720全景图', desc: '生成 720 度全景图', tone: '#262626', cover: '/covers/ch-highlight-panorama.jpg' },
  { name: '图片去背景', desc: '一键去除图片背景', tone: '#1e2b26', cover: '/covers/ch-highlight-removebg.jpg' },
]

export interface CanvasWork { id: string; title: string; author: string; duration: string; tone: string; cover: string }
export const CANVAS_WORKS: CanvasWork[] = [
  { id: 'cw-1', title: '表姐出场', author: '即梦创作者', duration: '03:27', tone: '#232323', cover: '/covers/ch-works-biaojie.jpg' },
  { id: 'cw-2', title: '动物成精-老子猫咪的求娶', author: '即梦创作者', duration: '02:14', tone: '#262a33', cover: '/covers/ch-works-cat.jpg' },
  { id: 'cw-3', title: '元宝！抓住那个小龙虾！', author: '即梦创作者', duration: '01:48', tone: '#2b2622', cover: '/covers/ch-works-crayfish.jpg' },
  { id: 'cw-4', title: '礼貌有尺度……', author: '即梦创作者', duration: '03:02', tone: '#1e2b26', cover: '/covers/ch-works-limiao.jpg' },
  { id: 'cw-5', title: '城市夜跑', author: '即梦创作者', duration: '00:56', tone: '#2a2333', cover: '/covers/ch-works-nightrun.jpg' },
  { id: 'cw-6', title: '海边日落', author: '即梦创作者', duration: '02:37', tone: '#33202a', cover: '/covers/ch-works-seaside.jpg' },
  { id: 'cw-7', title: '山间晨雾', author: '即梦创作者', duration: '01:22', tone: '#22301f', cover: '/covers/ch-works-mountain.jpg' },
  { id: 'cw-8', title: '街角咖啡', author: '即梦创作者', duration: '04:05', tone: '#2e2a1e', cover: '/covers/ch-works-coffee.jpg' },
  { id: 'cw-9', title: '雨后霓虹', author: '即梦创作者', duration: '02:49', tone: '#1c2b2e', cover: '/covers/ch-works-neon.jpg' },
  { id: 'cw-10', title: '田野晚风', author: '即梦创作者', duration: '01:35', tone: '#262626', cover: '/covers/ch-works-field.jpg' },
  { id: 'cw-11', title: '老城巷子', author: '即梦创作者', duration: '02:58', tone: '#2b2118', cover: '/covers/ch-works-alley.jpg' },
  { id: 'cw-12', title: '深夜食堂', author: '即梦创作者', duration: '03:19', tone: '#1f2a33', cover: '/covers/ch-works-diner.jpg' },
]
