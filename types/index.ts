export type StoryStatus = 
  | 'NOT_STARTED'
  | 'READY'
  | 'IN_PROGRESS'
  | 'WAITING'
  | 'BLOCKED'
  | 'COMPLETED'
  | 'SKIPPED'
  | 'CANCELLED';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type HealthStatus = 'ON_TRACK' | 'AT_RISK' | 'DELAYED' | 'BLOCKED';

export type EnvironmentCode = 'DEV' | 'UAT' | 'N2P' | 'PROD';

export interface FunctionalTeam {
  id: string;
  name: string;
  code: string;
  lead: string;
  description: string;
  color: 'blue' | 'emerald' | 'amber' | 'violet' | 'rose' | 'cyan' | 'indigo';
  memberCount: number;
  active: boolean;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  completedAt?: string;
  assignedTo?: string;
}

export interface NextAction {
  title: string;
  items: ChecklistItem[];
}

export interface WaitingFor {
  who: string;
  since: string;
  expectedDate?: string;
  reason?: string;
}

export interface MasterStage {
  id: string;
  name: string;
  code: string;
  order: number;
  environment: EnvironmentCode | 'NONE';
  defaultTeamCode: string;
  estimatedDays: number;
  description: string;
  defaultChecklist: string[];
  active: boolean;
  createdAt?: string;
}

export interface StorySubStage {
  id: string;
  stageId: string; // parent stage ID
  name: string; // e.g. "Proposal", "Code Review", "Unit Testing"
  order: number;
  status: StoryStatus;
  ownerId?: string;
  ownerName?: string;
  assignedTo?: string;
  assignedToName?: string;
  plannedStart?: string;
  plannedEnd?: string;
  actualStart?: string;
  actualEnd?: string;
  checklist?: ChecklistItem[];
  notes?: string;
}

export interface StoryStage {
  id: string;
  storyId: string;
  name: string;
  code?: string;
  order: number;
  status: StoryStatus;
  ownerId?: string;
  ownerName?: string;
  assignedTo?: string;
  assignedToName?: string;
  teamId?: string;
  teamName?: string;
  teamColor?: string; // e.g. 'INDIGO', 'SLATE', 'BLUE', 'EMERALD', 'AMBER', 'ROSE', 'VIOLET', 'CYAN', 'ORANGE'
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  delayDays: number;
  leadTimeDays?: number;
  environment?: EnvironmentCode | 'NONE';
  branch?: string;
  repository?: string;
  prNumber?: string;
  prUrl?: string;
  prTitle?: string;
  prStatus?: 'OPEN' | 'MERGED' | 'IN_REVIEW' | 'APPROVED' | 'DRAFT' | 'CLOSED';
  productUrl?: string;
  commitHash?: string;
  description?: string;
  checklist: ChecklistItem[];
  artifacts?: any[];
  notes?: string; // Important points / notes for this stage visible in the story
  handoverNotes?: string;
  waitingFor?: WaitingFor;
  nextAction?: string;
  parentId?: string;
  subStages?: StorySubStage[];
}

export type StoryHierarchyLevel = 'PARENT' | 'CHILD' | 'SUB_CHILD';

export interface UserStory {
  id: string;
  storyId: string; // e.g. US-1040, US-1041, US-1042
  title: string; // e.g. "Create the signup form" or "Development _ Create the signup form"
  description: string;
  businessObjective?: string;
  productId?: string;
  productName?: string;
  module?: string; // Optional legacy field
  feature?: string;
  releaseId?: string;
  releaseName?: string;
  sprint?: string;
  priority?: Priority; // Optional legacy field
  severity?: 'TRIVIAL' | 'MINOR' | 'MAJOR' | 'CRITICAL';
  status: StoryStatus;
  health: HealthStatus;
  primaryOwnerId?: string;
  primaryOwnerName?: string;
  
