'use client'

import { Settings } from 'lucide-react'
import type { CSSProperties } from 'react'
import { INKS, STICKERS } from '@/lib/palette'
import type { Project } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Stamp } from './stamp'

interface PackProps {
  project: Project
  /** cards still inside the box */
  inPack: number
  /** stamps earned by this project */
  stamps: number
  onDraw?: () => void
  onSettings?: () => void
  className?: string
}

export function Pack({ project, inPack, stamps, onDraw, onSettings, className }: PackProps) {
  const sticker = project.stickerKey ? STICKERS[project.stickerKey] : null
  const empty = inPack === 0

  return (
    <div
      className={cn('pack', empty && 'pack--empty', className)}
      style={{ '--ink': INKS[project.colorKey].color } as CSSProperties}
    >
      <div className="pack__stack" aria-hidden="true" />
      <button
        type="button"
        onClick={onDraw}
        disabled={empty}
        aria-label={
          empty
            ? `「${project.name}」的卡牌已经全部抽完了`
            : `从「${project.name}」抽一张行动卡，盒中还有 ${inPack} 张`
        }
        className="pack__sleeve border-0 text-left"
      >
        <span className="pack__cover">
          {sticker ? (
            <img src={sticker.src} alt="" draggable={false} className="pack__sticker" />
          ) : (
            <span className="block h-[56px] w-[56px]">
              <Stamp iconKey={project.iconKey} ink="#f2ead7" flat rotation={-4} />
            </span>
          )}
        </span>
        <span className="pack__plate line-clamp-2">{project.name}</span>
        <span className="pack__count">{empty ? '卡包空了' : `余 ${inPack} 张 · 章 ${stamps}`}</span>
      </button>
      {onSettings && (
        <button type="button" onClick={onSettings} aria-label={`「${project.name}」卡包设置`} className="pack__gear">
          <Settings size={12} strokeWidth={2.4} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
