import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookOpen, Briefcase, Check, CircleCheck, Crown, Flame, Lock, MapPin,
  Play, Star, Target, X,
} from 'lucide-react';
import api from '../services/api';
import JobThumb from './JobThumb';
import { Button, EmptyState, Skeleton } from './ui';
import '../styles/fresherdashboard.css';

interface Summary {
  profile: { name: string; tier: number };
  stats: {
    applications: number;
    applicationsThisWeek: number;
    completed: number;
    completedThisWeek: number;
    avgRating: number | null;
    reviewCount: number;
    tier: number;
  };
  completion: {
    percent: number;
    done: number;
    total: number;
    items: { id: string; label: string; done: boolean; path: string }[];
  };
  tierProgress: null | {
    currentTier: number;
    nextTier: number;
    percent: number;
    remaining: number;
    requirements: { id: string; label: string; display: string; detail: string; done: boolean }[];
  };
  missions: {
    id: string;
    label: string;
    done: boolean;
    reward: string | null;
    progress: string | null;
    path: string;
  }[];
  recommended: {
    id: number;
    title: string;
    description: string;
    budget: number;
    tierRequired: number;
    isRemote: boolean;
    category: string;
    duration: string | null;
    client: { id: number; name: string; emailVerified?: boolean };
  }[];
  recentApplications: {
    id: number;
    status: string;
    createdAt: string;
    title: string;
    budget: number;
    client: string;
  }[];
  badges: {
    earnedCount: number;
    total: number;
    items: { id: number; name: string; icon: string; earned: boolean }[];
  };
}

// Matches the 3 tracks on the Roadmap page (5 + 4 + 5 steps)
const ROADMAP_TOTAL = 14;

const AVATAR_COLORS = ['#0F172A', '#0D9488', '#4F46E5', '#0EA5E9', '#7C3AED', '#DB2777'];

const avatarColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const STATUS: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'Pending', cls: 'pending' },
  ACCEPTED: { label: 'Accepted', cls: 'accepted' },
  REJECTED: { label: 'Rejected', cls: 'rejected' },
  COMPLETED: { label: 'Completed', cls: 'completed' },
};

// Roadmap progress still lives in the browser, so this is per device
const readRoadmapDone = (): number => {
  try {
    const raw = localStorage.getItem('roadmap_completed');
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.length : 0;
  } catch {
    return 0;
  }
};

function Ring({ percent, size = 108, stroke = 10 }: { percent: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, percent)) / 100) * c;
  return (
    <div className="fd-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="fd-ring-label">{percent}%</span>
    </div>
  );
}

