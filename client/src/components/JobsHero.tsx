import { useState } from 'react';
import { ArrowRight, Play, Star, Users } from 'lucide-react';
import '../styles/jobsboard.css';

interface Props {
  isClient: boolean;
  onPrimary: () => void;
  onHowItWorks: () => void;
}

export default function JobsHero({ isClient, onPrimary, onHowItWorks }: Props) {
  // Drop a transparent PNG at client/public/hero-laptop.png to replace the SVG laptop below.
  const [imageOk, setImageOk] = useState(true);

  return (
    <section className="jb-hero">
      <svg className="jb-hero-city" viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 120V80h30V60h24v30h20V40h30v50h26V70h22v20h30V50h28v40h24V75h20v15h34V45h26v45h30V65h24v25h28V55h30v35h24V80h26v10h30V60h28v30h24V85h30v35z" />
      </svg>

      <div className="jb-hero-inner">
        <div className="jb-hero-copy">
          <div className="jb-hero-pill">
            Find Your Next Opportunity <Star size={13} fill="currentColor" aria-hidden="true" />
          </div>
          <h1 className="jb-hero-title">
            Freelance Projects<br />
            for <span>Fresh Talent</span>
          </h1>
          <p className="jb-hero-sub">
            Build. Earn. Grow. — Your first step towards an amazing career.
          </p>
          <div className="jb-hero-actions">
            <button type="button" className="jb-hero-btn" onClick={onPrimary}>
              {isClient ? 'Post a Job' : 'Explore Jobs'} <ArrowRight size={16} aria-hidden="true" />
            </button>
                <button type="button" className="jb-hero-link" onClick={onHowItWorks} aria-label="How it works">
  <span className="jb-hero-play"><Play size={12} fill="currentColor" aria-hidden="true" /></span>
  <span className="jb-hero-link-label">How It Works</span>
</button>
          </div>
        </div>

        <div className="jb-hero-visual" aria-hidden="true">
          <div className="jb-hero-quote">
            - Your skills<br />deserve their<br />first chance.
          </div>

          {imageOk ? (
            <img
              className="jb-laptop"
              src="/hero-laptop.png"
              alt=""
              onError={() => setImageOk(false)}
            />
          ) : (
            <svg className="jb-laptop" viewBox="0 0 520 330" fill="none">
              <defs>
                <linearGradient id="jbScreen" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#1e1b6e" />
                  <stop offset="1" stopColor="#4338ca" />
                </linearGradient>
                <linearGradient id="jbLid" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#2b2f6b" />
                  <stop offset="1" stopColor="#12153d" />
                </linearGradient>
                <linearGradient id="jbPlane" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#e0e7ff" />
                  <stop offset="1" stopColor="#60a5fa" />
                </linearGradient>
                <linearGradient id="jbOrbit" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#60a5fa" stopOpacity="0" />
                  <stop offset="0.5" stopColor="#818cf8" />
                  <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="jbGlow">
                  <stop offset="0" stopColor="#6366f1" stopOpacity="0.6" />
                  <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
                </radialGradient>
              </defs>

              <ellipse cx="260" cy="165" rx="250" ry="140" fill="url(#jbGlow)" />
              <ellipse cx="260" cy="205" rx="235" ry="60" transform="rotate(-10 260 205)" stroke="url(#jbOrbit)" strokeWidth="3" />

              <g transform="rotate(-6 260 150)">
                <rect x="118" y="24" width="284" height="184" rx="16" fill="url(#jbLid)" stroke="#6366f1" strokeOpacity="0.5" />
                <rect x="130" y="36" width="260" height="160" rx="9" fill="url(#jbScreen)" />
                <g transform="translate(212 72)">
                  <path d="M0 52 L98 6 L66 96 L48 66 Z" fill="url(#jbPlane)" />
                  <path d="M48 66 L98 6 L26 56 Z" fill="#c7d2fe" opacity="0.8" />
                </g>
                <path d="M70 208 L450 208 L486 240 L34 240 Z" fill="#1a1d52" stroke="#6366f1" strokeOpacity="0.4" />
                <rect x="215" y="215" width="90" height="8" rx="4" fill="#2e3380" />
              </g>

              <circle cx="470" cy="60" r="3" fill="#fff" opacity="0.8" />
              <circle cx="60" cy="120" r="2" fill="#fff" opacity="0.6" />
              <circle cx="430" cy="290" r="2.5" fill="#a5b4fc" opacity="0.8" />
            </svg>
          )}

          <div className="jb-float-card jb-float-a">
            <span className="jb-float-icon"><Users size={18} /></span>
            <span>Jobs Matched<br />to Your Tier</span>
          </div>
          <div className="jb-float-card jb-float-b">
            <span className="jb-float-icon jb-float-star"><Star size={18} fill="currentColor" /></span>
            <span>Build Your<br />Portfolio</span>
          </div>
        </div>
      </div>
    </section>
  );
}