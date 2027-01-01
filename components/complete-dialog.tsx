'use client'

import { Star } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { dayLabel } from '@/lib/date'
import { ICONS, INKS, STAR_MINUTES, STAR_OPTIONS, formatMinutes } from '@/lib/palette'
import type { Project, Stars, TaskCard } from '@/lib/types'
import { Modal } from './modal'
import { Stamp } from './stamp'

interface CompleteDialogProps {
  card: TaskCard
  project: Project
  onClose: () => void
  onConfirm: (stars: Stars) => void
}

export function CompleteDialog({ card, project, onClose, onConfirm }: CompleteDialogProps) {
  const titleId = useId()
  const [chosen, setChosen] = useState<Stars | null>(null)
  const timer = useRef<number | null>(null)
  const { Icon } = ICONS[project.iconKey]

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const choose = (stars: Stars) => {
    if (chosen) return
    setChosen(stars)
    onConfirm(stars)
    timer.current = window.setTimeout(onClose, 1400)
  }

  return (
    <Modal onClose={onClose} labelledBy={titleId} size="sm" className="paper-sheet rounded-t-[10px] sm:rounded-[5px]">
      <div className="relative">
        <div className="px-5 pb-5 pt-5 sm:px-6">
          <p className="text-[10.5px] tracking-[0.28em] text-ink-3">
            完成卡牌 · {card.date ? dayLabel(card.date) : ''}
          </p>
          <h2 id={titleId} className="mt-1.5 text-balance font-serif text-[22px] font-black leading-snug">
            {card.title}
          </h2>
          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-ink-2">
            <Icon size={13} aria-hidden="true" />
            {project.name}
          </p>

          <div className="mt-4 flex flex-col gap-2">
            {STAR_OPTIONS.map((option, index) => (
              <button
                key={option.stars}
                type="button"
                data-autofocus={index === 0 ? '' : undefined}
                disabled={Boolean(chosen)}
                onClick={() => choose(option.stars)}
                className="flex items-center gap-3 rounded-[5px] border border-ink/15 bg-white/40 px-4 py-3 text-left transition hover:border-seal/60 hover:bg-white/75 disabled:pointer-events-none"
              >
                <span className="flex shrink-0 gap-0.5 text-seal">
                  {[0, 1, 2].map((i) => (
                    <Star
                      key={i}
                      size={18}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      fill={i < option.stars ? 'currentColor' : 'none'}
                      className={i < option.stars ? '' : 'opacity-25'}
                    />
                  ))}
                </span>
                <span className="font-serif text-[15px] font-bold tabular-nums">{option.minutes} 分钟</span>
                <span className="ml-auto text-[12px] text-ink-2">{option.hint}</span>
                <span className="sr-only">{option.stars} 星</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11.5px] leading-relaxed text-ink-3">
            选好星级就会盖下印章，卡牌从日历上消失。
          </p>
        </div>

        {chosen && (
          <div role="status" className="absolute inset-0 z-10 grid place-items-center bg-paper px-6 text-center">
            <div>
              <div className="mx-auto h-[168px] w-[168px]">
                <Stamp
                  iconKey={project.iconKey}
                  ink={INKS[project.colorKey].color}
                  stars={chosen}
                  rotation={-6}
                  press
                />
              </div>
              <p className="mt-3 font-serif text-[17px] font-black">印章已盖下</p>
              <p className="mt-0.5 text-[12.5px] text-ink-2">
                {formatMinutes(STAR_MINUTES[chosen])} · {project.name}
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
