import TierUpCelebration from '../components/TierUpCelebration';
import OnboardingChecklist from '../components/OnboardingChecklist';
import FresherDashboard from '../components/FresherDashboard';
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

interface ClientJob {
  id: number;
  title: string;
  budget: number;
  status: string;
  createdAt: string;
  tierRequired: number;
}

export default function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [clientJobs, setClientJobs] = useState<ClientJob[]>([]);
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

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <PageLayout>
      {profile.role === 'FRESHER' && <FresherDashboard />}

      {profile.role === 'CLIENT' && (
        <div className="profile-main">
          <div className="dash-greeting-card">
            <div className="dash-greeting-left">
              <div className="dash-greeting-text">
                {greeting}, <span>{profile.name.split(' ')[0]}</span> 👋
              </div>
              <div className="dash-greeting-sub">Welcome back to your FreshFly dashboard.</div>
            </div>
            <div className="dash-greeting-right">
              <div className="dash-avatar">{profile.name.charAt(0).toUpperCase()}</div>
              <div className="dash-role-badge">{profile.role}</div>
            </div>
          </div>

          <OnboardingChecklist
            role={profile.role}
            userId={profile.id}
            bio={profile.bio}
            education={profile.education}
          />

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
        </div>
      )}

      {celebrateTier && (
        <TierUpCelebration
          tier={celebrateTier}
          onClose={() => setCelebrateTier(null)}
        />
      )}
    </PageLayout>
  );
}