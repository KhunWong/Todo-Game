'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo } from 'react'
import { addDays, iso, startOfWeek, WEEK_OPTS, WEEKDAYS, weekDays, weekRangeLabel } from '@/lib/date'
import { useDesk } from '@/lib/store'
import type { TaskCard } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useDrag } from './drag-context'
import { TaskCardView } from './task-card'
import { useToast } from './toast'

interface WeekViewProps {
  anchor: Date
  onAnchorChange: (next: Date) => void
  onComplete: (cardId: string) => void
}

const CAPACITY_CHOICES = [3, 4, 5]

export function WeekView({ anchor, onAnchorChange, onComplete }: WeekViewProps) {
  const { state, dispatch } = useDesk()
  const { drag, start, wasDragged } = useDrag()
  const { toast } = useToast()
  const today = iso(new Date())
  const days = useMemo(() => weekDays(anchor), [anchor])

  const projectMap = useMemo(
    () => new Map(state.projects.map((project) => [project.id, project])),
    [state.projects],
  )

  const scheduledByDay = useMemo(() => {
    const map = new Map<string, TaskCard[]>()
    state.cards.forEach((card) => {
      if (card.status !== 'scheduled' || !card.date) return
      const list = map.get(card.date)
      if (list) list.push(card)
      else map.set(card.date, [card])
    })
    return map
  }, [state.cards])

  const blockedDate = drag?.target?.kind === 'day' && drag.target.full ? drag.target.date : null
  const readyDate = drag?.target?.kind === 'day' && !drag.target.full ? drag.target.date : null

  const step = (weeks: number) => {
    onAnchorChange(addDays(startOfWeek(anchor, WEEK_OPTS), weeks * 7))
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-[1400px] flex-col px-3 pb-3 pt-3 sm:px-6 sm:pb-4 sm:pt-4">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="上一周"
            className="grid h-8 w-8 place-items-center rounded-full border border-paper/20 text-paper/85 transition hover:border-brass/70 hover:text-paper"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="下一周"
            className="grid h-8 w-8 place-items-center rounded-full border border-paper/20 text-paper/85 transition hover:border-brass/70 hover:text-paper"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
          <h2 className="ml-1 min-w-0 font-serif text-[13.5px] font-bold leading-tight tracking-wide sm:text-[18px]">
            {weekRangeLabel(days)}
          </h2>
          <button
            type="button"
            onClick={() => onAnchorChange(new Date())}
            className="ml-1 shrink-0 whitespace-nowrap rounded-full border border-brass/45 px-3 py-1 font-serif text-[12px] text-brass transition hover:bg-brass/15"
          >
            本周
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span id="capacity-label" className="text-[12px] text-paper/55">
            每日卡槽
          </span>
          <div
            role="group"
            aria-labelledby="capacity-label"
            className="flex items-center gap-0.5 rounded-full bg-black/25 p-0.5 shadow-[inset_0_1px_3px_rgba(0,0,0,.5)]"
          >
            {CAPACITY_CHOICES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={state.capacity === value}
                onClick={() => {
                  dispatch({ type: 'setCapacity', value })
                  toast(`每日卡槽改为 ${value} 张`, { duration: 1800 })
                }}
                className={cn(
                  'h-7 w-8 rounded-full font-serif text-[13px] font-bold tabular-nums transition',
                  state.capacity === value
                    ? 'bg-paper text-ink shadow-[0_2px_6px_rgba(0,0,0,.4)]'
                    : 'text-paper/60 hover:text-paper',
                )}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-x-auto no-scrollbar">
        <div className="grid h-full min-h-[330px] min-w-[820px] grid-cols-7 gap-2 sm:gap-3">
          {days.map((day) => {
            const key = iso(day)
            const cards = scheduledByDay.get(key) ?? []
            const full = cards.length >= state.capacity
            const isToday = key === today
            const emptySlots = Math.max(0, state.capacity - cards.length)

            return (
              <div
                key={key}
                data-drop={`day:${key}`}
                aria-label={`${WEEKDAYS[(day.getDay() + 6) % 7]}，已排 ${cards.length} 张，卡槽 ${state.capacity} 张`}
                className={cn(
                  'day-col',
                  isToday && 'day-col--today',
                  blockedDate === key && 'day-col--blocked',
                  readyDate === key && 'day-col--drop-ready',
                )}
              >
                <header className="flex items-center justify-between gap-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-serif text-[14px] font-bold text-paper/85">
                      {WEEKDAYS[(day.getDay() + 6) % 7]}
                    </span>
                    <span
                      className={cn(
                        'font-serif text-[20px] font-black leading-none tabular-nums',
                        isToday ? 'text-brass' : 'text-paper',
                      )}
                    >
                      {day.getDate()}
                    </span>
                    <span className="text-[11px] text-paper/40">{day.getMonth() + 1} 月</span>
                  </div>
                  <span className="flex items-center gap-[3px]" aria-hidden="true">
                    {Array.from({ length: state.capacity }).map((_, index) => (
                      <span
                        key={index}
                        className={cn(
                          'h-1.5 w-1.5 rounded-full transition-colors',
                          index < cards.length
                            ? full
                              ? 'bg-seal'
                              : isToday
                                ? 'bg-brass'
                                : 'bg-paper/80'
                            : 'bg-paper/20',
                        )}
                      />
                    ))}
                  </span>
                </header>

                <div
                  className="thin-scrollbar grid min-h-0 flex-1 gap-[7px] overflow-y-auto pb-0.5"
                  style={{ gridTemplateRows: `repeat(${state.capacity}, minmax(62px, 1fr))` }}
                >
                  {cards.map((card) => {
                    const project = projectMap.get(card.projectId)
                    if (!project) return null
                    const active = drag?.card.id === card.id
                    return (
                      <TaskCardView
                        key={card.id}
                        card={card}
                        project={project}
                        className="justify-center"
                        dim={active}
                        showReturn
                        onReturn={() => dispatch({ type: 'toPool', ids: [card.id] })}
                        onPointerDown={(event) => start(event, card)}
                        onClick={() => {
                          if (wasDragged()) return
                          onComplete(card.id)
                        }}
                      />
                    )
                  })}
                  {Array.from({ length: emptySlots }).map((_, index) => (
                    <div key={`slot-${index}`} className="slot-pocket" aria-hidden="true">
                      {cards.length === 0 && index === 0 ? '空槽' : ''}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
