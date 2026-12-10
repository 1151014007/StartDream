// Mock 数据：占位内容，非即梦版权素材。
// 图片全部用渐变色块 + 文字占位，不引用任何外部图片。
import type { AssetItem, MessageItem, ModelOption, SubjectItem, WorkItem} from '../types'

const g = (a: string, b: string) => `linear-gradient(135deg, ${a}, ${b})`

export const GRADIENTS = [
g('#7c3aed', '#db2777'), g('#0ea5e9', '#6366f1'), g('#f59e0b', '#ef4444'),
g('#10b981', '#0ea5e9'), g('#ec4899', '#8b5cf6'), g('#f97316', '#eab308'),
g('#14b8a6', '#84cc16'), g('#6366f1', '#06b6d4'), g('#a855f7', '#ec4899'),
g('#334155', '#0f172a'), g('#b91c1c', '#7c2d12'), g('#065f46', '#134e4a'),
]

/* 调研·普查第 7 节：首页瀑布流各区卡数——短剧漫剧 10、短片 10、广告 9、动画 9、音乐 MV 6。
   短剧 10 张、短片 10 张、音乐 MV 6 张的标题/作者/时长按普查实测；
   广告、动画除实测抽样的 1 张外，其余标题为 mock 占位（未确认具体标题），不要当作实测。 */
