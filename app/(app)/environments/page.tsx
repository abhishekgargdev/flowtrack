import React from 'react';
import { redirect } from 'next/navigation';
import { dataStore } from '@/lib/db/data-store';
import { EnvironmentBoard } from '@/components/environments/environment-board';
import { Server } from 'lucide-react';
import { getSessionUser } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';

export default async function EnvironmentsPage() {
  const session = await getSessionUser();
  if (!session) {
    redirect('/login');
  }

  const [environments, deployments] = await Promise.all([
    dataStore.getEnvironments(session.userId),
    dataStore.getDeployments(session.userId),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 mb-1">
            <Server className="w-4 h-4" />
            <span>Infrastructure & Staging Gateways</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Environment Matrix (DEV → UAT → N2P → PROD)
          </h1>
          <p className="text-xs text-secondary-color">
            Real-time cluster versions, deployment logs, active branches, and rollback history.
          </p>
        </div>
      </div>

      <EnvironmentBoard environments={environments} deployments={deployments} />
    </div>
  );
}
