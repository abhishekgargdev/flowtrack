import mongoose, { Schema } from 'mongoose';

// Functional Team Schema
const FunctionalTeamSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true },
    lead: { type: String, required: true },
    description: { type: String, default: '' },
    color: { type: String, enum: ['blue', 'emerald', 'amber', 'violet', 'rose', 'cyan', 'indigo'], default: 'blue' },
    memberCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Daily Task Schema (Personal Day Planner)
const DailyTaskSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    timeBlock: { type: String, enum: ['MORNING', 'AFTERNOON', 'EVENING'], default: 'MORNING' },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    estimatedMinutes: { type: Number, default: 30 },
    completed: { type: Boolean, default: false, index: true },
    completedAt: { type: String },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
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
  { timestamps: true }
);

// User Story Schema
const UserStorySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    storyId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, minlength: 3, maxlength: 250 },
    description: { type: String, default: '' },
    businessObjective: { type: String, default: '' },
    productId: { type: String, default: 'PROD-1' },
    productName: { type: String, default: 'Core Platform' },
    module: { type: String, default: 'General' },
    feature: { type: String, default: '' },
    releaseId: { type: String, index: true },
    releaseName: { type: String },
    sprint: { type: String, default: 'Sprint 2026.09-B' },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM', index: true },
    severity: { type: String, enum: ['TRIVIAL', 'MINOR', 'MAJOR', 'CRITICAL'], default: 'MAJOR' },
    status: {
      type: String,
      enum: ['NOT_STARTED', 'READY', 'IN_PROGRESS', 'WAITING', 'BLOCKED', 'COMPLETED', 'SKIPPED', 'CANCELLED'],
      default: 'NOT_STARTED',
      index: true,
    },
    health: { type: String, enum: ['ON_TRACK', 'AT_RISK', 'DELAYED', 'BLOCKED'], default: 'ON_TRACK', index: true },
    primaryOwnerId: { type: String, required: true },
    primaryOwnerName: { type: String, required: true },
    teamId: { type: String, required: true, index: true },
    teamName: { type: String, required: true },
    memberIds: [{ type: String }],
    plannedStart: { type: String, required: true },
    plannedEnd: { type: String, required: true },
    plannedGoLive: { type: String, required: true, index: true },
    actualStart: { type: String },
    actualEnd: { type: String },
    repository: { type: String, default: 'main-repo' },
    mainBranch: { type: String, default: 'main' },
    storyBranch: { type: String, default: '' },
    azureDevOpsId: { type: String },
    externalLinks: [{ label: String, url: String }],
    progress: { type: Number, min: 0, max: 100, default: 0 },
    tags: [{ type: String }],
    nextAction: {
      title: { type: String, default: '' },
      items: [
        {
          id: String,
          text: String,
          completed: Boolean,
          completedAt: String,
        },
      ],
    },
    waitingFor: {
      who: String,
      since: String,
      expectedDate: String,
      reason: String,
    },
    delayDays: { type: Number, default: 0 },
    currentStageId: String,
    currentStageName: String,
  },
  { timestamps: true }
);

// Story Stage Schema
const StoryStageSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    storyId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    order: { type: Number, required: true },
    status: {
      type: String,
      enum: ['NOT_STARTED', 'READY', 'IN_PROGRESS', 'WAITING', 'BLOCKED', 'COMPLETED', 'SKIPPED', 'CANCELLED'],
      default: 'NOT_STARTED',
    },
    ownerId: { type: String, required: true },
    ownerName: { type: String, required: true },
    teamId: String,
    teamName: String,
    plannedStart: { type: String, required: true },
    plannedEnd: { type: String, required: true },
    actualStart: String,
    actualEnd: String,
    delayDays: { type: Number, default: 0 },
    environment: { type: String, enum: ['DEV', 'UAT', 'N2P', 'PROD', 'NONE'], default: 'NONE' },
    branch: String,
    repository: String,
    prNumber: String,
    prStatus: { type: String, enum: ['OPEN', 'MERGED', 'DRAFT', 'CLOSED'] },
    commitHash: String,
    description: String,
    checklist: [
      {
        id: String,
        text: String,
        completed: Boolean,
        completedAt: String,
      },
    ],
    waitingFor: {
      who: String,
      since: String,
      expectedDate: String,
      reason: String,
    },
    nextAction: String,
  },
  { timestamps: true }
);

