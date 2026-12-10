// 课堂课程数据：探索页“即梦课堂”Tab 与 /academy（重定向前）共用的单一事实来源。
// 课程标题与作者名均为通用内容，不用官方真实作者名与真实课程标题。
// 有视频的课程按课时配不同片段：每段约 1.7 秒，均由 ffmpeg 从原 5 秒视频
// 按时间三等分剪出（第 1 课时 0–1.694s，第 2 课时 1.694–3.389s，第 3 课时 3.389s–片尾），
// 未新生成任何视频。无视频的课程详情区仍为封面图，无视频可重播。
export interface Chapter { title: string; duration: string; video?: string }
export interface Course {
  title: string; author: string; avatarColor: string; cover: string
  paid?: boolean; views: string; likes: number; intro: string; chapters: Chapter[]
}
export const COURSES: Course[] = [
  {
    title: '短剧创作入门：从故事到分镜', author: '星梦工作室', avatarColor: '#5b5bd6', cover: '/academy/cover-short-drama.jpg',
    views: '12.6万', likes: 3284, intro: '从一个故事出发，拆成能拍的分镜，跟着雨夜回眸这一幕走完短剧创作的第一步。',
    chapters: [
      { title: '故事怎么拆成场', duration: '04:10', video: '/academy/short-drama-rain-ch1.mp4' },
      { title: '分镜的画法', duration: '03:55', video: '/academy/short-drama-rain-ch2.mp4' },
      { title: '雨夜回眸实拍解析', duration: '04:25', video: '/academy/short-drama-rain-ch3.mp4' },
    ],
  },
  {
    title: '小说改编短剧：剧本结构解析', author: '阿木', avatarColor: '#2f7d5b', cover: '/academy/cover-novel.jpg', paid: true,
    views: '9.8万', likes: 2107, intro: '小说情节转短剧剧本的通用结构，讲清楚起承转合怎么落到每一集。',
    chapters: [
      { title: '小说情节拆解', duration: '06:20' },
      { title: '剧本结构三幕', duration: '06:05' },
      { title: '对白改写', duration: '06:20' },
    ],
  },
  {
    title: '图片生成基础：提示词与参数', author: '林小鱼', avatarColor: '#b3543f', cover: '/academy/cover-guofeng.jpg',
    views: '15.3万', likes: 4521, intro: '提示词怎么写、参数怎么选，用一张国风少女插画讲明白。',
    chapters: [
      { title: '提示词写法', duration: '03:10' },
      { title: '参数对照', duration: '02:45' },
      { title: '国风少女实战', duration: '03:25' },
    ],
  },
  {
    title: '主体一致性：多图同角色', author: '陈默', avatarColor: '#8a6d3b', cover: '/academy/cover-subject.jpg',
    views: '7.4万', likes: 1876, intro: '同一个角色在多张图里保持一致，参考图、描述词与排查方法。',
    chapters: [
      { title: '主体参考怎么给', duration: '05:00' },
      { title: '多图同角色', duration: '05:10' },
      { title: '常见翻车点', duration: '05:00' },
    ],
  },
  {
    title: '视频生成基础：运镜与时长', author: '苏晴', avatarColor: '#4a6fa5', cover: '/academy/cover-seaside.jpg',
    views: '11.2万', likes: 2980, intro: '常用运镜与时长选择的通用方法，以海边日落慢镜头为例。',
    chapters: [
      { title: '运镜词典', duration: '03:40', video: '/academy/seaside-sunset-ch1.mp4' },
      { title: '时长选择', duration: '03:20', video: '/academy/seaside-sunset-ch2.mp4' },
      { title: '海边日落实战', duration: '04:05', video: '/academy/seaside-sunset-ch3.mp4' },
    ],
  },
  {
    title: '图片转视频：首尾帧实战', author: '白露', avatarColor: '#6b4a8a', cover: '/academy/cover-firstlast.jpg',
    views: '6.9万', likes: 1543, intro: '用首尾帧控制一段视频的起落，从一张图到一段能看的视频。',
    chapters: [
      { title: '首尾帧原理', duration: '04:50' },
      { title: '帧间控制', duration: '04:45' },
      { title: '实战演练', duration: '05:05' },
    ],
  },
  {
    title: '画布入门：节点与连线', author: '阿泽', avatarColor: '#3f7d8c', cover: '/academy/cover-canvas.jpg',
    views: '18.7万', likes: 5210, intro: '认识画布上的节点和连线关系，十分钟搭出第一个画布。',
    chapters: [
      { title: '认识节点', duration: '02:40' },
      { title: '连线规则', duration: '02:35' },
      { title: '第一个画布', duration: '03:00' },
    ],
  },
  {
    title: '画布实战：图文音串联成片', author: '木子', avatarColor: '#96604a', cover: '/academy/cover-canvas-pro.jpg',
    views: '13.5万', likes: 3762, intro: '文本、图片、视频、音频串成一支成片，画布实战完整走一遍。',
    chapters: [
      { title: '图文音怎么串', duration: '07:10' },
      { title: '时间线排布', duration: '07:05' },
      { title: '成片导出', duration: '07:15' },
    ],
  },
]
