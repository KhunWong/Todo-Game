'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createSeed } from './seed'
import type { DeskState, Project, Stars, TaskCard } from './types'

const STORAGE_KEY = 'yintai.desk.v1'

export type DeskAction =
  | { type: 'addProject'; project: Project }
  | {
      type: 'updateProject'
      id: string
      patch: Partial<Pick<Project, 'name' | 'colorKey' | 'iconKey' | 'stickerKey'>>
    }
  | { type: 'deleteProject'; id: string }
  | { type: 'addCard'; card: TaskCard }
  | { type: 'deleteCard'; id: string }
  | { type: 'renameCard'; id: string; title: string }
  | { type: 'draw'; id: string }
  | { type: 'schedule'; id: string; date: string }
  | { type: 'toPool'; ids: string[] }
  | { type: 'complete'; id: string; stars: Stars; date: string }
  | { type: 'restore'; id: string; date: string }
  | { type: 'settle'; today: string }
  | { type: 'setCapacity'; value: number }
  | { type: 'resetAll' }

function mapCard(state: DeskState, id: string, patch: Partial<TaskCard> | ((card: TaskCard) => Partial<TaskCard>)): DeskState {
  return {
    ...state,
    cards: state.cards.map((card) =>
      card.id === id ? { ...card, ...(typeof patch === 'function' ? patch(card) : patch) } : card,
    ),
  }
}

export function deskReducer(state: DeskState, action: DeskAction): DeskState {
  switch (action.type) {
    case 'addProject':
      return { ...state, projects: [...state.projects, action.project] }
    case 'updateProject':
      return {
        ...state,
        projects: state.projects.map((p) => (p.id === action.id ? { ...p, ...action.patch } : p)),
      }
    case 'deleteProject':
      return {
        ...state,
        projects: state.projects.filter((p) => p.id !== action.id),
        cards: state.cards.filter((c) => c.projectId !== action.id),
      }
    case 'addCard':
      return { ...state, cards: [...state.cards, action.card] }
    case 'deleteCard':
      return { ...state, cards: state.cards.filter((c) => c.id !== action.id) }
    case 'renameCard':
      return mapCard(state, action.id, { title: action.title })
    case 'draw':
      return mapCard(state, action.id, { status: 'in_pool' })
    case 'schedule':
      return mapCard(state, action.id, {
        status: 'scheduled',
        date: action.date,
        stars: undefined,
        completedAt: undefined,
      })
    case 'toPool':
      return {
        ...state,
        cards: state.cards.map((c) =>
          action.ids.includes(c.id)
            ? { ...c, status: 'in_pool', date: undefined, stars: undefined, completedAt: undefined }
            : c,
        ),
      }
    case 'complete':
      return mapCard(state, action.id, {
        status: 'done',
        date: action.date,
        stars: action.stars,
        completedAt: Date.now(),
      })
    case 'restore':
      return mapCard(state, action.id, {
        status: 'scheduled',
        date: action.date,
        stars: undefined,
        completedAt: undefined,
      })
    case 'settle': {
      let changed = false
      const cards = state.cards.map((c) => {
        if (c.status === 'scheduled' && c.date && c.date <= action.today) {
          changed = true
          return { ...c, status: 'in_pool' as const, date: undefined }
        }
        return c
      })
      return changed ? { ...state, cards } : state
    }
    case 'setCapacity':
      return { ...state, capacity: Math.max(3, Math.min(5, action.value)) }
    case 'resetAll':
      return createSeed(new Date())
    default:
      return state
  }
}

function loadState(): DeskState {
  if (typeof window === 'undefined') return createSeed()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DeskState
      if (
        parsed &&
        parsed.version === 1 &&
        Array.isArray(parsed.projects) &&
        Array.isArray(parsed.cards) &&
        typeof parsed.capacity === 'number'
      ) {
        return parsed
      }
    }
  } catch {
    // corrupted or blocked storage — fall back to the demo desk
  }
  return createSeed()
}

interface DeskContextValue {
  state: DeskState
  dispatch: (action: DeskAction) => void
}

const DeskContext = createContext<DeskContextValue | null>(null)

export function DeskProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DeskState | null>(null)

  useEffect(() => {
    setState(loadState())
  }, [])

  useEffect(() => {
    if (!state) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage full or disabled — the session still works in memory
    }
  }, [state])

  const dispatch = useCallback((action: DeskAction) => {
    setState((prev) => (prev ? deskReducer(prev, action) : prev))
  }, [])

  const value = useMemo(() => (state ? { state, dispatch } : null), [state, dispatch])

  if (!value) {
    return (
      <div className="app-bg flex h-dvh items-center justify-center">
        <p className="font-serif text-sm tracking-[0.4em] text-paper/60">正在铺开牌桌…</p>
      </div>
    )
  }

  return <DeskContext.Provider value={value}>{children}</DeskContext.Provider>
}

export function useDesk(): DeskContextValue {
  const ctx = useContext(DeskContext)
  if (!ctx) throw new Error('useDesk must be used inside DeskProvider')
  return ctx
}
