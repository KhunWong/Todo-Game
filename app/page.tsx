import { AppShell } from '@/components/app-shell'
import { DragProvider } from '@/components/drag-context'
import { ToastProvider } from '@/components/toast'
import { DeskProvider } from '@/lib/store'

export default function Page() {
  return (
    <DeskProvider>
      <ToastProvider>
        <DragProvider>
          <AppShell />
        </DragProvider>
      </ToastProvider>
    </DeskProvider>
  )
}
