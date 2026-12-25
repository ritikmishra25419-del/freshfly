import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, Briefcase, CheckCheck, CircleCheck, CircleX, Rocket, Star, Trophy, UserPlus,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import { Button, EmptyState, SkeletonList, useToast } from '../components/ui';
import '../styles/pagekit.css';
import '../styles/notificationspage.css';

interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  read: boolean;
  link: string | null;
  createdAt: string;
}

const TYPE_META: Record<string, { icon: LucideIcon; tone: string }> = {
  APPLICATION_ACCEPTED: { icon: CircleCheck, tone: 'green' },
  APPLICATION_REJECTED: { icon: CircleX, tone: 'grey' },
  APPLICATION_COMPLETED: { icon: CheckCheck, tone: 'purple' },
  MENTOR_REVIEW: { icon: Star, tone: 'amber' },
  TIER_UPGRADE: { icon: Rocket, tone: 'purple' },
  NEW_APPLICANT: { icon: UserPlus, tone: 'blue' },
  JOB_POSTED: { icon: Briefcase, tone: 'blue' },
  BADGE_EARNED: { icon: Trophy, tone: 'amber' },
};

const timeAgo = (date: string) => {
  const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

const groupOf = (date: string) => {
  const diff = Math.round((startOfDay(new Date()) - startOfDay(new Date(date))) / 86400000);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return 'Earlier';
};

// Tells the top bar to refresh its unread dot
const announceChange = () => window.dispatchEvent(new Event('freshfly:notifications-changed'));

export default function Notifications() {
  const navigate = useNavigate();
  const toast = useToast();

  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    api.get('/notifications')
      .then(res => setItems((res.data as { notifications: Notification[] }).notifications))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const unread = items.filter(n => !n.read).length;
  const shown = filter === 'UNREAD' ? items.filter(n => !n.read) : items;

  const groups = useMemo(() => {
    const order = ['Today', 'Yesterday', 'Earlier'];
    return order
      .map(label => ({ label, list: shown.filter(n => groupOf(n.createdAt) === label) }))
      .filter(g => g.list.length > 0);
  }, [shown]);

  const open = (n: Notification) => {
    if (!n.read) {
      setItems(prev => prev.map(x => (x.id === n.id ? { ...x, read: true } : x)));
      api.put(`/notifications/${n.id}/read`)
        .then(announceChange)
        .catch(() => setItems(prev => prev.map(x => (x.id === n.id ? { ...x, read: false } : x))));
    }
    if (n.link) navigate(n.link);
  };

  const markAll = async () => {
    setMarkingAll(true);
    try {
      await api.put('/notifications/read/all');
      setItems(prev => prev.map(n => ({ ...n, read: true })));
      announceChange();
    } catch {
      toast.error('Could not mark notifications as read.');
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <PageLayout>
      <div className="pk-page">
        <div className="pk-header">
          <div>
            <h1 className="pk-title">Notifications</h1>
            <p className="pk-subtitle">
              {unread > 0 ? `${unread} unread` : "You're all caught up"}
            </p>
          </div>
          {unread > 0 && (
            <Button variant="secondary" size="sm" icon={<CheckCheck size={15} />} loading={markingAll} onClick={markAll}>
              Mark all read
            </Button>
          )}
        </div>

        <div className="pk-pills" role="group" aria-label="Filter notifications">
          <button type="button" className={`pk-pill${filter === 'ALL' ? ' active' : ''}`}
            aria-pressed={filter === 'ALL'} onClick={() => setFilter('ALL')}>
            All ({items.length})
          </button>
          <button type="button" className={`pk-pill${filter === 'UNREAD' ? ' active' : ''}`}
            aria-pressed={filter === 'UNREAD'} onClick={() => setFilter('UNREAD')}>
            Unread ({unread})
          </button>
        </div>

        {loading ? (
          <SkeletonList count={3} />
        ) : groups.length === 0 ? (
          <div className="pk-card">
            <EmptyState
              icon={<Bell size={28} />}
              title={filter === 'UNREAD' ? 'No unread notifications' : 'No notifications yet'}
              description={
                filter === 'UNREAD'
                  ? "You've read everything. Nice."
                  : 'Applications, reviews, badges and tier changes will show up here.'
              }
            />
          </div>
        ) : (
          groups.map(g => (
            <section key={g.label} className="nt-group">
              <div className="nt-group-title">{g.label}</div>
              <div className="nt-list">
                {g.list.map(n => {
                  const meta = TYPE_META[n.type] ?? { icon: Bell, tone: 'blue' };
                  const Icon = meta.icon;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      className={`nt-item${n.read ? '' : ' unread'}`}
                      onClick={() => open(n)}
                    >
                      <span className={`nt-icon ${meta.tone}`}><Icon size={20} aria-hidden="true" /></span>
                      <span className="nt-body">
                        <span className="nt-title">{n.title}</span>
                        <span className="nt-msg" style={{ display: 'block' }}>{n.message}</span>
                        <span className="nt-time" style={{ display: 'block' }}>{timeAgo(n.createdAt)}</span>
                      </span>
                      {!n.read && <span className="nt-dot" aria-label="Unread" />}
                    </button>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </PageLayout>
  );
}