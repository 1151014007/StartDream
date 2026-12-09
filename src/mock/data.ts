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

export const WORKS: WorkItem[] = [
{ id: 'w1', title: '《持械入宋》', author: '向前冲', likes: '3.4万', duration: '08:45', category: '短剧漫剧', gradient: GRADIENTS[0]},
{ id: 'w2', title: '《末世行尸》', author: '向大海', likes: '2.1万', duration: '06:12', category: '短剧漫剧', gradient: GRADIENTS[1]},
{ id: 'w3', title: '《长姐入世》', author: '星河', likes: '1.7万', duration: '07:30', category: '短剧漫剧', gradient: GRADIENTS[2]},
{ id: 'w4', title: '《长夜将尽》', author: '向前冲', likes: '1.5万', duration: '05:25', category: '短剧漫剧', gradient: GRADIENTS[3], badge: '1080P'},
{ id: 'w5', title: '《大话西游之大圣娶亲》', author: '光影社', likes: '9.8千', duration: '03:40', category: '短片', gradient: GRADIENTS[4]},
{ id: 'w6', title: '《以爱之名》', author: '品牌组', likes: '7.2千', duration: '00:30', category: '广告', gradient: GRADIENTS[5]},
{ id: 'w7', title: '《末世降临》', author: '动画所', likes: '1.1万', duration: '04:05', category: '动画', gradient: GRADIENTS[6]},
{ id: 'w8', title: '《无界医者》第9集', author: '医者剧组', likes: '2.6万', duration: '09:10', category: '短剧漫剧', gradient: GRADIENTS[7]},
{ id: 'w9', title: '当丧尸围城', author: '末日组', likes: '4.2万', duration: '08:02', category: '短剧漫剧', gradient: GRADIENTS[8]},
{ id: 'w10', title: '夏日清凉饮品广告', author: '饮品品牌', likes: '5.3千', duration: '00:15', category: '广告', gradient: GRADIENTS[9]},
{ id: 'w11', title: '时尚穿搭推广', author: '穿搭号', likes: '3.1千', duration: '00:20', category: '广告', gradient: GRADIENTS[10]},
{ id: 'w12', title: '新品发布海报', author: '新品组', likes: '2.2千', duration: '00:12', category: '广告', gradient: GRADIENTS[11]},
]

export const IMAGE_MODELS: ModelOption[] = [
{ id: 'seedream-5.5', name: 'Seedream 5.5', tag: '当前', desc: '图生图 / 文生图 / 海报 / 设计 / 图片编辑，全能创作，支持参考图+主体', group: '图片模型'},
{ id: 'seedream-5.0', name: 'Seedream 5.0', tag: '会员', desc: '高质量文生图与图片编辑', group: '图片模型'},
{ id: 'seedream-4.5', name: 'Seedream 4.5', tag: '会员', desc: '图片编辑', group: '图片模型'},
{ id: 'seedream-4.0', name: 'Seedream 4.0', desc: '图片编辑', group: '图片模型'},
{ id: 'seedream-3.0', name: 'Seedream 3.0', desc: 'AI创作', group: '图片模型'},
{ id: 'happywun', name: 'HappyWan', tag: '全新上线', desc: '图生图 / 文生图 / 海报 / 设计，支持参考图+主体', group: '图片模型'},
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
