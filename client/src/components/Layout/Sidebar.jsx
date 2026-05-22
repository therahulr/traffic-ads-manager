import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/',          icon: '⚡', label: 'Live Dashboard' },
  { to: '/analytics', icon: '📊', label: 'Analytics' },
  { to: '/ads',       icon: '📣', label: 'Ads Performance' },
  { to: '/logs',      icon: '📋', label: 'System Logs' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">📡</div>
        <span>Traffic &amp; Ads</span>
      </div>

      <nav className="sidebar-nav">
        <span className="sidebar-nav-section">Main</span>
        {NAV_ITEMS.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="sidebar-link-icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">Traffic &amp; Ads Manager v1.0</div>
    </aside>
  );
}
