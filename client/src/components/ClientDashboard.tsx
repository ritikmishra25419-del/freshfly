import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, Bell, Briefcase, Check, ChevronRight, CircleCheck, Clock, Star, Users, X,
} from 'lucide-react';
import api from '../services/api';
import JobThumb from './JobThumb';
import ProgressRing from './ProgressRing';
import { Button, EmptyState, Skeleton } from './ui';
import '../styles/fresherdashboard.css';
import '../styles/clientdashboard.css';

interface ClientSummary {
  profile: { name: string };
  stats: {
    jobsPosted: number;
    jobsThisWeek: number;
    openJobs: number;
    pendingApplicants: number;
    inProgress: number;
    completed: number;
  };
  setup: {
    percent: number;
    done: number;
    total: number;
    items: { id: string; label: string; done: boolean; path: string }[];
  };
  attention: { id: string; label: string; count: number; path: string }[];
  listings: {
    id: number;
    title: string;
    category: string;
    status: string;
    tierRequired: number;
    budget: number;
    createdAt: string;
    applicants: number;
    pending: number;
  }[];
  recentApplicants: {
    id: number;
    status: string;
    createdAt: string;
    fresherName: string;
    tier: number;
    jobTitle: string;
  }[];
}

const STATUS: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'Pending', cls: 'pending' },
  ACCEPTED: { label: 'Accepted', cls: 'accepted' },
  REJECTED: { label: 'Rejected', cls: 'rejected' },
  COMPLETED: { label: 'Completed', cls: 'completed' },
};

