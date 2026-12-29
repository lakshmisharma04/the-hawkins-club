import type { DashboardSection } from '../types'

const links: { id: DashboardSection; label: string; hint: string }[] = [
  { id: 'home', label: 'Home', hint: 'Night feed' },
  { id: 'search', label: 'Search', hint: 'Discovery board' },
  { id: 'create', label: 'Create', hint: 'Share a signal' },
  { id: 'profile', label: 'Profile', hint: 'Student identity' },
]

type SidebarProps = {
  section: DashboardSection
  onSection: (section: DashboardSection) => void
  onLeave: () => void
}

const icons: Record<DashboardSection, string> = {
  home: '01',
  search: '02',
  create: '03',
  profile: '04',
}

export function Sidebar({ section, onSection, onLeave }: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Primary navigation">
      <div className="sidebar-brand">
        <p className="brand-mark" aria-hidden="true">H</p>
        <div>
          <p className="sidebar-title">Hawkins Club</p>
          <p className="sidebar-kicker">Private campus net</p>
        </div>
      </div>
      <nav aria-label="Main">
        {links.map((link) => (
          <button
            key={link.id}
            type="button"
            className={section === link.id ? 'nav-link active' : 'nav-link'}
            aria-label={link.label}
            aria-current={section === link.id ? 'page' : undefined}
            onClick={() => onSection(link.id)}
          >
            <span className="nav-number" aria-hidden="true">{icons[link.id]}</span>
            <span className="nav-copy">
              <span>{link.label}</span>
              <small>{link.hint}</small>
            </span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <p className="sidebar-status"><span aria-hidden="true" /> Signal steady · Preview</p>
        <button type="button" className="leave-button" onClick={onLeave}>
          Exit preview
        </button>
      </div>
    </aside>
  )
}
