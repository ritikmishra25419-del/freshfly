import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import PageLayout from '../components/PageLayout';
import '../styles/careerpassport.css';

interface PassportData {
  id: number;
  name: string;
  email: string;
  role: string;
  tier: number | null;
  bio: string | null;
  education: string | null;
  hourlyRate: number | null;
  availability: boolean;
}

interface PortfolioItem {
  id: number;
  title: string;
  description: string;
  techStack: string;
  githubUrl: string | null;
  liveUrl: string | null;
  createdAt: string;
}

interface Review {
  id: number;
  rating: number;
  review: string;
  createdAt: string;
  mentor?: { name: string };
  application?: { job?: { title: string } };
}

interface UserSkill {
  id: number;
  verified: boolean;
  skill: { name: string; category: string };
}

interface EarnedBadge {
  id: number;
  name: string;
  icon: string;
  description: string;
  awardedAt: string;
}

const tierColor: Record<number, string> = {
  1: '#22C55E', 2: '#7C3AED', 3: '#F59E0B',
};

export default function CareerPassport() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { userId } = useParams();

  const [profile, setProfile] = useState<PassportData | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [completedJobs, setCompletedJobs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const viewingOther = !!userId && Number(userId) !== user?.id;

        const profileRes = viewingOther
          ? await api.get(`/profile/${userId}`)
          : await api.get('/profile/me');
        const prof = profileRes.data as PassportData;
        setProfile(prof);

        const [portRes, reviewRes, skillsRes, appsRes, badgesRes] =
          await Promise.allSettled([
            api.get(`/portfolio/user/${prof.id}`),
            api.get(`/reviews/fresher/${prof.id}`),
            api.get(`/skills/user/${prof.id}`),
            viewingOther ? Promise.resolve(null) : api.get('/applications/my'),
            api.get(`/badges/user/${prof.id}`),
          ]);

        if (portRes.status === 'fulfilled') {
          setPortfolio((portRes.value.data as { items: PortfolioItem[] }).items || []);
        }
        if (reviewRes.status === 'fulfilled') {
          const d = reviewRes.value.data as { reviews: Review[]; avgRating: number };
          setReviews(d.reviews || []);
          setAvgRating(d.avgRating || 0);
        }
        if (skillsRes.status === 'fulfilled') {
          setSkills((skillsRes.value.data as { skills: UserSkill[] }).skills || []);
        }
        if (appsRes.status === 'fulfilled' && appsRes.value) {
          const d = appsRes.value.data as { applications: { status: string }[] };
          setCompletedJobs(d.applications.filter(a => a.status === 'COMPLETED').length);
        }
        if (badgesRes.status === 'fulfilled') {
          setBadges((badgesRes.value.data as { badges: EarnedBadge[] }).badges || []);
        }
      } catch (err) {
        console.error('Career passport error:', err);
        setError('Could not load this passport.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId, user?.id]);

  const copyLink = () => {
    if (!profile) return;
    navigator.clipboard.writeText(`${window.location.origin}/passport/${profile.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="cp-loading">Loading career passport...</div>
      </PageLayout>
    );
  }

  if (error || !profile) {
    return (
      <PageLayout>
        <div className="cp-loading">{error || 'Passport not found.'}</div>
      </PageLayout>
    );
  }

  const isOwnPassport = profile.id === user?.id;

  return (
    <PageLayout>
      <div className="cp-main">
        <div className="cp-passport-card">
          <div className="cp-banner" />
          <div className="cp-passport-body">
            <div className="cp-passport-top">
              <div className="cp-avatar">{profile.name.charAt(0).toUpperCase()}</div>
              <div className="cp-passport-actions">
                <button className="cp-share-btn" onClick={copyLink}>
                  {copied ? '✓ Link copied!' : '🔗 Share passport'}
                </button>
                {isOwnPassport && (
                  <button className="cp-edit-btn" onClick={() => navigate('/settings')}>
                    ✏️ Edit profile
                  </button>
                )}
              </div>
            </div>

            <div className="cp-name">{profile.name}</div>
            <div className="cp-role-line">
              {profile.role}
              {profile.education && ` · ${profile.education}`}
            </div>

            <div className="cp-badges">
              <span className="cp-badge cp-badge-role">{profile.role}</span>
              {profile.tier ? (
                <span
                  className="cp-badge cp-badge-tier"
                  style={{
                    background: `${tierColor[profile.tier]}20`,
                    color: tierColor[profile.tier],
                  }}
                >
                  🏅 Tier {profile.tier}
                </span>
              ) : null}
              {avgRating > 0 && (
                <span className="cp-badge cp-badge-rating">
                  ⭐ {avgRating.toFixed(1)} avg rating
                </span>
              )}
              <span
                className={`cp-badge ${
                  profile.availability ? 'cp-badge-available' : 'cp-badge-unavailable'
                }`}
              >
                {profile.availability ? '🟢 Available' : '🔴 Unavailable'}
              </span>
            </div>

            {profile.bio && <div className="cp-bio">{profile.bio}</div>}

            <div className="cp-stats">
              {isOwnPassport && (
                <div className="cp-stat">
                  <div className="cp-stat-num">{completedJobs}</div>
                  <div className="cp-stat-label">Jobs completed</div>
                </div>
              )}
              <div className="cp-stat">
                <div className="cp-stat-num">{portfolio.length}</div>
                <div className="cp-stat-label">Projects</div>
              </div>
              <div className="cp-stat">
                <div className="cp-stat-num">{reviews.length}</div>
                <div className="cp-stat-label">Mentor reviews</div>
              </div>
              <div className="cp-stat">
                <div className="cp-stat-num">{badges.length}</div>
                <div className="cp-stat-label">Badges</div>
              </div>
              {profile.hourlyRate ? (
                <div className="cp-stat">
                  <div className="cp-stat-num">${profile.hourlyRate}</div>
                  <div className="cp-stat-label">Per hour</div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {badges.length > 0 && (
          <div className="cp-section">
            <div className="cp-section-title">🏆 Badges</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {badges.map(b => (
                <span
                  key={b.id}
                  title={b.description}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    background: 'var(--card)',
                    border: '1.5px solid var(--primary)',
                    borderRadius: 100,
                    padding: '5px 12px',
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                  }}
                >
                  <span>{b.icon}</span>
                  {b.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {skills.length > 0 && (
          <div className="cp-section">
            <div className="cp-section-title">🛡️ Skills</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {skills.map(us => (
                <span
                  key={us.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    background: us.verified ? '#F0FDF4' : 'var(--card)',
                    border: `1.5px solid ${us.verified ? '#22C55E' : 'var(--border)'}`,
                    borderRadius: 100,
                    padding: '5px 12px',
                    fontSize: 13,
                    fontWeight: 700,
                    color: us.verified ? '#166534' : 'var(--text-secondary)',
                  }}
                >
                  {us.verified && <span>✓</span>}
                  {us.skill.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {portfolio.length > 0 && (
          <div className="cp-section">
            <div className="cp-section-title">🗂️ Projects</div>
            <div className="cp-projects-grid">
              {portfolio.map(item => (
                <div key={item.id} className="cp-project-card">
                  <div className="cp-project-icon">{item.title.charAt(0).toUpperCase()}</div>
                  <div className="cp-project-title">{item.title}</div>
                  <div className="cp-project-desc">
                    {item.description.slice(0, 80)}
                    {item.description.length > 80 ? '...' : ''}
                  </div>
                  <div className="cp-project-tech">
                    {item.techStack.split(',').slice(0, 3).map(t => (
                      <span key={t} className="cp-tech-tag">{t.trim()}</span>
                    ))}
                  </div>
                  <div className="cp-project-links">
                    {item.githubUrl && (
                      <a href={item.githubUrl} target="_blank" rel="noreferrer"
                        className="cp-link-btn cp-github-btn">GitHub →</a>
                    )}
                    {item.liveUrl && (
                      <a href={item.liveUrl} target="_blank" rel="noreferrer"
                        className="cp-link-btn cp-live-btn">Live →</a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {reviews.length > 0 && (
          <div className="cp-section">
            <div className="cp-section-title">⭐ Mentor Endorsements</div>
            <div className="cp-reviews-list">
              {reviews.map(review => (
                <div key={review.id} className="cp-review-card">
                  <div className="cp-review-top">
                    <div>
                      <div className="cp-review-job">
                        {review.application?.job?.title || 'Project'}
                      </div>
                      <div className="cp-review-mentor">
                        Reviewed by {review.mentor?.name || 'a mentor'}
                      </div>
                    </div>
                    <div className="cp-review-stars">
                      {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                    </div>
                  </div>
                  <div className="cp-review-text">"{review.review}"</div>
                  <div className="cp-review-date">
                    {new Date(review.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {portfolio.length === 0 &&
          reviews.length === 0 &&
          skills.length === 0 &&
          badges.length === 0 && (
            <div className="cp-empty-state">
              <div className="cp-empty-icon">🪪</div>
              <div className="cp-empty-title">
                {isOwnPassport ? 'Your passport is just getting started' : 'Nothing here yet'}
              </div>
              <div className="cp-empty-sub">
                {isOwnPassport
                  ? 'Complete jobs, verify skills, and add portfolio projects. They all show up here.'
                  : 'This fresher is just getting started on FreshFly.'}
              </div>
              {isOwnPassport && (
                <div className="cp-empty-actions">
                  <button className="cp-action-btn" onClick={() => navigate('/jobs')}>
                    Browse jobs →
                  </button>
                  <button className="cp-action-btn cp-action-btn-secondary"
                    onClick={() => navigate('/skills')}>
                    Verify skills →
                  </button>
                </div>
              )}
            </div>
          )}
      </div>
    </PageLayout>
  );
}