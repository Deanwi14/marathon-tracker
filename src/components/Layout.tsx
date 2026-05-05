import { type ReactNode } from 'react'
import { BottomNav } from './BottomNav'

interface Props {
  children: ReactNode
}

export function Layout({ children }: Props) {
  return (
    <div className="flex flex-col min-h-dvh" style={{ background: 'var(--color-base)' }}>
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
