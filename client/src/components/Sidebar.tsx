import { NavLink, Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useTheme } from '../store/ThemeContext';
import type { Theme } from '../store/ThemeContext';
import { getNavItems, themeColors } from '../config/navConfig';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const { items } = getNavItems(user?.role as string | undefined);

  return (
    <aside className="shared-sidebar" aria-label="Main navigation">
      <NavLink to={items[0].path} className="shared-sidebar-logo">
        FreshFly ✦
      </NavLink>

      <nav className="shared-sidebar-nav">
        {items.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) => `shared-sidebar-item${isActive ? ' active' : ''}`}
            >
              <Icon size={18} strokeWidth={2} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="shared-sidebar-bottom">
        <div>
          <div className="shared-theme-label">Theme</div>
          <div className="shared-theme-dots">
            {Object.entries(themeColors).map(([t, color]) => (
              <button
                key={t}
                type="button"
                title={t.charAt(0).toUpperCase() + t.slice(1)}
                aria-label={`${t} theme`}
                aria-pressed={theme === t}
                onClick={() => setTheme(t as Theme)}
                className="shared-theme-dot"
                style={{
                  background: color,
                  border: theme === t ? '2px solid var(--text-primary)' : '2px solid transparent',
                  transform: theme === t ? 'scale(1.25)' : 'scale(1)',
                  boxShadow: theme === t ? '0 0 0 2px var(--bg)' : 'none',
                }}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          className="shared-logout-btn"
          onClick={() => { logout(); navigate('/'); }}
        >
          <LogOut size={15} aria-hidden="true" />
          Log out
        </button>

        <div className="shared-legal-links">
          <Link to="/terms">Terms</Link>
          <span>·</span>
          <Link to="/privacy">Privacy</Link>
        </div>
      </div>
    </aside>
  );
}