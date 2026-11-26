import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/betabanner.css';

const KEY = 'freshfly_beta_banner_dismissed';

export default function BetaBanner() {
  const [visible, setVisible] = useState(() => {
    try { return sessionStorage.getItem(KEY) !== '1'; } catch { return true; }
  });

  if (!visible) return null;

  const dismiss = () => {
    try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    setVisible(false);
  };

  return (
    <div className="beta-banner" role="status">
      <div className="beta-banner-text">
        <span className="beta-banner-tag">FREE BETA</span>
        FreshFly doesn't hold or process money. Agree payment terms directly with the other
        person, at your own risk.{' '}
        <Link to="/terms">Terms</Link> · <Link to="/privacy">Privacy</Link>
      </div>
      <button className="beta-banner-close" onClick={dismiss} aria-label="Dismiss notice">
        ✕
      </button>
    </div>
  );
}