// 创作页（生成页）专用数据 —— 2026-12-10 创作页地毯式普查。
// 图片/视频内容本身用渐变占位块，不引用任何外部图片。
import type { ModelOption} from '../types'

/* ---------- 图片态模型（普查一） ----------
推荐 7 项；即梦 Seedream 11 个；图片模型 5 个；美学模型 1 个。
单个模型只出现一次，推荐区按 RECOMMENDED id 列表取子集。 */
export const GEN_IMAGE_MODELS: ModelOption[] = [
{ id: 'seedream-5.5', name: 'Seedream 5.5', tag: 'SOTA', desc: '全能创作，支持参考图+主体', group: '即梦 Seedream'},
{ id: 'seedream-5.0-pro', name: 'Seedream 5.0 Pro', tag: '次旗舰', desc: '高质量文生图与图片编辑', group: '即梦 Seedream', range: '1.5K~4K'},
{ id: 'imagemax-1.0', name: 'ImageMax 1.0', desc: '全场景综合', group: '图片模型', range: '1K~4K'},
{ id: 'image-n-3.0', name: '图片模型 N-3.0', tag: 'Beta·New', desc: '效果全面提升', group: '图片模型', range: '1K~8K'},
{ id: 'image-2.6-flash', name: '图片模型 2.6 Flash', tag: 'Beta·New', desc: '高速高质', group: '图片模型'},
{ id: 'image-2.6-pro', name: '图片模型 2.6 Pro', tag: 'Beta·New', desc: '专业可控', group: '图片模型'},
{ id: 'image-2.5-flash', name: '图片模型 2.5 Flash', tag: 'Beta', desc: '高速高质', group: '图片模型'},
{ id: 'seedream-aura-5.5', name: 'Seedream Aura 5.5', tag: '内测中', desc: '图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-5.0-aurora', name: 'Seedream 5.0 Aurora', desc: '图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-5.0-flash', name: 'Seedream 5.0 Flash', desc: '快速图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-5.0-lite', name: 'Seedream 5.0 Lite', desc: '轻量图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'anycook-1.0', name: 'Anycook 1.0', desc: '图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-4.7', name: 'Seedream 4.7', desc: '图片生成（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-4.5', name: 'Seedream 4.5', tag: '会员', desc: '图片编辑（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-3.1', name: 'Seedream 3.1', tag: '限免 3 次', desc: 'AI创作（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-3.0', name: 'Seedream 3.0', tag: '限免 3 次', desc: 'AI创作（未逐一点选）', group: '即梦 Seedream'},
{ id: 'seedream-4.0', name: 'Seedream 4.0', desc: '图片编辑（未逐一点选）', group: '图片编辑'},
{ id: 'image-aesthetic-v8.2', name: '图片美学模型 V8.2', desc: '美学模型', group: '美学模型', range: '1K~2K'},
{ id: 'doubao-edit', name: '豆包图片编辑', desc: '图片编辑', group: '图片编辑'},
{ id: 'seedream-edit', name: 'Seedream 编辑', desc: '图片编辑', group: '图片编辑'},
]
export const GEN_IMAGE_RECOMMENDED = ['seedream-5.5', 'seedream-5.0-pro', 'imagemax-1.0', 'image-n-3.0', 'image-2.6-flash', 'image-2.6-pro', 'image-2.5-flash']

/* ---------- 视频态模型（普查二） ----------
推荐 10 项；即梦 Seedance 10 个；视频复刻 2 个；HappyWan 2 个；
视频模型 2 个；HappyHorse 2 个；Wan 2 个；Vidu 3 个。 */
export const GEN_VIDEO_MODELS: ModelOption[] = [
{ id: 'seedance-2.5', name: 'Seedance 2.5', tag: 'SOTA', desc: '图生视频 / 文生视频 / 首尾帧', group: '即梦 Seedance', range: '4s-30s，480P~4K'},
{ id: 'seedance-2.5-sample', name: 'Seedance 2.5（样片模式）', desc: '先480P，后超清', group: '即梦 Seedance', range: '4s-30s，480P'},
{ id: 'seedance-2.5-flash', name: 'Seedance 2.5 Flash', desc: '快速生成', group: '即梦 Seedance', range: '4s-30s，480P~720P'},
{ id: 'seedance-2.0-mini', name: 'Seedance 2.0 mini', tag: '当前', desc: '超高性价比', group: '即梦 Seedance', range: '4s-15s，480P~720P'},
{ id: 'seedance-2.0-vip', name: 'Seedance 2.0 VIP', tag: '会员专属', desc: '满血版2.0', group: '即梦 Seedance', range: '4s-15s，480P~4K'},
{ id: 'seedance-2.0-fast-vip', name: 'Seedance 2.0 Fast VIP', tag: '会员专属', desc: '快速版', group: '即梦 Seedance', range: '4s-15s，480P~720P'},
{ id: 'seedance-2.0-fast', name: 'Seedance 2.0 Fast', tag: 'VIP会员', desc: '快速视频生成', group: '即梦 Seedance'},
{ id: 'seedance-2.0', name: 'Seedance 2.0', tag: 'VIP会员', desc: '高质量视频生成', group: '即梦 Seedance'},
{ id: 'seedance-1.0', name: 'Seedance 1.0', tag: '会员专属', desc: '视频生成', group: '即梦 Seedance'},
{ id: 'seedance-1.0-fast', name: 'Seedance 1.0 Fast', desc: '快速视频生成', group: '即梦 Seedance', range: '5s-10s，720P~1080P'},
{ id: 'video-replica-v1', name: '视频复刻 V1.0', desc: '创意复刻·高保真复刻', group: '视频复刻', range: '4s-30s，480P~1080P'},
{ id: 'video-replica-lite', name: '视频复刻 V1.0 lite', desc: '动作迁移·元素替换，高性价比', group: '视频复刻', range: '4s-15s，720P~1080P'},
{ id: 'happywun', name: 'HappyWan', desc: '70个参考', group: 'HappyWan', range: '4s-45s，480P~1080P'},
{ id: 'happywun-prime', name: 'HappyWan Prime', desc: '优先通道', group: 'HappyWan'},
{ id: 'video-model-1.0', name: '视频模型 1.0', desc: '1积分/秒', group: '视频模型', range: '4s-15s，480P~720P'},
{ id: 'yingling-4.0', name: '影灵4.0', desc: '流畅运镜', group: '视频模型', range: '4s-30s，720P~1080P'},
{ id: 'happyhorse-1.1', name: 'HappyHorse 1.1', desc: '视频生成', group: 'HappyHorse', range: '4s-15s，720P~1080P'},
{ id: 'happyhorse-1.0', name: 'HappyHorse 1.0', desc: '视频生成', group: 'HappyHorse', range: '4s-15s，720P~1080P'},
{ id: 'wan-3.0-prime', name: 'Wan 3.0 Prime', desc: '视频生成', group: 'Wan', range: '4s-15s，720P~1080P', badge: '✦'},
{ id: 'wan-3.0', name: 'Wan 3.0', desc: '视频生成', group: 'Wan', range: '4s-15s，720P~1080P', badge: '✦'},
{ id: 'vidu-q4', name: 'Vidu Q4', desc: '视频生成', group: 'Vidu', range: '4s-16s，720P~4K', badge: '✦'},
{ id: 'vidu-q3', name: 'Vidu Q3', desc: '视频生成', group: 'Vidu', range: '4s-16s，720P~1080P', badge: '✦'},
{ id: 'vidu-q2', name: 'Vidu Q2', desc: '视频生成', group: 'Vidu', range: '4s-10s，720P~1080P', badge: '✦'},
]
export const GEN_VIDEO_RECOMMENDED = ['seedance-2.5', 'seedance-2.5-sample', 'seedance-2.5-flash', 'happywun', 'seedance-2.0-vip', 'seedance-2.0-fast-vip', 'seedance-2.0-mini', 'video-replica-v1', 'video-model-1.0', 'seedance-1.0-fast']

/* ---------- 音频态模型（普查三） ----------
推荐 8 项；SeedAudio 4 个；音频模型Labs 2 个；MiniMax 4 个。 */
export const GEN_AUDIO_MODELS: ModelOption[] = [
{ id: 'seed-audio-1.5', name: 'Seed Audio 1.5', tag: 'New', desc: '全能配音·视频翻译·声音分离', group: 'SeedAudio'},
{ id: 'seed-audio-1.0', name: 'Seed Audio 1.0', desc: '全能配音·最长120s', group: 'SeedAudio'},
{ id: 'seed-tts-3.0', name: 'Seed TTS 3.0', tag: 'New', desc: '高质量·真实感·文本朗读', group: 'SeedAudio'},
{ id: 'seed-tts', name: 'Seed TTS', desc: '文本朗读·热门音色', group: 'SeedAudio'},
{ id: 'audio-labs-v4', name: '音频模型 Labs V4', desc: '多人对话', group: '音频模型Labs'},
{ id: 'audio-labs-v3', name: '音频模型 Labs V3', desc: '多人对话', group: '音频模型Labs'},
{ id: 'minimax-2.8-hd', name: 'MiniMax Speech 2.8 HD', desc: '文本朗读·高保真', group: 'MiniMax'},
{ id: 'minimax-2.8-turbo', name: 'MiniMax Speech 2.8 Turbo', desc: '文本朗读·高性价比', group: 'MiniMax'},
{ id: 'minimax-2.6-hd', name: 'MiniMax Speech 2.6 HD', desc: '文本朗读', group: 'MiniMax', badge: '✦'},
{ id: 'minimax-2.6-turbo', name: 'MiniMax Speech 2.6 Turbo', desc: '文本朗读', group: 'MiniMax', badge: '✦'},
]
export const GEN_AUDIO_RECOMMENDED = ['seed-audio-1.5', 'seed-audio-1.0', 'seed-tts-3.0', 'audio-labs-v4', 'audio-labs-v3', 'seed-tts', 'minimax-2.8-hd', 'minimax-2.8-turbo']

/* ---------- 推荐卡 ---------- */
export interface RecCard {
title: string
desc: string
gradient: string
modelTag: string
/** 试一试填入的示例提示词开头（普查实测）；完整长文案为 mock，见 promptMock */
promptStart: string
/** 完整示例文案为 mock 占位长文本，未确认真实全文 */
promptMock: string
}
const g = (a: string, b: string) => `linear-gradient(135deg, ${a}, ${b})`
export const GEN_IMAGE_REC_CARDS: RecCard[] = [
{ title: '质感人像摄影', desc: '用复古胶片色彩与细腻肌肤纹理，呈现自然生动的人像。', gradient: g('#7c3aed', '#db2777'), modelTag: 'Seedream 5.5',
promptStart: '16:9横向画幅，复古彩色胶片风格的时尚美妆人像摄影，一位成年亚洲女性与红橙色针垫状花卉构成极近距离的肖像……',
promptMock: '16:9横向画幅，复古彩色胶片风格的时尚美妆人像摄影，一位成年亚洲女性与红橙色针垫状花卉构成极近距离的肖像，柔和自然光，细腻肌肤纹理，复古胶片颗粒感，高级时尚杂志质感。（示例文案为 mock，待接真实文案）'},
{ title: '设计感产品海报', desc: '将参考图转化为融合弥散色块与实验排版的创意海报。', gradient: g('#f97316', '#eab308'), modelTag: 'Seedream 5.5',
promptStart: '以提供的参考图为视觉依据，提取其中的主体轮廓、代表性色彩与造型特征，创作一张横屏16:9的实验性平面设计海报……',
promptMock: '以提供的参考图为视觉依据，提取其中的主体轮廓、代表性色彩与造型特征，创作一张横屏16:9的实验性平面设计海报，弥散色块与实验排版，负面提示词：模糊、低清、杂乱、文字错误。（示例文案为 mock，待接真实文案）'},
{ title: '自然风光排版', desc: '融合食材微距、手账拼贴与手绘涂鸦，打造鲜活的创意海报。', gradient: g('#10b981', '#0ea5e9'), modelTag: 'Seedream 5.5',
promptStart: '16:9横向画幅。横版食材主题创意海报，以玉米为主题……',
promptMock: '16:9横向画幅。横版食材主题创意海报，以玉米为主题，食材微距、手账拼贴与手绘涂鸦，鲜活明亮的夏日氛围，创意排版。（示例文案为 mock，待接真实文案）'},
]
export const GEN_VIDEO_REC_CARDS: RecCard[] = [
{ title: '日系青春短片', desc: '这是一段关于青春、关于梦想、关于初恋的故事。', gradient: g('#0ea5e9', '#6366f1'), modelTag: 'Seedance 2.0 mini',
promptStart: '视频风格：呈现典型岩井俊二式青春美学……',
promptMock: '视频风格：呈现典型岩井俊二式青春美学，樱花飘落的校园，少年与少女在黄昏操场相遇，胶片质感，缓慢推镜，治愈而克制。（示例文案为 mock，待接真实文案）'},
{ title: '高燃汉堡宣传视频', desc: '这是一段关于汉堡的视频，画面饱满热辣，食欲拉满。', gradient: g('#f59e0b', '#ef4444'), modelTag: 'Seedance 2.0 mini',
promptStart: '严格保持输入图中的汉堡造型……',
promptMock: '严格保持输入图中的汉堡造型，芝士拉丝、牛肉饼炙烤的特写快切，画面饱满热辣，食欲拉满，节奏感强烈的宣传短片。（示例文案为 mock，待接真实文案）'},
{ title: '时尚换装快切短片', desc: '这是适合快节奏短视频的时尚换装短片。', gradient: g('#ec4899', '#8b5cf6'), modelTag: 'Seedance 2.0 mini',
promptStart: '时尚换装快切短片，模特在镜头前快速换装……（提示词开头未实测，mock 占位）',
promptMock: '时尚换装快切短片，模特在镜头前快速换装，多套造型无缝切换，动感音乐节奏，快节奏短视频。（示例文案为 mock，待接真实文案）'},
]

/* ---------- 效果预设（普查一/二） ---------- */
export const PRESET_CAMERA = [
{ label: '相机', options: ['自动', '纪实胶片', '黑白纪实', 'Y2K卡片机', '现代数字', '电影胶片', 'VHS磁带']},
{ label: '镜头', options: ['自动', '黑柔滤镜', '鱼眼广角', '漏光']},
{ label: '焦距', options: ['自动', '35mm', '85mm', '135mm', '24mm']},
{ label: '光圈', options: ['自动', 'f1.4', 'f4', 'f11']},
]
export const PRESET_COLORS = ['日系清新', '雾蓝米白', '复古糖果', '暖黄灰褐', '冷青琥珀', '南法假日', '沙漠史诗', '复古好莱坞', '幻彩史诗', '过期暖黄', '琥珀棕褐', '法式红绿', '墨绿暖黄', '灰绿砖红', '韩系冷青', '赛博冷绿', '灰蓝海岸', '米黄天蓝', '青橙', '港片霓虹', '孔雀蓝', '单色蓝', '暗黑冷', '单色红', '绛红紫灰', '都市暮色蓝', '黑白纪实', '创建配色']
export const PRESET_STYLES = ['复古对称美学', '3D动画风', '治愈日漫风', '港夜迷离风', '哥特式恐怖', '邵氏武侠风', '丧尸列车', '美式迷幻青春', '台湾偶像剧', '异常阈限空间']
export const PRESET_MOVES = ['迎面跟拍', '侧面跟拍', '镜头左移', '镜头右移', '镜头上移', '镜头下移', '急速推进', '急速后移', 'FPV穿越机', '一镜到底', '盘旋抬升', '手持拍摄', '低角度环绕', '第一视角', '希区柯克', '子弹时间', '快速摇摄', '定格抽帧', '焦点转移', '机械臂', '（折叠下方第 21 项，未确认）', '（折叠下方第 22 项，未确认）', '（折叠下方第 23 项，未确认）', '（折叠下方第 24 项，未确认）']

/* ---------- 音色库（普查三） ----------
普查只记录“首屏约 60 个音色”，未逐个点选、未列出名字。
以下 60 个名字全部为 mock 占位，未确认真实音色名。 */
export const VOICE_NAMES: string[] = [
'温柔女声', '磁性男声', '甜美少女', '沉稳大叔', '清亮少年', '知性女声', '阳光男声', '慵懒女声',
'播音男声', '治愈女声', '少年音', '御姐音', '萝莉音', '青年男声', '中年女声', '老年男声',
'活泼女声', '冷峻男声', '俏皮少女', '儒雅男声', '甜美女声', '低沉男声', '清新女声', '浑厚男声',
'温柔少年', '干练女声', '阳光少年', '优雅女声', '磁性女声', '爽朗男声', '软萌女声', '深情男声',
'灵动女声', '稳重男声', '元气少女', '沧桑男声', '甜糯女声', '清爽男声', '知性男声', '柔美女声',
'阳光大叔', '温柔御姐', '俏皮少年', '沉稳女声', '活力男声', '清冷女声', '温暖男声', '甜美少年',
'磁性大叔', '灵动少年', '优雅男声', '治愈男声', '清亮女声', '浑厚女声', '阳光女声', '低沉女声',
'知性少年', '温柔男声', '甜美御姐', '沉稳少年',
]