const shortDate = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function ClientDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<ClientSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(false);
    api.get('/dashboard/client')
      .then(res => setData(res.data as ClientSummary))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const goPost = () => navigate('/jobs', { state: { openPost: true } });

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

  const { stats, setup, attention, listings, recentApplicants } = data;
  const firstName = data.profile.name.split(' ')[0];
  const nextStep = setup.items.find(i => !i.done);

  return (
    <div className="fd-page">
      {/* ---------- Hero + setup progress ---------- */}
      <div className="fd-top">
        <section className="fd-hero">
          <img
            className="fd-hero-art"
            src="/hero-client.webp"
            alt=""
            onError={e => { e.currentTarget.style.display = 'none'; }}
          />
          <div className="cd-hero-float" aria-hidden="true">
            <span className="cd-float-icon"><Users size={16} /></span>
            <span>Tier-Matched<br />Talent</span>
          </div>
          <div className="fd-hero-copy">
            <div className="fd-hero-welcome">
              Welcome back, <strong>{firstName}</strong>! 👋
            </div>
            <h1 className="fd-hero-title">
              Post. Review. <span>Hire.</span>
            </h1>
            <p className="fd-hero-sub">
              Post a small project, review applicants matched to the right tier and give new talent their first chance.
            </p>
            <div className="fd-hero-actions">
              <button type="button" className="fd-hero-btn" onClick={goPost}>
                Post a Job <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button type="button" className="fd-hero-ghost" onClick={() => setTipsOpen(true)}>
                Quick Tips
              </button>
            </div>
          </div>
        </section>

        <section className="fd-card fd-complete">
          <div className="fd-card-title">Getting Started</div>
          <div className="fd-complete-body">
            <ProgressRing percent={setup.percent} />
            <div>
              <div className="fd-complete-text">
                {setup.percent === 100
                  ? "You're all set up. Keep reviewing applicants as they arrive."
                  : 'Finish these steps to start hiring and get great applicants.'}
              </div>
              {nextStep && <div className="fd-complete-next">Next: {nextStep.label}</div>}
            </div>
          </div>
          {nextStep ? (
            <button
              type="button"
              className="fd-btn"
              onClick={() => (nextStep.id === 'job' ? goPost() : navigate(nextStep.path))}
            >
              Continue <ArrowRight size={15} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="fd-btn" onClick={goPost}>
              Post another job <ArrowRight size={15} aria-hidden="true" />
            </button>
          )}
        </section>
      </div>

      {/* ---------- Stats ---------- */}
      <div className="fd-stats">
        <div className="fd-card fd-stat">
          <div className="fd-stat-icon blue"><Briefcase size={26} aria-hidden="true" /></div>
          <div>
            <div className="fd-stat-num">{stats.jobsPosted}</div>
            <div className="fd-stat-label">Jobs Posted</div>
          </div>
          {stats.jobsThisWeek > 0 && (
            <span className="fd-stat-delta">↑ +{stats.jobsThisWeek} this week</span>
          )}
        </div>

        <div className="fd-card fd-stat">
          <div className="fd-stat-icon amber"><Users size={26} aria-hidden="true" /></div>
          <div>
            <div className="fd-stat-num">{stats.pendingApplicants}</div>
            <div className="fd-stat-label">Applicants Waiting</div>
          </div>
        </div>

        <div className="fd-card fd-stat">
          <div className="fd-stat-icon purple"><Clock size={26} aria-hidden="true" /></div>
          <div>
            <div className="fd-stat-num">{stats.inProgress}</div>
            <div className="fd-stat-label">In Progress</div>
          </div>
        </div>

        <div className="fd-card fd-stat">
          <div className="fd-stat-icon green"><CircleCheck size={26} aria-hidden="true" /></div>
          <div>
            <div className="fd-stat-num">{stats.completed}</div>
            <div className="fd-stat-label">Jobs Completed</div>
          </div>
        </div>
      </div>

      {/* ---------- Listings + attention ---------- */}
      <div className="fd-mid">
        <section>
          <div className="fd-section-head">
            <div className="fd-section-title">
              <Briefcase size={20} color="var(--primary)" aria-hidden="true" /> Your Job Listings
            </div>
            <button type="button" className="fd-link" onClick={goPost}>
              + Post a Job
            </button>
          </div>

          {listings.length === 0 ? (
            <div className="fd-card">
              <EmptyState
                icon={<Briefcase size={28} />}
                title="You haven't posted a job yet"
                description="Describe a small task and pick a tier. Freshers at that level can start applying right away."
                action={<Button icon={<ArrowRight size={16} />} onClick={goPost}>Post your first job</Button>}
              />
            </div>
          ) : (
            <div className="cd-listings">
              {listings.map(job => (
                <article key={job.id} className="fd-card cd-listing">
                  <div className="cd-listing-art" aria-hidden="true">
                    <JobThumb category={job.category} />
                  </div>
                  <div className="cd-listing-main">
                    <div className="cd-listing-top">
                      <h3 className="fd-job-title">{job.title}</h3>
                      <span className={`cd-status ${job.status === 'OPEN' ? 'open' : 'closed'}`}>
                        {job.status === 'OPEN' ? 'Open' : 'Closed'}
                      </span>
                    </div>
                    <div className="cd-listing-meta">
                      ₹{job.budget.toLocaleString('en-IN')} · Tier {job.tierRequired} · Posted {shortDate(job.createdAt)}
                    </div>
                    <div className="cd-listing-foot">
                      <span className="cd-applicants">
                        <Users size={14} aria-hidden="true" />
                        {job.applicants} applicant{job.applicants === 1 ? '' : 's'}
                        {job.pending > 0 && <span className="cd-new">{job.pending} new</span>}
                      </span>
                      <button type="button" className="fd-link" onClick={() => navigate('/applications')}>
                        View <ArrowRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="fd-card fd-mission">
          <div className="fd-section-head">
            <div className="fd-section-title">
              <Bell size={20} color="#EC4899" aria-hidden="true" /> Needs Your Attention
            </div>
          </div>
          {attention.length === 0 ? (
            <div className="fd-recent-empty">
              You're all caught up. New applicants will show up here.
            </div>
          ) : (
            <div className="fd-mission-list">
              {attention.map(a => (
                <button
                  key={a.id}
                  type="button"
                  className="fd-mission-row"
                  onClick={() => navigate(a.path)}
                >
                  <span className="cd-count">{a.count}</span>
                  <span className="fd-mission-label">{a.label}</span>
                  <ChevronRight size={16} color="var(--text-muted)" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ---------- Recent applicants + tier guide ---------- */}
      <div className="cd-bottom">
        <section className="fd-card fd-recent">
          <div className="fd-section-head">
            <div className="fd-section-title">Recent Applicants</div>
            <button type="button" className="fd-link" onClick={() => navigate('/applications')}>
              See All <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          {recentApplicants.length === 0 ? (
            <div className="fd-recent-empty">
              No applicants yet. Once freshers apply to your jobs, they'll appear here.
            </div>
          ) : (
            recentApplicants.map(a => {
              const s = STATUS[a.status] ?? { label: a.status, cls: 'pending' };
              return (
                <div key={a.id} className="fd-app-row">
                  <div>
                    <div className="fd-app-title">{a.fresherName}</div>
                    <div className="fd-app-sub">
                      Tier {a.tier} · {a.jobTitle} · {shortDate(a.createdAt)}
                    </div>
                  </div>
                  <span className={`fd-status ${s.cls}`}>{s.label}</span>
                </div>
              );
            })
          )}
        </section>

        <section className="fd-tiercard">
          <div className="fd-tier-head">
            <span className="fd-tier-icon"><Star size={16} fill="currentColor" aria-hidden="true" /></span>
            <div className="fd-tier-title">Choosing a tier</div>
          </div>
          <div className="fd-tier-sub">Match the tier to the difficulty of your task.</div>
          <ul className="cd-guide-list">
            <li><span className="fd-tier t1">Tier 1</span> New freshers. Best for simple, beginner-friendly tasks.</li>
            <li><span className="fd-tier t2">Tier 2</span> 3+ completed jobs and a 4.0+ mentor rating.</li>
            <li><span className="fd-tier t3">Tier 3</span> 8+ completed jobs and a 4.5+ mentor rating.</li>
          </ul>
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
            <div className="shared-modal-title">Quick tips for hiring</div>
            <ul className="shared-modal-list">
              <li>Describe the task and the result you want. Clear jobs get better applicants.</li>
              <li>Pick the tier that matches the difficulty, not the budget.</li>
              <li>Reply to applicants quickly. Freshers appreciate a fast answer.</li>
              <li>Rate your fresher when the job is complete. It shows on their Career Passport.</li>
              <li>Agree payment terms directly. FreshFly doesn't process payments in the beta.</li>
            </ul>
            <div className="fd-hero-actions" style={{ marginTop: 14 }}>
              <Button icon={<Check size={16} />} onClick={() => setTipsOpen(false)}>Got it</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}