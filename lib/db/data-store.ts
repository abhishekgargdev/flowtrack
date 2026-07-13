import {
  UserStory,
  StoryStage,
  FunctionalTeam,
  DailyTask,
  Ticket,
  QuickTask,
  Release,
  EnvironmentInfo,
  DeploymentRecord,
  Person,
  Reminder,
  StageTemplate,
  ActivityLog,
  HealthStatus,
  StoryStatus,
  Priority,
  MasterStage,
} from '@/types';
import {
  INITIAL_STORIES,
  INITIAL_FUNCTIONAL_TEAMS,
  INITIAL_DAILY_TASKS,
  INITIAL_TICKETS,
  INITIAL_QUICK_TASKS,
  INITIAL_RELEASES,
  INITIAL_ENVIRONMENTS,
  INITIAL_DEPLOYMENTS,
  INITIAL_PEOPLE,
  INITIAL_REMINDERS,
  INITIAL_TEMPLATES,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_MASTER_STAGES,
  createStandardStages,
} from './mock-data';
import { calculateStoryProgress, calculateDelay, calculateStoryHealth, calculateDayOverview } from '../calculations';

// In-memory persistent state holder for seamless runtime execution
class MemoryDataStore {
  teams: FunctionalTeam[] = [...INITIAL_FUNCTIONAL_TEAMS];
  stories: UserStory[] = [...INITIAL_STORIES];
  dailyTasks: DailyTask[] = [...INITIAL_DAILY_TASKS];
  tickets: Ticket[] = [...INITIAL_TICKETS];
  quickTasks: QuickTask[] = [...INITIAL_QUICK_TASKS];
  releases: Release[] = [...INITIAL_RELEASES];
  environments: EnvironmentInfo[] = [...INITIAL_ENVIRONMENTS];
  deployments: DeploymentRecord[] = [...INITIAL_DEPLOYMENTS];
  people: Person[] = [...INITIAL_PEOPLE];
  reminders: Reminder[] = [...INITIAL_REMINDERS];
  templates: StageTemplate[] = [...INITIAL_TEMPLATES];
  masterStages: MasterStage[] = [...INITIAL_MASTER_STAGES];
  activityLogs: ActivityLog[] = [...INITIAL_ACTIVITY_LOGS];

  constructor() {
    // Recalculate story stats on init
    this.refreshCalculatedFields();
  }

