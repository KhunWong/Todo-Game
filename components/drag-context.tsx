'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { useDesk } from '@/lib/store'
import type { TaskCard } from '@/lib/types'
import { cn } from '@/lib/utils'
import { TaskCardView } from './task-card'
import { useToast } from './toast'

export type DropTarget = { kind: 'day'; date: string; full: boolean } | { kind: 'pool' } | null

export interface DragInfo {
  card: TaskCard
  /** pointer position in viewport coordinates */
  x: number
  y: number
  /** pointer offset inside the grabbed card */
  dx: number
  dy: number
  w: number
  h: number
  target: DropTarget
  reject: boolean
}

interface DragApi {
  drag: DragInfo | null
  start: (event: ReactPointerEvent<HTMLElement>, card: TaskCard) => void
  /** true right after a drag finished, so the trailing click can be ignored */
  wasDragged: () => boolean
}

const DragContext = createContext<DragApi | null>(null)

export function DragProvider({ children }: { children: ReactNode }) {
  const { state, dispatch } = useDesk()
  const { toast } = useToast()
  const [drag, setDrag] = useState<DragInfo | null>(null)
  const [mounted, setMounted] = useState(false)

  const stateRef = useRef(state)
  stateRef.current = state
  const toastRef = useRef(toast)
  toastRef.current = toast
  const draggedRef = useRef(false)

  useEffect(() => {
    setMounted(true)
    return () => {
      document.body.classList.remove('dragging-card')
    }
  }, [])

  const hitTest = useCallback((x: number, y: number): DropTarget => {
    const node = document.elementFromPoint(x, y) as HTMLElement | null
    const zone = node?.closest<HTMLElement>('[data-drop]')
    if (!zone) return null
    const value = zone.dataset.drop
    if (value === 'pool') return { kind: 'pool' }
    if (value?.startsWith('day:')) {
      const date = value.slice(4)
      const used = stateRef.current.cards.filter(
        (card) => card.status === 'scheduled' && card.date === date,
      ).length
      return { kind: 'day', date, full: used >= stateRef.current.capacity }
    }
    return null
  }, [])

  const start = useCallback(
    (event: ReactPointerEvent<HTMLElement>, card: TaskCard) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      if ((event.target as HTMLElement).closest('button')) return

      const rect = event.currentTarget.getBoundingClientRect()
      const startX = event.clientX
      const startY = event.clientY
      const dx = startX - rect.left
      const dy = startY - rect.top
      let active = false

      const onMove = (ev: PointerEvent) => {
        if (!active) {
          if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 6) return
          active = true
          draggedRef.current = true
          document.body.classList.add('dragging-card')
        }
        ev.preventDefault()
        const target = hitTest(ev.clientX, ev.clientY)
        setDrag({
          card,
          x: ev.clientX,
          y: ev.clientY,
          dx,
          dy,
          w: rect.width,
          h: rect.height,
          target,
          reject: false,
        })
      }

      const finish = (ev: PointerEvent, cancelled: boolean) => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onCancel)
        document.body.classList.remove('dragging-card')
        if (!active) return
        window.setTimeout(() => {
          draggedRef.current = false
        }, 60)

        const target = cancelled ? null : hitTest(ev.clientX, ev.clientY)

        if (target?.kind === 'pool') {
          if (card.status === 'scheduled') dispatch({ type: 'toPool', ids: [card.id] })
          setDrag(null)
          return
        }

        if (target?.kind === 'day') {
          if (target.full) {
            if (card.status === 'scheduled' && card.date === target.date) {
              setDrag(null)
              return
            }
            setDrag((current) => (current ? { ...current, target, reject: true } : current))
            toastRef.current('这一天的卡槽已经满了，卡片挤不进去', { duration: 2200 })
            window.setTimeout(() => setDrag(null), 340)
            return
          }
          if (card.status !== 'scheduled' || card.date !== target.date) {
            dispatch({ type: 'schedule', id: card.id, date: target.date })
          }
          setDrag(null)
          return
        }

        setDrag(null)
      }

      const onUp = (ev: PointerEvent) => finish(ev, false)
      const onCancel = (ev: PointerEvent) => finish(ev, true)

      window.addEventListener('pointermove', onMove, { passive: false })
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onCancel)
    },
    [dispatch, hitTest],
  )

  const wasDragged = useCallback(() => {
    if (draggedRef.current) {
      draggedRef.current = false
      return true
    }
    return false
  }, [])

  const api = useMemo(() => ({ drag, start, wasDragged }), [drag, start, wasDragged])

  const ghostProject = drag ? state.projects.find((p) => p.id === drag.card.projectId) : undefined
  const resisting = Boolean(drag && drag.target?.kind === 'day' && drag.target.full)
  const overPool = drag?.target?.kind === 'pool'

  return (
    <DragContext.Provider value={api}>
      {children}
      {mounted &&
        drag &&
        ghostProject &&
        createPortal(
          <div
            className={cn('drag-ghost', drag.reject && 'drag-ghost--reject')}
            style={{ left: drag.x - drag.dx, top: drag.y - drag.dy, width: drag.w, height: drag.h }}
          >
            <div
              className="drag-ghost__damp"
              style={{
                transform: resisting
                  ? 'rotate(-2deg) scale(0.9) translateY(14px)'
                  : overPool
                    ? 'rotate(0deg) scale(0.92) translateY(4px)'
                    : 'rotate(3deg) scale(1.04)',
              }}
            >
              <div className="drag-ghost__shake h-full w-full">
                <TaskCardView card={drag.card} project={ghostProject} />
              </div>
            </div>
            {resisting && !drag.reject && (
              <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-seal px-2.5 py-0.5 text-[11px] font-semibold text-paper shadow-[0_6px_12px_-4px_rgba(0,0,0,.7)]">
                今日卡槽已满
              </span>
            )}
          </div>,
          document.body,
        )}
    </DragContext.Provider>
  )
}

export function useDrag(): DragApi {
  const ctx = useContext(DragContext)
  if (!ctx) throw new Error('useDrag must be used inside DragProvider')
  return ctx
}