export const WORKS: WorkItem[] = [
  // 短剧漫剧 10 张（普查 7.3 全部点开验证）
  { id: 'w-drama-1', title: '持械入宋', author: '我是狮子座🦁', likes: '3.4万', duration: '01:12', category: '短剧漫剧', gradient: GRADIENTS[0], quality: '1080P' },
  { id: 'w-drama-2', title: '《丑狐》第五集——丑狐与和尚究竟会怎样相遇呢？', author: '夜梦人', likes: '2.1万', duration: '05:00', category: '短剧漫剧', gradient: GRADIENTS[1], quality: '1080P' },
  { id: 'w-drama-3', title: '她能看见', author: '六娃', likes: '1.7万', duration: '11:26', category: '短剧漫剧', gradient: GRADIENTS[2], quality: '1080P' },
  { id: 'w-drama-4', title: '长生无忌第二季 03 集', author: '小安 Anleo', likes: '1.5万', duration: '14:38', category: '短剧漫剧', gradient: GRADIENTS[3], badge: '1080P', quality: '1080P' },
  { id: 'w-drama-5', title: '瑞草学院捉鬼师东京篇第七集', author: '油爆虾', likes: '2.6万', duration: '07:19', category: '短剧漫剧', gradient: GRADIENTS[4], quality: '720P' },
  { id: 'w-drama-6', title: '重生螳螂，觉醒无限吞噬进化', author: '横渡', likes: '4.2万', duration: '01:10', category: '短剧漫剧', gradient: GRADIENTS[5], quality: '720P' },
  { id: 'w-drama-7', title: '天气一冷就乱穿衣服不是人之常情吗！', author: '那个JASON啊', likes: '9.8千', duration: '02:40', category: '短剧漫剧', gradient: GRADIENTS[6], quality: '1080P' },
  { id: 'w-drama-8', title: '双向单恋 01', author: '林小栀', likes: '1.1万', duration: '07:33', category: '短剧漫剧', gradient: GRADIENTS[7], hasCanvas: false, quality: '1080P' },
  { id: 'w-drama-9', title: '我的铲屎官是法老', author: '沐依岚', likes: '2.2万', duration: '02:24', category: '短剧漫剧', gradient: GRADIENTS[8], quality: '1080P' },
  { id: 'w-drama-10', title: '我不是丧尸', author: '大浩哥', likes: '3.1千', duration: '03:00', category: '短剧漫剧', gradient: GRADIENTS[9], hasCanvas: false, quality: '1080P' },
  // 短片 10 张（普查 7.5：区内 10 张标题已列出，仅“5毫米”逐一点开，其余 9 张未逐一点开）
  { id: 'w-short-1', title: '5毫米', author: 'Bao24', likes: '1.2万', duration: '04:50', category: '短片', gradient: GRADIENTS[10], quality: '1080P' },
  { id: 'w-short-2', title: 'AIGC短片《绞面》｜中式微恐', author: '绞面剧组', likes: '8.8千', duration: '03:20', category: '短片', gradient: GRADIENTS[11], quality: '1080P' },
  { id: 'w-short-3', title: '元宝！谁让你扒别人红薯的！', author: '元宝', likes: '6.6千', duration: '01:05', category: '短片', gradient: GRADIENTS[0], quality: '1080P' },
  { id: 'w-short-4', title: '因为爱一个人…', author: '爱一个人', likes: '5.5千', duration: '02:10', category: '短片', gradient: GRADIENTS[1], quality: '1080P' },
  { id: 'w-short-5', title: '《借一盏灯》', author: '借灯人', likes: '4.4千', duration: '03:45', category: '短片', gradient: GRADIENTS[2], quality: '1080P' },
  { id: 'w-short-6', title: '小仓鼠的毛茸茸魔法Vlog', author: '小仓鼠', likes: '7.7千', duration: '01:30', category: '短片', gradient: GRADIENTS[3], quality: '1080P' },
  { id: 'w-short-7', title: '《圆规》', author: '圆规', likes: '3.3千', duration: '02:55', category: '短片', gradient: GRADIENTS[4], quality: '1080P' },
  { id: 'w-short-8', title: '2009年，我们真的会半夜爬起来偷菜。', author: '偷菜人', likes: '9.9千', duration: '02:20', category: '短片', gradient: GRADIENTS[5], quality: '1080P' },
  { id: 'w-short-9', title: '【自制动画】聊斋系列之《主母-上》', author: '聊斋组', likes: '2.0万', duration: '06:40', category: '短片', gradient: GRADIENTS[6], quality: '1080P' },
  { id: 'w-short-10', title: '假如花1000块可以跟去世的亲人打电话，你会打吗?', author: '电话亭', likes: '1.8万', duration: '04:15', category: '短片', gradient: GRADIENTS[7], quality: '1080P' },
  // 广告 9 张（仅第 1 张实测抽样，其余 8 张标题为 mock 占位，未确认）
  { id: 'w-ad-1', title: 'Seedance2.0 4K TVC', author: '即梦AI', likes: '1.0万', duration: '00:48', category: '广告', gradient: GRADIENTS[8], quality: '1080P' },
  { id: 'w-ad-2', title: '夏日清凉饮品广告', author: '饮品品牌', likes: '5.3千', duration: '00:15', category: '广告', gradient: GRADIENTS[9], quality: '1080P' },
  { id: 'w-ad-3', title: '时尚穿搭推广', author: '穿搭号', likes: '3.1千', duration: '00:20', category: '广告', gradient: GRADIENTS[10], quality: '1080P' },
  { id: 'w-ad-4', title: '新品发布海报', author: '新品组', likes: '2.2千', duration: '00:12', category: '广告', gradient: GRADIENTS[11], quality: '1080P' },
  { id: 'w-ad-5', title: '广告作品（mock 占位，未确认）', author: '品牌组', likes: '7.2千', duration: '00:30', category: '广告', gradient: GRADIENTS[0], quality: '1080P' },
  { id: 'w-ad-6', title: '广告作品（mock 占位，未确认）', author: '品牌组', likes: '6.1千', duration: '00:25', category: '广告', gradient: GRADIENTS[1], quality: '1080P' },
  { id: 'w-ad-7', title: '广告作品（mock 占位，未确认）', author: '品牌组', likes: '4.8千', duration: '00:40', category: '广告', gradient: GRADIENTS[2], quality: '1080P' },
  { id: 'w-ad-8', title: '广告作品（mock 占位，未确认）', author: '品牌组', likes: '3.9千', duration: '00:18', category: '广告', gradient: GRADIENTS[3], quality: '1080P' },
  { id: 'w-ad-9', title: '广告作品（mock 占位，未确认）', author: '品牌组', likes: '2.7千', duration: '00:22', category: '广告', gradient: GRADIENTS[4], quality: '1080P' },
  // 动画 9 张（仅第 1 张实测抽样，其余 8 张标题为 mock 占位，未确认）
  { id: 'w-anim-1', title: '《完美花园》', author: 'bling不凝', likes: '1.1万', duration: '04:10', category: '动画', gradient: GRADIENTS[5], quality: '1080P' },
  { id: 'w-anim-2', title: '动画作品（mock 占位，未确认）', author: '动画所', likes: '8.0千', duration: '03:30', category: '动画', gradient: GRADIENTS[6], quality: '1080P' },
  { id: 'w-anim-3', title: '动画作品（mock 占位，未确认）', author: '动画所', likes: '6.5千', duration: '02:45', category: '动画', gradient: GRADIENTS[7], quality: '1080P' },
  { id: 'w-anim-4', title: '动画作品（mock 占位，未确认）', author: '动画所', likes: '5.0千', duration: '05:10', category: '动画', gradient: GRADIENTS[8], quality: '1080P' },
  { id: 'w-anim-5', title: '动画作品（mock 占位，未确认）', author: '动画所', likes: '4.2千', duration: '01:50', category: '动画', gradient: GRADIENTS[9], quality: '1080P' },
  { id: 'w-anim-6', title: '动画作品（mock 占位，未确认）', author: '动画所', likes: '3.8千', duration: '02:05', category: '动画', gradient: GRADIENTS[10], quality: '1080P' },
  { id: 'w-anim-7', title: '动画作品（mock 占位，未确认）', author: '动画所', likes: '2.9千', duration: '03:15', category: '动画', gradient: GRADIENTS[11], quality: '1080P' },
  { id: 'w-anim-8', title: '动画作品（mock 占位，未确认）', author: '动画所', likes: '2.1千', duration: '04:00', category: '动画', gradient: GRADIENTS[0], quality: '1080P' },
  { id: 'w-anim-9', title: '动画作品（mock 占位，未确认）', author: '动画所', likes: '1.6千', duration: '01:40', category: '动画', gradient: GRADIENTS[1], quality: '1080P' },
  // 音乐 MV 6 张（普查 7.5 已列出标题，仅《STORMⅡ-橄榄球队版》逐一点开，其余 5 张未逐一点开）
  { id: 'w-mv-1', title: '《「路西的世界」拼盘菜》', author: '路西', likes: '9.0千', duration: '02:30', category: '音乐 MV', gradient: GRADIENTS[2], quality: '1080P' },
  { id: 'w-mv-2', title: '《keep real》', author: 'keep real', likes: '7.4千', duration: '02:15', category: '音乐 MV', gradient: GRADIENTS[3], quality: '1080P' },
  { id: 'w-mv-3', title: '《友情出演》', author: '友情出演', likes: '6.2千', duration: '03:00', category: '音乐 MV', gradient: GRADIENTS[4], quality: '1080P' },
  { id: 'w-mv-4', title: '《STORMⅡ-橄榄球队版》', author: '胡赛尼', likes: '5.8千', duration: '00:28', category: '音乐 MV', gradient: GRADIENTS[5], quality: '720P' },
  { id: 'w-mv-5', title: '《Puzzle Mystic-「好运000」》', author: 'Puzzle', likes: '4.5千', duration: '02:50', category: '音乐 MV', gradient: GRADIENTS[6], quality: '1080P' },
  { id: 'w-mv-6', title: '【MV】仿生小狗会梦见电子天使吗？（爵士说唱《单人狗》）', author: '仿生小狗', likes: '3.6千', duration: '03:25', category: '音乐 MV', gradient: GRADIENTS[7], quality: '1080P' },
]

