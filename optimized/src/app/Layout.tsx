import { FailureControl } from '../features/knowledge-base'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { ChevronRight, Database, FlaskConical, LayoutDashboard, Library, PanelLeft, X } from 'lucide-react'
import { RouteBoundary } from './RouteBoundary'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/knowledge-base', label: 'Knowledge Base', Icon: Library },
  { to: '/experiments', label: 'Experiments', Icon: FlaskConical },
]

const mobileWidth = '(width < 48rem)'

export function Layout() {
  const [toggled, setToggled] = useState(false)
  const [mobile, setMobile] = useState(() => window.matchMedia(mobileWidth).matches)
  const closeButton = useRef<HTMLButtonElement>(null)
  const toggleButton = useRef<HTMLButtonElement>(null)
  const drawerOpen = mobile && toggled

  useEffect(() => {
    const query = window.matchMedia(mobileWidth)
    function resetSidebar() {
      setMobile(query.matches)
      setToggled(false)
    }
    query.addEventListener('change', resetSidebar)
    return () => query.removeEventListener('change', resetSidebar)
  }, [])

  useEffect(() => {
    if (!drawerOpen) return
    const trigger = toggleButton.current
    closeButton.current?.focus()
    return () => trigger?.focus({ preventScroll: true })
  }, [drawerOpen])

  const { pathname } = useLocation()
  const current = navigation.find(item => item.to === pathname)
  return (
    <div className={toggled ? 'shell toggled' : 'shell'} onKeyDown={event => {
      if (event.key === 'Escape' && toggled) setToggled(false)
    }}>
      {drawerOpen && <button tabIndex={-1} className="scrim md:hidden" aria-label="Close menu" onClick={() => setToggled(false)} />}
      <aside id="navigation">
        <div className="brand">
          <img src="/mark.svg" width="31" height="31" alt="" />
          RAG Laboratory
          <button ref={closeButton} className="ml-auto md:hidden" aria-label="Close sidebar" onClick={() => setToggled(false)}><X size={18} /></button>
        </div>
        <nav aria-label="Workspace">
          <h2>Workspace</h2>
          {navigation.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} onClick={() => setToggled(false)}>
              <Icon size={19} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="demo panel">
          <div className="flex items-center gap-2 font-medium">
            <Database size={16} className="text-accent" /> Demo mode
          </div>
          <p className="mt-2 text-[13px] text-muted">PostgreSQL 17.5 docs</p>
          {pathname === '/knowledge-base' && <FailureControl onSimulate={() => setToggled(false)} />}
        </div>
      </aside>
      <div inert={drawerOpen} className="min-w-0 flex-1">
        <header>
          <button ref={toggleButton} aria-expanded={mobile ? toggled : !toggled}
            className="icon-button" aria-label="Toggle sidebar" aria-controls="navigation"
            onClick={() => setToggled(!toggled)}><PanelLeft /></button>
          <span className="mx-2 h-4 w-px bg-line" />
          <span className="hidden sm:block">Workspace</span>
          <ChevronRight size={15} className="hidden sm:block" />
          <span className="text-primary">{current?.label}</span>
          <span className="ml-auto flex items-center gap-2 text-xs">
            <span className="status-light" /> Mock API
          </span>
        </header>
        <main>
          <RouteBoundary key={pathname} title={current?.label ?? 'Workspace'}>
            <Outlet />
          </RouteBoundary>
        </main>
      </div>
    </div>
  )
}
