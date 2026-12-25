import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, X } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import '../styles/topbar.css';

const DISMISS_KEY = 'freshfly_beta_banner_dismissed';

export default function TopBar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [noticeVisible, setNoticeVisible] = useState(() => {
    try { return sessionStorage.getItem(DISMISS_KEY) !== '1'; } catch { return true; }
  });

  useEffect(() => {
  if (!user?.id) return;
  let cancelled = false;

  const load = () => {
    api.get('/notifications')
      .then(res => {
        if (!cancelled) setUnread((res.data as { unreadCount: number }).unreadCount || 0);
      })
      .catch(() => { /* the bell just stays quiet */ });
  };

  load();
  window.addEventListener('freshfly:notifications-changed', load);
  return () => {
    cancelled = true;
    window.removeEventListener('freshfly:notifications-changed', load);
  };
}, [user?.id, location.pathname]);

  const dismiss = () => {
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch { /* ignore */ }
    setNoticeVisible(false);
  };

  return (
    <header className="topbar">
      <Link to="/profile" className="topbar-brand" aria-label="FreshFly home">
        <svg width="26" height="26" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <path d="M4 22 L36 6 L26 36 L19 25 Z" fill="var(--primary)" />
          <path d="M19 25 L36 6 L11 21 Z" fill="var(--secondary)" opacity="0.85" />
        </svg>
        <span>FreshFly ✦</span>
      </Link>

      <div className="topbar-notice">
        {noticeVisible && (
          <>
            <span className="topbar-tag">FREE BETA</span>
            <span className="topbar-text">
              FreshFly doesn't hold or process money. Agree payment terms directly with the other
              person, at your own risk.
            </span>
            <span className="topbar-links">
              <Link to="/terms">Terms</Link> · <Link to="/privacy">Privacy</Link>
            </span>
            <button type="button" className="topbar-dismiss" onClick={dismiss} aria-label="Dismiss notice">
              <X size={14} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="topbar-bell"
          onClick={() => navigate('/notifications')}
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        >
          <Bell size={19} aria-hidden="true" />
          {unread > 0 && <span className="topbar-dot" />}
        </button>
        <button
          type="button"
          className="topbar-avatar"
          onClick={() => navigate('/settings')}
          aria-label="Account settings"
        >
          {user?.name?.charAt(0).toUpperCase()}
        </button>
      </div>
    </header>
  );
}