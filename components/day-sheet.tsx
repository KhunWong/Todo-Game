'use client'

import { CalendarRange, RotateCcw, X } from 'lucide-react'
import { useId, useMemo } from 'react'
import { dayLabel, fromISO, iso, weekdayLabel } from '@/lib/date'
import { INKS, STAR_MINUTES, formatMinutes } from '@/lib/palette'
import { useDesk } from '@/lib/store'
import { Modal } from './modal'
import { Stamp } from './stamp'
import { TaskCardView } from './task-card'

interface DaySheetProps {
  date: string
  onClose: () => void
  onComplete: (cardId: string) => void
  onGoWeek: (date: string) => void
  freshStampId: string | null
}

export function DaySheet({ date, onClose, onComplete, onGoWeek, freshStampId }: DaySheetProps) {
  const { state, dispatch } = useDesk()
  const titleId = useId()

  const projectMap = useMemo(
    () => new Map(state.projects.map((project) => [project.id, project])),
    [state.projects],
  )
  const pending = state.cards.filter((card) => card.status === 'scheduled' && card.date === date)
  const stamps = state.cards.filter((card) => card.status === 'done' && card.date === date)
  const isToday = date === iso(new Date())

  return (
    <Modal onClose={onClose} labelledBy={titleId} size="md" className="paper-sheet rounded-t-[10px] sm:rounded-[5px]">
      <div className="thin-scrollbar overflow-y-auto px-5 pb-5 pt-4 sm:px-6 sm:pb-6 sm:pt-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10.5px] tracking-[0.3em] text-ink-3">
              {weekdayLabel(date)} · DAY SHEET{isToday ? ' · 今天' : ''}
            </p>
            <h2 id={titleId} className="mt-1 font-serif text-[26px] font-black leading-none">
              {dayLabel(date)}
            </h2>
            <p className="mt-1.5 text-[12px] text-ink-2">
              {fromISO(date).getFullYear()} 年 · {pending.length} 张待排卡 · {stamps.length} 枚印章
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink/20 text-ink transition hover:border-seal hover:text-seal"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </header>

        <div className="mt-4 border-t border-ink/15 pt-4">
          <h3 className="font-serif text-[13px] font-bold tracking-[0.2em] text-ink-2">当日卡牌</h3>
          {pending.length === 0 ? (
            <p className="mt-2.5 rounded-[5px] border border-dashed border-ink/20 px-3.5 py-4 text-[13px] leading-relaxed text-ink-2">
              这一天还没有排卡。去「周计划」把卡牌拖到这一天，或者直接从牌桌的待抽卡池里拖过来。
            </p>
          ) : (
            <ul className="mt-2.5 flex flex-col gap-2.5">
              {pending.map((card) => {
                const project = projectMap.get(card.projectId)
                if (!project) return null
                return (
                  <li key={card.id}>
                    <TaskCardView card={card} project={project} onClick={() => onComplete(card.id)} />
                  </li>
                )
              })}
            </ul>
          )}
          {pending.length > 0 && (
            <p className="mt-2 text-[11.5px] text-ink-3">
              点一张卡 → 选星级 → 盖下印章。1★ 40 分钟 · 2★ 90 分钟 · 3★ 120 分钟
            </p>
          )}
        </div>

        {stamps.length > 0 && (
          <div className="mt-5 border-t border-ink/15 pt-4">
            <h3 className="font-serif text-[13px] font-bold tracking-[0.2em] text-ink-2">留下的印章</h3>
            <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-3">
              {stamps.map((card) => {
                const project = projectMap.get(card.projectId)
                if (!project) return null
                return (
                  <li key={card.id} className="flex w-[92px] flex-col items-center text-center">
                    <span className="block h-[68px] w-[68px]">
                      <Stamp
                        iconKey={project.iconKey}
                        ink={INKS[project.colorKey].color}
                        stars={card.stars ?? 1}
                        rotation={-6}
                        press={card.id === freshStampId}
                      />
                    </span>
                    <span className="mt-1 line-clamp-2 font-serif text-[11.5px] font-semibold leading-tight text-ink">
                      {project.name}
                    </span>
                    <span className="text-[10.5px] text-ink-2">
                      {formatMinutes(STAR_MINUTES[(card.stars ?? 1) as 1 | 2 | 3])}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 pt-3.5">
          <button
            type="button"
            onClick={() => onGoWeek(date)}
            className="flex items-center gap-1.5 rounded-full border border-ink/25 px-3 py-1.5 text-[12.5px] text-ink transition hover:border-seal hover:text-seal"
          >
            <CalendarRange size={14} aria-hidden="true" />
            在周计划中查看这一天
          </button>
          {pending.length > 0 && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'toPool', ids: pending.map((card) => card.id) })}
              className="flex items-center gap-1.5 rounded-full border border-ink/25 px-3 py-1.5 text-[12.5px] text-ink transition hover:border-seal hover:text-seal"
            >
              <RotateCcw size={13} aria-hidden="true" />
              当天没做完的退回卡池
            </button>
          )}
        </footer>
      </div>
    </Modal>
  )
}
