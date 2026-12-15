import mongoose, { Schema } from 'mongoose';

// Authenticated User Schema
const UserSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, default: 'Delivery Lead' },
    createdAt: { type: String },
    updatedAt: { type: String },
  },
  { timestamps: true, strict: false }
);

// Functional Team Schema
const FunctionalTeamSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true },
    lead: { type: String, required: true },
    description: { type: String, default: '' },
    color: { type: String, enum: ['blue', 'emerald', 'amber', 'violet', 'rose', 'cyan', 'indigo'], default: 'blue' },
    memberCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true, index: true },
    createdAt: { type: String },
  },
  { timestamps: true, strict: false }
);
FunctionalTeamSchema.index({ userId: 1, code: 1 }, { unique: true });

// Master Delivery Stage Catalog Schema
const MasterStageSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true },
    order: { type: Number, required: true },
    environment: { type: String, enum: ['DEV', 'UAT', 'N2P', 'PROD', 'NONE'], default: 'NONE' },
    defaultTeamCode: { type: String, default: 'BE' },
    estimatedDays: { type: Number, default: 2 },
    description: { type: String, default: '' },
    defaultChecklist: [{ type: String }],
    active: { type: Boolean, default: true, index: true },
    createdAt: { type: String },
  },
  { timestamps: true, strict: false }
);
MasterStageSchema.index({ userId: 1, code: 1 }, { unique: true });

// Stage Template Schema
const StageTemplateSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    isDefault: { type: Boolean, default: false },
    stages: [
      {
        name: String,
        order: Number,
        environment: String,
        defaultTeamCode: String,
        estimatedDays: Number,
        defaultChecklist: [String],
      },
    ],
  },
  { timestamps: true, strict: false }
);

// Environment Gateway Schema
const EnvironmentSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    order: { type: Number, required: true },
    url: String,
    currentVersion: { type: String, default: 'v1.0.0' },
    lastDeployedAt: String,
    activeBranch: String,
    commitHash: String,
    deployedBy: String,
    status: {
      type: String,
      enum: ['HEALTHY', 'DEPLOYING', 'MAINTENANCE', 'ALERT', 'DEGRADED', 'DOWN'],
      default: 'HEALTHY',
    },
    storyCount: Number,
    healthDetails: String,
    productUrl: String,
    prNumber: String,
    prUrl: String,
    prTitle: String,
    prStatus: String,
  },
  { timestamps: true, strict: false }
);
EnvironmentSchema.index({ userId: 1, code: 1 }, { unique: true });

// Daily Task Schema (Personal Day Planner)
const DailyTaskSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    timeBlock: { type: String, enum: ['MORNING', 'AFTERNOON', 'EVENING'], default: 'MORNING' },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    estimatedMinutes: { type: Number, default: 30 },
    completed: { type: Boolean, default: false, index: true },
    completedAt: { type: String },
    date: { type: String, required: true, index: true },
    storyId: { type: String },
    storyNumber: { type: String },
    stageName: { type: String },
    quickTaskId: { type: String },
    tag: { type: String, default: 'General' },
    checklist: [
      {
        id: String,
        text: String,
        completed: Boolean,
      },
    ],
    notes: { type: String, default: '' },
    isFocusTarget: { type: Boolean, default: false },
  },
  { timestamps: true, strict: false }
);

