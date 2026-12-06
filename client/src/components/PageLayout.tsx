import type { ReactNode } from 'react';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import TopBar from './TopBar';
import FeedbackButton from './FeedbackButton';
import '../styles/sidebar.css';
import '../styles/pagelayout.css';
import '../styles/mobilenav.css';

interface Props {
  children: ReactNode;
}

export default function PageLayout({ children }: Props) {
  return (
    <div className="page-layout">
      <Sidebar />
      <div className="page-content">
        <TopBar />
        {children}
      </div>
      <MobileNav />
      <FeedbackButton />
    </div>
  );
}