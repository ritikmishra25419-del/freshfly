import { useEffect, useState } from 'react';
import { Lock, Trophy } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import PageLayout from '../components/PageLayout';
import { EmptyState, Skeleton, SkeletonList } from '../components/ui';
import '../styles/pagekit.css';
import '../styles/badgespage.css';

interface BadgeItem {
  id: number;
  name: string;
  description: string;
  icon: string;
  category: string;
  earned: boolean;
  awardedAt: string | null;
}

type Filter = 'ALL' | 'EARNED' | 'LOCKED';

export default function Badges() {
  const { user } = useAuth();
  const isFresher = user?.role === 'FRESHER';

  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('ALL');

  useEffect(() => {
    if (!isFresher) {
      setLoading(false);
      return;
    }
    api.get('/badges/my')
      .then(res => setBadges((res.data as { badges: BadgeItem[] }).badges))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isFresher]);

  if (!isFresher) {
    return (
      <PageLayout>
        <div className="pk-page">
          <EmptyState
            icon={<Trophy size={28} />}
            title="Badges are earned by freshers"
            description="Freshers unlock badges as they apply, complete jobs, verify skills and climb the tiers."
          />
        </div>
      </PageLayout>
    );
  }

  const earned = badges.filter(b => b.earned).length;
  const pct = badges.length ? Math.round((earned / badges.length) * 100) : 0;
  const shown = badges.filter(b => (filter === 'ALL' ? true : filter === 'EARNED' ? b.earned : !b.earned));
  const categories = Array.from(new Set(shown.map(b => b.category)));

  const pills: { value: Filter; label: string; n: number }[] = [
    { value: 'ALL', label: 'All', n: badges.length },
    { value: 'EARNED', label: 'Unlocked', n: earned },
    { value: 'LOCKED', label: 'Locked', n: badges.length - earned },
  ];

  return (
    <PageLayout>
      <div className="pk-page">
        <div className="pk-header">
          <div>
            <h1 className="pk-title">Badges</h1>
            <p className="pk-subtitle">Milestones you unlock as you build your track record.</p>
          </div>
        </div>

        {loading ? (
          <>
            <Skeleton height={100} radius={20} />
            <div style={{ height: 16 }} />
            <SkeletonList count={2} />
          </>
        ) : (
          <>
            <div className="pk-card pk-summary">
              <div className="pk-summary-main">
                <div className="pk-summary-title">{earned} of {badges.length} unlocked</div>
                <div className="pk-summary-sub">Each badge is awarded automatically when you hit the milestone.</div>
                <div className="pk-bar"><div className="pk-bar-fill" style={{ width: `${pct}%` }} /></div>
              </div>
              <div className="pk-summary-num">{pct}%</div>
            </div>

            <div className="pk-pills" role="group" aria-label="Filter badges">
              {pills.map(p => (
                <button
                  key={p.value}
                  type="button"
                  className={`pk-pill${filter === p.value ? ' active' : ''}`}
                  aria-pressed={filter === p.value}
                  onClick={() => setFilter(p.value)}
                >
                  {p.label} ({p.n})
                </button>
              ))}
            </div>

            {shown.length === 0 ? (
              <div className="pk-card">
                <EmptyState
                  icon={<Trophy size={28} />}
                  title={filter === 'EARNED' ? 'No badges unlocked yet' : 'Nothing locked. You have them all!'}
                  description={
                    filter === 'EARNED'
                      ? 'Apply to a job, add a project or verify a skill to unlock your first one.'
                      : 'You have unlocked every badge available right now.'
                  }
                />
              </div>
            ) : (
              categories.map(cat => (
                <section key={cat} className="bd-group">
                  <div className="bd-group-title">{cat}</div>
                  <div className="bd-grid">
                    {shown.filter(b => b.category === cat).map(b => (
                      <article key={b.id} className={`pk-card bd-card ${b.earned ? 'earned' : 'locked'}`}>
                        <div className="bd-icon" aria-hidden="true">
                          {b.icon}
                          {!b.earned && <span className="bd-lock"><Lock size={11} /></span>}
                        </div>
                        <div className="bd-name">{b.name}</div>
                        <div className="bd-desc">{b.description}</div>
                        <div className="bd-status">
                          {b.earned && b.awardedAt
                            ? `Unlocked ${new Date(b.awardedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                            : 'Locked'}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ))
            )}
          </>
        )}
      </div>
    </PageLayout>
  );
}