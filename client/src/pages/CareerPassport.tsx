import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, ExternalLink, GitBranch, Link2, Pencil, ShieldCheck, Star } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import PageLayout from '../components/PageLayout';
import { Button, EmptyState, Skeleton, useToast } from '../components/ui';
import '../styles/pagekit.css';
import '../styles/portfoliopage.css';
import '../styles/passportpage.css';

interface PassportData {
  id: number;
  name: string;
  role: string;
  tier: number | null;
  bio: string | null;
  education: string | null;
  hourlyRate: number | null;
  availability: boolean;
}

interface Project {
  id: number;
  title: string;
  description: string;
  techStack: string;
  githubUrl: string | null;
  liveUrl: string | null;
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
  skill: { name: string };
}

interface EarnedBadge {
  id: number;
  name: string;
  icon: string;
  description: string;
}

const TIER_LABEL: Record<number, string> = { 1: 'Starter', 2: 'Rising', 3: 'Pro' };

const GRADIENTS = [
  'linear-gradient(135deg, #2563EB, #38BDF8)',
  'linear-gradient(135deg, #7C3AED, #A78BFA)',
  'linear-gradient(135deg, #0D9488, #5EEAD4)',
  'linear-gradient(135deg, #DB2777, #F9A8D4)',
  'linear-gradient(135deg, #EA580C, #FDBA74)',
  'linear-gradient(135deg, #4F46E5, #818CF8)',
];

const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);

