'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo } from 'react'
import {
  addMonths,
  dayLabel,
  iso,
  isSameMonth,
  monthLabel,
  monthMatrix,
  startOfMonth,
  WEEKDAYS,
} from '@/lib/date'
import { INKS } from '@/lib/palette'
import { useDesk } from '@/lib/store'
import type { TaskCard } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Stamp } from './stamp'

const STAMP_TILTS = [-8, 6, -3]
const STAMP_TOPS = [0.08, 0, 0.14]

function groupByDay(cards: TaskCard[], status: TaskCard['status']) {
  const map = new Map<string, TaskCard[]>()
  cards.forEach((card) => {
    if (card.status !== status || !card.date) return
    const list = map.get(card.date)
    if (list) list.push(card)
    else map.set(card.date, [card])
  })
  return map
}

function TodayRing() {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute -left-1 -top-1 h-[calc(100%+8px)] w-[calc(100%+8px)]"
    >
      <g filter="url(#stamp-ink)" fill="none" stroke="#ad3a29" strokeWidth="2.6" strokeLinecap="round">
        <circle cx="20" cy="20" r="15.5" />
      </g>
    </svg>
  )
}

interface MonthViewProps {
  month: Date
  onMonthChange: (next: Date) => void
  onOpenDay: (date: string) => void
  freshStampId: string | null
}

