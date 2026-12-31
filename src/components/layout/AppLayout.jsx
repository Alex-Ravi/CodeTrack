import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../Sidebar'
import Topbar from '../Topbar'
import QuickSearchModal from '../common/QuickSearchModal'
import ToastContainer from '../common/Toast'

export default function AppLayout() {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  // Keep the Dashboard (/) locked to a single non-scrollable screen on desktop
  const isDashboard = pathname === '/'

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div
      className={`flex bg-slate-950 text-slate-100 ${
        isDashboard ? 'min-h-screen lg:h-screen lg:overflow-hidden' : 'min-h-screen'
      }`}
    >
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div
        className={`flex-1 min-w-0 flex flex-col ${
          isDashboard ? 'lg:h-screen lg:overflow-hidden' : ''
        }`}
      >
        <Topbar
          onOpenMenu={() => setMobileOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          compact={isDashboard}
        />

        <main
          className={`flex-1 w-full max-w-[1440px] mx-auto ${
            isDashboard
              ? 'px-4 py-2 sm:px-6 sm:py-3 lg:min-h-0 lg:overflow-hidden flex flex-col'
              : 'px-4 py-5 sm:px-6 sm:py-6'
          }`}
        >
          <Outlet />
        </main>
      </div>

      <QuickSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ToastContainer />
    </div>
  )
}
