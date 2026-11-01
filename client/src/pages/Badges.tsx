import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import PageLayout from '../components/PageLayout';
import '../styles/badges.css';

interface BadgeItem {
  id: number;
  name: string;
  description: string;
  icon: string;
  category: string;
  earned: boolean;
  awardedAt: string | null;
}

export default function Badges() {
  const { user } = useAuth();
  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [earnedCount, setEarnedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/badges/my')
      .then(res => {
        const d = res.data as { badges: BadgeItem[]; earnedCount: number };
        setBadges(d.badges);
        setEarnedCount(d.earnedCount);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const categories = Array.from(new Set(badges.map(b => b.category)));
  const pct = badges.length ? Math.round((earnedCount / badges.length) * 100) : 0;

  if (user?.role !== 'FRESHER') {
    return (
      <PageLayout>
        <div className="badges-main">
          <div className="badges-empty">Badges are earned by freshers as they complete work.</div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="badges-main">
        <h1 className="badges-title">Badges</h1>
        <p className="badges-subtitle">Milestones you unlock as you build your track record</p>

        <div className="badges-progress">
          <div className="badges-progress-top">
            <span><strong>{earnedCount}</strong> of {badges.length} unlocked</span>
            <span>{pct}%</span>
          </div>
          <div className="badges-bar"><div className="badges-bar-fill" style={{ width: `${pct}%` }} /></div>
        </div>

        {loading ? (
          <div className="badges-empty">Loading badges...</div>
        ) : (
          categories.map(cat => (
            <div key={cat} className="badges-group">
              <div className="badges-group-title">{cat}</div>
              <div className="badges-grid">
                {badges.filter(b => b.category === cat).map(b => (
                  <div key={b.id} className={`badge-card ${b.earned ? 'earned' : 'locked'}`}>
                    <div className="badge-icon">{b.icon}</div>
                    <div className="badge-name">{b.name}</div>
                    <div className="badge-desc">{b.description}</div>
                    <div className="badge-status">
                      {b.earned && b.awardedAt
                        ? `Unlocked ${new Date(b.awardedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                        : '🔒 Locked'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </PageLayout>
  );
}