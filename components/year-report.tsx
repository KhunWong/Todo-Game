'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { fromISO, yearLabel } from '@/lib/date'
import { INKS, formatHours, formatMinutes } from '@/lib/palette'
import { yearStats } from '@/lib/stats'
import { useDesk } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Modal } from './modal'
import { Stamp } from './stamp'

function SectionHead({ no, title, note }: { no: string; title: string; note: string }) {
  return (
    <div className="flex items-baseline gap-3 border-b border-ink/25 pb-1.5">
      <span className="font-serif text-[13px] font-bold text-seal">{no}</span>
      <h3 className="font-serif text-[17px] font-black tracking-wide">{title}</h3>
      <span className="ml-auto text-right text-[11px] text-ink-3">{note}</span>
    </div>
  )
}

function Stat({ label, value, unit }: { label: string; value: string | number; unit: string }) {
  return (
    <div>
      <p className="text-[11px] tracking-[0.2em] text-ink-2">{label}</p>
      <p className="mt-1.5 font-serif text-[30px] font-black leading-none tabular-nums sm:text-[36px]">
        {value}
        <span className="ml-1.5 font-sans text-[12px] font-medium text-ink-2">{unit}</span>
      </p>
    </div>
  )
}

const MEDAL_TIER = ['', 'report-medal--silver', 'report-medal--bronze', 'report-medal--plain', 'report-medal--plain']

interface YearReportProps {
  onClose: () => void
}

