import { useState } from 'react';
import api from '../services/api';
import '../styles/feedback.css';

interface Props {
  postId: number;
  postTitle: string;
  onClose: () => void;
  onDone: (message: string) => void;
}

const reasons = [
  { value: 'SPAM', label: 'Spam or scam' },
  { value: 'HARASSMENT', label: 'Harassment or hate' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate content' },
  { value: 'OTHER', label: 'Something else' },
];

export default function ReportModal({ postId, postTitle, onClose, onDone }: Props) {
  const [reason, setReason] = useState('SPAM');
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await api.post(`/community/${postId}/report`, { reason, details });
      onDone((res.data as { message: string }).message);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not send report.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fb-overlay" onClick={onClose}>
      <div className="fb-modal" onClick={e => e.stopPropagation()}>
        <button className="fb-close" onClick={onClose} aria-label="Close">✕</button>
        <div className="fb-title">Report this post</div>
        <div className="fb-sub">"{postTitle}" will be reviewed by an admin.</div>

        <form onSubmit={submit}>
          <div className="fb-reasons">
            {reasons.map(r => (
              <label key={r.value} className={`fb-reason ${reason === r.value ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="reason"
                  value={r.value}
                  checked={reason === r.value}
                  onChange={() => setReason(r.value)}
                />
                {r.label}
              </label>
            ))}
          </div>
          <textarea
            className="fb-textarea"
            rows={3}
            placeholder="Anything else we should know? (optional)"
            value={details}
            onChange={e => setDetails(e.target.value)}
          />
          {error && <div className="fb-error">{error}</div>}
          <button type="submit" className="fb-submit" disabled={sending}>
            {sending ? 'Sending...' : 'Send report →'}
          </button>
        </form>
      </div>
    </div>
  );
}