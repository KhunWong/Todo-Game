'use client'

import { RotateCcw } from 'lucide-react'
import type { CSSProperties, KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { ICONS, INKS } from '@/lib/palette'
import type { Project, TaskCard } from '@/lib/types'
import { cn } from '@/lib/utils'

interface TaskCardViewProps {
  card: TaskCard
  project: Project
  /** another copy of this card is being dragged right now */
  dim?: boolean
  fresh?: boolean
  shaking?: boolean
  tilt?: number
  showReturn?: boolean
  onReturn?: () => void
  onClick?: () => void
  onPointerDown?: (event: ReactPointerEvent<HTMLDivElement>) => void
  className?: string
}

export function TaskCardView({
  card,
  project,
  dim,
  fresh,
  shaking,
  tilt,
  showReturn,
  onReturn,
  onClick,
  onPointerDown,
  className,
}: TaskCardViewProps) {
  const { Icon } = ICONS[project.iconKey]
  const interactive = Boolean(onClick)

  const onKeyDown = onClick
    ? (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onClick()
        }
      }
    : undefined

  return (
    <div
      className={cn(
        'task-card group',
        dim && 'task-card--dim',
        fresh && 'card-drawn',
        shaking && 'card-shuffle',
        interactive && 'cursor-pointer',
        className,
      )}
      style={
        {
          '--ink': INKS[project.colorKey].color,
          '--tilt': `${tilt ?? 0}deg`,
        } as CSSProperties
      }
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `${project.name}：${card.title}` : undefined}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onDragStart={(event) => event.preventDefault()}
    >
      <div className="flex items-center gap-1.5 text-[11px] leading-none text-paper/75">
        <Icon size={13} strokeWidth={2} aria-hidden="true" className="shrink-0" />
        <span className="truncate tracking-wide">{project.name}</span>
      </div>
      <p className="line-clamp-2 text-paper text-[13px] font-medium leading-[1.35]">{card.title}</p>
      {showReturn && (
        <button
          type="button"
          aria-label="退回待抽卡池"
          title="退回待抽卡池"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation()
            onReturn?.()
          }}
          className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-paper text-ink shadow-[0_2px_6px_rgba(0,0,0,.45)] ring-1 ring-black/25 transition hover:bg-white opacity-100 sm:opacity-0 sm:focus-visible:opacity-100 sm:group-hover:opacity-100"
        >
          <RotateCcw size={12} strokeWidth={2.4} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