  // Hierarchy: Parent, Child, Sub-Child
  hierarchyLevel?: StoryHierarchyLevel; // 'PARENT' | 'CHILD' | 'SUB_CHILD'
  parentId?: string; // Immediate parent story ID
  parentStoryNumber?: string; // e.g. "US-1040"
  rootParentId?: string; // Root common-case story ID
  rootParentTitle?: string; // Root common-case story title (e.g. "Create the signup form")
  stageName?: string; // Stage this child/sub-child belongs to (e.g. "Development", "Proposal", "Code Review", "QA")
  subStageName?: string;

  // Developed by / Assigned to (who is responsible)
  assignedTo?: string;
  assignedToName?: string;
  developedBy?: string; // Developer / Owner responsible
  teamId?: string;
  teamName?: string;
  memberIds?: string[];

  // Azure DevOps lifecycle dates
  plannedStart: string; // Azure DevOps Planned Start Date
  plannedEnd: string; // Azure DevOps Planned End Date
  plannedGoLive?: string;
  actualStart?: string; // Azure DevOps Actual Start Date
  actualEnd?: string; // Azure DevOps Actual End Date

  // Single Git branch for story/feature (PRs are created per stage)
  gitBranch?: string; // One single Git branch for the story
  repository: string;
  mainBranch: string;
  storyBranch: string;

  // Azure DevOps Work Item details
  azureDevOpsId?: string; // e.g. AB#1040
  iterationPath?: string;
  storyPoints?: number;
  originalEstimateHours?: number;
  remainingWorkHours?: number;
  completedWorkHours?: number;
  devopsState?: string; // New, Active, Resolved, Closed
  activityType?: string; // Development, Testing, Requirements

  externalLinks: { label: string; url: string }[];
  progress: number; // 0 - 100
  tags: string[];
  nextAction?: NextAction;
  waitingFor?: WaitingFor;
  delayDays: number;
  currentStageId?: string;
  currentStageName?: string;
  stages?: StoryStage[];
  notes?: StoryNote[];
  attachments?: StoryAttachment[];
  createdAt: string;
  updatedAt: string;
}

