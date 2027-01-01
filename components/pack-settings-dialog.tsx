'use client'

import { Check, Plus, Trash2, X } from 'lucide-react'
import { useId, useMemo, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { COLOR_KEYS, ICONS, ICON_KEYS, INKS, STICKERS, STICKER_KEYS } from '@/lib/palette'
import { useDesk } from '@/lib/store'
import type { CardStatus, Project, StickerKey } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Modal } from './modal'
import { Pack } from './pack'
import { Stamp } from './stamp'
import { useToast } from './toast'

const STATUS_LABEL: Record<CardStatus, string> = {
  in_pack: '盒中',
  in_pool: '卡池',
  scheduled: '已排期',
  done: '已盖章',
}

const STATUS_STYLE: Record<CardStatus, string> = {
  in_pack: 'bg-ink/10 text-ink-2',
  in_pool: 'bg-brass/25 text-ink',
  scheduled: 'bg-seal/15 text-seal',
  done: 'bg-ink text-paper',
}

function SectionLabel({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <h3 className="text-[11px] font-semibold tracking-[0.2em] text-ink-2">{children}</h3>
      {hint && <span className="text-[11px] text-ink-3">{hint}</span>}
    </div>
  )
}

interface PackSettingsDialogProps {
  projectId: string
  onClose: () => void
}

