import React from 'react';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { NavigationProvider } from '@/components/layout/navigation-context';
import { OfflineIndicator } from '@/components/pwa/offline-indicator';
import { getSessionUser } from '@/lib/auth-server';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionUser();
  if (!session) {
    redirect('/login');
  }

  return (
    <NavigationProvider>
      <div className="flex min-h-screen bg-app">
        <Sidebar user={{ name: session.name, email: session.email, role: session.role }} />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Topbar user={{ name: session.name, email: session.email, role: session.role }} />
          <main className="flex-1 p-3 sm:p-5 md:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0 overflow-x-hidden">
            {children}
          </main>
        </div>
        <OfflineIndicator />
      </div>
    </NavigationProvider>
  );
}