// User Story Schema (includes embedded StoryStage ladder)
const UserStorySchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    storyId: { type: String, required: true, index: true },
    title: { type: String, required: true, minlength: 3, maxlength: 250 },
    description: { type: String, default: '' },
    businessObjective: { type: String, default: '' },
    productId: { type: String, default: 'prod-1' },
    productName: { type: String, default: 'FlowTrack Platform' },
    module: { type: String, default: 'Core Services' },
    feature: { type: String, default: '' },
    releaseId: { type: String, index: true },
    releaseName: { type: String },
    sprint: { type: String, default: '' },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM', index: true },
    severity: { type: String, enum: ['TRIVIAL', 'MINOR', 'MAJOR', 'CRITICAL'], default: 'MAJOR' },
    status: {
      type: String,
      enum: ['NOT_STARTED', 'READY', 'IN_PROGRESS', 'WAITING', 'BLOCKED', 'COMPLETED', 'SKIPPED', 'CANCELLED'],
      default: 'NOT_STARTED',
      index: true,
    },
    health: { type: String, enum: ['ON_TRACK', 'AT_RISK', 'DELAYED', 'BLOCKED'], default: 'ON_TRACK', index: true },
    primaryOwnerId: { type: String },
    primaryOwnerName: { type: String },
    hierarchyLevel: { type: String, enum: ['PARENT', 'CHILD', 'SUB_CHILD'], default: 'PARENT' },
    parentId: String,
    parentStoryNumber: String,
    rootParentId: String,
    rootParentTitle: String,
    stageName: String,
    subStageName: String,
    assignedTo: String,
    assignedToName: String,
    developedBy: String,
    teamId: { type: String, index: true },
    teamName: { type: String },
    memberIds: [{ type: String }],
    plannedStart: { type: String, required: true },
    plannedEnd: { type: String, required: true },
    plannedGoLive: { type: String, index: true },
    actualStart: { type: String },
    actualEnd: { type: String },
    gitBranch: { type: String, default: '' },
    repository: { type: String, default: '' },
    mainBranch: { type: String, default: 'main' },
    storyBranch: { type: String, default: '' },
    azureDevOpsId: { type: String },
    iterationPath: { type: String },
    storyPoints: { type: Number },
    originalEstimateHours: { type: Number },
    remainingWorkHours: { type: Number },
    completedWorkHours: { type: Number },
    devopsState: { type: String },
    activityType: { type: String },
    externalLinks: [{ label: String, url: String }],
    progress: { type: Number, min: 0, max: 100, default: 0 },
    tags: [{ type: String }],
    nextAction: Schema.Types.Mixed,
    waitingFor: Schema.Types.Mixed,
    delayDays: { type: Number, default: 0 },
    currentStageId: String,
    currentStageName: String,
    stages: [Schema.Types.Mixed],
    notes: [Schema.Types.Mixed],
    attachments: [Schema.Types.Mixed],
    createdAt: String,
    updatedAt: String,
  },
  { timestamps: false, strict: false }
);
UserStorySchema.index({ userId: 1, storyId: 1 }, { unique: true });

// Ticket Schema
const TicketSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    ticketId: { type: String, required: true, index: true },
    storyId: { type: String, required: true, index: true },
    storyTitle: { type: String, required: true },
    stageId: { type: String, required: true, index: true },
    stageName: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: ['NOT_STARTED', 'READY', 'IN_PROGRESS', 'WAITING', 'BLOCKED', 'COMPLETED', 'SKIPPED', 'CANCELLED'],
      default: 'NOT_STARTED',
    },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    ownerId: { type: String, default: '' },
    ownerName: { type: String, default: '' },
    teamId: String,
    plannedStart: String,
    plannedEnd: String,
    actualStart: String,
    actualEnd: String,
    branch: String,
    pr: String,
    environment: { type: String, enum: ['DEV', 'UAT', 'N2P', 'PROD', 'NONE'], default: 'NONE' },
    checklist: [{ id: String, text: String, completed: Boolean }],
    createdAt: String,
  },
  { timestamps: true, strict: false }
);
TicketSchema.index({ userId: 1, ticketId: 1 }, { unique: true });

// Quick Task Schema
const QuickTaskSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    taskId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    ownerId: { type: String, default: '' },
    ownerName: { type: String, default: '' },
    teamId: String,
    teamName: String,
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    status: {
      type: String,
      enum: ['NOT_STARTED', 'READY', 'IN_PROGRESS', 'WAITING', 'BLOCKED', 'COMPLETED', 'SKIPPED', 'CANCELLED'],
      default: 'NOT_STARTED',
    },
    environment: { type: String, enum: ['DEV', 'UAT', 'N2P', 'PROD', 'NONE', 'LOCAL'], default: 'DEV' },
    currentEnvironment: { type: String, enum: ['LOCAL', 'DEV', 'UAT', 'N2P', 'PROD'], default: 'LOCAL' },
    pushedEnvironments: [{ type: String }],
    branch: String,
    prLink: String,
    prLinks: [Schema.Types.Mixed],
    commits: [Schema.Types.Mixed],
    comments: [Schema.Types.Mixed],
    version: String,
    plannedStart: String,
    plannedEnd: String,
    actualStart: String,
    actualEnd: String,
    checklist: [{ id: String, text: String, completed: Boolean }],
    notes: String,
    createdAt: String,
  },
  { timestamps: true, strict: false }
);
QuickTaskSchema.index({ userId: 1, taskId: 1 }, { unique: true });

// Release Schema
const ReleaseSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    releaseId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    version: String,
    description: String,
    plannedStart: String,
    plannedEnd: String,
    goLive: String,
    targetDate: String,
    status: {
      type: String,
      enum: ['PLANNING', 'PLANNED', 'ACTIVE', 'CODE_FREEZE', 'UAT', 'RELEASED', 'DELAYED'],
      default: 'PLANNED',
    },
    storyCount: { type: Number, default: 0 },
    completedCount: { type: Number, default: 0 },
    inProgressCount: { type: Number, default: 0 },
    delayedCount: { type: Number, default: 0 },
    progress: { type: Number, default: 0 },
    targetEnvironment: { type: String, default: 'PROD' },
    riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'LOW' },
    scopeSummary: { type: String, default: '' },
    includedStoryIds: [{ type: String }],
    releaseNotes: String,
  },
  { timestamps: true, strict: false }
);
ReleaseSchema.index({ userId: 1, releaseId: 1 }, { unique: true });