export function PackSettingsDialog({ projectId, onClose }: PackSettingsDialogProps) {
  const { state, dispatch } = useDesk()
  const { toast } = useToast()
  const titleId = useId()
  const nameId = useId()
  const [newTitle, setNewTitle] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const cards = useMemo(
    () => state.cards.filter((card) => card.projectId === projectId),
    [state.cards, projectId],
  )

  const project = state.projects.find((item) => item.id === projectId)
  if (!project) return null

  const ink = INKS[project.colorKey].color
  const inPack = cards.filter((card) => card.status === 'in_pack')
  const doneCount = cards.filter((card) => card.status === 'done').length
  const statusRank: Record<CardStatus, number> = { in_pack: 0, in_pool: 1, scheduled: 2, done: 3 }
  const orderedCards = [...cards].sort((a, b) => statusRank[a.status] - statusRank[b.status])
  const usedColors = new Map(
    state.projects.filter((item) => item.id !== project.id).map((item) => [item.colorKey, item.name]),
  )

  const update = (patch: Partial<Pick<Project, 'name' | 'colorKey' | 'iconKey' | 'stickerKey'>>) => {
    dispatch({ type: 'updateProject', id: project.id, patch })
  }

  const addCard = (event: FormEvent) => {
    event.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    dispatch({
      type: 'addCard',
      card: {
        id: `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        projectId: project.id,
        title,
        status: 'in_pack',
      },
    })
    setNewTitle('')
  }

  const guardComposingEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) {
      event.preventDefault()
    }
  }

  const removeProject = () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    dispatch({ type: 'deleteProject', id: project.id })
    toast(`已删除卡包「${project.name}」`)
    onClose()
  }

  return (
    <Modal
      onClose={onClose}
      labelledBy={titleId}
      size="lg"
      top
      className="paper-sheet rounded-t-[10px] sm:rounded-[5px]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-ink/15 px-5 py-3.5 sm:px-6">
        <div>
          <p className="text-[10px] tracking-[0.3em] text-ink-3">CARD PACK SETTINGS</p>
          <h2 id={titleId} className="font-serif text-[20px] font-black leading-tight">
            卡包设置
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭卡包设置"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink/20 text-ink transition hover:border-seal hover:text-seal"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </header>

      <div className="thin-scrollbar overflow-y-auto px-5 py-5 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-[132px_1fr] sm:gap-7">
          <aside className="flex flex-col items-center gap-3 sm:items-start">
            <div className="h-[186px] w-[126px]">
              <div inert className="pointer-events-none origin-top-left scale-[1.12]">
                <Pack project={project} inPack={inPack.length} stamps={doneCount} />
              </div>
            </div>
            <p className="text-[11.5px] text-ink-2">
              余 <span className="font-bold text-ink tabular-nums">{inPack.length}</span> 张 · 已盖{' '}
              <span className="font-bold text-ink tabular-nums">{doneCount}</span> 枚
            </p>
            <button
              type="button"
              onClick={removeProject}
              className={cn(
                'w-full rounded-full border px-3 py-1.5 text-[12px] transition',
                confirmDelete
                  ? 'border-seal bg-seal text-paper'
                  : 'border-ink/25 text-ink-2 hover:border-seal hover:text-seal',
              )}
            >
              {confirmDelete ? '再点一次确认删除' : '删除这个卡包'}
            </button>
            {doneCount > 0 && (
              <p className="text-[11px] leading-relaxed text-ink-3">
                它已盖下 {doneCount} 枚印章，删除卡包会一并移除这些印章。
              </p>
            )}
          </aside>

          <div className="flex min-w-0 flex-col gap-5">
            <section>
              <label htmlFor={nameId} className="text-[11px] font-semibold tracking-[0.2em] text-ink-2">
                名称
              </label>
              <input
                id={nameId}
                data-autofocus
                value={project.name}
                maxLength={20}
                onChange={(event) => update({ name: event.target.value })}
                onBlur={(event) => {
                  if (!event.target.value.trim()) update({ name: '未命名卡包' })
                }}
                placeholder="例如：TOEFL 100"
                className="field mt-1.5 font-serif text-[15px] font-bold"
              />
            </section>

            <section>
              <SectionLabel hint="每个卡包一个专属主色">主色调</SectionLabel>
              <div className="mt-2 flex flex-wrap gap-2">
                {COLOR_KEYS.map((key) => {
                  const taken = usedColors.get(key)
                  const selected = project.colorKey === key
                  const blocked = Boolean(taken) && !selected
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={blocked}
                      aria-pressed={selected}
                      aria-label={
                        blocked ? `${INKS[key].label}，已被「${taken}」使用` : `${INKS[key].label}`
                      }
                      title={blocked ? `已被「${taken}」使用` : INKS[key].label}
                      onClick={() => update({ colorKey: key })}
                      className={cn(
                        'grid h-9 w-9 place-items-center rounded-full transition',
                        selected
                          ? 'ring-2 ring-ink ring-offset-2 ring-offset-paper'
                          : 'ring-1 ring-black/15 hover:scale-105',
                        blocked && 'cursor-not-allowed opacity-25 hover:scale-100',
                      )}
                      style={{ backgroundColor: INKS[key].color }}
                    >
                      {selected && <Check size={15} strokeWidth={3} aria-hidden="true" className="text-paper" />}
                    </button>
                  )
                })}
              </div>
            </section>

            <section>
              <SectionLabel hint="完成卡牌后盖下的印章图案">系统图标</SectionLabel>
              <div className="mt-2 grid grid-cols-5 gap-1.5 sm:grid-cols-7">
                {ICON_KEYS.map((key) => {
                  const selected = project.iconKey === key
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={selected}
                      aria-label={ICONS[key].label}
                      title={ICONS[key].label}
                      onClick={() => update({ iconKey: key })}
                      className={cn(
                        'grid aspect-square place-items-center rounded-full p-1.5 transition',
                        selected
                          ? 'bg-paper ring-2 ring-seal'
                          : 'bg-paper-2/50 ring-1 ring-ink/10 hover:bg-paper',
                      )}
                    >
                      <Stamp iconKey={key} ink={selected ? ink : '#7d7259'} stars={0} rotation={0} />
                    </button>
                  )
                })}
              </div>
            </section>

            <section>
              <SectionLabel hint="卡包封面的手绘贴纸">系统图片</SectionLabel>
              <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-5">
                <button
                  type="button"
                  aria-pressed={project.stickerKey === null}
                  onClick={() => update({ stickerKey: null })}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className={cn(
                      'grid aspect-square w-full place-items-center rounded-[4px] transition',
                      project.stickerKey === null
                        ? 'bg-paper ring-2 ring-seal'
                        : 'bg-paper-2/50 ring-1 ring-ink/15 hover:bg-paper',
                    )}
                  >
                    <span className="block h-3/5 w-3/5">
                      <Stamp iconKey={project.iconKey} ink={ink} stars={0} rotation={0} />
                    </span>
                  </span>
                  <span
                    className={cn(
                      'text-[10.5px]',
                      project.stickerKey === null ? 'font-semibold text-ink' : 'text-ink-2',
                    )}
                  >
                    不用贴纸
                  </span>
                </button>
                {STICKER_KEYS.map((key) => {
                  const selected = project.stickerKey === key
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => update({ stickerKey: key as StickerKey })}
                      className="flex flex-col items-center gap-1"
                    >
                      <img
                        src={STICKERS[key].src}
                        alt=""
                        draggable={false}
                        className={cn(
                          'aspect-square w-full rounded-[4px] object-cover transition',
                          selected
                            ? 'ring-2 ring-seal ring-offset-2 ring-offset-paper'
                            : 'ring-1 ring-ink/15 hover:opacity-90',
                        )}
                      />
                      <span className={cn('text-[10.5px]', selected ? 'font-semibold text-ink' : 'text-ink-2')}>
                        {STICKERS[key].label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>

            <section>
              <SectionLabel hint={`${inPack.length} 张在盒中 · 共 ${cards.length} 张`}>
                卡包里的卡牌
              </SectionLabel>
              <ul className="thin-scrollbar mt-2 flex max-h-[220px] flex-col divide-y divide-ink/10 overflow-y-auto rounded-[4px] border border-ink/15 bg-white/35">
                {cards.length === 0 && (
                  <li className="px-3 py-4 text-center text-[12.5px] text-ink-2">
                    这个卡包还是空的，在下面写第一张行动卡。
                  </li>
                )}
                {orderedCards.map((card) => (
                  <li key={card.id} className="flex items-center gap-2 px-2.5 py-1.5">
                    {card.status !== 'done' ? (
                      <input
                        value={card.title}
                        aria-label="卡牌标题"
                        onChange={(event) =>
                          dispatch({ type: 'renameCard', id: card.id, title: event.target.value })
                        }
                        className="min-w-0 flex-1 rounded-[3px] bg-transparent px-1 py-1 text-[13px] text-ink outline-none transition focus:bg-white/80"
                      />
                    ) : (
                      <span className="min-w-0 flex-1 truncate px-1 py-1 text-[13px] text-ink-2">
                        {card.title}
                      </span>
                    )}
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-[10.5px]',
                        STATUS_STYLE[card.status],
                      )}
                    >
                      {STATUS_LABEL[card.status]}
                    </span>
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'deleteCard', id: card.id })}
                      aria-label={`删除卡牌「${card.title}」`}
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-ink-3 transition hover:bg-seal/15 hover:text-seal"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
              {doneCount > 0 && (
                <p className="mt-1.5 text-[11px] text-ink-3">删除已盖章的卡牌，会同时移除那一天对应的印章。</p>
              )}
              <form onSubmit={addCard} className="mt-2.5 flex gap-2">
                <input
                  value={newTitle}
                  onChange={(event) => setNewTitle(event.target.value)}
                  onKeyDown={guardComposingEnter}
                  maxLength={60}
                  placeholder="加一张行动卡，例如「读完第三章」"
                  aria-label="新卡牌标题"
                  className="field min-w-0 flex-1"
                />
                <button
                  type="submit"
                  className="flex shrink-0 items-center gap-1 rounded-[4px] bg-ink px-3.5 py-2 text-[13px] font-semibold text-paper transition hover:bg-seal"
                >
                  <Plus size={15} aria-hidden="true" />
                  加入卡包
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-ink/15 px-5 py-3 sm:px-6">
        <p className="text-[11.5px] text-ink-3">更改会立即保存在这台设备上</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-ink px-5 py-2 text-[13px] font-semibold text-paper transition hover:bg-seal"
        >
          完成
        </button>
      </footer>
    </Modal>
  )
}
