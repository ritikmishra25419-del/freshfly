import { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import PageLayout from '../components/PageLayout';
import '../styles/admin.css';

interface Stats {
  users: number; freshers: number; clients: number; mentors: number;
  suspended: number; posts: number; jobs: number; applications: number;
}

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  suspended: boolean;
  emailVerified: boolean;
  createdAt: string;
}

interface AdminComment {
  id: number;
  content: string;
  createdAt: string;
  user: { id: number; name: string };
}

interface AdminPost {
  id: number;
  title: string;
  content: string;
  type: string;
  createdAt: string;
  user: { id: number; name: string };
  comments: AdminComment[];
}

const fmt = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Admin() {
  const { user } = useAuth();
  const isAdmin = (user?.role as string) === 'ADMIN';

  const [tab, setTab] = useState<'users' | 'community'>('users');
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [openPost, setOpenPost] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const flash = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 3000);
  };

  const loadStats = useCallback(() => {
    api.get('/admin/stats')
      .then(res => setStats(res.data as Stats))
      .catch(console.error);
  }, []);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (roleFilter !== 'ALL') params.append('role', roleFilter);
      const res = await api.get(`/admin/users?${params.toString()}`);
      setUsers((res.data as { users: AdminUser[] }).users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/posts');
      setPosts((res.data as { posts: AdminPost[] }).posts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) loadStats();
  }, [isAdmin, loadStats]);

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === 'users') {
      const t = setTimeout(loadUsers, 300);
      return () => clearTimeout(t);
    }
    loadPosts();
  }, [isAdmin, tab, loadUsers, loadPosts]);

  const toggleSuspend = async (u: AdminUser) => {
    const action = u.suspended ? 'reactivate' : 'suspend';
    if (!window.confirm(`Are you sure you want to ${action} ${u.name}?`)) return;
    try {
      await api.put(`/admin/users/${u.id}/suspend`, { suspended: !u.suspended });
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, suspended: !u.suspended } : x));
      loadStats();
      flash(u.suspended ? 'User reactivated.' : 'User suspended.');
    } catch (err: any) {
      flash(err.response?.data?.message || 'Action failed.');
    }
  };

  const deletePost = async (p: AdminPost) => {
    if (!window.confirm(`Delete the post "${p.title}" and all its comments?`)) return;
    try {
      await api.delete(`/admin/posts/${p.id}`);
      setPosts(prev => prev.filter(x => x.id !== p.id));
      loadStats();
      flash('Post deleted.');
    } catch (err: any) {
      flash(err.response?.data?.message || 'Delete failed.');
    }
  };

  const deleteComment = async (postId: number, c: AdminComment) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/admin/comments/${c.id}`);
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, comments: p.comments.filter(x => x.id !== c.id) } : p
      ));
      flash('Comment deleted.');
    } catch (err: any) {
      flash(err.response?.data?.message || 'Delete failed.');
    }
  };

  if (!isAdmin) {
    return (
      <PageLayout>
        <div className="admin-main">
          <div className="admin-empty">
            <div className="admin-empty-icon">🔒</div>
            You need admin access to view this page.
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="admin-main">
        <h1 className="admin-title">Admin</h1>
        <p className="admin-subtitle">Manage users and keep the community safe</p>

        {stats && (
          <div className="admin-stats">
            <div className="admin-stat"><div className="admin-stat-num">{stats.users}</div><div className="admin-stat-label">Users</div></div>
            <div className="admin-stat"><div className="admin-stat-num">{stats.freshers}</div><div className="admin-stat-label">Freshers</div></div>
            <div className="admin-stat"><div className="admin-stat-num">{stats.clients}</div><div className="admin-stat-label">Clients</div></div>
            <div className="admin-stat"><div className="admin-stat-num">{stats.mentors}</div><div className="admin-stat-label">Mentors</div></div>
            <div className="admin-stat"><div className="admin-stat-num">{stats.jobs}</div><div className="admin-stat-label">Jobs</div></div>
            <div className="admin-stat"><div className="admin-stat-num">{stats.applications}</div><div className="admin-stat-label">Applications</div></div>
            <div className="admin-stat"><div className="admin-stat-num">{stats.posts}</div><div className="admin-stat-label">Posts</div></div>
            <div className="admin-stat"><div className="admin-stat-num">{stats.suspended}</div><div className="admin-stat-label">Suspended</div></div>
          </div>
        )}

        {message && <div className="admin-flash">{message}</div>}

        <div className="admin-tabs">
          <button className={`admin-tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
            👤 Users
          </button>
          <button className={`admin-tab ${tab === 'community' ? 'active' : ''}`} onClick={() => setTab('community')}>
            👥 Community
          </button>
        </div>

        {tab === 'users' && (
          <>
            <div className="admin-filters">
              <input
                className="admin-search"
                placeholder="Search by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <select className="admin-select" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
                <option value="ALL">All roles</option>
                <option value="FRESHER">Freshers</option>
                <option value="CLIENT">Clients</option>
                <option value="MENTOR">Mentors</option>
                <option value="ADMIN">Admins</option>
              </select>
            </div>

            {loading ? (
              <div className="admin-empty">Loading users...</div>
            ) : users.length === 0 ? (
              <div className="admin-empty">No users match your search.</div>
            ) : (
              <div className="admin-list">
                {users.map(u => (
                  <div key={u.id} className={`admin-row ${u.suspended ? 'suspended' : ''}`}>
                    <div className="admin-row-main">
                      <div className="admin-row-name">
                        {u.name}
                        <span className="admin-pill">{u.role}</span>
                        {u.suspended && <span className="admin-pill admin-pill-red">Suspended</span>}
                        {!u.emailVerified && <span className="admin-pill admin-pill-grey">Unverified</span>}
                      </div>
                      <div className="admin-row-sub">{u.email} · Joined {fmt(u.createdAt)}</div>
                    </div>
                    {u.role !== 'ADMIN' && u.id !== user?.id && (
                      <button
                        className={u.suspended ? 'admin-btn' : 'admin-btn admin-btn-danger'}
                        onClick={() => toggleSuspend(u)}
                      >
                        {u.suspended ? 'Reactivate' : 'Suspend'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'community' && (
          loading ? (
            <div className="admin-empty">Loading posts...</div>
          ) : posts.length === 0 ? (
            <div className="admin-empty">No community posts yet.</div>
          ) : (
            <div className="admin-list">
              {posts.map(p => (
                <div key={p.id} className="admin-post">
                  <div className="admin-row">
                    <div className="admin-row-main">
                      <div className="admin-row-name">
                        {p.title}
                        <span className="admin-pill">{p.type}</span>
                      </div>
                      <div className="admin-row-sub">by {p.user.name} · {fmt(p.createdAt)}</div>
                      <div className="admin-post-body">{p.content}</div>
                    </div>
                    <div className="admin-row-actions">
                      <button className="admin-btn" onClick={() => setOpenPost(openPost === p.id ? null : p.id)}>
                        💬 {p.comments.length}
                      </button>
                      <button className="admin-btn admin-btn-danger" onClick={() => deletePost(p)}>
                        Delete
                      </button>
                    </div>
                  </div>

                  {openPost === p.id && (
                    <div className="admin-comments">
                      {p.comments.length === 0 ? (
                        <div className="admin-row-sub">No comments.</div>
                      ) : (
                        p.comments.map(c => (
                          <div key={c.id} className="admin-comment">
                            <div>
                              <strong>{c.user.name}</strong> · {fmt(c.createdAt)}
                              <div className="admin-comment-text">{c.content}</div>
                            </div>
                            <button className="admin-btn admin-btn-danger" onClick={() => deleteComment(p.id, c)}>
                              Delete
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </PageLayout>
  );
}