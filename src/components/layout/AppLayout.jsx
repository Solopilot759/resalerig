import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowLeftRight, Calculator, Columns2, Database, History, Info, LayoutDashboard, Menu, X } from 'lucide-react'
import Logo from '../ui/Logo'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/estimate', label: 'Estimate Laptop', icon: Calculator },
  { to: '/history', label: 'Estimate History', icon: History },
  { to: '/compare', label: 'Compare Laptops', icon: Columns2 },
  { to: '/converter', label: 'Price Converter', icon: ArrowLeftRight },
  { to: '/market', label: 'Market Data', icon: Database },
  { to: '/about', label: 'About ResaleRig', icon: Info },
]

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.classList.add('nav-open')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('nav-open')
    }
  }, [open])

  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="topbar">
        <Link to="/" aria-label="ResaleRig dashboard"><Logo /></Link>
        <button type="button" className="icon-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="sidebar" aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside id="sidebar" className={`sidebar${open ? ' is-open' : ''}`}>
        <Link to="/" className="sidebar-brand" aria-label="ResaleRig dashboard"><Logo /></Link>
        <nav aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="nav-link" onClick={() => setOpen(false)}>
              <Icon size={18} strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </nav>
        <p className="sidebar-note">Prices are illustrative estimates. Your records stay in this browser.</p>
      </aside>
      <main id="main" className="content">
        <Outlet />
      </main>
    </div>
  )
}