// Ticket Schema
const TicketSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    ticketId: { type: String, required: true, unique: true, index: true },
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
    ownerId: { type: String, required: true },
    ownerName: { type: String, required: true },
    teamId: String,
    plannedStart: String,
    plannedEnd: String,
    actualStart: String,
    actualEnd: String,
    branch: String,
    pr: String,
    environment: { type: String, enum: ['DEV', 'UAT', 'N2P', 'PROD', 'NONE'], default: 'NONE' },
    checklist: [{ id: String, text: String, completed: Boolean }],
  },
  { timestamps: true }
);

// Quick Task Schema
const QuickTaskSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    taskId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    ownerId: { type: String, required: true },
    ownerName: { type: String, required: true },
    teamId: String,
    teamName: String,
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    status: {
      type: String,
      enum: ['NOT_STARTED', 'READY', 'IN_PROGRESS', 'WAITING', 'BLOCKED', 'COMPLETED', 'SKIPPED', 'CANCELLED'],
      default: 'NOT_STARTED',
    },
    environment: { type: String, enum: ['DEV', 'UAT', 'N2P', 'PROD', 'NONE'], default: 'NONE' },
    branch: String,
    version: String,
    plannedStart: String,
    plannedEnd: String,
    actualStart: String,
    actualEnd: String,
    checklist: [{ id: String, text: String, completed: Boolean }],
    notes: String,
  },
  { timestamps: true }
);

// Release Schema
const ReleaseSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    releaseId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    version: { type: String, required: true },
    description: { type: String, default: '' },
    plannedStart: { type: String, required: true },
    plannedEnd: { type: String, required: true },
    goLive: { type: String, required: true },
    status: {
      type: String,
      enum: ['PLANNING', 'ACTIVE', 'CODE_FREEZE', 'UAT', 'RELEASED', 'DELAYED'],
      default: 'PLANNING',
    },
    storyCount: { type: Number, default: 0 },
    completedCount: { type: Number, default: 0 },
    inProgressCount: { type: Number, default: 0 },
    delayedCount: { type: Number, default: 0 },
    progress: { type: Number, default: 0 },
    targetEnvironment: { type: String, default: 'PROD' },
  },
  { timestamps: true }
);

// Environment Deployment Record Schema
const DeploymentSchema = new Schema(
  {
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
  },
  { timestamps: true }
);

// People Schema
const PersonSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, required: true },
    teamId: { type: String, required: true, index: true },
    teamName: { type: String, required: true },
    active: { type: Boolean, default: true },
    defaultResponsibility: { type: String, default: '' },
    avatar: String,
  },
  { timestamps: true }
);

// Reminder Schema
const ReminderSchema = new Schema(
  {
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
    reminderTime: { type: String, default: '09:00' },
    repeat: { type: String, enum: ['NONE', 'DAILY', 'WEEKLY', 'CUSTOM'], default: 'NONE' },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    status: { type: String, enum: ['PENDING', 'COMPLETED', 'DISMISSED'], default: 'PENDING', index: true },
    generatedMessages: {
      friendly: String,
      professional: String,
      urgent: String,
    },
  },
  { timestamps: true }
);

// Activity Log Schema
const ActivityLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    user: { type: String, default: 'Abhishek Garg' },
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
  { timestamps: true }
);

// Avoid recompiling existing models
export const FunctionalTeamModel = mongoose.models.FunctionalTeam || mongoose.model('FunctionalTeam', FunctionalTeamSchema);
export const DailyTaskModel = mongoose.models.DailyTask || mongoose.model('DailyTask', DailyTaskSchema);
export const UserStoryModel = mongoose.models.UserStory || mongoose.model('UserStory', UserStorySchema);
export const StoryStageModel = mongoose.models.StoryStage || mongoose.model('StoryStage', StoryStageSchema);
export const TicketModel = mongoose.models.Ticket || mongoose.model('Ticket', TicketSchema);
export const QuickTaskModel = mongoose.models.QuickTask || mongoose.model('QuickTask', QuickTaskSchema);
export const ReleaseModel = mongoose.models.Release || mongoose.model('Release', ReleaseSchema);
export const DeploymentModel = mongoose.models.Deployment || mongoose.model('Deployment', DeploymentSchema);
export const PersonModel = mongoose.models.Person || mongoose.model('Person', PersonSchema);
export const ReminderModel = mongoose.models.Reminder || mongoose.model('Reminder', ReminderSchema);
export const ActivityLogModel = mongoose.models.ActivityLog || mongoose.model('ActivityLog', ActivityLogSchema);
