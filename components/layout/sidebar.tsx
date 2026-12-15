'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useNavigation } from '@/components/layout/navigation-context';
import {
  LayoutDashboard,
  SunMedium,
  Briefcase,
  Layers,
  Zap,
  Tag,
  Server,
  Calendar,
  GanttChart,
  Bell,
  BarChart3,
  FileCode,
  Users,
  Settings,
  X,
  ChevronRight,
  GitBranch,
  Milestone,
  LogOut,
} from 'lucide-react';

interface SidebarProps {
  user?: {
    name: string;
    email: string;
    role: string;
  };
}

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'My Day', href: '/my-day', icon: SunMedium, highlightBadge: 'Today' },
  { label: 'My Work', href: '/my-work', icon: Briefcase },
  { label: 'User Stories', href: '/stories', icon: Layers },
  { label: 'Stages', href: '/stages', icon: Milestone, highlightDot: true },
  { label: 'Quick Tasks', href: '/quick-tasks', icon: Zap },
  { label: 'Releases', href: '/releases', icon: Tag },
  { label: 'Environments', href: '/environments', icon: Server },
  { label: 'Calendar', href: '/calendar', icon: Calendar },
  { label: 'Timeline', href: '/timeline', icon: GanttChart },
  { label: 'Reminders', href: '/reminders', icon: Bell },
  { label: 'Reports', href: '/reports', icon: BarChart3 },
  { label: 'Templates', href: '/templates', icon: FileCode },
  { label: 'People', href: '/people', icon: Users },
  { label: 'Settings', href: '/settings', icon: Settings },
];

function NavContent({
  onCloseMobile,
  pathname,
  user,
}: {
  onCloseMobile?: () => void;
  pathname: string;
  user?: SidebarProps['user'];
}) {
  const router = useRouter();
  const [pipelineStats, setPipelineStats] = useState<{ completionRate: number; totalStories: number }>({
    completionRate: 0,
    totalStories: 0,
  });
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    fetch('/api/reports')
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data?.overview) {
          setPipelineStats({
            completionRate: res.data.overview.completionRate ?? 0,
            totalStories: res.data.overview.totalStories ?? 0,
          });
        }
      })
      .catch(() => {});
  }, [pathname]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      if (onCloseMobile) onCloseMobile();
      router.push('/login');
      router.refresh();
    }
  };

  return (
    <div className="flex flex-col h-full bg-surface border-r border-subtle">
      {/* Brand Header */}
      <div className="p-4 border-b border-subtle flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-white shadow-sm font-bold text-sm tracking-wider">
            <GitBranch className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-primary-color group-hover:text-brand transition-colors">
              FlowTrack
            </div>
            <div className="text-[10px] text-secondary-color uppercase tracking-wider font-mono">
              Delivery Center
            </div>
          </div>
        </Link>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1 rounded-md text-secondary-color hover:text-primary-color"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-brand/10 text-brand font-semibold shadow-xs border border-brand/20'
                  : 'text-secondary-color hover:text-primary-color hover:bg-surface-elevated'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-brand' : 'text-muted-color group-hover:text-primary-color'}`} />
                <span className="truncate">{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {item.highlightBadge && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-brand text-white shadow-xs">
                    {item.highlightBadge}
                  </span>
                )}
                {item.highlightDot && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Delivery Stages" />
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-brand" />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-subtle bg-surface-subtle/50 space-y-2.5">
        <div className="p-2.5 rounded-lg border border-subtle bg-surface">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-secondary-color">Delivery Stage</span>
            <span className="font-mono text-emerald-400 font-medium">DEV → PROD</span>
          </div>
          <div className="w-full bg-surface-elevated rounded-full h-1.5 overflow-hidden">
            <div className="bg-brand h-1.5 rounded-full transition-all" style={{ width: `${pipelineStats.completionRate}%` }} />
          </div>
          <div className="flex justify-between items-center text-[10px] text-muted-color mt-1">
            <span>{pipelineStats.totalStories} Stories Tracked</span>
            <span className="tabular-nums font-mono">{pipelineStats.completionRate}%</span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-subtle bg-surface hover:bg-rose-500/10 hover:border-rose-500/30 hover:text-rose-400 text-secondary-color text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
        >
          <span className="truncate">{user?.name ? `Sign out (${user.name})` : 'Logout'}</span>
          <LogOut className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const { isMobileNavOpen, closeMobileNav } = useNavigation();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 h-screen sticky top-0 z-30">
        <NavContent pathname={pathname} user={user} />
      </aside>

      {/* Mobile Drawer */}
      {isMobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex animate-in fade-in duration-200">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={closeMobileNav}
            aria-label="Close menu backdrop"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 animate-in slide-in-from-left duration-200 shadow-2xl">
            <NavContent onCloseMobile={closeMobileNav} pathname={pathname} user={user} />
          </div>
        </div>
      )}
    </>
  );
}
