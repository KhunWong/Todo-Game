'use client'

import { Award, RotateCcw } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { fromISO, startOfMonth } from '@/lib/date'
import { COLOR_KEYS, STAR_MINUTES, formatMinutes } from '@/lib/palette'
import { useDesk } from '@/lib/store'
import type { Stars, TaskCard } from '@/lib/types'
import { cn } from '@/lib/utils'
import { CompleteDialog } from './complete-dialog'
import { DaySheet } from './day-sheet'
import { Desk } from './desk'
import { MonthView } from './month-view'
import { PackSettingsDialog } from './pack-settings-dialog'
import { StampDefs } from './stamp'
import { useToast } from './toast'
import { WeekView } from './week-view'
import { YearReport } from './year-report'

type Tab = 'month' | 'week'

const TABS: { value: Tab; label: string }[] = [
  { value: 'month', label: '月历' },
  { value: 'week', label: '周计划' },
]

export function AppShell() {
  const { state, dispatch } = useDesk()
  const { toast } = useToast()

  const [tab, setTab] = useState<Tab>('month')
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [anchor, setAnchor] = useState(() => new Date())
  const [daySheet, setDaySheet] = useState<string | null>(null)
  const [settingsFor, setSettingsFor] = useState<string | null>(null)
  const [completingId, setCompletingId] = useState<string | null>(null)
  const [reportOpen, setReportOpen] = useState(false)
  const [deskCollapsed, setDeskCollapsed] = useState(false)
  const [freshStampId, setFreshStampId] = useState<string | null>(null)
  const [resetArmed, setResetArmed] = useState(false)
  const freshTimer = useRef<number | null>(null)
  const resetTimer = useRef<number | null>(null)

  const completingCard = completingId ? state.cards.find((card) => card.id === completingId) : undefined
  const completingProject = completingCard
    ? state.projects.find((project) => project.id === completingCard.projectId)
    : undefined
  const settingsProject = settingsFor ? state.projects.find((project) => project.id === settingsFor) : undefined

  const handleConfirmComplete = useCallback(
    (card: TaskCard, stars: Stars) => {
      if (!card.date) return
      const date = card.date
      dispatch({ type: 'complete', id: card.id, stars, date })
      setFreshStampId(card.id)
      if (freshTimer.current) window.clearTimeout(freshTimer.current)
      freshTimer.current = window.setTimeout(() => setFreshStampId(null), 1600)
      toast(`已盖章 · ${formatMinutes(STAR_MINUTES[stars])}`, {
        actionLabel: '撤销',
        onAction: () => dispatch({ type: 'restore', id: card.id, date }),
      })
    },
    [dispatch, toast],
  )

  const handleCreateProject = () => {
    const used = new Set(state.projects.map((project) => project.colorKey))
    const colorKey =
      COLOR_KEYS.find((key) => !used.has(key)) ?? COLOR_KEYS[state.projects.length % COLOR_KEYS.length]
    const id = `p-${Date.now().toString(36)}`
    dispatch({
      type: 'addProject',
      project: { id, name: '新卡包', colorKey, iconKey: 'sprout', stickerKey: null, createdAt: Date.now() },
    })
    setSettingsFor(id)
  }

  const handleReset = () => {
    if (!resetArmed) {
      setResetArmed(true)
      toast('再点一次，就会清空当前记录并恢复演示牌桌', { duration: 3200 })
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
      resetTimer.current = window.setTimeout(() => setResetArmed(false), 3500)
      return
    }
    setResetArmed(false)
    dispatch({ type: 'resetAll' })
    setMonth(startOfMonth(new Date()))
    setAnchor(new Date())
    setTab('month')
    setDaySheet(null)
    setCompletingId(null)
    setSettingsFor(null)
    toast('牌桌已恢复为演示数据')
  }

  return (
    <div className="app-bg flex h-dvh flex-col overflow-hidden">
      <StampDefs />

      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid h-9 w-9 place-items-center rounded-[5px] bg-seal font-serif text-[19px] font-black text-paper shadow-[inset_0_0_0_1px_rgba(255,255,255,.28),inset_0_-6px_10px_-6px_rgba(0,0,0,.5),0_5px_12px_-4px_rgba(0,0,0,.65)]"
          >
            印
          </span>
          <div className="leading-tight">
            <h1 className="font-serif text-[17px] font-black tracking-[0.14em]">印台</h1>
            <p className="hidden text-[10.5px] tracking-[0.18em] text-paper/50 sm:block">
              把任务拆成卡 · 把完成盖成章
            </p>
          </div>
        </div>

        <nav
          aria-label="视图切换"
          className="order-last mx-auto flex w-full items-center justify-center gap-0.5 rounded-full bg-black/25 p-1 shadow-[inset_0_1px_3px_rgba(0,0,0,.55)] sm:order-none sm:w-auto"
        >
          {TABS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={tab === item.value}
              onClick={() => setTab(item.value)}
              className={cn(
                'flex-1 rounded-full px-5 py-1.5 font-serif text-[13px] font-bold tracking-wide transition sm:flex-none',
                tab === item.value
                  ? 'bg-paper text-ink shadow-[0_2px_6px_rgba(0,0,0,.45)]'
                  : 'text-paper/65 hover:text-paper',
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-brass/55 px-3 py-1.5 text-[12.5px] font-medium text-brass transition hover:bg-brass/15"
          >
            <Award size={14} aria-hidden="true" />
            <span className="hidden sm:inline">年度报告</span>
            <span className="sr-only sm:hidden">年度报告</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="重置为演示数据"
            title="重置为演示数据"
            className={cn(
              'grid h-8 w-8 place-items-center rounded-full border transition',
              resetArmed
                ? 'border-seal bg-seal text-paper'
                : 'border-paper/20 text-paper/70 hover:border-brass/70 hover:text-paper',
            )}
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main
        className={cn(
          'min-h-0 flex-1',
          tab === 'month' ? 'thin-scrollbar overflow-y-auto' : 'overflow-hidden',
        )}
      >
        {tab === 'month' ? (
          <MonthView
            month={month}
            onMonthChange={setMonth}
            onOpenDay={setDaySheet}
            freshStampId={freshStampId}
          />
        ) : (
          <WeekView anchor={anchor} onAnchorChange={setAnchor} onComplete={setCompletingId} />
        )}
      </main>

      <Desk
        collapsed={deskCollapsed}
        onToggleCollapse={() => setDeskCollapsed((value) => !value)}
        onOpenSettings={setSettingsFor}
        onCreateProject={handleCreateProject}
      />

      {daySheet && (
        <DaySheet
          date={daySheet}
          onClose={() => setDaySheet(null)}
          onComplete={setCompletingId}
          onGoWeek={(date) => {
            setAnchor(fromISO(date))
            setDaySheet(null)
            setTab('week')
          }}
          freshStampId={freshStampId}
        />
      )}

      {completingCard && completingProject && (
        <CompleteDialog
          card={completingCard}
          project={completingProject}
          onClose={() => setCompletingId(null)}
          onConfirm={(stars) => handleConfirmComplete(completingCard, stars)}
        />
      )}

      {settingsProject && (
        <PackSettingsDialog projectId={settingsProject.id} onClose={() => setSettingsFor(null)} />
      )}

      {reportOpen && <YearReport onClose={() => setReportOpen(false)} />}
    </div>
  )
}
