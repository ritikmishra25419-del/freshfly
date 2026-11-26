import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LEGAL } from '../config/legal';
import '../styles/legal.css';

interface Props {
  title: string;
  children: ReactNode;
}

export default function LegalLayout({ title, children }: Props) {
  return (
    <div className="legal-page">
      <div className="legal-card">
        <Link to="/" className="legal-back">← Back to {LEGAL.appName}</Link>
        <h1 className="legal-title">{title}</h1>
        <div className="legal-updated">Last updated: {LEGAL.updated}</div>
        {children}
      </div>
    </div>
  );
}