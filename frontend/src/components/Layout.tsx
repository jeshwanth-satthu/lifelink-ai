import type { ReactNode } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

export default function Layout({ children, fullBleed = false }: { children: ReactNode; fullBleed?: boolean }) {
  return (
    <div className="text-on-background font-body-base antialiased h-screen flex">
      <Sidebar />
      <div className="flex-1 flex flex-col h-full ml-0 md:ml-64 relative">
        <TopBar />
        <main
          className={
            fullBleed
              ? 'flex-1 relative overflow-hidden bg-surface-container-lowest'
              : 'flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-surface-container-lowest'
          }
        >
          {children}
        </main>
      </div>
    </div>
  )
}