export default function CareerPassport() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { userId } = useParams();

  const [profile, setProfile] = useState<PassportData | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [completedJobs, setCompletedJobs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const viewingOther = !!userId && Number(userId) !== user?.id;
      const profileRes = viewingOther
        ? await api.get(`/profile/${userId}`)
        : await api.get('/profile/me');
      const prof = profileRes.data as PassportData;
      setProfile(prof);

      const [portRes, reviewRes, skillsRes, appsRes, badgesRes] = await Promise.allSettled([
        api.get(`/portfolio/user/${prof.id}`),
        api.get(`/reviews/fresher/${prof.id}`),
        api.get(`/skills/user/${prof.id}`),
        viewingOther ? Promise.resolve(null) : api.get('/applications/my'),
        api.get(`/badges/user/${prof.id}`),
      ]);

      if (portRes.status === 'fulfilled') {
        setProjects((portRes.value.data as { items: Project[] }).items || []);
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
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [userId, user?.id]);

  useEffect(() => { load(); }, [load]);

  const share = async () => {
    if (!profile) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/passport/${profile.id}`);
      toast.success('Passport link copied.');
    } catch {
      toast.error("Couldn't copy automatically. Copy the link from your address bar.");
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="pk-page">
          <Skeleton height={300} radius={20} />
        </div>
      </PageLayout>
    );
  }

  if (error || !profile) {
    return (
      <PageLayout>
        <div className="pk-page">
          <EmptyState
            icon={<ShieldCheck size={28} />}
            title="Couldn't load this passport"
            description="It may not exist, or your connection dropped."
            action={<Button onClick={load}>Try again</Button>}
          />
        </div>
      </PageLayout>
    );
  }

  const isOwn = profile.id === user?.id;
  const verifiedCount = skills.filter(s => s.verified).length;
  const isFresher = profile.role === 'FRESHER';

  const stats = [
    ...(isOwn && isFresher ? [{ label: 'Jobs completed', value: completedJobs }] : []),
    { label: 'Projects', value: projects.length },
    { label: 'Mentor reviews', value: reviews.length },
    { label: 'Badges', value: badges.length },
    { label: 'Verified skills', value: verifiedCount },
  ];

  const isEmpty = !skills.length && !badges.length && !projects.length && !reviews.length;

  return (
    <PageLayout>
      <div className="pk-page">
        <div className="pk-card pp-card">
          <div className="pp-banner" />
          <div className="pp-body">
            <div className="pp-top">
              <div className="pp-avatar">{profile.name.charAt(0).toUpperCase()}</div>
              <div className="pp-actions">
                <Button variant="secondary" size="sm" icon={<Link2 size={14} />} onClick={share}>Share</Button>
                {isOwn && (
                  <Button size="sm" icon={<Pencil size={14} />} onClick={() => navigate('/settings')}>Edit</Button>
                )}
              </div>
            </div>

            <div className="pp-name">{profile.name}</div>
            <div className="pp-role">
              {profile.role.charAt(0) + profile.role.slice(1).toLowerCase()}
              {profile.education ? ` · ${profile.education}` : ''}
            </div>

            <div className="pp-chips">
              {isFresher && profile.tier ? (
                <span className={`pp-pill t${profile.tier}`}>
                  Tier {profile.tier} · {TIER_LABEL[profile.tier]}
                </span>
              ) : null}
              {avgRating > 0 && (
                <span className="pp-pill star">
                  <Star size={13} fill="currentColor" aria-hidden="true" /> {avgRating.toFixed(1)} from {reviews.length} review{reviews.length === 1 ? '' : 's'}
                </span>
              )}
              {isFresher && (
                <span className={`pp-pill ${profile.availability ? 'on' : 'off'}`}>
                  {profile.availability ? 'Available for work' : 'Not available'}
                </span>
              )}
              {profile.hourlyRate ? <span className="pp-pill">${profile.hourlyRate}/hr</span> : null}
            </div>

            {profile.bio && <p className="pp-bio">{profile.bio}</p>}

            {isFresher && (
              <div className="pp-stats">
                {stats.map(s => (
                  <div key={s.label} className="pp-stat">
                    <div className="pp-stat-num">{s.value}</div>
                    <div className="pp-stat-label">{s.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {skills.length > 0 && (
          <section className="pk-section">
            <div className="pk-section-title">Skills</div>
            <div className="pp-tags">
              {skills.map(s => (
                <span key={s.id} className={`pp-tag${s.verified ? ' verified' : ''}`}>
                  {s.verified && <Check size={14} strokeWidth={3} aria-label="Verified" />}
                  {s.skill.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {badges.length > 0 && (
          <section className="pk-section">
            <div className="pk-section-title">Badges</div>
            <div className="pp-tags">
              {badges.map(b => (
                <span key={b.id} className="pp-tag badge" title={b.description}>
                  <span aria-hidden="true">{b.icon}</span> {b.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section className="pk-section">
            <div className="pk-section-title">Projects <span className="pk-count">{projects.length}</span></div>
            <div className="pf-grid">
              {projects.map(p => (
                <article key={p.id} className="pk-card pf-card">
                  <div className="pf-thumb" style={{ background: GRADIENTS[p.id % GRADIENTS.length] }} aria-hidden="true">
                    {p.title.charAt(0).toUpperCase()}
                  </div>
                  <div className="pf-body">
                    <h3 className="pf-title">{p.title}</h3>
                    <p className="pf-desc">{p.description}</p>
                    <div className="pf-tags">
                      {p.techStack.split(',').map(t => t.trim()).filter(Boolean).slice(0, 5).map((t, i) => (
                        <span key={`${t}-${i}`} className="pk-chip">{t}</span>
                      ))}
                    </div>
                    {(p.githubUrl || p.liveUrl) && (
                      <div className="pf-foot">
                        <div className="pf-links">
                          {p.githubUrl && (
                            <a className="pf-link" href={p.githubUrl} target="_blank" rel="noreferrer">
                              <GitBranch size={14} aria-hidden="true" /> Code
                            </a>
                          )}
                          {p.liveUrl && (
                            <a className="pf-link" href={p.liveUrl} target="_blank" rel="noreferrer">
                              <ExternalLink size={14} aria-hidden="true" /> Live
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {reviews.length > 0 && (
          <section className="pk-section">
            <div className="pk-section-title">Mentor endorsements <span className="pk-count">{reviews.length}</span></div>
            <div className="pp-reviews">
              {reviews.map(r => (
                <article key={r.id} className="pk-card pp-review">
                  <div className="pp-review-top">
                    <div>
                      <div className="pp-review-job">{r.application?.job?.title || 'Project'}</div>
                      <div className="pp-review-by">Reviewed by {r.mentor?.name || 'a mentor'}</div>
                    </div>
                    <span className="pp-review-stars" aria-label={`${r.rating} out of 5`}>{stars(r.rating)}</span>
                  </div>
                  <p className="pp-review-text">{r.review}</p>
                  <div className="pp-review-date">
                    {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {isEmpty && isFresher && (
          <div className="pk-card">
            <EmptyState
              icon={<ShieldCheck size={28} />}
              title={isOwn ? 'Your passport is just getting started' : 'Nothing here yet'}
              description={
                isOwn
                  ? 'Verify skills, add portfolio projects and complete jobs. They all appear here.'
                  : 'This fresher is just getting started on FreshFly.'
              }
              action={
                isOwn ? (
                  <Button variant="secondary" onClick={() => navigate('/skills')}>Verify a skill</Button>
                ) : undefined
              }
            />
          </div>
        )}
      </div>
    </PageLayout>
  );
}