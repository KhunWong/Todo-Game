'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'

const stack: symbol[] = []

const SIZES = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
} as const

interface ModalProps {
  onClose: () => void
  labelledBy: string
  size?: keyof typeof SIZES
  top?: boolean
  className?: string
  children: ReactNode
}

export function Modal({ onClose, labelledBy, size = 'md', top, className, children }: ModalProps) {
  const [mounted, setMounted] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const id = Symbol('modal')
    stack.push(id)
    const previous = document.activeElement as HTMLElement | null
    const bodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const panel = panelRef.current
    const initial = panel?.querySelector<HTMLElement>('[data-autofocus]') ?? panel
    initial?.focus({ preventScroll: true })

    const onKeyDown = (event: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const nodes = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement)
      if (nodes.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      const index = stack.indexOf(id)
      if (index >= 0) stack.splice(index, 1)
      if (stack.length === 0) document.body.style.overflow = bodyOverflow
      previous?.focus?.({ preventScroll: true })
    }
  }, [])

  if (!mounted) return null

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-[60] flex justify-center p-0 sm:p-6',
        top ? 'items-start' : 'items-end sm:items-center',
      )}
    >
      <button
        type="button"
        aria-label="关闭弹窗"
        tabIndex={-1}
        onClick={() => closeRef.current()}
        className="modal-backdrop cursor-default"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={cn(
          'modal-panel relative z-10 flex max-h-[92dvh] w-full flex-col self-center overflow-hidden outline-none sm:self-auto',
          top && 'sm:mt-6',
          SIZES[size],
          className,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
