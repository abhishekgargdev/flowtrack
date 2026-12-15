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
import { connectToDatabase, isMongoDBConfigured } from './mongoose';
import {
  FunctionalTeamModel,
  MasterStageModel,
  StageTemplateModel,
  EnvironmentModel,
  DailyTaskModel,
  UserStoryModel,
  TicketModel,
  QuickTaskModel,
  ReleaseModel,
  DeploymentModel,
  PersonModel,
  ReminderModel,
  ActivityLogModel,
} from './models';
import {
  calculateStoryProgress,
  calculateDelay,
  calculateStoryHealth,
  calculateDayOverview,
  buildStandardStages,
} from '../calculations';

function stripMongoMeta<T>(doc: unknown): T {
  if (!doc || typeof doc !== 'object') return doc as T;
  if (Array.isArray(doc)) {
    return doc.map((item) => stripMongoMeta(item)) as unknown as T;
  }
  const obj = { ...(doc as Record<string, unknown>) };
  delete obj._id;
  delete obj.__v;
  delete obj.userId;
  return obj as T;
}

function hydrateStoryMetrics(story: UserStory): UserStory {
  const next = { ...story };
  if (next.stages && next.stages.length > 0) {
    next.progress = calculateStoryProgress(next.stages);
    next.health = calculateStoryHealth(next, next.stages);
    next.delayDays = calculateDelay(next.plannedEnd, next.actualEnd);
  }
  return next;
}

class MongoDataStore {
  private async ensureDb(): Promise<boolean> {
    const res = await connectToDatabase();
    return res.isConnected;
  }

  private async requireDb(): Promise<void> {
    const res = await connectToDatabase();
    if (!res.isConnected) {
      throw new Error(res.error || 'MongoDB is not connected. Configure MONGODB_URI in .env.');
    }
  }

  async getRuntimeStatus(userId: string) {
    const configured = isMongoDBConfigured();
    const conn = await connectToDatabase();
    if (!conn.isConnected) {
      return {
        isConfigured: configured,
        isConnected: false,
        dbName: process.env.MONGODB_DB_NAME || 'flowtrack',
        error: conn.error,
        counts: {
          stories: 0,
          stages: 0,
          masterStages: 0,
          teams: 0,
          environments: 0,
          dailyTasks: 0,
          quickTasks: 0,
          releases: 0,
          people: 0,
          reminders: 0,
        },
      };
    }

    const [stories, masterStages, teams, environments, dailyTasks, quickTasks, releases, people, reminders] =
      await Promise.all([
        UserStoryModel.find({ userId }, { stages: 1 }).lean(),
        MasterStageModel.countDocuments({ userId }),
        FunctionalTeamModel.countDocuments({ userId }),
        EnvironmentModel.countDocuments({ userId }),
        DailyTaskModel.countDocuments({ userId }),
        QuickTaskModel.countDocuments({ userId }),
        ReleaseModel.countDocuments({ userId }),
        PersonModel.countDocuments({ userId }),
        ReminderModel.countDocuments({ userId }),
      ]);

    const totalStages = stories.reduce(
      (sum, s) => sum + (Array.isArray((s as { stages?: unknown[] }).stages) ? (s as { stages: unknown[] }).stages.length : 0),
      0
    );

    return {
      isConfigured: configured,
      isConnected: true,
      dbName: process.env.MONGODB_DB_NAME || 'flowtrack',
      counts: {
        stories: stories.length,
        stages: totalStages,
        masterStages,
        teams,
        environments,
        dailyTasks,
        quickTasks,
        releases,
        people,
        reminders,
      },
    };
  }

  // --- MASTER DELIVERY STAGES CATALOG ---
  async getMasterStages(
    userId: string,
    filters?: { environment?: string; active?: boolean; search?: string }
  ): Promise<MasterStage[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await MasterStageModel.find({ userId }).sort({ order: 1 }).lean();
    let list = stripMongoMeta<MasterStage[]>(docs);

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
    return list;
  }

  async getMasterStageById(userId: string, id: string): Promise<MasterStage | null> {
    if (!(await this.ensureDb())) return null;
    const doc = await MasterStageModel.findOne({
      userId,
      $or: [{ id }, { code: id.toUpperCase() }],
    }).lean();
    return doc ? stripMongoMeta<MasterStage>(doc) : null;
  }

