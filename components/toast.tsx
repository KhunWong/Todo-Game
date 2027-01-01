'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

interface ToastOptions {
  duration?: number
  actionLabel?: string
  onAction?: () => void
}

interface ToastItem {
  id: number
  message: string
  actionLabel?: string
  onAction?: () => void
}

interface ToastApi {
  toast: (message: string, options?: ToastOptions) => void
}

const ToastContext = createContext<ToastApi | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const seq = useRef(0)

  const dismiss = useCallback((id: number) => {
    setItems((list) => list.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    (message: string, options?: ToastOptions) => {
      seq.current += 1
      const id = seq.current
      setItems((list) => [...list.slice(-2), { id, message, actionLabel: options?.actionLabel, onAction: options?.onAction }])
      window.setTimeout(() => dismiss(id), options?.duration ?? 3200)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 top-[64px] z-[95] flex flex-col items-center gap-2 px-4"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="toast pointer-events-auto flex max-w-[min(92vw,420px)] items-center gap-3 rounded-full border border-brass/40 bg-[#131c17] px-4 py-2 text-[13px] text-paper shadow-[0_14px_28px_-12px_rgba(0,0,0,.8)]"
          >
            <span>{item.message}</span>
            {item.actionLabel && (
              <button
                type="button"
                onClick={() => {
                  item.onAction?.()
                  dismiss(item.id)
                }}
                className="shrink-0 rounded-full border border-brass/50 px-2.5 py-0.5 text-[12px] font-semibold text-brass transition hover:bg-brass/15"
              >
                {item.actionLabel}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
