import React from 'react';
import { redirect } from 'next/navigation';
import { dataStore } from '@/lib/db/data-store';
import { DashboardView } from '@/components/dashboard/dashboard-view';
import { getSessionUser } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getSessionUser();
  if (!session) {
    redirect('/login');
  }

  const dashboardData = await dataStore.getDashboardData(session.userId);

  return <DashboardView data={dashboardData} userName={session.name} />;
}
