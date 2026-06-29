import { HealthStatus, StoryStage, UserStory, DailyTask } from '@/types';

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
