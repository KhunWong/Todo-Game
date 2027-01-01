import { fromISO } from './date'
import { STAR_MINUTES } from './palette'
import type { DeskState, Project } from './types'

export interface ProjectStat {
  project: Project
  count: number
  minutes: number
}

export interface YearStats {
  year: number
  totalStamps: number
  totalMinutes: number
  activeDays: number
  monthly: { month: number; minutes: number; stamps: number }[]
  medals: ProjectStat[]
  ranking: ProjectStat[]
  years: number[]
}

export function cardMinutes(card: { stars?: number }): number {
  return STAR_MINUTES[(card.stars ?? 1) as 1 | 2 | 3] ?? 40
}

export function availableYears(state: DeskState): number[] {
  const years = new Set<number>()
  const current = new Date().getFullYear()
  years.add(current)
  state.cards.forEach((card) => {
    if (card.status === 'done' && card.date) {
      years.add(fromISO(card.date).getFullYear())
    }
  })
  return Array.from(years).sort((a, b) => a - b)
}

export function yearStats(state: DeskState, year: number): YearStats {
  const monthly = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, minutes: 0, stamps: 0 }))
  const days = new Set<string>()
  const perProject = new Map<string, { count: number; minutes: number }>()
  let totalStamps = 0
  let totalMinutes = 0

  state.cards.forEach((card) => {
    if (card.status !== 'done' || !card.date) return
    const date = fromISO(card.date)
    if (date.getFullYear() !== year) return
    const minutes = cardMinutes(card)
    totalStamps += 1
    totalMinutes += minutes
    days.add(card.date)
    const bucket = monthly[date.getMonth()]
    bucket.minutes += minutes
    bucket.stamps += 1
    const entry = perProject.get(card.projectId) ?? { count: 0, minutes: 0 }
    entry.count += 1
    entry.minutes += minutes
    perProject.set(card.projectId, entry)
  })

  const ranking: ProjectStat[] = state.projects
    .map((project) => {
      const entry = perProject.get(project.id)
      return { project, count: entry?.count ?? 0, minutes: entry?.minutes ?? 0 }
    })
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count || b.minutes - a.minutes)

  return {
    year,
    totalStamps,
    totalMinutes,
    activeDays: days.size,
    monthly,
    medals: ranking.slice(0, 5),
    ranking,
    years: availableYears(state),
  }
}