export function MonthView({ month, onMonthChange, onOpenDay, freshStampId }: MonthViewProps) {
  const { state } = useDesk()
  const today = iso(new Date())
  const days = useMemo(() => monthMatrix(month), [month])

  const projectMap = useMemo(
    () => new Map(state.projects.map((project) => [project.id, project])),
    [state.projects],
  )
  const doneByDay = useMemo(() => groupByDay(state.cards, 'done'), [state.cards])
  const pendingByDay = useMemo(() => groupByDay(state.cards, 'scheduled'), [state.cards])

  let monthStamps = 0
  let monthPending = 0
  days.forEach((day) => {
    if (!isSameMonth(day, month)) return
    const key = iso(day)
    monthStamps += doneByDay.get(key)?.length ?? 0
    monthPending += pendingByDay.get(key)?.length ?? 0
  })

  return (
    <div className="mx-auto w-full max-w-[1140px] px-2.5 pb-5 pt-3 sm:px-6 sm:pb-8 sm:pt-5">
      <div className="paper-sheet overflow-hidden rounded-[4px]">
        {/* tear-off pad binding */}
        <div aria-hidden="true" className="flex items-center justify-between gap-2 px-4 pb-3 pt-3 sm:px-8">
          {Array.from({ length: 11 }).map((_, index) => (
            <span
              key={index}
              className="h-2.5 w-[6%] max-w-[26px] rounded-full bg-desk-2/85 shadow-[inset_0_1px_2px_rgba(0,0,0,.9),0_1px_0_rgba(255,255,255,.55)]"
            />
          ))}
        </div>
        <div aria-hidden="true" className="mx-2 border-t border-dashed border-ink/25 sm:mx-5" />

        {/* printed header */}
        <header className="flex items-end justify-between gap-3 px-4 pb-2.5 pt-3 sm:px-7 sm:pb-3 sm:pt-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-serif text-[32px] font-black leading-none tracking-tight sm:text-[52px]">
              {monthLabel(month)}月
            </h2>
            <span className="font-serif text-[13px] tracking-[0.2em] text-ink-2 sm:text-[15px]">
              {month.getFullYear()} 年
            </span>
            <span className="hidden text-[10px] tracking-[0.34em] text-ink-3 sm:inline">
              MONTH VIEW · 印章月历
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onMonthChange(addMonths(month, -1))}
              aria-label="上一个月"
              className="grid h-8 w-8 place-items-center rounded-full border border-ink/20 text-ink transition hover:border-seal hover:text-seal"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onMonthChange(startOfMonth(new Date()))}
              className="h-8 rounded-full border border-ink/20 px-3 font-serif text-[12.5px] text-ink transition hover:border-seal hover:text-seal"
            >
              今天
            </button>
            <button
              type="button"
              onClick={() => onMonthChange(addMonths(month, 1))}
              aria-label="下一个月"
              className="grid h-8 w-8 place-items-center rounded-full border border-ink/20 text-ink transition hover:border-seal hover:text-seal"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* weekday rule */}
        <div className="grid grid-cols-7 px-2 pb-1 pl-2 sm:px-4" aria-hidden="true">
          {WEEKDAYS.map((label, index) => (
            <span
              key={label}
              className={cn(
                'text-center font-serif text-[11.5px] tracking-[0.28em] sm:text-[13px]',
                index >= 5 ? 'text-seal' : 'text-ink-2',
              )}
            >
              {label}
            </span>
          ))}
        </div>

        {/* day grid */}
        <div className="cal-grid mx-1.5 grid auto-rows-fr grid-cols-7 sm:mx-4">
          {days.map((day) => {
            const key = iso(day)
            const inMonth = isSameMonth(day, month)
            const stamps = inMonth ? (doneByDay.get(key) ?? []) : []
            const pending = inMonth ? (pendingByDay.get(key) ?? []) : []
            const isToday = key === today
            const pendingProjects = pending
              .map((card) => projectMap.get(card.projectId))
              .filter((project): project is NonNullable<typeof project> => Boolean(project))
              .slice(0, 5)

            return (
              <div
                key={key}
                role={inMonth ? 'button' : undefined}
                tabIndex={inMonth ? 0 : undefined}
                aria-label={
                  inMonth
                    ? `${dayLabel(day)}，${stamps.length} 枚印章，${pending.length} 张待排卡`
                    : undefined
                }
                className={cn(
                  'day-cell min-h-[84px] sm:min-h-[100px] lg:min-h-[112px]',
                  !inMonth && 'day-cell--out',
                  isToday && 'day-cell--today',
                )}
                onClick={inMonth ? () => onOpenDay(key) : undefined}
                onKeyDown={
                  inMonth
                    ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          onOpenDay(key)
                        }
                      }
                    : undefined
                }
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="relative inline-flex h-6 w-6 items-center justify-center font-serif text-[14px] font-semibold tabular-nums sm:h-8 sm:w-8 sm:text-[17px]">
                    {isToday && <TodayRing />}
                    <span className="relative">{day.getDate()}</span>
                  </span>
                  {pending.length > 0 ? (
                    <span className="mt-1.5 flex items-center gap-[3px]" title={`${pending.length} 张待排卡`}>
                      {pendingProjects.map((project, index) => (
                        <span
                          key={index}
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: INKS[project.colorKey].color }}
                        />
                      ))}
                    </span>
                  ) : stamps.length > 3 ? (
                    <span className="mt-0.5 font-serif text-[11px] font-semibold text-ink-2">
                      +{stamps.length - 3}
                    </span>
                  ) : null}
                </div>

                {stamps.length > 0 && (
                  <div className="stamp-cluster">
                    {stamps.slice(0, 3).map((card, index) => {
                      const project = projectMap.get(card.projectId)
                      if (!project) return null
                      return (
                        <span
                          key={card.id}
                          style={{
                            left: `calc(var(--s) * ${0.68 * index} + 2px)`,
                            top: `calc(var(--s) * ${STAMP_TOPS[index]})`,
                          }}
                        >
                          <Stamp
                            iconKey={project.iconKey}
                            ink={INKS[project.colorKey].color}
                            stars={card.stars ?? 1}
                            rotation={STAMP_TILTS[(index + day.getDate()) % 3]}
                            press={card.id === freshStampId}
                          />
                        </span>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* printed footer */}
        <footer className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 text-[11.5px] text-ink-2 sm:px-7">
          <p className="font-serif tracking-wide">
            本月 <span className="font-bold text-ink tabular-nums">{monthStamps}</span> 枚印章 ·{' '}
            <span className="font-bold text-ink tabular-nums">{monthPending}</span> 张待排卡
          </p>
          <p className="text-[11px] text-ink-3">点按某一天 → 为当天卡牌盖章</p>
        </footer>
      </div>
    </div>
  )
}
