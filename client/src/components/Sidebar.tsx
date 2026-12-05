import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, LogOut, Rocket, X } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useTheme } from '../store/ThemeContext';
import type { Theme } from '../store/ThemeContext';
import { getNavItems, themeColors } from '../config/navConfig';
import { useSidebarData } from '../hooks/useSidebarData';

const TIER_REQUIREMENTS: Record<number, string[]> = {
  1: [
    'Complete at least 3 jobs',
    'Keep an average mentor rating of 4.0 or higher',
    'Receive at least 1 mentor review',
  ],
  2: [
    'Complete at least 8 jobs',
    'Keep an average mentor rating of 4.5 or higher',
    'Receive at least 3 mentor reviews',
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const role = user?.role as string | undefined;
  const { items } = getNavItems(role);
  const { tier, jobCount } = useSidebarData(user?.id, role);
  const [benefitsOpen, setBenefitsOpen] = useState(false);

  const showUpgrade = role === 'FRESHER' && tier !== null && tier >= 1 && tier < 3;
  const roleLabel = role ? role.charAt(0) + role.slice(1).toLowerCase() : '';

  return (
    <aside className="shared-sidebar" aria-label="Main navigation">
      <NavLink to={items[0].path} className="shared-brand">
        <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M4 22 L36 6 L26 36 L19 25 Z" fill="var(--primary)" />
          <path d="M19 25 L36 6 L11 21 Z" fill="var(--secondary)" opacity="0.85" />
        </svg>
        <span className="shared-brand-text">
          <span className="shared-brand-name">FreshFly ✦</span>
          <span className="shared-brand-tag">Launch Your Career</span>
        </span>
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
              {item.path === '/jobs' && jobCount !== null && jobCount > 0 && (
                <span className="shared-nav-badge" aria-label={`${jobCount} open jobs`}>
                  {jobCount}
                </span>
              )}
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
                title={t === 'ocean' ? 'Light' : 'Dark'}
                aria-label={t === 'ocean' ? 'Light theme' : 'Dark theme'}
                aria-pressed={theme === t}
                onClick={() => setTheme(t as Theme)}
                className="shared-theme-dot"
                style={{
                  background: color,
                  border: theme === t ? '2px solid var(--text-primary)' : '2px solid var(--border)',
                  transform: theme === t ? 'scale(1.2)' : 'scale(1)',
                }}
              />
            ))}
          </div>
        </div>

        {showUpgrade && tier !== null && (
          <div className="shared-upgrade">
            <Rocket size={26} aria-hidden="true" />
            <div className="shared-upgrade-title">Upgrade to Tier {tier + 1}</div>
            <div className="shared-upgrade-sub">Unlock more projects and grow faster!</div>
            <button type="button" className="shared-upgrade-btn" onClick={() => setBenefitsOpen(true)}>
              View Benefits <ChevronRight size={14} aria-hidden="true" />
            </button>
          </div>
        )}

        <NavLink to="/settings" className="shared-user">
          <span className="shared-user-avatar">{user?.name?.charAt(0).toUpperCase()}</span>
          <span className="shared-user-info">
            <span className="shared-user-name">{user?.name}</span>
            <span className="shared-user-role">{roleLabel}</span>
          </span>
          <ChevronRight size={16} aria-hidden="true" />
        </NavLink>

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

      {benefitsOpen && tier !== null && (
        <div className="shared-modal-overlay" onClick={() => setBenefitsOpen(false)}>
          <div
            className="shared-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Reach Tier ${tier + 1}`}
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className="shared-modal-close"
              onClick={() => setBenefitsOpen(false)}
              aria-label="Close"
            >
              <X size={16} aria-hidden="true" />
            </button>
            <div className="shared-modal-title">Reach Tier {tier + 1}</div>
            <p className="shared-modal-sub">
              Higher tiers open up more jobs. To move up from Tier {tier}:
            </p>
            <ul className="shared-modal-list">
              {(TIER_REQUIREMENTS[tier] ?? []).map(req => <li key={req}>{req}</li>)}
            </ul>
            <p className="shared-modal-note">
              Tiers update automatically after a mentor reviews your completed work.
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}