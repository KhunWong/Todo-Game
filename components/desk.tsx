'use client'

import { ChevronDown, Plus, Shuffle } from 'lucide-react'
import { useCallback, useMemo, useRef, useState, type CSSProperties } from 'react'
import { todayISO } from '@/lib/date'
import { useDesk } from '@/lib/store'
import { cn } from '@/lib/utils'
import { useDrag } from './drag-context'
import { Pack } from './pack'
import { TaskCardView } from './task-card'
import { useToast } from './toast'

const POOL_TILTS = [-2.5, 1.5, -1, 2.5, -1.5, 2, -2, 1]

interface DeskProps {
  collapsed: boolean
  onToggleCollapse: () => void
  onOpenSettings: (projectId: string) => void
  onCreateProject: () => void
}

export function Desk({ collapsed, onToggleCollapse, onOpenSettings, onCreateProject }: DeskProps) {
  const { state, dispatch } = useDesk()
  const { drag, start, wasDragged } = useDrag()
  const { toast } = useToast()
  const [lastDrawnId, setLastDrawnId] = useState<string | null>(null)
  const [shaking, setShaking] = useState(false)
  const shakeTimer = useRef<number | null>(null)

  const today = todayISO()

  const { inPackCount, stampCount } = useMemo(() => {
    const pack = new Map<string, number>()
    const stamps = new Map<string, number>()
    state.cards.forEach((card) => {
      if (card.status === 'in_pack') pack.set(card.projectId, (pack.get(card.projectId) ?? 0) + 1)
      if (card.status === 'done') stamps.set(card.projectId, (stamps.get(card.projectId) ?? 0) + 1)
    })
    return { inPackCount: pack, stampCount: stamps }
  }, [state.cards])

  const pool = useMemo(() => state.cards.filter((card) => card.status === 'in_pool'), [state.cards])

  const settleIds = useMemo(
    () =>
      state.cards
        .filter((card) => card.status === 'scheduled' && card.date && card.date <= today)
        .map((card) => card.id),
    [state.cards, today],
  )

  const handleDraw = (projectId: string) => {
    const candidates = state.cards.filter((card) => card.projectId === projectId && card.status === 'in_pack')
    if (candidates.length === 0) return
    const pick = candidates[Math.floor(Math.random() * candidates.length)]
    setLastDrawnId(pick.id)
    dispatch({ type: 'draw', id: pick.id })
    toast(`抽到一张「${pick.title}」`, { duration: 2200 })
  }

  const handleSettle = () => {
    if (settleIds.length === 0) return
    dispatch({ type: 'settle', today })
    setShaking(true)
    if (shakeTimer.current) window.clearTimeout(shakeTimer.current)
    shakeTimer.current = window.setTimeout(() => setShaking(false), 620)
    toast(`已洗牌，${settleIds.length} 张没做完的卡滑回待抽卡池`, { duration: 2600 })
  }

  const overPool = drag?.target?.kind === 'pool'
  const draggingCard = useCallback((cardId: string) => drag?.card.id === cardId, [drag])

  return (
    <section aria-label="卡牌桌" className="relative shrink-0">
      <div className="border-t border-brass/35 bg-desk-2/60 px-3 pb-3 pt-2 shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_-18px_30px_-20px_rgba(0,0,0,.8)] sm:px-5">
        <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-3">
          <div className="flex min-w-0 items-baseline gap-2.5">
            <h2 className="shrink-0 font-serif text-[15px] font-black tracking-[0.18em] text-paper">牌桌</h2>
            <span className="hidden shrink-0 text-[10px] tracking-[0.3em] text-paper/40 md:inline">CARD DESK</span>
            <p className="hidden truncate text-[11.5px] text-paper/55 lg:block">
              点卡包抽一张卡 · 把卡拖进周计划 · 完成即盖章
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-[11.5px] text-paper/50 sm:inline">
              待抽卡池 <span className="tabular-nums text-paper/80">{pool.length}</span>
            </span>
            <button
              type="button"
              onClick={handleSettle}
              disabled={settleIds.length === 0}
              className="flex items-center gap-1.5 rounded-full border border-paper/20 px-3 py-1.5 text-[12px] text-paper/85 transition hover:border-brass/70 hover:text-paper disabled:opacity-35 disabled:hover:border-paper/20"
            >
              <Shuffle size={13} aria-hidden="true" />
              洗牌归池
              {settleIds.length > 0 && <span className="tabular-nums text-brass">· {settleIds.length}</span>}
            </button>
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-expanded={!collapsed}
              aria-controls="desk-content"
              className="grid h-7 w-7 place-items-center rounded-full border border-paper/20 text-paper/80 transition hover:border-brass/70 hover:text-paper"
            >
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={cn('transition-transform duration-200', collapsed && 'rotate-180')}
              />
              <span className="sr-only">{collapsed ? '展开牌桌' : '收起牌桌'}</span>
            </button>
          </div>
        </div>

        <div id="desk-content" hidden={collapsed} className="mx-auto mt-2 w-full max-w-[1400px]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:gap-4">
            <div className="flex w-full flex-none items-end gap-2.5 overflow-x-auto no-scrollbar pb-1 sm:w-auto sm:gap-3.5">
              {state.projects.map((project) => (
                <Pack
                  key={project.id}
                  project={project}
                  inPack={inPackCount.get(project.id) ?? 0}
                  stamps={stampCount.get(project.id) ?? 0}
                  onDraw={() => handleDraw(project.id)}
                  onSettings={() => onOpenSettings(project.id)}
                />
              ))}
              <button
                type="button"
                onClick={onCreateProject}
                className="flex h-[158px] w-[72px] flex-none flex-col items-center justify-center gap-2 rounded-[5px] border border-dashed border-paper/25 px-1 text-center text-[11px] leading-tight text-paper/60 transition hover:border-brass/70 hover:bg-black/10 hover:text-paper"
              >
                <Plus size={18} aria-hidden="true" />
                新卡包
              </button>
            </div>

            <div className="desk-divider hidden sm:block" aria-hidden="true" />

            <div
              data-drop="pool"
              className={cn(
                'pool-tray flex min-h-[100px] w-full min-w-0 items-center gap-3 overflow-x-auto no-scrollbar px-3 py-3 sm:min-h-0 sm:w-auto sm:min-w-[210px] sm:flex-1',
                overPool && 'pool-tray--over',
                shaking && 'pool-shake',
              )}
            >
              {pool.length === 0 ? (
                <p className="mx-auto text-center font-serif text-[12.5px] leading-relaxed text-paper/45">
                  待抽卡池是空的
                  <br />
                  <span className="text-[11px] text-paper/30">点左边的卡包，抽一张行动卡出来</span>
                </p>
              ) : (
                pool.map((card, index) => {
                  const project = state.projects.find((p) => p.id === card.projectId)
                  if (!project) return null
                  return (
                    <div
                      key={card.id}
                      className={cn(
                        'pool-card relative w-[134px] flex-none',
                        draggingCard(card.id) && 'pool-card--dragging',
                      )}
                      style={{ '--tilt': `${POOL_TILTS[index % POOL_TILTS.length]}deg` } as CSSProperties}
                    >
                      <TaskCardView
                        card={card}
                        project={project}
                        dim={draggingCard(card.id)}
                        fresh={card.id === lastDrawnId}
                        shaking={shaking}
                        onPointerDown={(event) => start(event, card)}
                        onClick={() => {
                          if (wasDragged()) return
                          toast('把这张卡拖到周计划的某一天，就能排期', { duration: 2200 })
                        }}
                      />
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
