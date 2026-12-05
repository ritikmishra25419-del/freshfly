import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { Ellipsis, LogOut, X } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useTheme } from '../store/ThemeContext';
import type { Theme } from '../store/ThemeContext';
import { getNavItems, themeColors } from '../config/navConfig';
import '../styles/mobilenav.css';

export default function MobileNav() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  const { mobile, overflow } = getNavItems(user?.role as string | undefined);
  const overflowActive = overflow.some(i => location.pathname.startsWith(i.path));

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  return (
    <>
      <nav className="mobile-nav" aria-label="Primary">
        {mobile.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) => `mobile-nav-item${isActive ? ' active' : ''}`}
            >
              <Icon size={22} strokeWidth={2} aria-hidden="true" />
              <span className="mobile-nav-label">{item.mobileLabel ?? item.label}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          className={`mobile-nav-item${overflowActive ? ' active' : ''}`}
          onClick={() => setMoreOpen(true)}
          aria-haspopup="dialog"
        >
          <Ellipsis size={22} strokeWidth={2} aria-hidden="true" />
          <span className="mobile-nav-label">More</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="mobile-more-overlay" onClick={() => setMoreOpen(false)}>
          <div
            className="mobile-more-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="More"
            onClick={e => e.stopPropagation()}
          >
            <div className="mobile-more-head">
              <div className="mobile-more-title">More</div>
              <button
                type="button"
                className="mobile-more-close"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="mobile-more-grid">
              {overflow.map(item => {
                const Icon = item.icon;
                const active = location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`mobile-more-item${active ? ' active' : ''}`}
                  >
                    <Icon size={22} aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mobile-more-section-label">Theme</div>
            <div className="mobile-more-themes">
              {Object.entries(themeColors).map(([t, color]) => (
                <button
                  key={t}
                  type="button"
                  aria-label={`${t} theme`}
                  aria-pressed={theme === t}
                  className="mobile-more-theme"
                  onClick={() => setTheme(t as Theme)}
                  style={{
                    background: color,
                    border: theme === t ? '3px solid var(--text-primary)' : '3px solid transparent',
                  }}
                />
              ))}
            </div>

            <div className="mobile-more-footer">
              <div className="mobile-more-legal">
                <Link to="/terms">Terms</Link> · <Link to="/privacy">Privacy</Link>
              </div>
              <button
                type="button"
                className="mobile-more-logout"
                onClick={() => { logout(); navigate('/'); }}
              >
                <LogOut size={16} aria-hidden="true" />
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}