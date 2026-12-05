import TierUpCelebration from '../components/TierUpCelebration';
import OnboardingChecklist from "../components/OnboardingChecklist";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

import PageLayout from '../components/PageLayout';
import '../styles/profile.css';
import '../styles/dashboard.css';

interface ProfileData {
  id: number;
  name: string;
  email: string;
  role: 'FRESHER' | 'CLIENT' | 'MENTOR';
  tier: number | null;
  bio: string | null;
  education: string | null;
  hourlyRate: number | null;
  availability: boolean;
}

interface Job {
  id: number;
  title: string;
  budget: number;
  tierRequired: number;
  skills: string;
  isRemote: boolean;
  client: { id: number; name: string };
}

interface Application {
  id: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
  createdAt: string;
  job: {
    id: number;
    title: string;
    budget: number;
    client: { name: string };
  };
}

interface ClientJob {
  id: number;
  title: string;
  budget: number;
  status: string;
  createdAt: string;
  tierRequired: number;
}

const statusConfig = {
  PENDING: { label: 'Pending', color: '#F59E0B', bg: '#FFFBEB' },
  ACCEPTED: { label: 'Accepted', color: '#22C55E', bg: '#DCFCE7' },
  REJECTED: { label: 'Rejected', color: '#EF4444', bg: '#FEF2F2' },
  COMPLETED: { label: 'Completed', color: '#7C3AED', bg: '#EEF0FF' },
};

