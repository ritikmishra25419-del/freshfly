import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import '../styles/feedback.css';
import { MessageSquare } from 'lucide-react';

const categories = [
  { value: 'BUG', label: '🐞 Bug' },
  { value: 'IDEA', label: '💡 Idea' },
  { value: 'OTHER', label: '💬 Other' },
];

export default function FeedbackButton() {
  const { user } = useAuth();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState('IDEA');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  if ((user?.role as string) === 'ADMIN') return null;

  const close = () => {
    setOpen(false);
    setTimeout(() => { setDone(false); setError(''); }, 200);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await api.post('/feedback', { category, message, page: location.pathname });
      setDone(true);
      setMessage('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not send feedback.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
          <button className="fb-fab" onClick={() => setOpen(true)} aria-label="Send feedback">
  <MessageSquare size={16} aria-hidden="true" />
  <span className="fb-label">Feedback</span>
</button>

      {open && (
        <div className="fb-overlay" onClick={close}>
          <div className="fb-modal" onClick={e => e.stopPropagation()}>
            <button className="fb-close" onClick={close} aria-label="Close">✕</button>

            {done ? (
              <div className="fb-done">
                <div className="fb-done-icon">🙏</div>
                <div className="fb-title">Thank you!</div>
                <div className="fb-sub">Your feedback was sent. It really helps while FreshFly is in beta.</div>
                <button className="fb-submit" onClick={close}>Close</button>
              </div>
            ) : (
              <>
                <div className="fb-title">Send feedback</div>
                <div className="fb-sub">Found a bug, have an idea, or something confusing? Tell us.</div>
                <form onSubmit={submit}>
                  <div className="fb-cats">
                    {categories.map(c => (
                      <button
                        type="button"
                        key={c.value}
                        className={`fb-cat ${category === c.value ? 'active' : ''}`}
                        onClick={() => setCategory(c.value)}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    className="fb-textarea"
                    rows={5}
                    placeholder="What happened, or what would you like to see?"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    required
                  />
                  {error && <div className="fb-error">{error}</div>}
                  <button type="submit" className="fb-submit" disabled={sending || message.trim().length < 5}>
                    {sending ? 'Sending...' : 'Send feedback →'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}