/* 调研·普查第 4.5 节：模型下拉。推荐 8 个全部验证（第 8 个名称普查未列出，标“未确认”占位）；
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
{ id: 'recommended-8th', name: '推荐模型（第 8 个，未确认）', tag: '未确认', desc: '普查称推荐 8 个，但只列出 7 个名称，第 8 个未确认，mock 占位', group: '推荐'},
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
{ id: 'a1', name: '白猫窗台.png', kind: 'image', date: '11月22日', model: 'Seedream 5.0 Flash', ratio: '9:16', resolution: '2K', prompt: '一只白猫坐在窗台上，午后阳光，治愈系', gradient: GRADIENTS[1], fav: false},
{ id: 'a2', name: '秋日山路.png', kind: 'image', date: '11月22日', model: 'Seedream 5.5', ratio: '9:16', resolution: '2K', prompt: '秋日山路，金色落叶，电影感', gradient: GRADIENTS[2], fav: true},
{ id: 'a3', name: '海边日落.png', kind: 'image', date: '11月13日', model: 'Seedream 5.5', ratio: '16:9', resolution: '2K', prompt: '海边日落，暖金色，治愈旅行', gradient: GRADIENTS[5], fav: false},
{ id: 'a4', name: '国风女主.png', kind: 'image', date: '11月13日', model: 'Seedream 5.5', ratio: '3:4', resolution: '2K', prompt: '国风女主，金色凤凰发簪，朱红腰封', gradient: GRADIENTS[0], fav: false},
{ id: 'a5', name: '城市夜景.png', kind: 'image', date: '11月13日', model: 'Seedream 5.0', ratio: '16:9', resolution: '1.5K', prompt: '雨夜霓虹街道，电影感', gradient: GRADIENTS[9], fav: false},
{ id: 'a6', name: '治愈短片.mp4', kind: 'video', date: '11月16日', model: 'Seedance 1.0 Fast', ratio: '16:9', resolution: '720P', prompt: '治愈短片，海边散步，暖金色', gradient: GRADIENTS[3], duration: '00:05', fav: false},
{ id: 'a7', name: '山间云雾.mp4', kind: 'video', date: '5月26日', model: 'Seedance 1.0', ratio: '16:9', resolution: '720P', prompt: '山间云雾，航拍，空灵', gradient: GRADIENTS[6], duration: '00:05', fav: true},
{ id: 'a8', name: '配音示例.mp3', kind: 'audio', date: '11月13日', model: 'Seed Audio 1.5', ratio: '—', resolution: '—', prompt: '温柔女声旁白，治愈系', gradient: GRADIENTS[7], fav: false},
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
{ id: 'monthly', name: '月卡', price: 34.9, origin: 49.9, unit: '/月'},
{ id: 'quarterly', name: '季卡', price: 74.9, origin: 139.9, unit: '/季'},
{ id: 'yearly', name: '年卡', price: 249.9, origin: 599.9, unit: '/年'},
{ id: 'team', name: '团队版', price: 99.9, origin: 149.9, unit: '/席位/月'},
] as const

export const POINT_PACKS = [
{ credits: 100, price: 9.9}, { credits: 500, price: 39.9}, { credits: 1000, price: 69.9},
{ credits: 2000, price: 119.9}, { credits: 5000, price: 249.9}, { credits: 10000, price: 449.9},
{ credits: 20000, price: 799.9}, { credits: 50000, price: 1799.9},
]

export const TOOL_GROUPS = [
{ name: '精选', tools: ['图片生成', '视频生成', '角色造型室', '数字人', '动效工作室', '3D生成']},
{ name: '视频', tools: ['视频生成', '视频复刻', '视频翻译', '视频超清', '视频去水印']},
{ name: '图片', tools: ['图片生成', '图片编辑', '图片超清', '图片去水印', '图片抠图', '图片换背景', 'AI设计', '海报生成', '头像生成', '壁纸生成', '表情包生成']},
{ name: '音频', tools: ['AI配音', '音频分离', '视频翻译', '全能配音', '音色库']},
{ name: '营销', tools: ['商品套图', '社媒营销', '创意广告', '营销海报', '产品演示']},
{ name: '镜头 / 其他', tools: ['镜头语言', '运镜', '配色', '风格', '相机', '导演台']},
]
