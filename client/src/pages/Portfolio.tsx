import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, FolderOpen, GitBranch, Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import PageLayout from '../components/PageLayout';
import { Button, EmptyState, Sheet, SkeletonList, useConfirm, useToast } from '../components/ui';
import '../styles/pagekit.css';
import '../styles/portfoliopage.css';

interface Project {
  id: number;
  title: string;
  description: string;
  techStack: string;
  githubUrl: string | null;
  liveUrl: string | null;
  createdAt: string;
}

interface ProjectForm {
  title: string;
  description: string;
  techStack: string;
  githubUrl: string;
  liveUrl: string;
}

const emptyForm: ProjectForm = { title: '', description: '', techStack: '', githubUrl: '', liveUrl: '' };

const GRADIENTS = [
  'linear-gradient(135deg, #2563EB, #38BDF8)',
  'linear-gradient(135deg, #7C3AED, #A78BFA)',
  'linear-gradient(135deg, #0D9488, #5EEAD4)',
  'linear-gradient(135deg, #DB2777, #F9A8D4)',
  'linear-gradient(135deg, #EA580C, #FDBA74)',
  'linear-gradient(135deg, #4F46E5, #818CF8)',
];

export default function Portfolio() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const isFresher = user?.role === 'FRESHER';

  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Project | 'new' | null>(null);
  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isFresher) {
      setLoading(false);
      return;
    }
    api.get('/portfolio/my')
      .then(res => setItems((res.data as { items: Project[] }).items))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isFresher]);

  const openNew = () => {
    setForm(emptyForm);
    setError('');
    setEditing('new');
  };

  const openEdit = (p: Project) => {
    setForm({
      title: p.title,
      description: p.description,
      techStack: p.techStack,
      githubUrl: p.githubUrl || '',
      liveUrl: p.liveUrl || '',
    });
    setError('');
    setEditing(p);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      if (editing === 'new') {
        const res = await api.post('/portfolio', form);
        const item = (res.data as { item: Project }).item;
        setItems(prev => [item, ...prev]);
        toast.success('Project added to your portfolio.');
      } else {
        const res = await api.put(`/portfolio/${editing.id}`, form);
        const item = (res.data as { item: Project }).item;
        setItems(prev => prev.map(p => (p.id === item.id ? item : p)));
        toast.success('Project updated.');
      }
      setEditing(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not save the project.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: Project) => {
    const ok = await confirm({
      title: 'Remove this project?',
      message: `"${p.title}" will be removed from your portfolio and your Career Passport.`,
      confirmLabel: 'Remove',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/portfolio/${p.id}`);
      setItems(prev => prev.filter(x => x.id !== p.id));
      toast.success('Project removed.');
    } catch {
      toast.error('Could not remove the project.');
    }
  };

  if (!isFresher) {
    return (
      <PageLayout>
        <div className="pk-page">
          <EmptyState
            icon={<FolderOpen size={28} />}
            title="Portfolios are built by freshers"
            description="Freshers add their projects here to show clients what they can build. You can view a fresher's portfolio from their Career Passport."
            action={<Button onClick={() => navigate('/jobs')}>Browse jobs</Button>}
          />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="pk-page">
        <div className="pk-header">
          <div>
            <h1 className="pk-title">Portfolio</h1>
            <p className="pk-subtitle">
              {items.length} project{items.length === 1 ? '' : 's'}. Clients see these on your Career Passport.
            </p>
          </div>
          <Button icon={<Plus size={16} />} onClick={openNew}>Add project</Button>
        </div>

        {loading ? (
          <SkeletonList count={3} />
        ) : items.length === 0 ? (
          <div className="pk-card">
            <EmptyState
              icon={<FolderOpen size={28} />}
              title="Your portfolio is empty"
              description="Add your first project. Even a practice project helps clients see what you can do."
              action={<Button icon={<Plus size={16} />} onClick={openNew}>Add your first project</Button>}
            />
          </div>
        ) : (
          <div className="pf-grid">
            {items.map(p => {
              const tags = p.techStack.split(',').map(t => t.trim()).filter(Boolean);
              return (
                <article key={p.id} className="pk-card pf-card">
                  <div className="pf-thumb" style={{ background: GRADIENTS[p.id % GRADIENTS.length] }} aria-hidden="true">
                    {p.title.charAt(0).toUpperCase()}
                  </div>
                  <div className="pf-body">
                    <h3 className="pf-title">{p.title}</h3>
                    <p className="pf-desc">{p.description}</p>
                    <div className="pf-tags">
                      {tags.slice(0, 5).map((t, i) => <span key={`${t}-${i}`} className="pk-chip">{t}</span>)}
                    </div>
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
                        {!p.githubUrl && !p.liveUrl && <span className="pf-nolinks">No links added</span>}
                      </div>
                      <div className="pf-actions">
                        <button type="button" className="pk-icon-btn" onClick={() => openEdit(p)} aria-label={`Edit ${p.title}`}>
                          <Pencil size={15} aria-hidden="true" />
                        </button>
                        <button type="button" className="pk-icon-btn danger" onClick={() => remove(p)} aria-label={`Remove ${p.title}`}>
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            <button type="button" className="pf-add" onClick={openNew}>
              <Plus size={26} aria-hidden="true" />
              <span className="pf-add-title">Add a project</span>
              <span className="pf-add-sub">Even a practice project counts. Clients look at portfolios before hiring.</span>
            </button>
          </div>
        )}

        {editing && (
          <Sheet
            title={editing === 'new' ? 'Add a project' : 'Edit project'}
            subtitle="Show clients what you can build."
            onClose={() => setEditing(null)}
            footer={
              <>
                <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" form="project-form" loading={saving}>
                  {editing === 'new' ? 'Add project' : 'Save changes'}
                </Button>
              </>
            }
          >
            <form id="project-form" className="pk-form" onSubmit={save}>
              <div className="pk-field">
                <label htmlFor="pf-title">Project title</label>
                <input id="pf-title" type="text" placeholder="e.g. E-commerce landing page"
                  value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="pk-field">
                <label htmlFor="pf-desc">Description</label>
                <textarea id="pf-desc" rows={4} placeholder="What did you build and what was your part?"
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
              </div>
              <div className="pk-field">
                <label htmlFor="pf-tech">Tech stack</label>
                <input id="pf-tech" type="text" placeholder="React, Node.js, MySQL"
                  value={form.techStack} onChange={e => setForm({ ...form, techStack: e.target.value })} required />
                <span className="pk-hint">Separate with commas.</span>
              </div>
              <div className="pk-form-row">
                <div className="pk-field">
                  <label htmlFor="pf-gh">Code link (optional)</label>
                  <input id="pf-gh" type="url" placeholder="https://github.com/..."
                    value={form.githubUrl} onChange={e => setForm({ ...form, githubUrl: e.target.value })} />
                </div>
                <div className="pk-field">
                  <label htmlFor="pf-live">Live demo (optional)</label>
                  <input id="pf-live" type="url" placeholder="https://myproject.com"
                    value={form.liveUrl} onChange={e => setForm({ ...form, liveUrl: e.target.value })} />
                </div>
              </div>
              {error && <div className="pk-error" role="alert">{error}</div>}
            </form>
          </Sheet>
        )}
      </div>
    </PageLayout>
  );
}