export function YearReport({ onClose }: YearReportProps) {
  const { state } = useDesk()
  const titleId = useId()
  const [year, setYear] = useState<number>(() => {
    const counts = new Map<number, number>()
    state.cards.forEach((card) => {
      if (card.status !== 'done' || !card.date) return
      const y = fromISO(card.date).getFullYear()
      counts.set(y, (counts.get(y) ?? 0) + 1)
    })
    let best = new Date().getFullYear()
    let max = 0
    counts.forEach((count, y) => {
      if (count > max) {
        max = count
        best = y
      }
    })
    return best
  })

  const stats = useMemo(() => yearStats(state, year), [state, year])
  const maxMonth = Math.max(...stats.monthly.map((month) => month.minutes), 1)
  const maxRanking = Math.max(...stats.ranking.map((item) => item.minutes), 1)
  const averagePerStamp = stats.totalStamps ? Math.round(stats.totalMinutes / stats.totalStamps) : 0

  return (
    <Modal
      onClose={onClose}
      labelledBy={titleId}
      size="xl"
      top
      className="paper-sheet rounded-t-[10px] sm:rounded-[5px]"
    >
      <div className="thin-scrollbar overflow-y-auto px-5 pb-7 pt-5 sm:px-9 sm:pb-9 sm:pt-7">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10.5px] tracking-[0.34em] text-ink-3">ANNUAL SEAL REPORT</p>
            <h2 id={titleId} className="mt-1 font-serif text-[27px] font-black leading-tight sm:text-[38px]">
              {yearLabel(year)} 年度印章报告
            </h2>
            <p className="mt-1.5 text-[12px] text-ink-2">把这一年盖下的章，连同一整年的投入，一并装订成册。</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setYear((value) => value - 1)}
              aria-label="上一年"
              className="grid h-8 w-8 place-items-center rounded-full border border-ink/20 text-ink transition hover:border-seal hover:text-seal"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span className="min-w-[56px] text-center font-serif text-[15px] font-bold tabular-nums">
              {year}
            </span>
            <button
              type="button"
              onClick={() => setYear((value) => value + 1)}
              aria-label="下一年"
              className="grid h-8 w-8 place-items-center rounded-full border border-ink/20 text-ink transition hover:border-seal hover:text-seal"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭年度报告"
              className="ml-1 grid h-8 w-8 place-items-center rounded-full border border-ink/20 text-ink transition hover:border-seal hover:text-seal"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="mt-3 border-t-2 border-ink/85" />
        <div className="mt-0.5 border-t border-ink/40" />

        {stats.totalStamps === 0 ? (
          <div className="mt-8 rounded-[6px] border border-dashed border-ink/25 px-5 py-10 text-center">
            <p className="font-serif text-[17px] font-bold">{year} 年还没有盖下一枚印章</p>
            <p className="mt-1.5 text-[12.5px] text-ink-2">
              回到月历，把一张卡排进某一天，完成后选个星级 —— 第一枚章就有了。
            </p>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
              <Stat label="总投入" value={formatHours(stats.totalMinutes)} unit="小时" />
              <Stat label="盖章总数" value={stats.totalStamps} unit="枚" />
              <Stat label="活跃天数" value={stats.activeDays} unit="天" />
              <Stat label="平均每枚" value={averagePerStamp} unit="分钟" />
            </div>

            <section className="mt-8">
              <SectionHead no="壹" title="年度勋章" note="这一年盖章最多的五枚印章" />
              <ol className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-5">
                {stats.medals.map((item, index) => (
                  <li key={item.project.id} className="flex flex-col items-center text-center">
                    <div className={cn('report-medal w-[88px] sm:w-full sm:max-w-[116px]', MEDAL_TIER[index])}>
                      <span className="block h-[62%] w-[62%]">
                        <Stamp
                          iconKey={item.project.iconKey}
                          ink={INKS[item.project.colorKey].color}
                          stars={0}
                          rotation={index % 2 === 0 ? -5 : 4}
                        />
                      </span>
                      <span className="absolute -bottom-2 rounded-full bg-ink px-2.5 py-0.5 font-serif text-[11px] font-bold text-paper shadow-[0_4px_8px_-3px_rgba(0,0,0,.6)]">
                        第 {index + 1} 名
                      </span>
                    </div>
                    <p className="mt-4 line-clamp-2 max-w-[150px] font-serif text-[13px] font-bold leading-tight">
                      {item.project.name}
                    </p>
                    <p className="mt-1 text-[11px] tabular-nums text-ink-2">
                      {item.count} 枚 · {formatHours(item.minutes)} 小时
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="mt-9">
              <SectionHead
                no="贰"
                title="十二个月的投入"
                note={`单位：小时 · 全年 ${formatHours(stats.totalMinutes)} 小时`}
              />
              <div
                role="img"
                aria-label={`${year} 年每月投入时长柱状图，全年 ${formatHours(stats.totalMinutes)} 小时`}
                className="mt-4 flex items-end gap-1.5 sm:gap-2.5"
              >
                {stats.monthly.map((month) => {
                  const height = month.minutes ? Math.max(4, (month.minutes / maxMonth) * 100) : 0
                  return (
                    <div
                      key={month.month}
                      title={`${month.month} 月：${month.stamps} 枚印章 · ${formatHours(month.minutes)} 小时`}
                      className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
                    >
                      <div className="flex h-[108px] w-full items-end border-b border-ink/25">
                        <div
                          className="w-full rounded-t-[2px] bg-ink/85"
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span className="font-serif text-[10.5px] tabular-nums text-ink-2">{month.month}</span>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="mt-9">
              <SectionHead no="叁" title="卡包投入榜" note="按投入时长排序" />
              <ul className="mt-4 flex flex-col gap-3">
                {stats.ranking.map((item) => (
                  <li key={item.project.id} className="flex items-center gap-3">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                      style={{ backgroundColor: INKS[item.project.colorKey].color }}
                      aria-hidden="true"
                    />
                    <span className="w-[38%] truncate font-serif text-[13.5px] font-semibold sm:w-[28%]">
                      {item.project.name}
                    </span>
                    <span className="hidden h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10 sm:block">
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${(item.minutes / maxRanking) * 100}%`,
                          backgroundColor: INKS[item.project.colorKey].color,
                        }}
                      />
                    </span>
                    <span className="ml-auto shrink-0 text-right text-[12px] tabular-nums text-ink-2 sm:ml-0 sm:w-[132px]">
                      {item.count} 枚 · {formatHours(item.minutes)} 小时
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <footer className="mt-9 flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 pt-3 text-[11.5px] text-ink-3">
              <p>
                共 {stats.totalStamps} 枚印章 · {formatMinutes(stats.totalMinutes)} 的投入
              </p>
              <p>一枚印章 = 一次专注：1★ 40 分钟 · 2★ 90 分钟 · 3★ 120 分钟</p>
            </footer>
          </>
        )}
      </div>
    </Modal>
  )
}