export default function FresherDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [roadmapDone] = useState(readRoadmapDone);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    api.get('/dashboard/fresher')
      .then(res => setData(res.data as Summary))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <div className="fd-page" aria-busy="true">
        <div className="fd-top">
          <Skeleton height={300} radius={24} />
          <Skeleton height={300} radius={20} />
        </div>
        <div className="fd-stats">
          {[0, 1, 2, 3].map(i => <Skeleton key={i} height={92} radius={20} />)}
        </div>
        <div className="fd-mid">
          <Skeleton height={260} radius={20} />
          <Skeleton height={260} radius={20} />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="fd-page">
        <EmptyState
          icon={<Briefcase size={28} />}
          title="Couldn't load your dashboard"
          description="Check your connection and try again."
          action={<Button onClick={load}>Try again</Button>}
        />
      </div>
    );
  }

  const { stats, completion, tierProgress, missions, recommended, recentApplications, badges } = data;
  const firstName = data.profile.name.split(' ')[0];
  const nextIncomplete = completion.items.find(i => !i.done);
  const roadmapCount = Math.min(roadmapDone, ROADMAP_TOTAL);
  const roadmapPct = Math.round((roadmapCount / ROADMAP_TOTAL) * 100);
  const roadmapLeft = ROADMAP_TOTAL - roadmapCount;

  return (
    <div className="fd-page">
      {/* ---------- Hero + profile completion ---------- */}
      <div className="fd-top">
        <section className="fd-hero">
          <img
            className="fd-hero-art"
            src="/hero-home.webp"
            alt=""
            onError={e => { e.currentTarget.style.display = 'none'; }}
          />
          <div className="fd-hero-copy">
            <div className="fd-hero-welcome">
              Welcome back, <strong>{firstName}</strong>! 👋
            </div>
            <h1 className="fd-hero-title">
              Dream. Apply. <span>Grow.</span>
            </h1>
            <p className="fd-hero-sub">
              Discover freelance projects, build in-demand skills and take the next step in your career.
            </p>
            <div className="fd-hero-actions">
              <button type="button" className="fd-hero-btn" onClick={() => navigate('/jobs')}>
                Explore Jobs <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button type="button" className="fd-hero-ghost" onClick={() => setTipsOpen(true)}>
                <span className="fd-play"><Play size={11} fill="currentColor" aria-hidden="true" /></span>
                Quick Tips
              </button>
            </div>
          </div>
        </section>

        <section className="fd-card fd-complete">
          <div className="fd-card-title">Profile Completion</div>
          <div className="fd-complete-body">
            <Ring percent={completion.percent} />
            <div>
              <div className="fd-complete-text">
                {completion.percent === 100
                  ? 'Your profile is complete. Clients can see everything they need.'
                  : 'Complete your profile to unlock more opportunities!'}
              </div>
              {nextIncomplete && <div className="fd-complete-next">Next: {nextIncomplete.label}</div>}
            </div>
          </div>
          <button
            type="button"
            className="fd-btn"
            onClick={() => navigate(nextIncomplete ? nextIncomplete.path : '/passport')}
          >
            {nextIncomplete ? 'Complete Profile' : 'View Passport'} <ArrowRight size={15} aria-hidden="true" />
          </button>
        </section>
      </div>

      {/* ---------- Stats ---------- */}
      <div className="fd-stats">
        <div className="fd-card fd-stat">
          <div className="fd-stat-icon blue"><Briefcase size={26} aria-hidden="true" /></div>
          <div>
            <div className="fd-stat-num">{stats.applications}</div>
            <div className="fd-stat-label">Applications Sent</div>
          </div>
          {stats.applicationsThisWeek > 0 && (
            <span className="fd-stat-delta">↑ +{stats.applicationsThisWeek} this week</span>
          )}
        </div>

        <div className="fd-card fd-stat">
          <div className="fd-stat-icon green"><CircleCheck size={26} aria-hidden="true" /></div>
          <div>
            <div className="fd-stat-num">{stats.completed}</div>
            <div className="fd-stat-label">Projects Completed</div>
          </div>
          {stats.completedThisWeek > 0 && (
            <span className="fd-stat-delta">↑ +{stats.completedThisWeek} this week</span>
          )}
        </div>

        <div className="fd-card fd-stat">
          <div className="fd-stat-icon amber"><Star size={26} fill="currentColor" aria-hidden="true" /></div>
          <div>
            <div className="fd-stat-num">{stats.avgRating !== null ? stats.avgRating.toFixed(1) : '—'}</div>
            <div className="fd-stat-label">{stats.reviewCount > 0 ? 'Mentor Rating' : 'No reviews yet'}</div>
          </div>
        </div>

        <div className="fd-card fd-stat fd-stat-tier">
          <div className="fd-stat-icon purple"><Crown size={26} aria-hidden="true" /></div>
          <div>
            <div className="fd-stat-num">Tier {stats.tier}</div>
            <div className="fd-stat-label">Current Tier</div>
          </div>
          <button type="button" className="fd-stat-link" onClick={() => navigate('/passport')}>
            View Journey <ArrowRight size={12} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ---------- Recommended jobs + missions ---------- */}
      <div className="fd-mid">
        <section>
          <div className="fd-section-head">
            <div className="fd-section-title">
              <Flame size={20} color="#F97316" aria-hidden="true" /> Recommended Jobs for You
            </div>
            <button type="button" className="fd-link" onClick={() => navigate('/jobs')}>
              See All <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          {recommended.length === 0 ? (
            <div className="fd-card">
              <EmptyState
                icon={<Briefcase size={28} />}
                title="No new jobs at your tier right now"
                description="You've seen everything open at your level. Check back soon."
                action={<Button variant="secondary" onClick={() => navigate('/jobs')}>Browse all jobs</Button>}
              />
            </div>
          ) : (
            <div className="fd-jobs">
              {recommended.map(job => (
                <article key={job.id} className="fd-card fd-job">
                  <div className="fd-job-head">
                    <span className="fd-job-avatar" style={{ background: avatarColor(job.client.name) }}>
                      {job.client.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="fd-job-company">{job.client.name}</span>
                    <span className={`fd-tier t${job.tierRequired}`}>Tier {job.tierRequired}</span>
                  </div>

                  <div className="fd-job-body">
                    <div>
                      <h3 className="fd-job-title">{job.title}</h3>
                      <p className="fd-job-desc">{job.description}</p>
                    </div>
                    <div className="fd-job-art" aria-hidden="true">
                      <JobThumb category={job.category} />
                    </div>
                  </div>

                  <div className="fd-job-foot">
                    <span className="fd-job-meta">
                      <strong>₹{job.budget.toLocaleString('en-IN')}</strong>
                      {job.duration && <> · {job.duration}</>}
                      <span className="fd-job-loc">
                        <MapPin size={13} aria-hidden="true" /> {job.isRemote ? 'Remote' : 'On-site'}
                      </span>
                    </span>
                    <button
                      type="button"
                      className="fd-apply"
                      onClick={() => navigate('/jobs', { state: { applyJobId: job.id } })}
                    >
                      Apply <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="fd-card fd-mission">
          <div className="fd-section-head">
            <div className="fd-section-title">
              <Target size={20} color="#EC4899" aria-hidden="true" /> Mission Board
            </div>
            <button type="button" className="fd-link" onClick={() => navigate('/badges')}>
              View All <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="fd-mission-list">
            {missions.map(m => (
              <button
                key={m.id}
                type="button"
                className={`fd-mission-row${m.done ? ' done' : ''}`}
                disabled={m.done}
                onClick={() => navigate(m.path)}
              >
                <span className="fd-check">{m.done && <Check size={13} strokeWidth={3} aria-hidden="true" />}</span>
                <span className="fd-mission-label">{m.label}</span>
                {!m.done && m.progress && <span className="fd-mission-reward muted">{m.progress}</span>}
                {m.reward && <span className="fd-mission-reward">{m.reward}</span>}
              </button>
            ))}
          </div>

          <div className="fd-lock-row">
            {tierProgress ? (
              <>
                <span className="fd-lock-icon"><Lock size={16} aria-hidden="true" /></span>
                <div>
                  <div className="fd-lock-title">Reach Tier {tierProgress.nextTier}</div>
                  <div className="fd-lock-sub">Unlock more jobs</div>
                </div>
              </>
            ) : (
              <div>
                <div className="fd-lock-title">Top tier reached</div>
                <div className="fd-lock-sub">Every job on FreshFly is open to you</div>
              </div>
            )}
            <span className="fd-crown"><Crown size={24} aria-hidden="true" /></span>
          </div>
        </section>
      </div>

      {/* ---------- Achievements, learning, tier ---------- */}
      <div className="fd-bottom">
        <section className="fd-card fd-ach">
          <div className="fd-section-head">
            <div className="fd-section-title">
              <Star size={20} color="#F59E0B" fill="#F59E0B" aria-hidden="true" /> Your Achievements
            </div>
            <button type="button" className="fd-link" onClick={() => navigate('/badges')}>
              See All <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="fd-ach-sub">{badges.earnedCount} of {badges.total} unlocked</div>
          <div className="fd-ach-grid">
            {badges.items.map(b => (
              <div key={b.id} className={`fd-ach-item${b.earned ? '' : ' locked'}`}>
                <span className="fd-ach-badge">
                  {b.icon}
                  {!b.earned && <span className="fd-ach-lock"><Lock size={11} aria-hidden="true" /></span>}
                </span>
                <span>{b.name}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="fd-card fd-learn">
          <div className="fd-section-head" style={{ marginBottom: 0 }}>
            <div className="fd-section-title">
              <BookOpen size={20} color="var(--primary)" aria-hidden="true" /> Learning Goals
            </div>
          </div>
          <div className="fd-learn-body">
            <Ring percent={roadmapPct} size={92} stroke={9} />
            <div className="fd-complete-text">
              {roadmapLeft === 0
                ? "You've finished every step on the roadmap. Time to put it to work!"
                : `Complete ${roadmapLeft} more roadmap step${roadmapLeft === 1 ? '' : 's'} to boost your skills!`}
            </div>
          </div>
          <button type="button" className="fd-btn" onClick={() => navigate('/roadmap')}>
            {roadmapCount === 0 ? 'Start Learning' : 'Continue Learning'} <ArrowRight size={15} aria-hidden="true" />
          </button>
        </section>

        <section className="fd-tiercard">
          <div className="fd-tier-head">
            <span className="fd-tier-icon"><Star size={16} fill="currentColor" aria-hidden="true" /></span>
            <div className="fd-tier-title">
              {tierProgress ? `Reach Tier ${tierProgress.nextTier}` : "You're at the top tier"}
            </div>
          </div>
          <div className="fd-tier-sub">
            {tierProgress ? 'Unlock more jobs and grow faster!' : 'Every job on FreshFly is open to you.'}
          </div>

          {tierProgress && (
            <>
              <div className="fd-tier-bar-row">
                <div className="fd-tier-bar">
                  <div className="fd-tier-bar-fill" style={{ width: `${tierProgress.percent}%` }} />
                </div>
                <span className="fd-tier-pct">{tierProgress.percent}%</span>
              </div>
              <div className="fd-tier-reqs">
                {tierProgress.requirements.map(r => (
                  <span key={r.id} title={r.detail} className={`fd-tier-req${r.done ? ' done' : ''}`}>
                    {r.done ? '✓ ' : ''}{r.label} {r.display}
                  </span>
                ))}
              </div>
              <div className="fd-tier-pill">
                <Star size={13} fill="currentColor" aria-hidden="true" />
                {tierProgress.remaining === 0
                  ? 'All set. Your tier updates after your next review'
                  : tierProgress.remaining === 1
                    ? 'Just 1 more step!'
                    : `${tierProgress.remaining} steps to go`}
              </div>
            </>
          )}

          <svg className="fd-tier-art" viewBox="0 0 220 150" fill="none" aria-hidden="true">
            <rect x="20" y="96" width="26" height="54" rx="5" fill="#3B82F6" opacity="0.55" />
            <rect x="62" y="74" width="26" height="76" rx="5" fill="#3B82F6" opacity="0.7" />
            <rect x="104" y="52" width="26" height="98" rx="5" fill="#60A5FA" opacity="0.85" />
            <rect x="146" y="30" width="26" height="120" rx="5" fill="#93C5FD" />
            <path d="M18 78 L84 52 L116 66 L190 12" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M160 10 L192 10 L192 42" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </section>
      </div>

      {/* ---------- Recent applications ---------- */}
      <section className="fd-card fd-recent">
        <div className="fd-section-head">
          <div className="fd-section-title">Recent Applications</div>
          <button type="button" className="fd-link" onClick={() => navigate('/applications')}>
            See All <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        {recentApplications.length === 0 ? (
          <div className="fd-recent-empty">
            You haven't applied to any jobs yet.{' '}
            <button type="button" className="fd-link" onClick={() => navigate('/jobs')}>Browse jobs</button>
          </div>
        ) : (
          recentApplications.map(app => {
            const s = STATUS[app.status] ?? { label: app.status, cls: 'pending' };
            return (
              <div key={app.id} className="fd-app-row">
                <div>
                  <div className="fd-app-title">{app.title}</div>
                  <div className="fd-app-sub">
                    {app.client} · ₹{app.budget.toLocaleString('en-IN')} ·{' '}
                    {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </div>
                </div>
                <span className={`fd-status ${s.cls}`}>{s.label}</span>
              </div>
            );
          })
        )}
      </section>

      {tipsOpen && (
        <div className="shared-modal-overlay" onClick={() => setTipsOpen(false)}>
          <div
            className="shared-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Quick tips"
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className="shared-modal-close"
              onClick={() => setTipsOpen(false)}
              aria-label="Close"
            >
              <X size={16} aria-hidden="true" />
            </button>
            <div className="shared-modal-title">Quick tips</div>
            <ul className="shared-modal-list">
              <li>Verify a skill. A verified mark makes your profile stand out.</li>
              <li>Start with Tier 1 jobs. They're written for beginners.</li>
              <li>Write a short, specific cover letter for every job.</li>
              <li>Confirm payment terms with the client before you start. FreshFly doesn't process payments in the beta.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}