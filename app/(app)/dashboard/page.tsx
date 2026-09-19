import React from 'react';
import { dataStore } from '@/lib/db/data-store';
import { DashboardView } from '@/components/dashboard/dashboard-view';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const dashboardData = dataStore.getDashboardData();

  return <DashboardView data={dashboardData} />;
}
