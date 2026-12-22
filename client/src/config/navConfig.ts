import {
  LayoutDashboard, Briefcase, ClipboardList, FolderOpen, ShieldCheck, Trophy,
  Contact, Map as MapIcon, Users, MessageSquare, Bell, Settings, Star, Activity,
  Wrench, Send, Plus,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  mobileLabel?: string;
  end?: boolean;
}

export interface FabAction {
  label: string;
  path: string;
  icon: LucideIcon;
  state?: Record<string, unknown>;
}

export const themeColors: Record<string, string> = {
  ocean: '#2563EB',
  midnight: '#0F172A',
};

const home: NavItem = { label: 'Home', path: '/profile', icon: LayoutDashboard };
const jobs: NavItem = { label: 'Jobs', path: '/jobs', icon: Briefcase };
const applications: NavItem = { label: 'Applications', path: '/applications', icon: ClipboardList };
const portfolio: NavItem = { label: 'Portfolio', path: '/portfolio', icon: FolderOpen };
const skills: NavItem = { label: 'Skills', path: '/skills', icon: ShieldCheck };
const badges: NavItem = { label: 'Badges', path: '/badges', icon: Trophy };
const passport: NavItem = { label: 'Career Passport', path: '/passport', icon: Contact, mobileLabel: 'Passport' };
const roadmap: NavItem = { label: 'Roadmap', path: '/roadmap', icon: MapIcon };
const community: NavItem = { label: 'Community', path: '/community', icon: Users };
const messages: NavItem = { label: 'Messages', path: '/messages', icon: MessageSquare };
const notifications: NavItem = { label: 'Notifications', path: '/notifications', icon: Bell, mobileLabel: 'Alerts' };
const settings: NavItem = { label: 'Settings', path: '/settings', icon: Settings };
const reviewQueue: NavItem = { label: 'Review Queue', path: '/mentor', icon: Star, mobileLabel: 'Reviews' };
const admin: NavItem = { label: 'Admin', path: '/admin', icon: Wrench, end: true };
const metrics: NavItem = { label: 'Metrics', path: '/admin/metrics', icon: Activity };

interface RoleNav {
  items: NavItem[];   // desktop sidebar
  tabs: NavItem[];    // mobile bottom bar (the Profile tab is added automatically)
  fab?: FabAction;    // centre action button on mobile
}

const ROLE_NAV: Record<string, RoleNav> = {
  FRESHER: {
    items: [home, jobs, applications, portfolio, skills, badges, passport, roadmap, community, messages, notifications, settings],
    tabs: [home, applications, community],
    fab: { label: 'Explore jobs', path: '/jobs', icon: Send },
  },
  CLIENT: {
    items: [home, jobs, applications, community, messages, notifications, settings],
    tabs: [home, applications, messages],
    fab: { label: 'Post a job', path: '/jobs', icon: Plus, state: { openPost: true } },
  },
  MENTOR: {
    items: [reviewQueue, jobs, applications, roadmap, community, messages, notifications, settings],
    tabs: [reviewQueue, applications, community, messages],
  },
  ADMIN: {
    items: [admin, metrics, community, notifications, settings],
    tabs: [admin, metrics, community, notifications],
  },
};

export function getNavItems(role?: string) {
  const nav = ROLE_NAV[role ?? ''] ?? ROLE_NAV.FRESHER;
  const tabPaths = new Set(nav.tabs.map(t => t.path));
  return {
    items: nav.items,
    tabs: nav.tabs,
    fab: nav.fab,
    overflow: nav.items.filter(i => !tabPaths.has(i.path)),
  };
}