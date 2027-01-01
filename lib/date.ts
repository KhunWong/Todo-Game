import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns'

export { addDays, addMonths, isSameDay, isSameMonth, startOfMonth, startOfWeek }

export const WEEK_OPTS = { weekStartsOn: 1 } as const
export const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']
export const MONTHS_CN = [
  '一',
  '二',
  '三',
  '四',
  '五',
  '六',
  '七',
  '八',
  '九',
  '十',
  '十一',
  '十二',
]

export const YEAR_CN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九']

export function iso(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function fromISO(value: string): Date {
  return parseISO(value)
}

export function todayISO(): string {
  return iso(new Date())
}

/** Whole weeks (Mon–Sun) covering the month, 35 or 42 cells. */
export function monthMatrix(month: Date): Date[] {
  const start = startOfWeek(startOfMonth(month), WEEK_OPTS)
  const end = endOfWeek(endOfMonth(month), WEEK_OPTS)
  const days: Date[] = []
  for (let cursor = start; cursor <= end; cursor = addDays(cursor, 1)) {
    days.push(cursor)
  }
  return days
}

export function weekDays(anyDay: Date | string): Date[] {
  const base = typeof anyDay === 'string' ? fromISO(anyDay) : anyDay
  const start = startOfWeek(base, WEEK_OPTS)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function monthLabel(month: Date): string {
  return MONTHS_CN[month.getMonth()]
}

export function dayLabel(date: Date | string): string {
  const d = typeof date === 'string' ? fromISO(date) : date
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`
}

export function weekdayLabel(date: Date | string): string {
  const d = typeof date === 'string' ? fromISO(date) : date
  const index = (d.getDay() + 6) % 7
  return `周${WEEKDAYS[index]}`
}

export function shortDate(date: Date | string): string {
  const d = typeof date === 'string' ? fromISO(date) : date
  return `${d.getMonth() + 1}/${d.getDate()}`
}

export function weekRangeLabel(days: Date[]): string {
  const first = days[0]
  const last = days[6]
  const sameMonth = first.getMonth() === last.getMonth()
  const sameYear = first.getFullYear() === last.getFullYear()
  if (sameMonth) {
    return `${first.getFullYear()} 年 ${first.getMonth() + 1} 月 ${first.getDate()} – ${last.getDate()} 日`
  }
  if (sameYear) {
    return `${first.getFullYear()} 年 ${first.getMonth() + 1} 月 ${first.getDate()} 日 – ${last.getMonth() + 1} 月 ${last.getDate()} 日`
  }
  return `${first.getFullYear()} 年 ${first.getMonth() + 1} 月 ${first.getDate()} 日 – ${last.getFullYear()} 年 ${last.getMonth() + 1} 月 ${last.getDate()} 日`
}

export function yearLabel(year: number): string {
  return String(year)
    .split('')
    .map((n) => YEAR_CN[Number(n)] ?? n)
    .join('')
}
