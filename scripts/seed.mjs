import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import {
  INITIAL_MASTER_STAGES,
  INITIAL_FUNCTIONAL_TEAMS,
  INITIAL_PEOPLE,
  INITIAL_DAILY_TASKS,
  INITIAL_RELEASES,
  INITIAL_ENVIRONMENTS,
  INITIAL_DEPLOYMENTS,
  INITIAL_QUICK_TASKS,
  INITIAL_STORIES,
  INITIAL_TICKETS,
  INITIAL_REMINDERS,
  INITIAL_TEMPLATES,
  INITIAL_ACTIVITY_LOGS,
} from './seed-data.mjs';

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'flowtrack';

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI is not set in .env or environment variables.');
  process.exit(1);
}

const resetFlag = process.argv.includes('--reset');

function getLooseModel(name) {
  if (mongoose.models[name]) return mongoose.models[name];
  return mongoose.model(name, new mongoose.Schema({}, { strict: false, timestamps: false }));
}

async function upsertCollection(modelName, docs, keyField = 'id') {
  const Model = getLooseModel(modelName);
  if (resetFlag) {
    await Model.deleteMany({});
  }

  let inserted = 0;
  let updated = 0;

  for (const doc of docs) {
    const filter = { [keyField]: doc[keyField] };
    const res = await Model.updateOne(filter, { $set: doc }, { upsert: true });
    if (res.upsertedCount > 0) inserted += 1;
    else if (res.modifiedCount > 0) updated += 1;
  }

  console.log(
    `  - ${modelName}: ${docs.length} records (${inserted} inserted, ${updated} updated)`
  );
}

async function main() {
  console.log(`Connecting to MongoDB (${MONGODB_DB_NAME})...`);
  await mongoose.connect(MONGODB_URI, {
    dbName: MONGODB_DB_NAME,
    bufferCommands: false,
  });

  if (resetFlag) {
    console.log('Reset flag detected: clearing existing collections before seeding...');
  }

  await upsertCollection('MasterStage', INITIAL_MASTER_STAGES, 'id');
  await upsertCollection('FunctionalTeam', INITIAL_FUNCTIONAL_TEAMS, 'id');
  await upsertCollection('Person', INITIAL_PEOPLE, 'id');
  await upsertCollection('StageTemplate', INITIAL_TEMPLATES, 'id');
  await upsertCollection('Release', INITIAL_RELEASES, 'id');
  await upsertCollection('Environment', INITIAL_ENVIRONMENTS, 'code');
  await upsertCollection('Deployment', INITIAL_DEPLOYMENTS, 'id');
  await upsertCollection('UserStory', INITIAL_STORIES, 'id');
  await upsertCollection('Ticket', INITIAL_TICKETS, 'id');
  await upsertCollection('QuickTask', INITIAL_QUICK_TASKS, 'id');
  await upsertCollection('DailyTask', INITIAL_DAILY_TASKS, 'id');
  await upsertCollection('Reminder', INITIAL_REMINDERS, 'id');
  await upsertCollection('ActivityLog', INITIAL_ACTIVITY_LOGS, 'id');

  console.log('Database seeding completed successfully.');
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('Seeding failed:', err);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore disconnect failure
  }
  process.exit(1);
});
