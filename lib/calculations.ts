import { HealthStatus, StoryStage, UserStory, DailyTask, MasterStage, EnvironmentCode } from '@/types';

/**
 * Calculates story progress based on active stages completed
 * Excludes SKIPPED and CANCELLED stages unless they are the only ones
 */
export function calculateStoryProgress(stages: StoryStage[]): number {
  if (!stages || stages.length === 0) return 0;

  const validStages = stages.filter(
    (s) => s.status !== 'CANCELLED' && s.status !== 'SKIPPED'
  );

  if (validStages.length === 0) return 100;

  const completedCount = validStages.filter((s) => s.status === 'COMPLETED').length;
  const inProgressCount = validStages.filter((s) => s.status === 'IN_PROGRESS').length;

  // Each in_progress stage grants 40% weight
  const progressScore = (completedCount * 1.0 + inProgressCount * 0.4) / validStages.length;
  return Math.min(100, Math.round(progressScore * 100));
}

/**
 * Calculates delay in calendar days relative to planned end
 * Returns 0 if not overdue or finished on time.
 */
export function calculateDelay(plannedEndStr: string, actualEndStr?: string): number {
  if (!plannedEndStr) return 0;

  const plannedDate = new Date(plannedEndStr);
  if (isNaN(plannedDate.getTime())) return 0;

  let comparisonDate: Date;

  if (actualEndStr) {
    const actualDate = new Date(actualEndStr);
    if (!isNaN(actualDate.getTime())) {
      comparisonDate = actualDate;
    } else {
      comparisonDate = new Date();
    }
  } else {
    // Current date
    comparisonDate = new Date();
  }

  // Normalize to midnight UTC for fair day calculation
  const pMs = new Date(plannedDate.getFullYear(), plannedDate.getMonth(), plannedDate.getDate()).getTime();
  const cMs = new Date(comparisonDate.getFullYear(), comparisonDate.getMonth(), comparisonDate.getDate()).getTime();

  if (cMs <= pMs) {
    return 0; // Not delayed
  }

  const diffDays = Math.ceil((cMs - pMs) / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/**
 * Evaluates health status for a story based on stage states, delays, and blockers
 */
export function calculateStoryHealth(
  story: Partial<UserStory>,
  stages: StoryStage[] = []
): HealthStatus {
  if (story.status === 'COMPLETED') return 'ON_TRACK';
  if (story.status === 'BLOCKED') return 'BLOCKED';

  // Check if any active stage is blocked
  const hasBlockedStage = stages.some((s) => s.status === 'BLOCKED');
  if (hasBlockedStage) return 'BLOCKED';

  // Check story-level or stage-level delays
  const storyDelay = story.plannedEnd ? calculateDelay(story.plannedEnd, story.actualEnd) : 0;
  const maxStageDelay = stages.reduce(
    (max, s) => Math.max(max, calculateDelay(s.plannedEnd, s.actualEnd)),
    0
  );

  const delay = Math.max(storyDelay, maxStageDelay);

  if (delay >= 3) return 'DELAYED';
  if (delay > 0 || stages.some((s) => s.status === 'WAITING')) return 'AT_RISK';

  return 'ON_TRACK';
}

/**
 * Generates Friendly, Professional, and Urgent follow-up reminder messages
 */
export function generateReminderMessages(params: {
  storyNumber: string;
  stageName: string;
  recipientName: string;
  plannedEnd: string;
  daysLate?: number;
}) {
  const { storyNumber, stageName, recipientName, plannedEnd, daysLate = 0 } = params;
  const deadlineNote = daysLate > 0 ? `which was due ${daysLate} day(s) ago (${plannedEnd})` : `which is scheduled for completion today (${plannedEnd})`;

  return {
    friendly: `Hi ${recipientName}, just a gentle reminder regarding the "${stageName}" stage for ${storyNumber}. The target completion was ${plannedEnd}. Could you please let me know once it is wrapped up? Thanks a lot!`,
    professional: `Hi ${recipientName}, following up on the "${stageName}" stage for ${storyNumber}, ${deadlineNote}. Please share an update on the current progress and expected signoff time so we can align the downstream environments.`,
    urgent: `URGENT: Hi ${recipientName}, the "${stageName}" stage for ${storyNumber} is currently pending (${daysLate > 0 ? `+${daysLate} days past planned date` : 'due today'}) and poses an immediate risk to the planned Go-Live schedule. Please provide an immediate status update and blocker resolution.`
  };
}

/**
 * Computes day overview metrics for Daily Task List Planner
 */
export function calculateDayOverview(dailyTasks: DailyTask[]) {
  const total = dailyTasks.length;
  const completed = dailyTasks.filter((t) => t.completed).length;
  const remaining = total - completed;
  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  const totalMinutes = dailyTasks.reduce((sum, t) => sum + (t.estimatedMinutes || 30), 0);
  const completedMinutes = dailyTasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + (t.estimatedMinutes || 30), 0);
  const remainingMinutes = totalMinutes - completedMinutes;

  const morningTasks = dailyTasks.filter((t) => t.timeBlock === 'MORNING');
  const afternoonTasks = dailyTasks.filter((t) => t.timeBlock === 'AFTERNOON');
  const eveningTasks = dailyTasks.filter((t) => t.timeBlock === 'EVENING');

  return {
    total,
    completed,
    remaining,
    completionPercentage,
    totalHours: (totalMinutes / 60).toFixed(1),
    remainingHours: (remainingMinutes / 60).toFixed(1),
    morningCount: morningTasks.length,
    afternoonCount: afternoonTasks.length,
    eveningCount: eveningTasks.length,
  };
}

const DEFAULT_STAGE_DEFINITIONS: {
  name: string;
  code: string;
  environment: EnvironmentCode | 'NONE';
  defaultTeamCode: string;
  estimatedDays: number;
  defaultChecklist: string[];
}[] = [
  { name: 'Partner Discussion', code: 'PARTNER', environment: 'NONE', defaultTeamCode: 'BIZ', estimatedDays: 2, defaultChecklist: ['Review business scope', 'Identify API dependencies', 'Signoff initial brief'] },
  { name: 'Development', code: 'DEV', environment: 'DEV', defaultTeamCode: 'BE', estimatedDays: 5, defaultChecklist: ['Unit tests written & passing', 'Error handling completed', 'PR opened & linked'] },
  { name: 'Program Specification', code: 'SPEC', environment: 'NONE', defaultTeamCode: 'BE', estimatedDays: 2, defaultChecklist: ['Architecture RFC approved', 'Schema migration defined'] },
  { name: 'Code Review', code: 'CR', environment: 'DEV', defaultTeamCode: 'BE', estimatedDays: 2, defaultChecklist: ['Static analysis passed', 'Peer approvals received'] },
  { name: 'Test Scenario Delivery', code: 'TSD', environment: 'NONE', defaultTeamCode: 'QA', estimatedDays: 2, defaultChecklist: ['Test scenarios documented', 'Boundary conditions mapped'] },
  { name: 'IT UAT', code: 'IT_UAT', environment: 'UAT', defaultTeamCode: 'QA', estimatedDays: 3, defaultChecklist: ['Regression suite executed', 'Zero P1 bugs open'] },
  { name: 'Business UAT', code: 'BIZ_UAT', environment: 'UAT', defaultTeamCode: 'BIZ', estimatedDays: 3, defaultChecklist: ['Stakeholder acceptance demo', 'Edge case sign-off'] },
  { name: 'N2P Patch Delivery', code: 'N2P_DEP', environment: 'N2P', defaultTeamCode: 'OPS', estimatedDays: 1, defaultChecklist: ['Tag release branch', 'Deploy to N2P staging cluster'] },
  { name: 'N2P Testing', code: 'N2P_TST', environment: 'N2P', defaultTeamCode: 'QA', estimatedDays: 2, defaultChecklist: ['Smoke tests passed', 'Latency benchmarks verified'] },
  { name: 'InfoSec', code: 'SEC', environment: 'N2P', defaultTeamCode: 'SEC', estimatedDays: 2, defaultChecklist: ['Vulnerability scan clear', 'InfoSec sign-off'] },
  { name: 'Production Patch Delivery', code: 'PROD_DEP', environment: 'PROD', defaultTeamCode: 'REL', estimatedDays: 1, defaultChecklist: ['Change pack approved', 'Rollback plan verified'] },
  { name: 'Go Live', code: 'GOLIVE', environment: 'PROD', defaultTeamCode: 'REL', estimatedDays: 1, defaultChecklist: ['Production cutover verified', 'Telemetry healthy'] },
];

function addDaysIso(baseDateStr: string, days: number): string {
  const base = new Date(baseDateStr);
  if (isNaN(base.getTime())) {
    const now = new Date();
    now.setDate(now.getDate() + days);
    return now.toISOString().split('T')[0];
  }
  base.setDate(base.getDate() + days);
  return base.toISOString().split('T')[0];
}

/**
 * Builds an ordered stage ladder for a newly created story from DB master stages or structural defaults.
 */
export function buildStandardStages(
  storyId: string,
  options?: {
    plannedStart?: string;
    ownerId?: string;
    ownerName?: string;
    teamId?: string;
    teamName?: string;
    repository?: string;
    branch?: string;
    masterStages?: (Pick<MasterStage, 'name' | 'order' | 'environment' | 'defaultTeamCode' | 'estimatedDays' | 'defaultChecklist'> & { code?: string })[];
  }
): StoryStage[] {
  const startBase = options?.plannedStart || new Date().toISOString().split('T')[0];
  const defs =
    options?.masterStages && options.masterStages.length > 0
      ? [...options.masterStages].sort((a, b) => a.order - b.order)
      : DEFAULT_STAGE_DEFINITIONS.map((d, idx) => ({ ...d, order: idx + 1 }));

  let dayCursor = 0;
  return defs.map((def, idx) => {
    const order = idx + 1;
    const est = Math.max(1, def.estimatedDays || 2);
    const stageStart = addDaysIso(startBase, dayCursor);
    const stageEnd = addDaysIso(startBase, dayCursor + est);
    dayCursor += est;

    const checklistItems = (def.defaultChecklist && def.defaultChecklist.length > 0
      ? def.defaultChecklist
      : [`Prepare prerequisites for ${def.name}`, `Verify and sign off ${def.name}`]
    ).map((text, cIdx) => ({
      id: `c-${storyId}-${order}-${cIdx + 1}`,
      text,
      completed: false,
    }));

    return {
      id: `stage-${storyId}-${order}`,
      storyId,
      name: def.name,
      code: 'code' in def ? def.code : undefined,
      order,
      status: 'NOT_STARTED',
      ownerId: options?.ownerId || '',
      ownerName: options?.ownerName || 'Unassigned',
      assignedTo: options?.ownerId || '',
      assignedToName: options?.ownerName || 'Unassigned',
      teamId: options?.teamId || '',
      teamName: options?.teamName || def.defaultTeamCode || 'Engineering',
      plannedStart: stageStart,
      plannedEnd: stageEnd,
      delayDays: 0,
      environment: (def.environment || 'NONE') as StoryStage['environment'],
      branch: options?.branch,
      repository: options?.repository || '',
      description: `Execute ${def.name} verification and handoff to subsequent stage.`,
      checklist: checklistItems,
      subStages: [],
    };
  });
}