  // --- MASTER DELIVERY STAGES CATALOG ---
  getMasterStages(filters?: { environment?: string; active?: boolean; search?: string }): MasterStage[] {
    let list = [...this.masterStages];
    if (filters) {
      if (filters.environment && filters.environment !== 'ALL') {
        list = list.filter((s) => s.environment === filters.environment);
      }
      if (filters.active !== undefined) {
        list = list.filter((s) => s.active === filters.active);
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        list = list.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.code.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.defaultTeamCode.toLowerCase().includes(q)
        );
      }
    }
    return list.sort((a, b) => a.order - b.order);
  }

  getMasterStageById(id: string): MasterStage | undefined {
    return this.masterStages.find((s) => s.id === id || s.code.toUpperCase() === id.toUpperCase());
  }

  createMasterStage(data: Partial<MasterStage>): MasterStage {
    const nextOrder = data.order || this.masterStages.length + 1;
    const code = (data.code || data.name?.substring(0, 4) || `STG${nextOrder}`).toUpperCase().trim();
    const id = `mstg-${Date.now().toString(36)}`;
    const newStage: MasterStage = {
      id,
      name: data.name || `Stage ${nextOrder}`,
      code,
      order: nextOrder,
      environment: data.environment || 'DEV',
      defaultTeamCode: data.defaultTeamCode || 'BE',
      estimatedDays: data.estimatedDays || 2,
      description: data.description || '',
      defaultChecklist: data.defaultChecklist || ['Review deliverable', 'Verify acceptance criteria'],
      active: data.active !== undefined ? data.active : true,
      createdAt: new Date().toISOString(),
    };
    this.masterStages.push(newStage);
    this.masterStages.sort((a, b) => a.order - b.order);

    this.logActivity({
      user: 'Current User',
      action: `Created delivery stage checkpoint: ${newStage.name} (${newStage.code})`,
      entity: 'STAGE',
      entityId: newStage.id,
      entityTitle: newStage.name,
    });

    return newStage;
  }

  updateMasterStage(id: string, updates: Partial<MasterStage>): MasterStage | null {
    const idx = this.masterStages.findIndex((s) => s.id === id || s.code.toUpperCase() === id.toUpperCase());
    if (idx === -1) return null;
    const old = this.masterStages[idx];
    const updated: MasterStage = {
      ...old,
      ...updates,
      code: updates.code ? updates.code.toUpperCase().trim() : old.code,
    };
    this.masterStages[idx] = updated;
    this.masterStages.sort((a, b) => a.order - b.order);

    this.logActivity({
      user: 'Current User',
      action: `Updated delivery stage ${updated.name}`,
      entity: 'STAGE',
      entityId: updated.id,
      entityTitle: updated.name,
    });

    return updated;
  }

  deleteMasterStage(id: string): boolean {
    const initialLen = this.masterStages.length;
    const target = this.masterStages.find((s) => s.id === id || s.code.toUpperCase() === id.toUpperCase());
    this.masterStages = this.masterStages.filter((s) => s.id !== id && s.code.toUpperCase() !== id.toUpperCase());
    if (target && this.masterStages.length < initialLen) {
      this.logActivity({
        user: 'Current User',
        action: `Deleted delivery stage ${target.name}`,
        entity: 'STAGE',
        entityId: target.id,
        entityTitle: target.name,
      });
      return true;
    }
    return false;
  }

  refreshCalculatedFields() {
    this.stories.forEach((story) => {
      if (story.stages && story.stages.length > 0) {
        story.progress = calculateStoryProgress(story.stages);
        story.health = calculateStoryHealth(story, story.stages);
        story.delayDays = calculateDelay(story.plannedEnd, story.actualEnd);
      }
    });
  }

  // --- FUNCTIONAL TEAMS ---
  getTeams(): FunctionalTeam[] {
    return this.teams;
  }

  getTeamById(id: string): FunctionalTeam | undefined {
    return this.teams.find((t) => t.id === id || t.code === id.toUpperCase());
  }

  createTeam(data: Omit<FunctionalTeam, 'id' | 'createdAt' | 'memberCount'>): FunctionalTeam {
    const id = `team-${data.code.toLowerCase().trim()}-${Date.now().toString(36)}`;
    const newTeam: FunctionalTeam = {
      ...data,
      id,
      code: data.code.toUpperCase().trim(),
      memberCount: 0,
      active: true,
      createdAt: new Date().toISOString(),
    };
    this.teams.unshift(newTeam);
    this.logActivity({
      user: 'Current User',
      action: `Created functional team ${newTeam.name} (${newTeam.code})`,
      entity: 'TEAM',
      entityId: newTeam.id,
      entityTitle: newTeam.name,
    });
    return newTeam;
  }

  updateTeam(id: string, updates: Partial<FunctionalTeam>): FunctionalTeam | null {
    const idx = this.teams.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const oldTeam = this.teams[idx];
    const updated: FunctionalTeam = { ...oldTeam, ...updates };
    this.teams[idx] = updated;

    // Update team names in stories and people if name changed
    if (updates.name && updates.name !== oldTeam.name) {
      this.stories.forEach((s) => {
        if (s.teamId === id) s.teamName = updates.name!;
      });
      this.people.forEach((p) => {
        if (p.teamId === id) p.teamName = updates.name!;
      });
    }

    this.logActivity({
      user: 'Current User',
      action: `Updated team ${updated.name}`,
      entity: 'TEAM',
      entityId: updated.id,
      entityTitle: updated.name,
      oldValue: oldTeam.name,
      newValue: updated.name,
    });
    return updated;
  }

  deleteTeam(id: string): boolean {
    const initialLen = this.teams.length;
    const target = this.teams.find((t) => t.id === id);
    this.teams = this.teams.filter((t) => t.id !== id);
    if (target && this.teams.length < initialLen) {
      this.logActivity({
        user: 'Current User',
        action: `Deleted functional team ${target.name}`,
        entity: 'TEAM',
        entityId: target.id,
        entityTitle: target.name,
      });
      return true;
    }
    return false;
  }

  // --- DAILY TASKS (Day Planner) ---
  getDailyTasks(date?: string): DailyTask[] {
    const targetDate = date || new Date().toISOString().split('T')[0];
    return this.dailyTasks.filter((t) => !date || t.date === targetDate);
  }

  getDailyTaskById(id: string): DailyTask | undefined {
    return this.dailyTasks.find((t) => t.id === id);
  }

  createDailyTask(data: Partial<DailyTask>): DailyTask {
    const today = new Date().toISOString().split('T')[0];
    const newTask: DailyTask = {
      id: `dt-${Date.now()}`,
      title: data.title || 'New Daily Task',
      description: data.description || '',
      timeBlock: data.timeBlock || 'MORNING',
      priority: data.priority || 'MEDIUM',
      estimatedMinutes: data.estimatedMinutes || 30,
      completed: false,
      date: data.date || today,
      storyId: data.storyId,
      storyNumber: data.storyNumber,
      stageName: data.stageName,
      quickTaskId: data.quickTaskId,
      tag: data.tag || 'General',
      checklist: data.checklist || [],
      notes: data.notes || '',
      isFocusTarget: data.isFocusTarget || false,
    };

    if (newTask.isFocusTarget) {
      this.dailyTasks.forEach((t) => (t.isFocusTarget = false));
    }

    this.dailyTasks.unshift(newTask);
    this.logActivity({
      user: 'Current User',
      action: `Added daily task: ${newTask.title}`,
      entity: 'DAILY_TASK',
      entityId: newTask.id,
      entityTitle: newTask.title,
    });
    return newTask;
  }

  updateDailyTask(id: string, updates: Partial<DailyTask>): DailyTask | null {
    const idx = this.dailyTasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const old = this.dailyTasks[idx];

    if (updates.isFocusTarget) {
      this.dailyTasks.forEach((t) => (t.isFocusTarget = false));
    }

    if (updates.completed !== undefined && updates.completed !== old.completed) {
      updates.completedAt = updates.completed ? new Date().toISOString() : undefined;
    }

    const updated: DailyTask = { ...old, ...updates };
    this.dailyTasks[idx] = updated;

    this.logActivity({
      user: 'Current User',
      action: updates.completed ? `Completed daily task: ${updated.title}` : `Updated daily task: ${updated.title}`,
      entity: 'DAILY_TASK',
      entityId: updated.id,
      entityTitle: updated.title,
    });
    return updated;
  }

  deleteDailyTask(id: string): boolean {
    const initialLen = this.dailyTasks.length;
    this.dailyTasks = this.dailyTasks.filter((t) => t.id !== id);
    return this.dailyTasks.length < initialLen;
  }

  // --- USER STORIES ---
  getStories(filters?: {
    status?: StoryStatus;
    priority?: Priority;
    health?: HealthStatus;
    teamId?: string;
    releaseId?: string;
    search?: string;
  }): UserStory[] {
    let result = [...this.stories];

    if (filters) {
      if (filters.status) result = result.filter((s) => s.status === filters.status);
      if (filters.priority) result = result.filter((s) => s.priority === filters.priority);
      if (filters.health) result = result.filter((s) => s.health === filters.health);
      if (filters.teamId) result = result.filter((s) => s.teamId === filters.teamId);
      if (filters.releaseId) result = result.filter((s) => s.releaseId === filters.releaseId);
      if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(
          (s) =>
            s.storyId.toLowerCase().includes(q) ||
            s.title.toLowerCase().includes(q) ||
            (s.module ? s.module.toLowerCase().includes(q) : false) ||
            (s.rootParentTitle ? s.rootParentTitle.toLowerCase().includes(q) : false) ||
            (s.developedBy ? s.developedBy.toLowerCase().includes(q) : false) ||
            (s.azureDevOpsId ? s.azureDevOpsId.toLowerCase().includes(q) : false)
        );
      }
    }
    return result;
  }

  getStoryById(id: string): UserStory | undefined {
    return this.stories.find((s) => s.id === id || s.storyId.toLowerCase() === id.toLowerCase());
  }

  createStory(data: Partial<UserStory>, templateId = 'tpl-1'): UserStory {
    const nextNum = 1040 + this.stories.length + 1;
    const storyId = data.storyId || `US-${nextNum}`;
    const id = `story-${Date.now()}`;

    // Parent resolution for Child & Sub-Child stories
    const parent = data.parentId ? this.getStoryById(data.parentId) : undefined;
    let hierarchyLevel: 'PARENT' | 'CHILD' | 'SUB_CHILD' = data.hierarchyLevel || 'PARENT';
    if (!data.hierarchyLevel && parent) {
      hierarchyLevel = parent.hierarchyLevel === 'CHILD' ? 'SUB_CHILD' : 'CHILD';
    }

    const rootParentId = parent ? (parent.rootParentId || parent.id) : id;
    const rootParentTitle = parent ? (parent.rootParentTitle || parent.title) : (data.title || 'Untitled User Story');
    const parentStoryNumber = parent ? parent.storyId : undefined;

    // Title generation rule: <Stage Name> _ <Title of Parent>
    let title = data.title;
    if (!title) {
      if (data.stageName && parent) {
        title = `${data.stageName} _ ${rootParentTitle}`;
      } else {
        title = 'Untitled User Story';
      }
    }

    // Git Branch: Single Git branch created for the story feature, inherited by all child & sub-child stories
    const singleBranch = data.gitBranch || (parent ? (parent.gitBranch || parent.storyBranch) : `feature/${storyId.toLowerCase()}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28)}`);

    const assignedTo = data.assignedTo || parent?.assignedTo || 'person-1';
    const assignedToName = data.assignedToName || parent?.assignedToName || 'Abhishek Garg';
    const developedBy = data.developedBy || assignedToName;

    const stages = data.stages || createStandardStages(id);

    const newStory: UserStory = {
      id,
      storyId,
      title,
      description: data.description || (parent ? `Child task of ${parent.storyId} under ${data.stageName || 'delivery pipeline'}.` : ''),
      businessObjective: data.businessObjective || parent?.businessObjective || '',
      productId: data.productId || parent?.productId || 'prod-1',
      productName: data.productName || parent?.productName || 'FlowTrack Platform',
      module: data.module || parent?.module || 'Core Services',
      feature: data.feature || parent?.feature || '',
      releaseId: data.releaseId || parent?.releaseId || 'rel-1',
      releaseName: data.releaseName || parent?.releaseName || 'Enterprise Checkout & Core Security',
      sprint: data.sprint || parent?.sprint || 'Sprint 2026.09-B',
      priority: data.priority || 'MEDIUM',
      severity: data.severity || 'MAJOR',
      status: data.status || 'NOT_STARTED',
      health: 'ON_TRACK',
      primaryOwnerId: data.primaryOwnerId || assignedTo,
      primaryOwnerName: data.primaryOwnerName || assignedToName,

      // Hierarchy fields
      hierarchyLevel,
      parentId: parent ? parent.id : undefined,
      parentStoryNumber,
      rootParentId,
      rootParentTitle,
      stageName: data.stageName,
      subStageName: data.subStageName,

      // Assigned To / Developed By
      assignedTo,
      assignedToName,
      developedBy,
      teamId: data.teamId || 'team-be',
      teamName: data.teamName || 'Engineering',
      memberIds: data.memberIds || [assignedTo],

      // Azure DevOps Dates
      plannedStart: data.plannedStart || (parent ? parent.plannedStart : new Date().toISOString().split('T')[0]),
      plannedEnd: data.plannedEnd || (parent ? parent.plannedEnd : new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]),
      plannedGoLive: data.plannedGoLive || parent?.plannedGoLive,
      actualStart: data.actualStart,
      actualEnd: data.actualEnd,

      // Azure DevOps Work Item
      azureDevOpsId: data.azureDevOpsId || (storyId ? `AB#${storyId.replace(/\D/g, '')}` : 'AB#1001'),
      storyPoints: data.storyPoints || (hierarchyLevel === 'SUB_CHILD' ? 2 : hierarchyLevel === 'CHILD' ? 3 : 5),
      originalEstimateHours: data.originalEstimateHours || 24,
      remainingWorkHours: data.remainingWorkHours || 24,
      completedWorkHours: data.completedWorkHours || 0,
      devopsState: data.devopsState || 'New',
      activityType: data.activityType || (data.stageName ? data.stageName : 'Development'),

      // Single Git Branch for Story (PRs created per stage)
      gitBranch: singleBranch,
      repository: data.repository || parent?.repository || 'flowtrack-monorepo',
      mainBranch: 'main',
      storyBranch: singleBranch,
      externalLinks: data.externalLinks || [],
      progress: 0,
      tags: data.tags || ['Core'],
      delayDays: 0,
      currentStageId: stages[0]?.id,
      currentStageName: stages[0]?.name,
      nextAction: {
        title: `Initiate ${stages[0]?.name || 'Partner Discussion'}`,
        items: [
          { id: 'na-new-1', text: 'Schedule kickoff sync', completed: false },
          { id: 'na-new-2', text: 'Define acceptance scope', completed: false },
        ],
      },
      stages,
      notes: [],
      attachments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.stories.unshift(newStory);
    this.logActivity({
      user: 'Current User',
      action: `Created user story ${newStory.storyId}: ${newStory.title} (${newStory.hierarchyLevel})`,
      entity: 'STORY',
      entityId: newStory.id,
      entityTitle: `${newStory.storyId} ${newStory.title}`,
    });
    return newStory;
  }

  updateStory(id: string, updates: Partial<UserStory>): UserStory | null {
    const idx = this.stories.findIndex((s) => s.id === id || s.storyId.toLowerCase() === id.toLowerCase());
    if (idx === -1) return null;

    const old = this.stories[idx];
    const updated: UserStory = {
      ...old,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    if (updated.stages && updated.stages.length > 0) {
      updated.progress = calculateStoryProgress(updated.stages);
      updated.health = calculateStoryHealth(updated, updated.stages);
      updated.delayDays = calculateDelay(updated.plannedEnd, updated.actualEnd);
    }

    this.stories[idx] = updated;
    this.logActivity({
      user: 'Current User',
      action: `Updated story ${updated.storyId}`,
      entity: 'STORY',
      entityId: updated.id,
      entityTitle: `${updated.storyId} ${updated.title}`,
    });
    return updated;
  }

  deleteStory(id: string): boolean {
    const target = this.getStoryById(id);
    if (!target) return false;
    this.stories = this.stories.filter((s) => s.id !== target.id);
    this.logActivity({
      user: 'Current User',
      action: `Deleted story ${target.storyId}`,
      entity: 'STORY',
      entityId: target.id,
      entityTitle: `${target.storyId} ${target.title}`,
    });
    return true;
  }

  // --- STAGES ---
  createStage(storyId: string, data: Partial<StoryStage>): StoryStage | null {
    const story = this.getStoryById(storyId);
    if (!story) return null;
    if (!story.stages) story.stages = [];

    const order = data.order || story.stages.length + 1;
    const newStage: StoryStage = {
      id: `stg-${story.storyId.toLowerCase()}-${order}-${Date.now().toString(36)}`,
      storyId: story.id,
      name: data.name || `Stage ${order}`,
      order,
      description: data.description || '',
      status: data.status || 'NOT_STARTED',
      environment: data.environment || 'DEV',
      plannedStart: data.plannedStart || story.plannedStart,
      plannedEnd: data.plannedEnd || story.plannedEnd,
      leadTimeDays: data.leadTimeDays || 3,
      delayDays: 0,
      checklist: data.checklist || [],
      artifacts: data.artifacts || [],
      handoverNotes: data.handoverNotes || '',
    };
    story.stages.push(newStage);
    story.stages.sort((a, b) => a.order - b.order);
    story.progress = calculateStoryProgress(story.stages);
    story.health = calculateStoryHealth(story, story.stages);
    return newStage;
  }

  deleteStage(storyId: string, stageId: string): boolean {
    const story = this.getStoryById(storyId);
    if (!story || !story.stages) return false;
    const initialLen = story.stages.length;
    story.stages = story.stages.filter((s) => s.id !== stageId);
    if (story.stages.length < initialLen) {
      story.progress = calculateStoryProgress(story.stages);
      story.health = calculateStoryHealth(story, story.stages);
      return true;
    }
    return false;
  }

  updateStage(storyId: string, stageId: string, updates: Partial<StoryStage>): StoryStage | null {
    const story = this.getStoryById(storyId);
    if (!story || !story.stages) return null;

    const idx = story.stages.findIndex((s) => s.id === stageId);
    if (idx === -1) return null;

    const oldStage = story.stages[idx];
    const updatedStage: StoryStage = {
      ...oldStage,
      ...updates,
      delayDays: calculateDelay(updates.plannedEnd || oldStage.plannedEnd, updates.actualEnd || oldStage.actualEnd),
    };

    story.stages[idx] = updatedStage;
    story.progress = calculateStoryProgress(story.stages);
    story.health = calculateStoryHealth(story, story.stages);

    // If stage was in progress, reflect current stage on story
    if (updatedStage.status === 'IN_PROGRESS') {
      story.currentStageId = updatedStage.id;
      story.currentStageName = updatedStage.name;
    }

    this.logActivity({
      user: 'Current User',
      action: `Updated stage ${updatedStage.name} on ${story.storyId} to ${updatedStage.status}`,
      entity: 'STAGE',
      entityId: updatedStage.id,
      entityTitle: `${story.storyId} → ${updatedStage.name}`,
      oldValue: oldStage.status,
      newValue: updatedStage.status,
    });
    return updatedStage;
  }

  // --- TICKETS ---
  getTickets(filters?: { storyId?: string; stageId?: string; status?: StoryStatus }): Ticket[] {
    let result = [...this.tickets];
    if (filters) {
      if (filters.storyId) result = result.filter((t) => t.storyId === filters.storyId);
      if (filters.stageId) result = result.filter((t) => t.stageId === filters.stageId);
      if (filters.status) result = result.filter((t) => t.status === filters.status);
    }
    return result;
  }

  getTicketById(id: string): Ticket | undefined {
    return this.tickets.find((t) => t.id === id || t.ticketId.toLowerCase() === id.toLowerCase());
  }

  createTicket(data: Partial<Ticket>): Ticket {
    const count = this.tickets.length + 1;
    const newTicket: Ticket = {
      id: `tk-${Date.now()}`,
      ticketId: `TK-${2040 + count}`,
      storyId: data.storyId || 'story-1',
      storyTitle: data.storyTitle || 'Active Story',
      stageId: data.stageId || 'stage-1',
      stageName: data.stageName || 'Development',
      title: data.title || 'Untitled Ticket',
      description: data.description || '',
      status: data.status || 'NOT_STARTED',
      priority: data.priority || 'MEDIUM',
      ownerId: data.ownerId || 'person-1',
      ownerName: data.ownerName || 'Abhishek Garg',
      teamId: data.teamId || 'team-be',
      plannedStart: data.plannedStart || new Date().toISOString().split('T')[0],
      plannedEnd: data.plannedEnd || new Date().toISOString().split('T')[0],
      branch: data.branch,
      pr: data.pr,
      environment: data.environment || 'DEV',
      checklist: data.checklist || [],
      createdAt: new Date().toISOString(),
    };
    this.tickets.unshift(newTicket);
    this.logActivity({
      user: 'Current User',
      action: `Created ticket ${newTicket.ticketId}`,
      entity: 'TICKET',
      entityId: newTicket.id,
      entityTitle: `${newTicket.ticketId}: ${newTicket.title}`,
    });
    return newTicket;
  }

  updateTicket(id: string, updates: Partial<Ticket>): Ticket | null {
    const idx = this.tickets.findIndex((t) => t.id === id || t.ticketId.toLowerCase() === id.toLowerCase());
    if (idx === -1) return null;
    this.tickets[idx] = { ...this.tickets[idx], ...updates };
    return this.tickets[idx];
  }

  deleteTicket(id: string): boolean {
    const initialLen = this.tickets.length;
    this.tickets = this.tickets.filter((t) => t.id !== id && t.ticketId.toLowerCase() !== id.toLowerCase());
    return this.tickets.length < initialLen;
  }

  // --- QUICK TASKS ---
  getQuickTasks(): QuickTask[] {
    return this.quickTasks;
  }

  getQuickTaskById(id: string): QuickTask | undefined {
    return this.quickTasks.find((q) => q.id === id || q.taskId.toLowerCase() === id.toLowerCase());
  }

  createQuickTask(data: Partial<QuickTask>): QuickTask {
    const count = this.quickTasks.length + 1;
    const currentEnv = data.currentEnvironment || (data.environment as any) || 'LOCAL';
    const task: QuickTask = {
      id: `qt-${Date.now()}`,
      taskId: `QT-${(100 + count).toString().padStart(4, '0')}`,
      title: data.title || 'New Quick Task',
      description: data.description || '',
      ownerId: data.ownerId || 'person-1',
      ownerName: data.ownerName || 'Abhishek Garg',
      teamId: data.teamId || 'team-be',
      teamName: data.teamName || 'Backend Engineering',
      priority: data.priority || 'MEDIUM',
      status: data.status || 'NOT_STARTED',
      environment: (data.environment as any) || (currentEnv === 'LOCAL' ? 'DEV' : currentEnv),
      currentEnvironment: currentEnv,
      pushedEnvironments: data.pushedEnvironments || [currentEnv],
      branch: data.branch,
      prLink: data.prLink || (data.prLinks && data.prLinks[0]?.url),
      prLinks: data.prLinks || (data.prLink ? [{ id: `pr-${Date.now()}`, url: data.prLink, title: 'Pull Request', environment: currentEnv !== 'LOCAL' ? currentEnv : 'DEV', status: 'OPEN' }] : []),
      commits: data.commits || [],
      comments: data.comments || [],
      version: data.version,
      plannedStart: data.plannedStart || new Date().toISOString().split('T')[0],
      plannedEnd: data.plannedEnd || new Date().toISOString().split('T')[0],
      checklist: data.checklist || [],
      notes: data.notes || '',
      createdAt: new Date().toISOString(),
    };
    this.quickTasks.unshift(task);
    this.logActivity({
      user: 'Current User',
      action: `Created quick task ${task.taskId}`,
      entity: 'QUICK_TASK',
      entityId: task.id,
      entityTitle: `${task.taskId}: ${task.title}`,
    });
    return task;
  }

  updateQuickTask(id: string, updates: Partial<QuickTask>): QuickTask | null {
    const idx = this.quickTasks.findIndex((q) => q.id === id || q.taskId.toLowerCase() === id.toLowerCase());
    if (idx === -1) return null;
    const current = this.quickTasks[idx];
    const updated = {
      ...current,
      ...updates,
      // If currentEnvironment changed and pushedEnvironments not explicitly specified, ensure currentEnvironment is in pushedEnvironments
      pushedEnvironments: updates.pushedEnvironments || (
        updates.currentEnvironment && !current.pushedEnvironments?.includes(updates.currentEnvironment)
          ? [...(current.pushedEnvironments || []), updates.currentEnvironment]
          : current.pushedEnvironments
      ),
    };
    this.quickTasks[idx] = updated;
    return this.quickTasks[idx];
  }

  deleteQuickTask(id: string): boolean {
    const initialLen = this.quickTasks.length;
    this.quickTasks = this.quickTasks.filter((q) => q.id !== id && q.taskId.toLowerCase() !== id.toLowerCase());
    return this.quickTasks.length < initialLen;
  }

  // --- RELEASES ---
  getReleases(): Release[] {
    return this.releases;
  }

  getReleaseById(id: string): Release | undefined {
    return this.releases.find((r) => r.id === id || r.releaseId.toLowerCase() === id.toLowerCase());
  }

  createRelease(data: Partial<Release>): Release {
    const id = `rel-${Date.now()}`;
    const newRel: Release = {
      id,
      releaseId: data.releaseId || `REL-2026.${this.releases.length + 9}`,
      name: data.name || 'New Release Target',
      targetDate: data.targetDate || '2026-11-15',
      status: data.status || 'PLANNED',
      includedStoryIds: data.includedStoryIds || [],
      scopeSummary: data.scopeSummary || '',
      riskLevel: data.riskLevel || 'LOW',
      releaseNotes: data.releaseNotes,
    };
    this.releases.unshift(newRel);
    this.logActivity({
      user: 'Current User',
      action: `Created release ${newRel.releaseId}: ${newRel.name}`,
      entity: 'RELEASE',
      entityId: newRel.id,
      entityTitle: newRel.name,
    });
    return newRel;
  }

  updateRelease(id: string, updates: Partial<Release>): Release | null {
    const idx = this.releases.findIndex((r) => r.id === id || r.releaseId.toLowerCase() === id.toLowerCase());
    if (idx === -1) return null;
    this.releases[idx] = { ...this.releases[idx], ...updates };
    this.logActivity({
      user: 'Current User',
      action: `Updated release ${this.releases[idx].releaseId}`,
      entity: 'RELEASE',
      entityId: this.releases[idx].id,
      entityTitle: this.releases[idx].name,
    });
    return this.releases[idx];
  }

  deleteRelease(id: string): boolean {
    const initialLen = this.releases.length;
    this.releases = this.releases.filter((r) => r.id !== id && r.releaseId.toLowerCase() !== id.toLowerCase());
    return this.releases.length < initialLen;
  }

  // --- ENVIRONMENTS & DEPLOYMENTS ---
  getEnvironments(): EnvironmentInfo[] {
    return this.environments;
  }

  getEnvironmentById(code: string): EnvironmentInfo | undefined {
    return this.environments.find((e) => e.code.toUpperCase() === code.toUpperCase() || e.name.toLowerCase() === code.toLowerCase());
  }

  createEnvironment(data: Partial<EnvironmentInfo>): EnvironmentInfo {
    const code = (data.code || `ENV-${Date.now().toString(36)}`).toUpperCase() as any;
    const newEnv: EnvironmentInfo = {
      code,
      name: data.name || `${code} Environment`,
      order: data.order || this.environments.length + 1,
      currentVersion: data.currentVersion || 'v1.0.0-initial',
      activeBranch: data.activeBranch || 'main',
      status: data.status || 'HEALTHY',
      lastDeployedAt: new Date().toISOString(),
      deployedBy: data.deployedBy || 'Abhishek Garg',
      healthDetails: data.healthDetails || 'All microservices running cleanly.',
      productUrl: data.productUrl || `https://${code.toLowerCase()}.flowtrack.internal`,
      prNumber: data.prNumber,
      prUrl: data.prUrl,
      prTitle: data.prTitle,
      prStatus: data.prStatus || 'OPEN',
    };
    this.environments.push(newEnv);
    return newEnv;
  }

  updateEnvironment(code: string, updates: Partial<EnvironmentInfo>): EnvironmentInfo | null {
    const idx = this.environments.findIndex((e) => e.code.toUpperCase() === code.toUpperCase());
    if (idx === -1) return null;
    this.environments[idx] = { ...this.environments[idx], ...updates };
    return this.environments[idx];
  }

  deleteEnvironment(code: string): boolean {
    const initialLen = this.environments.length;
    this.environments = this.environments.filter((e) => e.code.toUpperCase() !== code.toUpperCase());
    return this.environments.length < initialLen;
  }

  getDeployments(): DeploymentRecord[] {
    return this.deployments;
  }

  getDeploymentById(id: string): DeploymentRecord | undefined {
    return this.deployments.find((d) => d.id === id);
  }

  updateDeployment(id: string, updates: Partial<DeploymentRecord>): DeploymentRecord | null {
    const idx = this.deployments.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    this.deployments[idx] = { ...this.deployments[idx], ...updates };
    return this.deployments[idx];
  }

  deleteDeployment(id: string): boolean {
    const initialLen = this.deployments.length;
    this.deployments = this.deployments.filter((d) => d.id !== id);
    return this.deployments.length < initialLen;
  }

  createDeployment(data: Partial<DeploymentRecord>): DeploymentRecord {
    const newDep: DeploymentRecord = {
      id: `dep-${Date.now()}`,
      environmentCode: data.environmentCode || 'DEV',
      storyId: data.storyId,
      storyNumber: data.storyNumber,
      storyTitle: data.storyTitle || 'System Build',
      version: data.version || 'v2.4.2-dev',
      branch: data.branch || 'main',
      commitHash: data.commitHash || Math.random().toString(16).substring(2, 9),
      deployedBy: data.deployedBy || 'Abhishek Garg',
      deployedAt: new Date().toISOString(),
      status: data.status || 'SUCCESS',
      notes: data.notes || '',
      rollbackVersion: data.rollbackVersion,
    };
    this.deployments.unshift(newDep);

    // Update environment state
    const env = this.environments.find((e) => e.code === newDep.environmentCode);
    if (env) {
      env.currentVersion = newDep.version;
      env.activeBranch = newDep.branch;
      env.commitHash = newDep.commitHash;
      env.lastDeployedAt = newDep.deployedAt;
      env.deployedBy = newDep.deployedBy;
      env.status = 'HEALTHY';
    }

    this.logActivity({
      user: newDep.deployedBy,
      action: `Deployed ${newDep.version} to ${newDep.environmentCode}`,
      entity: 'ENVIRONMENT',
      entityId: newDep.environmentCode,
      entityTitle: `${newDep.environmentCode} (${newDep.version})`,
    });
    return newDep;
  }

  // --- PEOPLE ---
  getPeople(): Person[] {
    return this.people;
  }

  getPersonById(id: string): Person | undefined {
    return this.people.find((p) => p.id === id || p.email.toLowerCase() === id.toLowerCase());
  }

  createPerson(data: Partial<Person>): Person {
    const id = `person-${Date.now()}`;
    const newPerson: Person = {
      id,
      name: data.name || 'New Team Member',
      role: data.role || 'Software Engineer',
      email: data.email || `user${Date.now()}@company.internal`,
      teamId: data.teamId || 'team-be',
      teamName: data.teamName || 'Backend Engineering',
      availability: data.availability || 'AVAILABLE',
      activeStoryIds: data.activeStoryIds || [],
      responsibilities: data.responsibilities || [],
    };
    this.people.unshift(newPerson);
    return newPerson;
  }

  updatePerson(id: string, updates: Partial<Person>): Person | null {
    const idx = this.people.findIndex((p) => p.id === id || p.email.toLowerCase() === id.toLowerCase());
    if (idx === -1) return null;
    this.people[idx] = { ...this.people[idx], ...updates };
    return this.people[idx];
  }

  deletePerson(id: string): boolean {
    const initialLen = this.people.length;
    this.people = this.people.filter((p) => p.id !== id && p.email.toLowerCase() !== id.toLowerCase());
    return this.people.length < initialLen;
  }

  // --- REMINDERS ---
  getReminders(): Reminder[] {
    return this.reminders;
  }

  getReminderById(id: string): Reminder | undefined {
    return this.reminders.find((r) => r.id === id);
  }

  createReminder(data: Partial<Reminder>): Reminder {
    const newReminder: Reminder = {
      id: `rem-${Date.now()}`,
      title: data.title || 'New Follow-up Reminder',
      description: data.description || '',
      storyId: data.storyId,
      storyNumber: data.storyNumber,
      storyTitle: data.storyTitle,
      stageId: data.stageId,
      stageName: data.stageName,
      recipientName: data.recipientName || 'Team Member',
      reminderDate: data.reminderDate || new Date().toISOString().split('T')[0],
      reminderTime: data.reminderTime || '09:30',
      repeat: data.repeat || 'NONE',
      priority: data.priority || 'HIGH',
      status: 'PENDING',
      generatedMessages: data.generatedMessages || {
        friendly: `Hi ${data.recipientName || 'there'}, just checking in on ${data.storyNumber || 'the task'}.`,
        professional: `Hi ${data.recipientName || 'there'}, following up on the target schedule for ${data.storyNumber || 'this task'}.`,
        urgent: `URGENT: ${data.storyNumber || 'Task'} schedule risk requires immediate update.`,
      },
      createdAt: new Date().toISOString(),
    };
    this.reminders.unshift(newReminder);
    return newReminder;
  }

  updateReminder(id: string, updates: Partial<Reminder>): Reminder | null {
    const idx = this.reminders.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    this.reminders[idx] = { ...this.reminders[idx], ...updates };
    return this.reminders[idx];
  }

  deleteReminder(id: string): boolean {
    const initialLen = this.reminders.length;
    this.reminders = this.reminders.filter((r) => r.id !== id);
    return this.reminders.length < initialLen;
  }

  // --- TEMPLATES ---
  getTemplates(): StageTemplate[] {
    return this.templates;
  }

  getTemplateById(id: string): StageTemplate | undefined {
    return this.templates.find((t) => t.id === id);
  }

  createTemplate(data: Partial<StageTemplate>): StageTemplate {
    const id = `tpl-${Date.now()}`;
    const newTemplate: StageTemplate = {
      id,
      name: data.name || 'Custom Pipeline Template',
      description: data.description || '',
      isDefault: false,
      stages: data.stages || [],
    };
    this.templates.push(newTemplate);
    return newTemplate;
  }

  updateTemplate(id: string, updates: Partial<StageTemplate>): StageTemplate | null {
    const idx = this.templates.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    this.templates[idx] = { ...this.templates[idx], ...updates };
    return this.templates[idx];
  }

  deleteTemplate(id: string): boolean {
    const initialLen = this.templates.length;
    this.templates = this.templates.filter((t) => t.id !== id);
    return this.templates.length < initialLen;
  }

  // --- ACTIVITY LOGS ---
  getActivityLogs(): ActivityLog[] {
    return this.activityLogs;
  }

  logActivity(data: Omit<ActivityLog, 'id' | 'timestamp'>) {
    const log: ActivityLog = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...data,
    };
    this.activityLogs.unshift(log);
    if (this.activityLogs.length > 100) {
      this.activityLogs.pop();
    }
  }

  // --- DASHBOARD AGGREGATION ---
  getDashboardData() {
    this.refreshCalculatedFields();
    const todayStr = new Date().toISOString().split('T')[0];

    const activeStories = this.stories.filter((s) => s.status === 'IN_PROGRESS' || s.status === 'WAITING');
    const overdueStories = this.stories.filter((s) => s.delayDays > 0 && s.status !== 'COMPLETED');
    const blockedStories = this.stories.filter((s) => s.status === 'BLOCKED' || s.health === 'BLOCKED');
    const dueTodayStories = this.stories.filter((s) => s.plannedEnd === todayStr && s.status !== 'COMPLETED');
    const goLiveSoonStories = this.stories.filter((s) => {
      if (s.status === 'COMPLETED' || !s.plannedGoLive) return false;
      const daysToGoLive = calculateDelay(s.plannedGoLive);
      return daysToGoLive <= 7;
    });

    const dailyTasksToday = this.getDailyTasks(todayStr);
    const dayOverview = calculateDayOverview(dailyTasksToday);

    return {
      kpis: {
        activeStoriesCount: activeStories.length,
        dueTodayCount: dueTodayStories.length,
        overdueCount: overdueStories.length,
        blockedCount: blockedStories.length,
        dueThisWeekCount: 8,
        goLiveSoonCount: goLiveSoonStories.length,
      },
      attentionItems: [
        ...overdueStories.map((s) => ({
          type: 'OVERDUE' as const,
          id: s.id,
          storyId: s.storyId,
          title: s.title,
          stage: s.currentStageName || 'Active Stage',
          dueDate: s.plannedEnd,
          delay: `+${s.delayDays}d late`,
          owner: s.primaryOwnerName,
          priority: s.priority,
          status: s.status,
          health: s.health,
        })),
        ...blockedStories.map((s) => ({
          type: 'BLOCKED' as const,
          id: s.id,
          storyId: s.storyId,
          title: s.title,
          stage: s.currentStageName || 'Blocked Stage',
          dueDate: s.plannedEnd,
          delay: 'Blocked',
          owner: s.primaryOwnerName,
          priority: s.priority,
          status: s.status,
          health: s.health,
        })),
      ],
      storiesHealth: this.stories.slice(0, 6).map((s) => ({
        id: s.id,
        storyId: s.storyId,
        title: s.title,
        progress: s.progress,
        currentStage: s.currentStageName || 'Development',
        health: s.health,
        delayDays: s.delayDays,
        nextAction: s.nextAction?.title || 'Deliver scheduled milestone',
        waitingFor: s.waitingFor?.who,
      })),
      dayOverview,
      environments: this.environments,
      recentDeployments: this.deployments.slice(0, 4),
      recentActivity: this.activityLogs.slice(0, 6),
      dailyBrief: [
        'Complete US-1042 N2P build verification & payment testing',
        'Follow up with Neha Sharma on Business UAT coupon signoff',
        'Review PR #412 for Passkeys WebAuthn security implementation',
      ],
    };
  }

  // --- REPORTS AGGREGATION ---
  getReportsData() {
    const totalStories = this.stories.length;
    const completedStories = this.stories.filter((s) => s.status === 'COMPLETED').length;
    const inProgress = this.stories.filter((s) => s.status === 'IN_PROGRESS').length;
    const blocked = this.stories.filter((s) => s.health === 'BLOCKED').length;
    const delayed = this.stories.filter((s) => s.health === 'DELAYED').length;

    return {
      overview: {
        totalStories,
        completedStories,
        inProgress,
        blocked,
        delayed,
        completionRate: Math.round((completedStories / totalStories) * 100),
      },
      stageDistribution: [
        { stage: 'Partner Discussion', count: 1 },
        { stage: 'Development', count: 2 },
        { stage: 'Program Specification', count: 1 },
        { stage: 'Code Review', count: 1 },
        { stage: 'Test Scenario Delivery', count: 1 },
        { stage: 'IT UAT', count: 1 },
        { stage: 'Business UAT', count: 1 },
        { stage: 'N2P Testing', count: 1 },
        { stage: 'InfoSec', count: 1 },
      ],
      teamVelocity: this.teams.map((t) => ({
        team: t.name,
        code: t.code,
        activeStories: this.stories.filter((s) => s.teamId === t.id).length,
      })),
    };
  }

  // --- GLOBAL SEARCH ---
  searchAll(query: string) {
    if (!query || query.trim().length === 0) {
      return { stories: [], stages: [], tickets: [], quickTasks: [], people: [], teams: [] };
    }
    const q = query.toLowerCase().trim();

    const stories = this.stories
      .filter((s) => s.storyId.toLowerCase().includes(q) || s.title.toLowerCase().includes(q) || s.tags.some((t) => t.toLowerCase().includes(q)))
      .slice(0, 5);

    const stages: { storyId: string; storyNumber: string; stageName: string; status: string; environment?: string }[] = [];
    this.stories.forEach((s) => {
      s.stages?.forEach((st) => {
        if (st.name.toLowerCase().includes(q)) {
          stages.push({
            storyId: s.id,
            storyNumber: s.storyId,
            stageName: st.name,
            status: st.status,
            environment: st.environment,
          });
        }
      });
    });

    const tickets = this.tickets
      .filter((t) => t.ticketId.toLowerCase().includes(q) || t.title.toLowerCase().includes(q))
      .slice(0, 5);

    const quickTasks = this.quickTasks
      .filter((qt) => qt.taskId.toLowerCase().includes(q) || qt.title.toLowerCase().includes(q))
      .slice(0, 5);

    const people = this.people
      .filter((p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q) || p.teamName.toLowerCase().includes(q))
      .slice(0, 5);

    const teams = this.teams
      .filter((t) => t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q))
      .slice(0, 5);

    return { stories, stages: stages.slice(0, 5), tickets, quickTasks, people, teams };
  }
}

// Global singleton for Next.js hot-reload persistence
declare global {
  var memoryDataStoreInstance: MemoryDataStore | undefined;
}

export const dataStore = global.memoryDataStoreInstance || new MemoryDataStore();
if (process.env.NODE_ENV !== 'production') {
  global.memoryDataStoreInstance = dataStore;
}
