export type ColorKey =
  | 'vermilion'
  | 'indigo'
  | 'moss'
  | 'ochre'
  | 'plum'
  | 'teal'
  | 'clay'
  | 'slate'

export type IconKey =
  | 'languages'
  | 'bookOpen'
  | 'graduationCap'
  | 'piano'
  | 'music'
  | 'dumbbell'
  | 'palette'
  | 'users'
  | 'church'
  | 'bookMarked'
  | 'landmark'
  | 'baby'
  | 'chefHat'
  | 'notebookPen'
  | 'globe'
  | 'camera'
  | 'sprout'
  | 'footprints'
  | 'scrollText'
  | 'mic'
  | 'heartHandshake'
  | 'handHeart'

export type StickerKey =
  | 'language'
  | 'reading'
  | 'piano'
  | 'fellowship'
  | 'scripture'
  | 'mentoring'
  | 'gathering'
  | 'fitness'
  | 'cooking'
  | 'art'
  | 'study'
  | 'parenting'

export interface Project {
  id: string
  name: string
  colorKey: ColorKey
  iconKey: IconKey
  stickerKey: StickerKey | null
  createdAt: number
}

export type CardStatus = 'in_pack' | 'in_pool' | 'scheduled' | 'done'

export type Stars = 1 | 2 | 3

export interface TaskCard {
  id: string
  projectId: string
  title: string
  status: CardStatus
  /** ISO day (yyyy-MM-dd) — set while scheduled and kept after completion as the stamp day */
  date?: string
  stars?: Stars
  completedAt?: number
}

export interface DeskState {
  version: number
  projects: Project[]
  cards: TaskCard[]
  /** how many cards fit into one day slot (3–5) */
  capacity: number
}
