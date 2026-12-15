'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Plus, Palette, Command, Menu, GitBranch, LogOut } from 'lucide-react';
import { useTheme } from '@/components/theme/theme-context';
import { useNavigation } from '@/components/layout/navigation-context';
import { CommandPalette } from '@/components/shared/command-palette';
import { QuickCreateModal } from '@/components/shared/quick-create-modal';
import { PWAInstallButton } from '@/components/pwa/pwa-install-button';

interface TopbarProps {
  user?: {
    name: string;
    email: string;
    role: string;
  };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Topbar({ user }: TopbarProps) {
  const router = useRouter();
  const { themeConfig, setIsThemeModalOpen } = useTheme();
  const { toggleMobileNav } = useNavigation();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const [envStatusLabel, setEnvStatusLabel] = useState('Checking...');
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    fetch('/api/environments')
      .then((r) => r.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data?.environments)) {
          const envs = res.data.environments;
          if (envs.length === 0) {
            setEnvStatusLabel('No Envs');
          } else {
            const healthyCount = envs.filter((e: { status: string }) => e.status === 'HEALTHY').length;
            setEnvStatusLabel(`${healthyCount}/${envs.length} Healthy`);
          }
        }
      })
      .catch(() => setEnvStatusLabel('Offline'));
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
    }
  };

  const displayName = user?.name || 'Workspace';
  const displayRole = user?.role || 'Delivery Lead';
  const initials = getInitials(displayName);

  return (
    <>
      <header className="h-14 border-b border-subtle bg-surface px-3 sm:px-4 md:px-6 flex items-center justify-between sticky top-0 z-20 shrink-0 gap-2">
        {/* Left: Mobile Menu Trigger + Brand & Global Search */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-md min-w-0">
          {/* Hamburger on Mobile */}
          <button
            onClick={toggleMobileNav}
            className="md:hidden p-1.5 rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-primary-color shrink-0 transition-colors"
            aria-label="Toggle navigation drawer"
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Brand Icon on Mobile */}
          <Link href="/dashboard" className="md:hidden flex items-center gap-1.5 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center text-white font-bold text-xs shadow-xs">
              <GitBranch className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-xs tracking-tight text-primary-color hidden xs:inline sm:inline">FlowTrack</span>
          </Link>

          {/* Global Search Button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center justify-between flex-1 h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-subtle bg-surface-subtle hover:border-hover hover:bg-surface-elevated text-secondary-color text-xs transition-colors group cursor-pointer min-w-0"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Search className="w-3.5 h-3.5 text-muted-color group-hover:text-primary-color shrink-0" />
              <span className="truncate text-[11px] sm:text-xs">Search stories, code...</span>
            </div>
            <div className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-surface border border-subtle text-[10px] font-mono text-muted-color shrink-0">
              <Command className="w-2.5 h-2.5" />
              <span>K</span>
            </div>
          </button>
        </div>

        {/* Right: Actions, Theme, Profile & Logout */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <PWAInstallButton variant="compact" />

          <button
            onClick={() => setIsQuickCreateOpen(true)}
            className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-brand text-white font-medium text-xs shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">Quick Create</span>
          </button>

          <button
            onClick={() => setIsThemeModalOpen(true)}
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color hover:text-primary-color text-xs transition-colors cursor-pointer"
            title="Change Theme"
          >
            <span
              className="w-3 h-3 rounded-full shrink-0 shadow-xs ring-1 ring-white/10"
              style={{ backgroundColor: themeConfig.primaryHex }}
            />
            <span className="hidden lg:inline text-xs font-medium">{themeConfig.name.split(' ')[0]}</span>
            <Palette className="w-3.5 h-3.5 text-muted-color" />
          </button>

          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-subtle bg-surface-subtle text-[11px] font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-muted-color">ENV:</span>
            <span className="text-primary-color font-semibold">{envStatusLabel}</span>
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-subtle">
            <div className="w-8 h-8 rounded-full bg-surface-elevated border border-subtle flex items-center justify-center text-xs font-semibold text-primary-color">
              {initials}
            </div>
            <div className="hidden md:block text-left text-xs leading-tight">
              <div className="font-medium text-primary-color truncate max-w-[120px]">{displayName}</div>
              <div className="text-[10px] text-muted-color truncate max-w-[120px]">{displayRole}</div>
            </div>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              title="Log out"
              aria-label="Log out"
              className="flex items-center gap-1 h-8 px-2.5 rounded-lg border border-subtle bg-surface-subtle hover:bg-rose-500/10 hover:border-rose-500/30 hover:text-rose-400 text-secondary-color text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{loggingOut ? 'Signing out...' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      <CommandPalette isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <QuickCreateModal isOpen={isQuickCreateOpen} onClose={() => setIsQuickCreateOpen(false)} />
    </>
  );
}
