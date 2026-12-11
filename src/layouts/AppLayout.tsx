import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import TopNav from '../components/layout/TopNav'
import Footer from '../components/layout/Footer'
import ToastStack from '../components/ToastStack'
import BackToTop from '../components/BackToTop'
import ShortcutsModal from '../components/ShortcutsModal'
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts.ts'
import { useApp } from '../hooks/useApp.ts'

export default function AppLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { toggleTheme } = useApp()
  const [shortcutsOpen, setShortcutsOpen] = useState(false)

  useKeyboardShortcuts({
    onToggleTheme: toggleTheme,
    onToggleShortcuts: () => setShortcutsOpen((open) => !open),
    onNavigate: navigate,
  })

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:text-ink focus:shadow-lg"
      >
        Skip to content
      </a>
      <TopNav />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
      <ToastStack />
      {shortcutsOpen && <ShortcutsModal onClose={() => setShortcutsOpen(false)} />}
    </div>
  )
}