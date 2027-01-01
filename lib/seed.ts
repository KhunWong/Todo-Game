import { addDays, startOfDay } from 'date-fns'
import { iso } from './date'
import type { ColorKey, DeskState, IconKey, Project, StickerKey, Stars, TaskCard } from './types'

interface SeedProject {
  name: string
  colorKey: ColorKey
  iconKey: IconKey
  stickerKey: StickerKey | null
  doneCount: number
  pack: string[]
  done: string[]
}

const SEED_PROJECTS: SeedProject[] = [
  {
    name: 'TOEFL 100',
    colorKey: 'indigo',
    iconKey: 'languages',
    stickerKey: 'language',
    doneCount: 20,
    pack: [
      '完成一篇 500 字独立写作初稿',
      '精听一段 TPO 讲座并做笔记',
      '梳理听力错题本前 20 题',
      '跟读一段口语示范并录音',
    ],
    done: [
      '背完一组学术词汇',
      '精听一段 TPO 对话',
      '改写一篇综合写作',
      '刷完一套阅读真题',
      '整理错题本',
      '读完一篇学术短文',
      '默写十个高频词组',
      '限时写一篇独立写作',
    ],
  },
  {
    name: '阅读完 20 本书',
    colorKey: 'moss',
    iconKey: 'bookOpen',
    stickerKey: 'reading',
    doneCount: 15,
    pack: ['读完《卡拉马佐夫兄弟》第三卷', '写 300 字读书笔记', '读完一篇短篇分级阅读', '给读完的书排一次书架'],
    done: [
      '读完两章并做批注',
      '摘录五个核心观点',
      '写一段读后随记',
      '读完一本短篇集',
      '整理人物关系图',
      '读完一章英文原版',
      '写一封给作者的信',
    ],
  },
  {
    name: '编写一套教会课程',
    colorKey: 'ochre',
    iconKey: 'graduationCap',
    stickerKey: 'fellowship',
    doneCount: 11,
    pack: ['写第三课讲义初稿', '找三段经文作为课程引子', '和同工过一遍第二课流程', '设计一次小组讨论题'],
    done: [
      '写一课的讲义',
      '整理一份经文索引',
      '修改课程大纲',
      '录一遍试讲并复盘',
      '做一份课堂讲义卡',
      '读完一本参考书的一章',
    ],
  },
  {
    name: '钢琴启蒙',
    colorKey: 'plum',
    iconKey: 'piano',
    stickerKey: 'piano',
    doneCount: 9,
    pack: ['分手练熟《小星星》左手伴奏', '视奏一首新练习曲', '背谱第一段', '录一段完整的练习曲'],
    done: ['练熟一条音阶', '练完一首练习曲', '慢练《小步舞曲》', '练习和弦转换', '跟节拍器练右手指法'],
  },
  {
    name: '门徒训练 · 一对一',
    colorKey: 'clay',
    iconKey: 'handHeart',
    stickerKey: 'mentoring',
    doneCount: 7,
    pack: ['准备下一次一对一的问题清单', '写一封鼓励的短信', '读完《门徒训练》第二章', '约下周见面的时间'],
    done: ['一次一对一谈话', '写一段代祷记录', '读一章门徒训练书', '整理一份个人见证提纲', '陪读一段经文'],
  },
  {
    name: '周末厨房',
    colorKey: 'teal',
    iconKey: 'chefHat',
    stickerKey: 'cooking',
    doneCount: 6,
    pack: ['试做一锅番茄牛腩', '写一份每周菜单', '整理一次冰箱库存', '学一道新的汤'],
    done: ['做一顿完整的晚饭', '烤一盘面包', '备好三天的便当', '试一个新菜谱', '熬一锅高汤'],
  },
]

const SEED_EXTRAS: {
  project: number
  title: string
  status: 'in_pool' | 'scheduled'
  offset?: number
}[] = [
  { project: 0, title: '复习口语 Task 1 答题模板', status: 'in_pool' },
  { project: 1, title: '摘录五个核心观点', status: 'in_pool' },
  { project: 0, title: '整理十个学术词汇', status: 'scheduled', offset: 0 },
  { project: 3, title: '练习 C 大调音阶（双手）', status: 'scheduled', offset: 0 },
  { project: 2, title: '列出十二课大纲', status: 'scheduled', offset: 1 },
  { project: 1, title: '读完一篇短篇分级阅读', status: 'scheduled', offset: 2 },
  { project: 4, title: '准备本周一对一的问题清单', status: 'scheduled', offset: 3 },
]

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Deterministic demo desk: ~10 weeks of stamped cards plus a few cards ready to drag. */
export function createSeed(now = new Date()): DeskState {
  const rand = mulberry32(20260101)
  const today = startOfDay(now)
  const projects: Project[] = []
  const cards: TaskCard[] = []
  const perDay = new Map<string, number>()
  let seq = 0
  const nextId = (prefix: string) => `${prefix}-${(++seq).toString(36)}-${Math.floor(rand() * 1e6).toString(36)}`

  SEED_PROJECTS.forEach((seed, index) => {
    const projectId = `p${index + 1}`
    projects.push({
      id: projectId,
      name: seed.name,
      colorKey: seed.colorKey,
      iconKey: seed.iconKey,
      stickerKey: seed.stickerKey,
      createdAt: addDays(today, -(40 - index * 3)).getTime(),
    })

    let placed = 0
    let guard = 0
    while (placed < seed.doneCount && guard < 800) {
      guard += 1
      const offset = Math.floor(rand() * 59)
      const day = addDays(today, -offset)
      const key = iso(day)
      if ((perDay.get(key) ?? 0) >= 3) continue
      perDay.set(key, (perDay.get(key) ?? 0) + 1)
      const roll = rand()
      const stars: Stars = roll < 0.42 ? 1 : roll < 0.8 ? 2 : 3
      cards.push({
        id: nextId('c'),
        projectId,
        title: seed.done[placed % seed.done.length],
        status: 'done',
        date: key,
        stars,
        completedAt: day.getTime() + 19 * 3600 * 1000,
      })
      placed += 1
    }

    seed.pack.forEach((title) => {
      cards.push({ id: nextId('c'), projectId, title, status: 'in_pack' })
    })
  })

  SEED_EXTRAS.forEach((extra) => {
    const projectId = `p${extra.project + 1}`
    cards.push({
      id: nextId('c'),
      projectId,
      title: extra.title,
      status: extra.status,
      date: extra.status === 'scheduled' ? iso(addDays(today, extra.offset ?? 0)) : undefined,
    })
  })

  return { version: 1, projects, cards, capacity: 3 }
}