export interface StoryNote {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface StoryAttachment {
  id: string;
  filename: string;
  fileType: string;
  sizeBytes: number;
  uploadedAt: string;
  uploadedBy: string;
  url?: string;
}

export interface Ticket {
  id: string;
  ticketId: string; // e.g. TK-2041
  storyId: string;
  storyTitle: string;
  stageId: string;
  stageName: string;
  title: string;
  description: string;
  status: StoryStatus;
  priority: Priority;
  ownerId: string;
  ownerName: string;
  teamId?: string;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  branch?: string;
  pr?: string;
  environment?: EnvironmentCode | 'NONE';
  checklist: ChecklistItem[];
  createdAt: string;
}

export type CodeEnvironment = 'LOCAL' | 'DEV' | 'UAT' | 'N2P' | 'PROD';

export interface TaskPullRequest {
  id: string;
  url: string;
  title?: string;
  prNumber?: string;
  environment?: CodeEnvironment;
  status?: 'OPEN' | 'MERGED' | 'DRAFT' | 'CLOSED';
  createdAt?: string;
}

export interface TaskCommit {
  id: string;
  hash: string;
  message: string;
  author?: string;
  timestamp: string;
  environment?: CodeEnvironment;
  url?: string;
}

export interface TaskComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface QuickTask {
  id: string;
  taskId: string; // e.g. QT-0087
  title: string;
  description: string;
  ownerId: string;
  ownerName: string;
  teamId?: string;
  teamName?: string;
  priority: Priority;
  status: StoryStatus;
  environment: EnvironmentCode | 'NONE' | 'LOCAL';
  currentEnvironment?: CodeEnvironment;
  pushedEnvironments?: CodeEnvironment[];
  branch?: string;
  prLink?: string;
  prLinks?: TaskPullRequest[];
  commits?: TaskCommit[];
  comments?: TaskComment[];
  version?: string;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  checklist: ChecklistItem[];
  notes?: string;
  createdAt: string;
}

export interface DailyTask {
  id: string;
  title: string;
  description?: string;
  timeBlock: 'MORNING' | 'AFTERNOON' | 'EVENING';
  priority: Priority;
  estimatedMinutes: number;
  completed: boolean;
  completedAt?: string;
  date: string; // YYYY-MM-DD
  storyId?: string;
  storyNumber?: string;
  stageName?: string;
  quickTaskId?: string;
  tag?: string;
  checklist: ChecklistItem[];
  notes?: string;
  isFocusTarget?: boolean;
}

export interface Release {
  id: string;
  releaseId: string; // e.g. REL-2026.09
  name: string;
  version?: string;
  description?: string;
  plannedStart?: string;
  plannedEnd?: string;
  goLive?: string;
  status: 'PLANNING' | 'PLANNED' | 'ACTIVE' | 'CODE_FREEZE' | 'UAT' | 'RELEASED' | 'DELAYED';
  storyCount?: number;
  completedCount?: number;
  inProgressCount?: number;
  delayedCount?: number;
  progress?: number;
  targetEnvironment?: EnvironmentCode;
  riskLevel?: RiskLevel;
  scopeSummary?: string;
  targetDate?: string;
  includedStoryIds?: string[];
  releaseNotes?: string;
}

export interface EnvironmentInfo {
  code: EnvironmentCode;
  name: string;
  order: number;
  url?: string;
  currentVersion: string;
  lastDeployedAt?: string;
  activeBranch?: string;
  commitHash?: string;
  deployedBy?: string;
  status: 'HEALTHY' | 'DEPLOYING' | 'MAINTENANCE' | 'ALERT' | 'DEGRADED' | 'DOWN';
  storyCount?: number;
  healthDetails?: string;
  productUrl?: string;
  prNumber?: string;
  prUrl?: string;
  prTitle?: string;
  prStatus?: 'OPEN' | 'MERGED' | 'IN_REVIEW' | 'APPROVED' | 'DRAFT' | 'CLOSED';
}

export interface DeploymentRecord {
  id: string;
  environmentCode: EnvironmentCode;
  storyId?: string;
  storyNumber?: string;
  storyTitle: string;
  version: string;
  branch: string;
  commitHash: string;
  deployedBy: string;
  deployedAt: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING' | 'IN_PROGRESS';
  notes: string;
  rollbackVersion?: string;
  prNumber?: string;
  prUrl?: string;
  productUrl?: string;
}

export interface Person {
  id: string;
  name: string;
  email: string;
  role: string;
  teamId: string;
  teamName: string;
  active?: boolean;
  defaultResponsibility?: string;
  avatar?: string;
  availability?: 'AVAILABLE' | 'BUSY' | 'OOF';
  activeStoryIds?: string[];
  responsibilities?: string[];
}

export interface Reminder {
  id: string;
  title: string;
  description: string;
  storyId?: string;
  storyNumber?: string;
  storyTitle?: string;
  stageId?: string;
  stageName?: string;
  recipientName: string;
  reminderDate: string;
  reminderTime: string;
  repeat: 'NONE' | 'DAILY' | 'WEEKLY' | 'CUSTOM';
  priority: Priority;
  status: 'PENDING' | 'COMPLETED' | 'DISMISSED';
  generatedMessages: {
    friendly: string;
    professional: string;
    urgent: string;
  };
  createdAt: string;
}

export interface StageTemplate {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
  stages: {
    name: string;
    order: number;
    environment: EnvironmentCode | 'NONE';
    defaultTeamCode: string;
    estimatedDays: number;
    defaultChecklist: string[];
  }[];
}

export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  entity: 'STORY' | 'STAGE' | 'TICKET' | 'QUICK_TASK' | 'RELEASE' | 'ENVIRONMENT' | 'DAILY_TASK' | 'TEAM';
  entityId: string;
  entityTitle: string;
  oldValue?: string;
  newValue?: string;
  timestamp: string;
}

export type ThemeId = 'zinc' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'nordic' | 'purple' | 'light-clean';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  mode: 'dark' | 'light';
  primaryHex: string;
  surfaceHex: string;
  accentLabel: string;
}
