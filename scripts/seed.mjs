import fs from 'node:fs';
import path from 'node:path';
import { randomBytes, scryptSync } from 'node:crypto';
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
const emailArg = process.argv.find((a) => a.startsWith('--email='))?.split('=')[1];
const passArg = process.argv.find((a) => a.startsWith('--password='))?.split('=')[1];

const SEED_USER_EMAIL = (emailArg || 'demo@flowtrack.io').trim().toLowerCase();
const SEED_USER_PASSWORD = passArg || 'Demo@1234';
const SEED_USER_NAME = 'Demo Delivery Lead';
const SEED_USER_ROLE = 'Delivery Lead';

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function getLooseModel(name) {
  if (mongoose.models[name]) return mongoose.models[name];
  return mongoose.model(name, new mongoose.Schema({ id: String }, { strict: false, id: false, timestamps: false }));
}

async function ensureDemoUser() {
  const UserModel = getLooseModel('User');
  if (resetFlag) {
    await UserModel.deleteMany({ email: SEED_USER_EMAIL });
  }
  const existing = await UserModel.findOne({ email: SEED_USER_EMAIL }).lean();
  if (existing && existing.id) {
    return existing.id;
  }

  const userId = 'user-seed-demo';
  const now = new Date().toISOString();
  await UserModel.updateOne(
    { email: SEED_USER_EMAIL },
    {
      $set: {
        id: userId,
        name: SEED_USER_NAME,
        email: SEED_USER_EMAIL,
        passwordHash: hashPassword(SEED_USER_PASSWORD),
        role: SEED_USER_ROLE,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true }
  );
  return userId;
}

async function dropLegacySingleKeyIndexes(collectionName) {
  try {
    const col = mongoose.connection.collection(collectionName);
    const indexes = await col.indexes();
    for (const idx of indexes) {
      if (idx.name === '_id_' || idx.name === 'id_1') continue;
      if (idx.unique && idx.key && !idx.key.userId) {
        await col.dropIndex(idx.name);
      }
    }
  } catch {
    // Collection may not exist yet
  }
}

async function upsertCollection(modelName, userId, docs, keyField = 'id') {
  const Model = getLooseModel(modelName);
  await dropLegacySingleKeyIndexes(Model.collection.collectionName);

  if (resetFlag) {
    await Model.deleteMany({ userId });
  }

  let inserted = 0;
  let updated = 0;

  for (const doc of docs) {
    const scopedDoc = { ...doc, userId };
    const filter = { userId, [keyField]: doc[keyField] };
    const res = await Model.updateOne(filter, { $set: scopedDoc }, { upsert: true });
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

  const userId = await ensureDemoUser();
  console.log(`Seeding workspace for user: ${SEED_USER_EMAIL} (${userId})`);

  if (resetFlag) {
    console.log('Reset flag detected: clearing existing records for this user before seeding...');
  }

  await upsertCollection('MasterStage', userId, INITIAL_MASTER_STAGES, 'id');
  await upsertCollection('FunctionalTeam', userId, INITIAL_FUNCTIONAL_TEAMS, 'id');
  await upsertCollection('Person', userId, INITIAL_PEOPLE, 'id');
  await upsertCollection('StageTemplate', userId, INITIAL_TEMPLATES, 'id');
  await upsertCollection('Release', userId, INITIAL_RELEASES, 'id');
  await upsertCollection('Environment', userId, INITIAL_ENVIRONMENTS, 'code');
  await upsertCollection('Deployment', userId, INITIAL_DEPLOYMENTS, 'id');
  await upsertCollection('UserStory', userId, INITIAL_STORIES, 'id');
  await upsertCollection('Ticket', userId, INITIAL_TICKETS, 'id');
  await upsertCollection('QuickTask', userId, INITIAL_QUICK_TASKS, 'id');
  await upsertCollection('DailyTask', userId, INITIAL_DAILY_TASKS, 'id');
  await upsertCollection('Reminder', userId, INITIAL_REMINDERS, 'id');
  await upsertCollection('ActivityLog', userId, INITIAL_ACTIVITY_LOGS, 'id');

  console.log('Database seeding completed successfully.');
  console.log(`Seeded login credentials -> Email: ${SEED_USER_EMAIL} | Password: ${SEED_USER_PASSWORD}`);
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