  async createMasterStage(userId: string, data: Partial<MasterStage>): Promise<MasterStage> {
    await this.requireDb();
    const existingCount = await MasterStageModel.countDocuments({ userId });
    const nextOrder = data.order || existingCount + 1;
    const code = (data.code || data.name?.substring(0, 4) || `STG${nextOrder}`).toUpperCase().trim();
    const id = `mstg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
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
    await MasterStageModel.create({ ...newStage, userId });
    await this.logActivity(userId, {
      user: 'User',
      action: `Created delivery stage checkpoint: ${newStage.name} (${newStage.code})`,
      entity: 'STAGE',
      entityId: newStage.id,
      entityTitle: newStage.name,
    });
    return newStage;
  }

  async updateMasterStage(userId: string, id: string, updates: Partial<MasterStage>): Promise<MasterStage | null> {
    await this.requireDb();
    const existing = await this.getMasterStageById(userId, id);
    if (!existing) return null;
    const updatedPayload = {
      ...updates,
      code: updates.code ? updates.code.toUpperCase().trim() : existing.code,
    };
    const doc = await MasterStageModel.findOneAndUpdate(
      { userId, id: existing.id },
      { $set: updatedPayload },
      { new: true }
    ).lean();
    if (!doc) return null;
    const updated = stripMongoMeta<MasterStage>(doc);
    await this.logActivity(userId, {
      user: 'User',
      action: `Updated delivery stage ${updated.name}`,
      entity: 'STAGE',
      entityId: updated.id,
      entityTitle: updated.name,
    });
    return updated;
  }

  async deleteMasterStage(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const target = await this.getMasterStageById(userId, id);
    if (!target) return false;
    const res = await MasterStageModel.deleteOne({ userId, id: target.id });
    if (res.deletedCount > 0) {
      await this.logActivity(userId, {
        user: 'User',
        action: `Deleted delivery stage ${target.name}`,
        entity: 'STAGE',
        entityId: target.id,
        entityTitle: target.name,
      });
      return true;
    }
    return false;
  }

  // --- FUNCTIONAL TEAMS ---
  async getTeams(userId: string): Promise<FunctionalTeam[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await FunctionalTeamModel.find({ userId }).sort({ createdAt: -1 }).lean();
    return stripMongoMeta<FunctionalTeam[]>(docs);
  }

  async getTeamById(userId: string, id: string): Promise<FunctionalTeam | null> {
    if (!(await this.ensureDb())) return null;
    const doc = await FunctionalTeamModel.findOne({
      userId,
      $or: [{ id }, { code: id.toUpperCase() }],
    }).lean();
    return doc ? stripMongoMeta<FunctionalTeam>(doc) : null;
  }

  async createTeam(
    userId: string,
    data: Omit<FunctionalTeam, 'id' | 'createdAt' | 'memberCount'>
  ): Promise<FunctionalTeam> {
    await this.requireDb();
    const id = `team-${data.code.toLowerCase().trim()}-${Date.now().toString(36)}`;
    const newTeam: FunctionalTeam = {
      ...data,
      id,
      code: data.code.toUpperCase().trim(),
      memberCount: 0,
      active: true,
      createdAt: new Date().toISOString(),
    };
    await FunctionalTeamModel.create({ ...newTeam, userId });
    await this.logActivity(userId, {
      user: 'User',
      action: `Created functional team ${newTeam.name} (${newTeam.code})`,
      entity: 'TEAM',
      entityId: newTeam.id,
      entityTitle: newTeam.name,
    });
    return newTeam;
  }

  async updateTeam(userId: string, id: string, updates: Partial<FunctionalTeam>): Promise<FunctionalTeam | null> {
    await this.requireDb();
    const oldTeam = await this.getTeamById(userId, id);
    if (!oldTeam) return null;
    const doc = await FunctionalTeamModel.findOneAndUpdate(
      { userId, id: oldTeam.id },
      { $set: updates },
      { new: true }
    ).lean();
    if (!doc) return null;
    const updated = stripMongoMeta<FunctionalTeam>(doc);

    if (updates.name && updates.name !== oldTeam.name) {
      await Promise.all([
        UserStoryModel.updateMany({ userId, teamId: oldTeam.id }, { $set: { teamName: updates.name } }),
        PersonModel.updateMany({ userId, teamId: oldTeam.id }, { $set: { teamName: updates.name } }),
      ]);
    }

    await this.logActivity(userId, {
      user: 'User',
      action: `Updated team ${updated.name}`,
      entity: 'TEAM',
      entityId: updated.id,
      entityTitle: updated.name,
      oldValue: oldTeam.name,
      newValue: updated.name,
    });
    return updated;
  }

  async deleteTeam(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const target = await this.getTeamById(userId, id);
    if (!target) return false;
    const res = await FunctionalTeamModel.deleteOne({ userId, id: target.id });
    if (res.deletedCount > 0) {
      await this.logActivity(userId, {
        user: 'User',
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
  async getDailyTasks(userId: string, date?: string): Promise<DailyTask[]> {
    if (!(await this.ensureDb())) return [];
    const query = date ? { userId, date } : { userId };
    const docs = await DailyTaskModel.find(query).sort({ createdAt: -1 }).lean();
    return stripMongoMeta<DailyTask[]>(docs);
  }

  async getDailyTaskById(userId: string, id: string): Promise<DailyTask | null> {
    if (!(await this.ensureDb())) return null;
    const doc = await DailyTaskModel.findOne({ userId, id }).lean();
    return doc ? stripMongoMeta<DailyTask>(doc) : null;
  }

  async createDailyTask(userId: string, data: Partial<DailyTask>): Promise<DailyTask> {
    await this.requireDb();
    const today = new Date().toISOString().split('T')[0];
    const newTask: DailyTask = {
      id: `dt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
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
      await DailyTaskModel.updateMany({ userId }, { $set: { isFocusTarget: false } });
    }