// Environment Deployment Record Schema
const DeploymentSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    environmentCode: { type: String, enum: ['DEV', 'UAT', 'N2P', 'PROD'], required: true, index: true },
    storyId: String,
    storyNumber: String,
    storyTitle: { type: String, required: true },
    version: { type: String, required: true },
    branch: { type: String, required: true },
    commitHash: { type: String, required: true },
    deployedBy: { type: String, required: true },
    deployedAt: { type: String, required: true },
    status: { type: String, enum: ['SUCCESS', 'FAILED', 'PENDING', 'IN_PROGRESS'], default: 'SUCCESS' },
    notes: { type: String, default: '' },
    rollbackVersion: String,
    prNumber: String,
    prUrl: String,
    productUrl: String,
  },
  { timestamps: true, strict: false }
);

// People Schema
const PersonSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    role: { type: String, required: true },
    teamId: { type: String, required: true, index: true },
    teamName: { type: String, required: true },
    active: { type: Boolean, default: true },
    defaultResponsibility: { type: String, default: '' },
    avatar: String,
    availability: { type: String, enum: ['AVAILABLE', 'BUSY', 'OOF'], default: 'AVAILABLE' },
    activeStoryIds: [{ type: String }],
    responsibilities: [{ type: String }],
  },
  { timestamps: true, strict: false }
);
PersonSchema.index({ userId: 1, email: 1 }, { unique: true });

// Reminder Schema
const ReminderSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    storyId: String,
    storyNumber: String,
    storyTitle: String,
    stageId: String,
    stageName: String,
    recipientName: { type: String, required: true },
    reminderDate: { type: String, required: true, index: true },
    reminderTime: { type: String, default: '09:30' },
    repeat: { type: String, enum: ['NONE', 'DAILY', 'WEEKLY', 'CUSTOM'], default: 'NONE' },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    status: { type: String, enum: ['PENDING', 'COMPLETED', 'DISMISSED'], default: 'PENDING', index: true },
    generatedMessages: {
      friendly: String,
      professional: String,
      urgent: String,
    },
    createdAt: String,
  },
  { timestamps: true, strict: false }
);

// Activity Log Schema
const ActivityLogSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    id: { type: String, required: true, unique: true, index: true },
    user: { type: String, default: 'System' },
    action: { type: String, required: true },
    entity: {
      type: String,
      enum: ['STORY', 'STAGE', 'TICKET', 'QUICK_TASK', 'RELEASE', 'ENVIRONMENT', 'DAILY_TASK', 'TEAM'],
      required: true,
    },
    entityId: { type: String, required: true },
    entityTitle: { type: String, required: true },
    oldValue: String,
    newValue: String,
    timestamp: { type: String, required: true },
  },
  { timestamps: true, strict: false }
);

export const UserModel =
  mongoose.models.User || mongoose.model('User', UserSchema);
export const FunctionalTeamModel =
  mongoose.models.FunctionalTeam || mongoose.model('FunctionalTeam', FunctionalTeamSchema);
export const MasterStageModel =
  mongoose.models.MasterStage || mongoose.model('MasterStage', MasterStageSchema);
export const StageTemplateModel =
  mongoose.models.StageTemplate || mongoose.model('StageTemplate', StageTemplateSchema);
export const EnvironmentModel =
  mongoose.models.Environment || mongoose.model('Environment', EnvironmentSchema);
export const DailyTaskModel =
  mongoose.models.DailyTask || mongoose.model('DailyTask', DailyTaskSchema);
export const UserStoryModel =
  mongoose.models.UserStory || mongoose.model('UserStory', UserStorySchema);
export const TicketModel =
  mongoose.models.Ticket || mongoose.model('Ticket', TicketSchema);
export const QuickTaskModel =
  mongoose.models.QuickTask || mongoose.model('QuickTask', QuickTaskSchema);
export const ReleaseModel =
  mongoose.models.Release || mongoose.model('Release', ReleaseSchema);
export const DeploymentModel =
  mongoose.models.Deployment || mongoose.model('Deployment', DeploymentSchema);
export const PersonModel =
  mongoose.models.Person || mongoose.model('Person', PersonSchema);
export const ReminderModel =
  mongoose.models.Reminder || mongoose.model('Reminder', ReminderSchema);
export const ActivityLogModel =
  mongoose.models.ActivityLog || mongoose.model('ActivityLog', ActivityLogSchema);
