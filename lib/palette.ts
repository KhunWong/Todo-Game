import {
  Baby,
  BookMarked,
  BookOpen,
  Camera,
  ChefHat,
  Church,
  Dumbbell,
  Footprints,
  Globe,
  GraduationCap,
  HandHeart,
  HeartHandshake,
  Landmark,
  Languages,
  Mic,
  Music,
  NotebookPen,
  Palette,
  Piano,
  ScrollText,
  Sprout,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { ColorKey, IconKey, StickerKey, Stars } from './types'

export const INKS: Record<ColorKey, { label: string; color: string }> = {
  vermilion: { label: '朱红', color: '#a93527' },
  indigo: { label: '靛蓝', color: '#2c4a70' },
  moss: { label: '苔绿', color: '#47633a' },
  ochre: { label: '赭黄', color: '#8a5f1b' },
  plum: { label: '梅紫', color: '#6a3a57' },
  teal: { label: '松石', color: '#285f59' },
  clay: { label: '陶棕', color: '#78452a' },
  slate: { label: '石灰', color: '#44505b' },
}

export const COLOR_KEYS = Object.keys(INKS) as ColorKey[]

const iconMap: Record<IconKey, { label: string; Icon: LucideIcon }> = {
  languages: { label: '语言', Icon: Languages },
  bookOpen: { label: '阅读', Icon: BookOpen },
  graduationCap: { label: '课程', Icon: GraduationCap },
  piano: { label: '钢琴', Icon: Piano },
  music: { label: '音乐', Icon: Music },
  dumbbell: { label: '健身', Icon: Dumbbell },
  palette: { label: '艺术', Icon: Palette },
  users: { label: '小组', Icon: Users },
  church: { label: '教会', Icon: Church },
  bookMarked: { label: '研经', Icon: BookMarked },
  landmark: { label: '历史', Icon: Landmark },
  baby: { label: '带娃', Icon: Baby },
  chefHat: { label: '做饭', Icon: ChefHat },
  notebookPen: { label: '写作', Icon: NotebookPen },
  globe: { label: '旅行', Icon: Globe },
  camera: { label: '摄影', Icon: Camera },
  sprout: { label: '灵修', Icon: Sprout },
  footprints: { label: '门训', Icon: Footprints },
  scrollText: { label: '讲道', Icon: ScrollText },
  mic: { label: '分享', Icon: Mic },
  heartHandshake: { label: '对谈', Icon: HeartHandshake },
  handHeart: { label: '关怀', Icon: HandHeart },
}

export const ICONS = iconMap
export const ICON_KEYS = Object.keys(iconMap) as IconKey[]

const stickerMap: Record<StickerKey, { label: string; src: string }> = {
  language: { label: '窗边书桌', src: '/stickers/language.webp' },
  reading: { label: '午后的猫', src: '/stickers/reading.webp' },
  piano: { label: '老钢琴', src: '/stickers/piano.webp' },
  fellowship: { label: '山丘教堂', src: '/stickers/fellowship.webp' },
  scripture: { label: '晨光书台', src: '/stickers/scripture.webp' },
  mentoring: { label: '茶桌对谈', src: '/stickers/mentoring.webp' },
  gathering: { label: '客厅小组', src: '/stickers/gathering.webp' },
  fitness: { label: '晨跑山径', src: '/stickers/fitness.webp' },
  cooking: { label: '周末厨房', src: '/stickers/cooking.webp' },
  art: { label: '阁楼画室', src: '/stickers/art.webp' },
  study: { label: '夜读书桌', src: '/stickers/study.webp' },
  parenting: { label: '童趣角落', src: '/stickers/parenting.webp' },
}

export const STICKERS = stickerMap
export const STICKER_KEYS = Object.keys(stickerMap) as StickerKey[]

/** 1★ = 40 分钟 · 2★ = 90 分钟 · 3★ = 120 分钟 */
export const STAR_MINUTES: Record<Stars, number> = { 1: 40, 2: 90, 3: 120 }
export const STAR_OPTIONS: { stars: Stars; minutes: number; hint: string }[] = [
  { stars: 1, minutes: 40, hint: '一小段专注' },
  { stars: 2, minutes: 90, hint: '一个完整时段' },
  { stars: 3, minutes: 120, hint: '深度投入' },
]

export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours && rest) return `${hours} 小时 ${rest} 分钟`
  if (hours) return `${hours} 小时`
  return `${rest} 分钟`
}

export function formatHours(minutes: number): string {
  return (minutes / 60).toFixed(1)
}
