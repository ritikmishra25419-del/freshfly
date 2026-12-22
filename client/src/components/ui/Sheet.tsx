import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import '../../styles/pagekit.css';

interface SheetProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg';
}

export function Sheet({ title, subtitle, onClose, children, footer, size = 'md' }: SheetProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="pk-sheet-overlay" onClick={onClose}>
      <div
        className={`pk-sheet${size === 'lg' ? ' lg' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={e => e.stopPropagation()}
      >
        <div className="pk-sheet-head">
          <div>
            <div className="pk-sheet-title">{title}</div>
            {subtitle && <div className="pk-sheet-sub">{subtitle}</div>}
          </div>
          <button type="button" className="pk-icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="pk-sheet-body">{children}</div>
        {footer && <div className="pk-sheet-foot">{footer}</div>}
      </div>
    </div>
  );
}