export default function Profile() {

  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [recommendedJobs, setRecommendedJobs] = useState<Job[]>([]);
  const [recentApplications, setRecentApplications] = useState<Application[]>([]);
  const [totalApplications, setTotalApplications] = useState(0);
  const [clientJobs, setClientJobs] = useState<ClientJob[]>([]);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [completedCount, setCompletedCount] = useState(0);
  const [celebrateTier, setCelebrateTier] = useState<number | null>(null);

  useEffect(() => {
    api.get<ProfileData>('/profile/me')
      .then(res => {
        setProfile(res.data);

        if ((res.data.role as string) === 'ADMIN') {
          navigate('/admin');
          return;
        }

        if (res.data.role === 'MENTOR') {
          navigate('/mentor');
          return;
        }

        if (res.data.role === 'FRESHER') {
          api.get('/jobs').then(r => {
            const data = r.data as { jobs: Job[] | Record<string, Job> };
            const jobs = Array.isArray(data.jobs) ? data.jobs : Object.values(data.jobs);
            setRecommendedJobs(jobs.slice(0, 3));
          }).catch(console.error);

                 api.get('/applications/my').then(r => {
                 const data = r.data as { applications: Application[] };

                  setTotalApplications(data.applications.length);
                  setRecentApplications(data.applications.slice(0, 3));
                setCompletedCount(data.applications.filter(a => a.status === 'COMPLETED').length);
                      }).catch(console.error);

          api.get(`/reviews/fresher/${res.data.id}`).then(r => {
            const data = r.data as { avgRating: number };
            setAvgRating(data.avgRating);
          }).catch(console.error);
        }

        if (res.data.role === 'CLIENT') {
          api.get('/jobs/my').then(r => {
            const data = r.data as { jobs: ClientJob[] };
            setClientJobs(data.jobs.slice(0, 4));
          }).catch(console.error);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!profile || profile.role !== 'FRESHER' || !profile.tier) return;

    const key = `freshfly_last_tier_${profile.id}`;
    const last = Number(localStorage.getItem(key) || 0);

    if (last && profile.tier > last) {
      setCelebrateTier(profile.tier);
    }

    localStorage.setItem(key, String(profile.tier));
  }, [profile]);

  if (loading) return <div className="profile-loading">Loading your dashboard...</div>;
  if (!profile) return null;

  const tierPercent = ((profile.tier || 1) / 3) * 100;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const tierColor: Record<number, string> = {
    1: '#22C55E', 2: '#7C3AED', 3: '#F59E0B',
  };

  return (
    <PageLayout>
      <div className="profile-main">
        <div className="dash-greeting-card">
          <div className="dash-greeting-left">
            <div className="dash-greeting-text">
              {greeting}, <span>{profile.name.split(' ')[0]}</span> 👋
            </div>
            <div className="dash-greeting-sub">
              {profile.role === 'FRESHER'
                ? `You're at Tier ${profile.tier} — keep completing jobs to level up!`
                : `Welcome back to your FreshFly dashboard.`}
            </div>
            {profile.role === 'FRESHER' && (
              <div className="dash-tier-progress">
                <div className="dash-tier-progress-top">
                  <span className="dash-tier-label">Tier {profile.tier} Progress</span>
                  <span className="dash-tier-pct">{Math.round(tierPercent)}%</span>
                </div>
                <div className="dash-tier-bar-wrap">
                  <div className="dash-tier-bar-fill" style={{ width: `${tierPercent}%` }} />
                </div>
              </div>
            )}
          </div>
          <div className="dash-greeting-right">
            <div className="dash-avatar">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div className="dash-role-badge">{profile.role}</div>
            {profile.role === 'FRESHER' && (
              <div className="dash-tier-badge">🏅 Tier {profile.tier}</div>
            )}
          </div>
        </div>

        {(profile.role === 'FRESHER' || profile.role === 'CLIENT') && (
          <OnboardingChecklist
            role={profile.role}
            userId={profile.id}
            bio={profile.bio}
            education={profile.education}
          />
        )}

        {profile.role === 'FRESHER' && (
          <>
            <div className="dash-stats">
              <div className="dash-stat-card">
                <div className="dash-stat-icon">📋</div>
                <div className="dash-stat-num">{totalApplications}</div>
                <div className="dash-stat-label">Applications sent</div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-icon">✅</div>
                <div className="dash-stat-num">{completedCount}</div>
                <div className="dash-stat-label">Jobs completed</div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-icon">⭐</div>
                <div className="dash-stat-num">{avgRating ? avgRating.toFixed(1) : '—'}</div>
                <div className="dash-stat-label">Avg mentor rating</div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-icon">🏅</div>
                <div className="dash-stat-num">Tier {profile.tier}</div>
                <div className="dash-stat-label">Current tier</div>
              </div>
            </div>

            <div className="dash-section">
              <div className="dash-section-header">
                <div className="dash-section-title">Recommended jobs for you</div>
                <button className="dash-see-all" onClick={() => navigate('/jobs')}>See all →</button>
              </div>
              {recommendedJobs.length === 0 ? (
                <div className="dash-empty">No jobs available right now — check back soon.</div>
              ) : (
                <div className="dash-jobs-grid">
                  {recommendedJobs.map(job => (
                    <div key={job.id} className="dash-job-card">
                      <div className="dash-job-top">
                        <div className="dash-job-avatar">
                          {job.client.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="dash-job-client">{job.client.name}</div>
                          <div className="dash-job-verified">Verified ✓</div>
                        </div>
                        <div className="dash-job-tier" style={{
                          background: `${tierColor[job.tierRequired]}20`,
                          color: tierColor[job.tierRequired],
                        }}>
                          T{job.tierRequired}
                        </div>
                      </div>
                      <div className="dash-job-title">{job.title}</div>
                      <div className="dash-job-skills">
                        {job.skills.split(',').slice(0, 3).map(s => (
                          <span key={s} className="dash-job-skill">{s.trim()}</span>
                        ))}
                      </div>
                      <div className="dash-job-bottom">
                        <div className="dash-job-budget">₹{job.budget.toLocaleString()}</div>
                        <button className="dash-apply-btn" onClick={() => navigate('/jobs')}>
                          Apply →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="dash-section">
              <div className="dash-section-header">
                <div className="dash-section-title">Recent applications</div>
                <button className="dash-see-all" onClick={() => navigate('/applications')}>
                  See all →
                </button>
              </div>
              {recentApplications.length === 0 ? (
                <div className="dash-empty">
                  You haven't applied to any jobs yet.{' '}
                  <span className="dash-empty-link" onClick={() => navigate('/jobs')}>
                    Browse jobs →
                  </span>
                </div>
              ) : (
                <div className="dash-apps-list">
                  {recentApplications.map(app => {
                    const sc = statusConfig[app.status];
                    return (
                      <div key={app.id} className="dash-app-row">
                        <div className="dash-app-info">
                          <div className="dash-app-title">{app.job.title}</div>
                          <div className="dash-app-client">
                            by {app.job.client.name} · ₹{app.job.budget.toLocaleString()}
                          </div>
                        </div>
                        <span className="dash-app-status"
                          style={{ color: sc.color, background: sc.bg }}>
                          {sc.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {profile.role === 'CLIENT' && (
          <>
            <div className="dash-stats">
              <div className="dash-stat-card">
                <div className="dash-stat-icon">💼</div>
                <div className="dash-stat-num">{clientJobs.length}</div>
                <div className="dash-stat-label">Jobs posted</div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-icon">✅</div>
                <div className="dash-stat-num">
                  {clientJobs.filter(j => j.status === 'OPEN').length}
                </div>
                <div className="dash-stat-label">Active listings</div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-icon">🤝</div>
                <div className="dash-stat-num">
                  {clientJobs.filter(j => j.status === 'CLOSED').length}
                </div>
                <div className="dash-stat-label">Closed jobs</div>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-icon">🌟</div>
                <div className="dash-stat-num">Tier 1–3</div>
                <div className="dash-stat-label">Fresher tiers available</div>
              </div>
            </div>

            <div className="dash-section">
              <div className="dash-section-header">
                <div className="dash-section-title">Your job listings</div>
                <button className="dash-post-btn" onClick={() => navigate('/jobs')}>
                  + Post a job
                </button>
              </div>
              {clientJobs.length === 0 ? (
                <div className="dash-empty">
                  You haven't posted any jobs yet.{' '}
                  <span className="dash-empty-link" onClick={() => navigate('/jobs')}>
                    Post your first job →
                  </span>
                </div>
              ) : (
                <div className="dash-client-jobs">
                  {clientJobs.map(job => (
                    <div key={job.id} className="dash-client-job-row">
                      <div className="dash-client-job-info">
                        <div className="dash-app-title">{job.title}</div>
                        <div className="dash-app-client">
                          ₹{job.budget.toLocaleString()} · Tier {job.tierRequired} ·{' '}
                          {new Date(job.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short',
                          })}
                        </div>
                      </div>
                      <div className="dash-client-job-right">
                        <span className="dash-job-status-badge"
                          style={{
                            background: job.status === 'OPEN' ? '#DCFCE7' : '#F3F4F6',
                            color: job.status === 'OPEN' ? '#166534' : '#6B7280',
                          }}>
                          {job.status === 'OPEN' ? '🟢 Open' : '⚫ Closed'}
                        </span>
                        <button className="dash-see-all"
                          onClick={() => navigate('/applications')}>
                          View applicants →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {celebrateTier && (
        <TierUpCelebration
          tier={celebrateTier}
          onClose={() => setCelebrateTier(null)}
        />
      )}
    </PageLayout>
  );
}