    await DailyTaskModel.create({ ...newTask, userId });
    await this.logActivity(userId, {
      user: 'User',
      action: `Added daily task: ${newTask.title}`,
      entity: 'DAILY_TASK',
      entityId: newTask.id,
      entityTitle: newTask.title,
    });
    return newTask;
  }

  async updateDailyTask(userId: string, id: string, updates: Partial<DailyTask>): Promise<DailyTask | null> {
    await this.requireDb();
    const old = await this.getDailyTaskById(userId, id);
    if (!old) return null;

    const nextUpdates = { ...updates };
    if (nextUpdates.isFocusTarget) {
      await DailyTaskModel.updateMany({ userId }, { $set: { isFocusTarget: false } });
    }
    if (nextUpdates.completed !== undefined && nextUpdates.completed !== old.completed) {
      nextUpdates.completedAt = nextUpdates.completed ? new Date().toISOString() : undefined;
    }

    const doc = await DailyTaskModel.findOneAndUpdate({ userId, id }, { $set: nextUpdates }, { new: true }).lean();
    if (!doc) return null;
    const updated = stripMongoMeta<DailyTask>(doc);

    await this.logActivity(userId, {
      user: 'User',
      action: nextUpdates.completed ? `Completed daily task: ${updated.title}` : `Updated daily task: ${updated.title}`,
      entity: 'DAILY_TASK',
      entityId: updated.id,
      entityTitle: updated.title,
    });
    return updated;
  }

  async deleteDailyTask(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const res = await DailyTaskModel.deleteOne({ userId, id });
    return res.deletedCount > 0;
  }

  // --- USER STORIES ---
  async getStories(
    userId: string,
    filters?: {
      status?: StoryStatus;
      priority?: Priority;
      health?: HealthStatus;
      teamId?: string;
      releaseId?: string;
      search?: string;
    }
  ): Promise<UserStory[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await UserStoryModel.find({ userId }).sort({ createdAt: -1 }).lean();
    let result = stripMongoMeta<UserStory[]>(docs).map(hydrateStoryMetrics);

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

  async getStoryById(userId: string, id: string): Promise<UserStory | null> {
    if (!(await this.ensureDb())) return null;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const doc = await UserStoryModel.findOne({
      userId,
      $or: [{ id }, { storyId: new RegExp(`^${escaped}$`, 'i') }],
    }).lean();
    return doc ? hydrateStoryMetrics(stripMongoMeta<UserStory>(doc)) : null;
  }

  async getStoryByStageId(userId: string, stageId: string): Promise<{ story: UserStory; stage: StoryStage } | null> {
    if (!(await this.ensureDb())) return null;
    const doc = await UserStoryModel.findOne({ userId, 'stages.id': stageId }).lean();
    if (!doc) return null;
    const story = hydrateStoryMetrics(stripMongoMeta<UserStory>(doc));
    const stage = story.stages?.find((s) => s.id === stageId);
    if (!stage) return null;
    return { story, stage };
  }

  async createStory(userId: string, data: Partial<UserStory>, templateId?: string): Promise<UserStory> {
    await this.requireDb();
    const existingCount = await UserStoryModel.countDocuments({ userId });
    const nextNum = 1040 + existingCount + 1;
    const storyId = data.storyId || `US-${nextNum}`;
    const id = `story-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

    const parent = data.parentId ? await this.getStoryById(userId, data.parentId) : null;
    let hierarchyLevel: 'PARENT' | 'CHILD' | 'SUB_CHILD' = data.hierarchyLevel || 'PARENT';
    if (!data.hierarchyLevel && parent) {
      hierarchyLevel = parent.hierarchyLevel === 'CHILD' ? 'SUB_CHILD' : 'CHILD';
    }

    const rootParentId = parent ? parent.rootParentId || parent.id : id;
    const rootParentTitle = parent ? parent.rootParentTitle || parent.title : data.title || 'Untitled User Story';
    const parentStoryNumber = parent ? parent.storyId : undefined;

    let title = data.title;
    if (!title) {
      if (data.stageName && parent) {
        title = `${data.stageName} _ ${rootParentTitle}`;
      } else {
        title = 'Untitled User Story';
      }
    }

    const singleBranch =
      data.gitBranch ||
      (parent
        ? parent.gitBranch || parent.storyBranch
        : `feature/${storyId.toLowerCase()}-${title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .slice(0, 28)}`);

    const assignedTo = data.assignedTo || parent?.assignedTo || '';
    const assignedToName = data.assignedToName || parent?.assignedToName || 'Unassigned';
    const developedBy = data.developedBy || assignedToName;

    const plannedStart = data.plannedStart || (parent ? parent.plannedStart : new Date().toISOString().split('T')[0]);
    const plannedEnd =
      data.plannedEnd || (parent ? parent.plannedEnd : new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);

    let stages = data.stages;
    if (!stages) {
      const templateDoc = templateId
        ? await StageTemplateModel.findOne({ userId, id: templateId }).lean()
        : await StageTemplateModel.findOne({ userId, isDefault: true }).lean();
      const template = templateDoc ? stripMongoMeta<StageTemplate>(templateDoc) : null;
      const masterStages = await this.getMasterStages(userId, { active: true });

      const sourceStages =
        template && template.stages && template.stages.length > 0
          ? template.stages
          : masterStages.length > 0
          ? masterStages
          : undefined;

      stages = buildStandardStages(id, {
        plannedStart,
        ownerId: assignedTo,
        ownerName: assignedToName,
        teamId: data.teamId || parent?.teamId || '',
        teamName: data.teamName || parent?.teamName || 'Engineering',
        repository: data.repository || parent?.repository || '',
        branch: singleBranch,
        masterStages: sourceStages,
      });
    }

    const newStory: UserStory = hydrateStoryMetrics({
      id,
      storyId,
      title,
      description:
        data.description || (parent ? `Child task of ${parent.storyId} under ${data.stageName || 'delivery pipeline'}.` : ''),
      businessObjective: data.businessObjective || parent?.businessObjective || '',
      productId: data.productId || parent?.productId || 'prod-1',
      productName: data.productName || parent?.productName || 'FlowTrack Platform',
      module: data.module || parent?.module || 'Core Services',
      feature: data.feature || parent?.feature || '',
      releaseId: data.releaseId || parent?.releaseId,
      releaseName: data.releaseName || parent?.releaseName,
      sprint: data.sprint || parent?.sprint || '',
      priority: data.priority || 'MEDIUM',
      severity: data.severity || 'MAJOR',
      status: data.status || 'NOT_STARTED',
      health: 'ON_TRACK',
      primaryOwnerId: data.primaryOwnerId || assignedTo,
      primaryOwnerName: data.primaryOwnerName || assignedToName,
      hierarchyLevel,
      parentId: parent ? parent.id : undefined,
      parentStoryNumber,
      rootParentId,
      rootParentTitle,
      stageName: data.stageName,
      subStageName: data.subStageName,
      assignedTo,
      assignedToName,
      developedBy,
      teamId: data.teamId || parent?.teamId || '',
      teamName: data.teamName || parent?.teamName || 'Engineering',
      memberIds: data.memberIds || (assignedTo ? [assignedTo] : []),
      plannedStart,
      plannedEnd,
      plannedGoLive: data.plannedGoLive || parent?.plannedGoLive,
      actualStart: data.actualStart,
      actualEnd: data.actualEnd,
      azureDevOpsId: data.azureDevOpsId || (storyId ? `AB#${storyId.replace(/\D/g, '')}` : ''),
      storyPoints: data.storyPoints || (hierarchyLevel === 'SUB_CHILD' ? 2 : hierarchyLevel === 'CHILD' ? 3 : 5),
      originalEstimateHours: data.originalEstimateHours || 24,
      remainingWorkHours: data.remainingWorkHours || 24,
      completedWorkHours: data.completedWorkHours || 0,
      devopsState: data.devopsState || 'New',
      activityType: data.activityType || data.stageName || 'Development',
      gitBranch: singleBranch,
      repository: data.repository || parent?.repository || '',
      mainBranch: data.mainBranch || 'main',
      storyBranch: singleBranch,
      externalLinks: data.externalLinks || [],
      progress: 0,
      tags: data.tags || ['Core'],
      delayDays: 0,
      currentStageId: stages[0]?.id,
      currentStageName: stages[0]?.name,
      nextAction: data.nextAction || {
        title: `Initiate ${stages[0]?.name || 'first stage'}`,
        items: [
          { id: 'na-new-1', text: 'Schedule kickoff sync', completed: false },
          { id: 'na-new-2', text: 'Define acceptance scope', completed: false },
        ],
      },
      stages,
      notes: data.notes || [],
      attachments: data.attachments || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await UserStoryModel.create({ ...newStory, userId });
    await this.logActivity(userId, {
      user: assignedToName !== 'Unassigned' ? assignedToName : 'User',
      action: `Created user story ${newStory.storyId}: ${newStory.title} (${newStory.hierarchyLevel})`,
      entity: 'STORY',
      entityId: newStory.id,
      entityTitle: `${newStory.storyId} ${newStory.title}`,
    });
    return newStory;
  }

  async updateStory(userId: string, id: string, updates: Partial<UserStory>): Promise<UserStory | null> {
    await this.requireDb();
    const old = await this.getStoryById(userId, id);
    if (!old) return null;

    const merged: UserStory = hydrateStoryMetrics({
      ...old,
      ...updates,
      updatedAt: new Date().toISOString(),
    });

    const doc = await UserStoryModel.findOneAndUpdate({ userId, id: old.id }, { $set: merged }, { new: true }).lean();
    if (!doc) return null;
    const updated = hydrateStoryMetrics(stripMongoMeta<UserStory>(doc));

    await this.logActivity(userId, {
      user: 'User',
      action: `Updated story ${updated.storyId}`,
      entity: 'STORY',
      entityId: updated.id,
      entityTitle: `${updated.storyId} ${updated.title}`,
    });
    return updated;
  }

  async deleteStory(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const target = await this.getStoryById(userId, id);
    if (!target) return false;
    const res = await UserStoryModel.deleteOne({ userId, id: target.id });
    if (res.deletedCount > 0) {
      await this.logActivity(userId, {
        user: 'User',
        action: `Deleted story ${target.storyId}`,
        entity: 'STORY',
        entityId: target.id,
        entityTitle: `${target.storyId} ${target.title}`,
      });
      return true;
    }
    return false;
  }

  // --- STAGES ---
  async createStage(userId: string, storyId: string, data: Partial<StoryStage>): Promise<StoryStage | null> {
    await this.requireDb();
    const story = await this.getStoryById(userId, storyId);
    if (!story) return null;
    const stages = [...(story.stages || [])];

    const order = data.order || stages.length + 1;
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
    stages.push(newStage);
    stages.sort((a, b) => a.order - b.order);

    await this.updateStory(userId, story.id, { stages });
    return newStage;
  }

  async deleteStage(userId: string, storyId: string, stageId: string): Promise<boolean> {
    await this.requireDb();
    const story = await this.getStoryById(userId, storyId);
    if (!story || !story.stages) return false;
    const nextStages = story.stages.filter((s) => s.id !== stageId);
    if (nextStages.length === story.stages.length) return false;
    await this.updateStory(userId, story.id, { stages: nextStages });
    return true;
  }

  async updateStage(
    userId: string,
    storyId: string,
    stageId: string,
    updates: Partial<StoryStage>
  ): Promise<StoryStage | null> {
    await this.requireDb();
    const story = await this.getStoryById(userId, storyId);
    if (!story || !story.stages) return null;

    const stages = [...story.stages];
    const idx = stages.findIndex((s) => s.id === stageId);
    if (idx === -1) return null;

    const oldStage = stages[idx];
    const updatedStage: StoryStage = {
      ...oldStage,
      ...updates,
      delayDays: calculateDelay(updates.plannedEnd || oldStage.plannedEnd, updates.actualEnd || oldStage.actualEnd),
    };
    stages[idx] = updatedStage;

    const storyUpdates: Partial<UserStory> = { stages };
    if (updatedStage.status === 'IN_PROGRESS') {
      storyUpdates.currentStageId = updatedStage.id;
      storyUpdates.currentStageName = updatedStage.name;
    }

    await UserStoryModel.findOneAndUpdate(
      { userId, id: story.id },
      {
        $set: {
          ...storyUpdates,
          progress: calculateStoryProgress(stages),
          health: calculateStoryHealth(story, stages),
          updatedAt: new Date().toISOString(),
        },
      }
    );

    await this.logActivity(userId, {
      user: 'User',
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
  async getTickets(userId: string, filters?: { storyId?: string; stageId?: string; status?: StoryStatus }): Promise<Ticket[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await TicketModel.find({ userId }).sort({ createdAt: -1 }).lean();
    let result = stripMongoMeta<Ticket[]>(docs);
    if (filters) {
      if (filters.storyId) result = result.filter((t) => t.storyId === filters.storyId);
      if (filters.stageId) result = result.filter((t) => t.stageId === filters.stageId);
      if (filters.status) result = result.filter((t) => t.status === filters.status);
    }
    return result;
  }

  async getTicketById(userId: string, id: string): Promise<Ticket | null> {
    if (!(await this.ensureDb())) return null;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const doc = await TicketModel.findOne({
      userId,
      $or: [{ id }, { ticketId: new RegExp(`^${escaped}$`, 'i') }],
    }).lean();
    return doc ? stripMongoMeta<Ticket>(doc) : null;
  }

  async createTicket(userId: string, data: Partial<Ticket>): Promise<Ticket> {
    await this.requireDb();
    const count = (await TicketModel.countDocuments({ userId })) + 1;
    const newTicket: Ticket = {
      id: `tk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      ticketId: `TK-${2040 + count}`,
      storyId: data.storyId || '',
      storyTitle: data.storyTitle || 'Story Ticket',
      stageId: data.stageId || '',
      stageName: data.stageName || 'Development',
      title: data.title || 'Untitled Ticket',
      description: data.description || '',
      status: data.status || 'NOT_STARTED',
      priority: data.priority || 'MEDIUM',
      ownerId: data.ownerId || '',
      ownerName: data.ownerName || 'Unassigned',
      teamId: data.teamId || '',
      plannedStart: data.plannedStart || new Date().toISOString().split('T')[0],
      plannedEnd: data.plannedEnd || new Date().toISOString().split('T')[0],
      branch: data.branch,
      pr: data.pr,
      environment: data.environment || 'DEV',
      checklist: data.checklist || [],
      createdAt: new Date().toISOString(),
    };
    await TicketModel.create({ ...newTicket, userId });
    await this.logActivity(userId, {
      user: 'User',
      action: `Created ticket ${newTicket.ticketId}`,
      entity: 'TICKET',
      entityId: newTicket.id,
      entityTitle: `${newTicket.ticketId}: ${newTicket.title}`,
    });
    return newTicket;
  }

  async updateTicket(userId: string, id: string, updates: Partial<Ticket>): Promise<Ticket | null> {
    await this.requireDb();
    const existing = await this.getTicketById(userId, id);
    if (!existing) return null;
    const doc = await TicketModel.findOneAndUpdate({ userId, id: existing.id }, { $set: updates }, { new: true }).lean();
    return doc ? stripMongoMeta<Ticket>(doc) : null;
  }

  async deleteTicket(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const existing = await this.getTicketById(userId, id);
    if (!existing) return false;
    const res = await TicketModel.deleteOne({ userId, id: existing.id });
    return res.deletedCount > 0;
  }

  // --- QUICK TASKS ---
  async getQuickTasks(userId: string): Promise<QuickTask[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await QuickTaskModel.find({ userId }).sort({ createdAt: -1 }).lean();
    return stripMongoMeta<QuickTask[]>(docs);
  }

  async getQuickTaskById(userId: string, id: string): Promise<QuickTask | null> {
    if (!(await this.ensureDb())) return null;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const doc = await QuickTaskModel.findOne({
      userId,
      $or: [{ id }, { taskId: new RegExp(`^${escaped}$`, 'i') }],
    }).lean();
    return doc ? stripMongoMeta<QuickTask>(doc) : null;
  }

  async createQuickTask(userId: string, data: Partial<QuickTask>): Promise<QuickTask> {
    await this.requireDb();
    const count = (await QuickTaskModel.countDocuments({ userId })) + 1;
    const currentEnv = data.currentEnvironment || (data.environment as QuickTask['currentEnvironment']) || 'LOCAL';
    const task: QuickTask = {
      id: `qt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      taskId: `QT-${(100 + count).toString().padStart(4, '0')}`,
      title: data.title || 'New Quick Task',
      description: data.description || '',
      ownerId: data.ownerId || '',
      ownerName: data.ownerName || 'Unassigned',
      teamId: data.teamId || '',
      teamName: data.teamName || 'Engineering',
      priority: data.priority || 'MEDIUM',
      status: data.status || 'NOT_STARTED',
      environment: (data.environment as QuickTask['environment']) || (currentEnv === 'LOCAL' ? 'DEV' : currentEnv),
      currentEnvironment: currentEnv,
      pushedEnvironments: data.pushedEnvironments || [currentEnv],
      branch: data.branch,
      prLink: data.prLink || (data.prLinks && data.prLinks[0]?.url),
      prLinks:
        data.prLinks ||
        (data.prLink
          ? [
              {
                id: `pr-${Date.now()}`,
                url: data.prLink,
                title: 'Pull Request',
                environment: currentEnv !== 'LOCAL' ? currentEnv : 'DEV',
                status: 'OPEN',
              },
            ]
          : []),
      commits: data.commits || [],
      comments: data.comments || [],
      version: data.version,
      plannedStart: data.plannedStart || new Date().toISOString().split('T')[0],
      plannedEnd: data.plannedEnd || new Date().toISOString().split('T')[0],
      checklist: data.checklist || [],
      notes: data.notes || '',
      createdAt: new Date().toISOString(),
    };
    await QuickTaskModel.create({ ...task, userId });
    await this.logActivity(userId, {
      user: 'User',
      action: `Created quick task ${task.taskId}`,
      entity: 'QUICK_TASK',
      entityId: task.id,
      entityTitle: `${task.taskId}: ${task.title}`,
    });
    return task;
  }

  async updateQuickTask(userId: string, id: string, updates: Partial<QuickTask>): Promise<QuickTask | null> {
    await this.requireDb();
    const current = await this.getQuickTaskById(userId, id);
    if (!current) return null;
    const pushedEnvironments =
      updates.pushedEnvironments ||
      (updates.currentEnvironment && !current.pushedEnvironments?.includes(updates.currentEnvironment)
        ? [...(current.pushedEnvironments || []), updates.currentEnvironment]
        : current.pushedEnvironments);

    const doc = await QuickTaskModel.findOneAndUpdate(
      { userId, id: current.id },
      { $set: { ...updates, pushedEnvironments } },
      { new: true }
    ).lean();
    return doc ? stripMongoMeta<QuickTask>(doc) : null;
  }

  async deleteQuickTask(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const current = await this.getQuickTaskById(userId, id);
    if (!current) return false;
    const res = await QuickTaskModel.deleteOne({ userId, id: current.id });
    return res.deletedCount > 0;
  }

  // --- RELEASES ---
  async getReleases(userId: string): Promise<Release[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await ReleaseModel.find({ userId }).sort({ targetDate: 1 }).lean();
    return stripMongoMeta<Release[]>(docs);
  }

  async getReleaseById(userId: string, id: string): Promise<Release | null> {
    if (!(await this.ensureDb())) return null;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const doc = await ReleaseModel.findOne({
      userId,
      $or: [{ id }, { releaseId: new RegExp(`^${escaped}$`, 'i') }],
    }).lean();
    return doc ? stripMongoMeta<Release>(doc) : null;
  }

  async createRelease(userId: string, data: Partial<Release>): Promise<Release> {
    await this.requireDb();
    const count = await ReleaseModel.countDocuments({ userId });
    const id = `rel-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const newRel: Release = {
      id,
      releaseId: data.releaseId || `REL-${new Date().getFullYear()}.${String(count + 1).padStart(2, '0')}`,
      name: data.name || 'New Release Target',
      targetDate: data.targetDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      status: data.status || 'PLANNED',
      includedStoryIds: data.includedStoryIds || [],
      scopeSummary: data.scopeSummary || '',
      riskLevel: data.riskLevel || 'LOW',
      releaseNotes: data.releaseNotes,
    };
    await ReleaseModel.create({ ...newRel, userId });
    await this.logActivity(userId, {
      user: 'User',
      action: `Created release ${newRel.releaseId}: ${newRel.name}`,
      entity: 'RELEASE',
      entityId: newRel.id,
      entityTitle: newRel.name,
    });
    return newRel;
  }

  async updateRelease(userId: string, id: string, updates: Partial<Release>): Promise<Release | null> {
    await this.requireDb();
    const existing = await this.getReleaseById(userId, id);
    if (!existing) return null;
    const doc = await ReleaseModel.findOneAndUpdate({ userId, id: existing.id }, { $set: updates }, { new: true }).lean();
    if (!doc) return null;
    const updated = stripMongoMeta<Release>(doc);
    await this.logActivity(userId, {
      user: 'User',
      action: `Updated release ${updated.releaseId}`,
      entity: 'RELEASE',
      entityId: updated.id,
      entityTitle: updated.name,
    });
    return updated;
  }

  async deleteRelease(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const existing = await this.getReleaseById(userId, id);
    if (!existing) return false;
    const res = await ReleaseModel.deleteOne({ userId, id: existing.id });
    return res.deletedCount > 0;
  }

  // --- ENVIRONMENTS & DEPLOYMENTS ---
  async getEnvironments(userId: string): Promise<EnvironmentInfo[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await EnvironmentModel.find({ userId }).sort({ order: 1 }).lean();
    return stripMongoMeta<EnvironmentInfo[]>(docs);
  }

  async getEnvironmentById(userId: string, code: string): Promise<EnvironmentInfo | null> {
    if (!(await this.ensureDb())) return null;
    const escaped = code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const doc = await EnvironmentModel.findOne({
      userId,
      $or: [{ code: code.toUpperCase() }, { name: new RegExp(`^${escaped}$`, 'i') }],
    }).lean();
    return doc ? stripMongoMeta<EnvironmentInfo>(doc) : null;
  }

  async createEnvironment(userId: string, data: Partial<EnvironmentInfo>): Promise<EnvironmentInfo> {
    await this.requireDb();
    const count = await EnvironmentModel.countDocuments({ userId });
    const code = (data.code || `ENV-${Date.now().toString(36)}`).toUpperCase() as EnvironmentInfo['code'];
    const newEnv: EnvironmentInfo = {
      code,
      name: data.name || `${code} Environment`,
      order: data.order || count + 1,
      currentVersion: data.currentVersion || 'v1.0.0',
      activeBranch: data.activeBranch || 'main',
      status: data.status || 'HEALTHY',
      lastDeployedAt: new Date().toISOString(),
      deployedBy: data.deployedBy || 'User',
      healthDetails: data.healthDetails || 'Environment initialized.',
      productUrl: data.productUrl || '',
      prNumber: data.prNumber,
      prUrl: data.prUrl,
      prTitle: data.prTitle,
      prStatus: data.prStatus || 'OPEN',
    };
    await EnvironmentModel.create({ ...newEnv, userId });
    return newEnv;
  }

  async updateEnvironment(userId: string, code: string, updates: Partial<EnvironmentInfo>): Promise<EnvironmentInfo | null> {
    await this.requireDb();
    const doc = await EnvironmentModel.findOneAndUpdate(
      { userId, code: code.toUpperCase() },
      { $set: updates },
      { new: true }
    ).lean();
    return doc ? stripMongoMeta<EnvironmentInfo>(doc) : null;
  }

  async deleteEnvironment(userId: string, code: string): Promise<boolean> {
    await this.requireDb();
    const res = await EnvironmentModel.deleteOne({ userId, code: code.toUpperCase() });
    return res.deletedCount > 0;
  }

  async getDeployments(userId: string): Promise<DeploymentRecord[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await DeploymentModel.find({ userId }).sort({ deployedAt: -1 }).lean();
    return stripMongoMeta<DeploymentRecord[]>(docs);
  }

  async getDeploymentById(userId: string, id: string): Promise<DeploymentRecord | null> {
    if (!(await this.ensureDb())) return null;
    const doc = await DeploymentModel.findOne({ userId, id }).lean();
    return doc ? stripMongoMeta<DeploymentRecord>(doc) : null;
  }

  async updateDeployment(
    userId: string,
    id: string,
    updates: Partial<DeploymentRecord>
  ): Promise<DeploymentRecord | null> {
    await this.requireDb();
    const doc = await DeploymentModel.findOneAndUpdate({ userId, id }, { $set: updates }, { new: true }).lean();
    return doc ? stripMongoMeta<DeploymentRecord>(doc) : null;
  }

  async deleteDeployment(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const res = await DeploymentModel.deleteOne({ userId, id });
    return res.deletedCount > 0;
  }

  async createDeployment(userId: string, data: Partial<DeploymentRecord>): Promise<DeploymentRecord> {
    await this.requireDb();
    const newDep: DeploymentRecord = {
      id: `dep-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      environmentCode: data.environmentCode || 'DEV',
      storyId: data.storyId,
      storyNumber: data.storyNumber,
      storyTitle: data.storyTitle || 'Deployment Build',
      version: data.version || 'v1.0.0',
      branch: data.branch || 'main',
      commitHash: data.commitHash || Math.random().toString(16).substring(2, 9),
      deployedBy: data.deployedBy || 'User',
      deployedAt: new Date().toISOString(),
      status: data.status || 'SUCCESS',
      notes: data.notes || '',
      rollbackVersion: data.rollbackVersion,
      prNumber: data.prNumber,
      prUrl: data.prUrl,
      productUrl: data.productUrl,
    };
    await DeploymentModel.create({ ...newDep, userId });

    await EnvironmentModel.findOneAndUpdate(
      { userId, code: newDep.environmentCode },
      {
        $set: {
          currentVersion: newDep.version,
          activeBranch: newDep.branch,
          commitHash: newDep.commitHash,
          lastDeployedAt: newDep.deployedAt,
          deployedBy: newDep.deployedBy,
          status: 'HEALTHY',
        },
      }
    );

    await this.logActivity(userId, {
      user: newDep.deployedBy,
      action: `Deployed ${newDep.version} to ${newDep.environmentCode}`,
      entity: 'ENVIRONMENT',
      entityId: newDep.environmentCode,
      entityTitle: `${newDep.environmentCode} (${newDep.version})`,
    });
    return newDep;
  }

  // --- PEOPLE ---
  async getPeople(userId: string): Promise<Person[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await PersonModel.find({ userId }).sort({ createdAt: -1 }).lean();
    return stripMongoMeta<Person[]>(docs);
  }

  async getPersonById(userId: string, id: string): Promise<Person | null> {
    if (!(await this.ensureDb())) return null;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const doc = await PersonModel.findOne({
      userId,
      $or: [{ id }, { email: new RegExp(`^${escaped}$`, 'i') }],
    }).lean();
    return doc ? stripMongoMeta<Person>(doc) : null;
  }

  async createPerson(userId: string, data: Partial<Person>): Promise<Person> {
    await this.requireDb();
    const id = `person-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const newPerson: Person = {
      id,
      name: data.name || 'New Team Member',
      role: data.role || 'Software Engineer',
      email: data.email || `user${Date.now()}@company.internal`,
      teamId: data.teamId || '',
      teamName: data.teamName || 'Engineering',
      availability: data.availability || 'AVAILABLE',
      activeStoryIds: data.activeStoryIds || [],
      responsibilities: data.responsibilities || [],
    };
    await PersonModel.create({ ...newPerson, userId });
    return newPerson;
  }

  async updatePerson(userId: string, id: string, updates: Partial<Person>): Promise<Person | null> {
    await this.requireDb();
    const existing = await this.getPersonById(userId, id);
    if (!existing) return null;
    const doc = await PersonModel.findOneAndUpdate({ userId, id: existing.id }, { $set: updates }, { new: true }).lean();
    return doc ? stripMongoMeta<Person>(doc) : null;
  }

  async deletePerson(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const existing = await this.getPersonById(userId, id);
    if (!existing) return false;
    const res = await PersonModel.deleteOne({ userId, id: existing.id });
    return res.deletedCount > 0;
  }

  // --- REMINDERS ---
  async getReminders(userId: string): Promise<Reminder[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await ReminderModel.find({ userId }).sort({ createdAt: -1 }).lean();
    return stripMongoMeta<Reminder[]>(docs);
  }

  async getReminderById(userId: string, id: string): Promise<Reminder | null> {
    if (!(await this.ensureDb())) return null;
    const doc = await ReminderModel.findOne({ userId, id }).lean();
    return doc ? stripMongoMeta<Reminder>(doc) : null;
  }

  async createReminder(userId: string, data: Partial<Reminder>): Promise<Reminder> {
    await this.requireDb();
    const newReminder: Reminder = {
      id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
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
    await ReminderModel.create({ ...newReminder, userId });
    return newReminder;
  }

  async updateReminder(userId: string, id: string, updates: Partial<Reminder>): Promise<Reminder | null> {
    await this.requireDb();
    const doc = await ReminderModel.findOneAndUpdate({ userId, id }, { $set: updates }, { new: true }).lean();
    return doc ? stripMongoMeta<Reminder>(doc) : null;
  }

  async deleteReminder(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const res = await ReminderModel.deleteOne({ userId, id });
    return res.deletedCount > 0;
  }

  // --- TEMPLATES ---
  async getTemplates(userId: string): Promise<StageTemplate[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await StageTemplateModel.find({ userId }).lean();
    return stripMongoMeta<StageTemplate[]>(docs);
  }

  async getTemplateById(userId: string, id: string): Promise<StageTemplate | null> {
    if (!(await this.ensureDb())) return null;
    const doc = await StageTemplateModel.findOne({ userId, id }).lean();
    return doc ? stripMongoMeta<StageTemplate>(doc) : null;
  }

  async createTemplate(userId: string, data: Partial<StageTemplate>): Promise<StageTemplate> {
    await this.requireDb();
    const id = `tpl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const newTemplate: StageTemplate = {
      id,
      name: data.name || 'Custom Pipeline Template',
      description: data.description || '',
      isDefault: false,
      stages: data.stages || [],
    };
    await StageTemplateModel.create({ ...newTemplate, userId });
    return newTemplate;
  }

  async updateTemplate(userId: string, id: string, updates: Partial<StageTemplate>): Promise<StageTemplate | null> {
    await this.requireDb();
    const doc = await StageTemplateModel.findOneAndUpdate({ userId, id }, { $set: updates }, { new: true }).lean();
    return doc ? stripMongoMeta<StageTemplate>(doc) : null;
  }

  async deleteTemplate(userId: string, id: string): Promise<boolean> {
    await this.requireDb();
    const res = await StageTemplateModel.deleteOne({ userId, id });
    return res.deletedCount > 0;
  }

  // --- ACTIVITY LOGS ---
  async getActivityLogs(userId: string): Promise<ActivityLog[]> {
    if (!(await this.ensureDb())) return [];
    const docs = await ActivityLogModel.find({ userId }).sort({ timestamp: -1 }).limit(100).lean();
    return stripMongoMeta<ActivityLog[]>(docs);
  }

  async logActivity(userId: string, data: Omit<ActivityLog, 'id' | 'timestamp'>): Promise<void> {
    if (!(await this.ensureDb())) return;
    const log: ActivityLog = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...data,
    };
    await ActivityLogModel.create({ ...log, userId });
  }

  // --- DASHBOARD AGGREGATION ---
  async getDashboardData(userId: string) {
    const todayStr = new Date().toISOString().split('T')[0];
    const [stories, dailyTasksToday, environments, deployments, activityLogs] = await Promise.all([
      this.getStories(userId),
      this.getDailyTasks(userId, todayStr),
      this.getEnvironments(userId),
      this.getDeployments(userId),
      this.getActivityLogs(userId),
    ]);

    const todayMs = new Date(todayStr).getTime();
    const weekAheadMs = todayMs + 7 * 86400000;

    const activeStories = stories.filter((s) => s.status === 'IN_PROGRESS' || s.status === 'WAITING');
    const overdueStories = stories.filter((s) => s.delayDays > 0 && s.status !== 'COMPLETED');
    const blockedStories = stories.filter((s) => s.status === 'BLOCKED' || s.health === 'BLOCKED');
    const dueTodayStories = stories.filter((s) => s.plannedEnd === todayStr && s.status !== 'COMPLETED');
    const dueThisWeekStories = stories.filter((s) => {
      if (s.status === 'COMPLETED' || !s.plannedEnd) return false;
      const endMs = new Date(s.plannedEnd).getTime();
      return !isNaN(endMs) && endMs >= todayMs && endMs <= weekAheadMs;
    });
    const goLiveSoonStories = stories.filter((s) => {
      if (s.status === 'COMPLETED' || !s.plannedGoLive) return false;
      const goLiveMs = new Date(s.plannedGoLive).getTime();
      return !isNaN(goLiveMs) && goLiveMs >= todayMs && goLiveMs <= weekAheadMs;
    });

    const dayOverview = calculateDayOverview(dailyTasksToday);

    const attentionItems = [
      ...overdueStories.map((s) => ({
        type: 'OVERDUE' as const,
        id: s.id,
        storyId: s.storyId,
        title: s.title,
        stage: s.currentStageName || 'Active Stage',
        dueDate: s.plannedEnd,
        delay: `+${s.delayDays}d late`,
        owner: s.primaryOwnerName || s.assignedToName || 'Unassigned',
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
        owner: s.primaryOwnerName || s.assignedToName || 'Unassigned',
        priority: s.priority,
        status: s.status,
        health: s.health,
      })),
    ];

    const dailyBrief: string[] = [];
    dailyTasksToday
      .filter((t) => !t.completed)
      .slice(0, 2)
      .forEach((t) => {
        dailyBrief.push(t.storyNumber ? `${t.storyNumber}: ${t.title}` : t.title);
      });
    attentionItems.slice(0, Math.max(0, 3 - dailyBrief.length)).forEach((item) => {
      dailyBrief.push(`${item.storyId}: ${item.title} (${item.delay})`);
    });

    return {
      kpis: {
        activeStoriesCount: activeStories.length,
        dueTodayCount: dueTodayStories.length,
        overdueCount: overdueStories.length,
        blockedCount: blockedStories.length,
        dueThisWeekCount: dueThisWeekStories.length,
        goLiveSoonCount: goLiveSoonStories.length,
      },
      attentionItems,
      storiesHealth: stories.slice(0, 6).map((s) => ({
        id: s.id,
        storyId: s.storyId,
        title: s.title,
        progress: s.progress,
        currentStage: s.currentStageName || 'Not Started',
        health: s.health,
        delayDays: s.delayDays,
        nextAction: s.nextAction?.title || 'No next action defined',
        waitingFor: s.waitingFor?.who,
      })),
      dayOverview,
      environments,
      recentDeployments: deployments.slice(0, 4),
      recentActivity: activityLogs.slice(0, 6),
      dailyBrief,
    };
  }

  // --- REPORTS AGGREGATION ---
  async getReportsData(userId: string) {
    const [stories, teams] = await Promise.all([this.getStories(userId), this.getTeams(userId)]);
    const totalStories = stories.length;
    const completedStories = stories.filter((s) => s.status === 'COMPLETED').length;
    const inProgress = stories.filter((s) => s.status === 'IN_PROGRESS').length;
    const blocked = stories.filter((s) => s.health === 'BLOCKED').length;
    const delayed = stories.filter((s) => s.health === 'DELAYED').length;

    const stageCounts = new Map<string, number>();
    stories.forEach((story) => {
      const activeStage =
        story.currentStageName ||
        story.stages?.find((st) => st.status === 'IN_PROGRESS' || st.status === 'WAITING' || st.status === 'BLOCKED')?.name ||
        story.stages?.[0]?.name ||
        'Unassigned';
      stageCounts.set(activeStage, (stageCounts.get(activeStage) || 0) + 1);
    });

    const stageDistribution = Array.from(stageCounts.entries()).map(([stage, count]) => ({
      stage,
      count,
    }));

    return {
      overview: {
        totalStories,
        completedStories,
        inProgress,
        blocked,
        delayed,
        completionRate: totalStories > 0 ? Math.round((completedStories / totalStories) * 100) : 0,
      },
      stageDistribution,
      teamVelocity: teams.map((t) => ({
        team: t.name,
        code: t.code,
        activeStories: stories.filter((s) => s.teamId === t.id).length,
      })),
    };
  }

  // --- GLOBAL SEARCH ---
  async searchAll(userId: string, query: string) {
    if (!query || query.trim().length === 0) {
      return { stories: [], stages: [], tickets: [], quickTasks: [], people: [], teams: [] };
    }
    const q = query.toLowerCase().trim();

    const [allStories, allTickets, allQuickTasks, allPeople, allTeams] = await Promise.all([
      this.getStories(userId),
      this.getTickets(userId),
      this.getQuickTasks(userId),
      this.getPeople(userId),
      this.getTeams(userId),
    ]);

    const stories = allStories
      .filter(
        (s) =>
          s.storyId.toLowerCase().includes(q) ||
          s.title.toLowerCase().includes(q) ||
          (s.tags || []).some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 5);

    const stages: { storyId: string; storyNumber: string; stageName: string; status: string; environment?: string }[] = [];
    allStories.forEach((s) => {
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

    const tickets = allTickets
      .filter((t) => t.ticketId.toLowerCase().includes(q) || t.title.toLowerCase().includes(q))
      .slice(0, 5);

    const quickTasks = allQuickTasks
      .filter((qt) => qt.taskId.toLowerCase().includes(q) || qt.title.toLowerCase().includes(q))
      .slice(0, 5);

    const people = allPeople
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q) ||
          p.teamName.toLowerCase().includes(q)
      )
      .slice(0, 5);

    const teams = allTeams
      .filter((t) => t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q))
      .slice(0, 5);

    return { stories, stages: stages.slice(0, 5), tickets, quickTasks, people, teams };
  }
}

declare global {
  var mongoDataStoreInstance: MongoDataStore | undefined;
}

export const dataStore = global.mongoDataStoreInstance || new MongoDataStore();
if (process.env.NODE_ENV !== 'production') {
  global.mongoDataStoreInstance = dataStore;
}
