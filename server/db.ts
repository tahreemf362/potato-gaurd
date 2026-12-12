import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  FarmProfile,
  LeafScanRecord,
  RiskAssessmentRecord,
  UserPublic,
} from '../src/types/potatoguard.ts';
import { hashPassword } from './auth.ts';
import { aggregateHourlyToDaily, evaluateLateBlightRisk } from './rules.ts';

export interface StoredUser extends UserPublic {
  passwordHash: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  farms: FarmProfile[];
  assessments: RiskAssessmentRecord[];
  leafScans?: LeafScanRecord[];
}

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'potatoguard-data')
  : path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'potatoguard.json');

function createSeedDatabase(): DatabaseSchema {
  const demoUserId = 'usr-demo-farmer';
  const fieldAId = 'frm-rawalpindi-a';
  const fieldBId = 'frm-chakwal-b';

  const demoUser: StoredUser = {
    id: demoUserId,
    name: 'Demo Farmer',
    email: 'farmer@example.com',
    city: 'Rawalpindi, Pakistan',
    createdAt: '2026-10-01T08:00:00.000Z',
    passwordHash: hashPassword('PotatoGuard2026!'),
  };

  const farmA: FarmProfile = {
    id: fieldAId,
    userId: demoUserId,
    name: 'Potato Field A',
    locationName: 'Rawalpindi, Pakistan',
    latitude: 33.6007,
    longitude: 73.0679,
    areaAcres: 2.5,
    plantingDate: '2026-10-05',
    growthStage: 'Tuber bulking',
    updatedAt: '2026-10-18T09:00:00.000Z',
  };

  const farmB: FarmProfile = {
    id: fieldBId,
    userId: demoUserId,
    name: 'Chakwal Plot B',
    locationName: 'Chakwal, Pakistan',
    latitude: 32.9328,
    longitude: 72.863,
    areaAcres: 4.0,
    plantingDate: '2026-10-12',
    growthStage: 'Tuber initiation',
    updatedAt: '2026-10-18T09:00:00.000Z',
  };

  // Sample historical assessments matching Proposal Mockups 2 & 6 (marked as sample entries)
  const buildSampleDays = (minT: number, hours90: number, rain: number) => {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const date = `2026-10-${String(12 + d).padStart(2, '0')}`;
      const pts = [];
      for (let h = 0; h < 24; h++) {
        pts.push({
          time: `${date}T${String(h).padStart(2, '0')}:00`,
          temperature: h < 8 ? minT : minT + 9,
          relativeHumidity: h < hours90 ? 92 : 68,
          precipitation: h === 14 && d < 2 ? rain / 2 : 0,
        });
      }
      days.push(...aggregateHourlyToDaily(pts));
    }
    return days;
  };

  const medDaily = buildSampleDays(11, 7, 6.4);
  const medEval = evaluateLateBlightRisk(medDaily, 'Tuber bulking');

  const lowDaily = buildSampleDays(14, 2, 0);
  const lowEval = evaluateLateBlightRisk(lowDaily, 'Tuber bulking');

  const highDaily = buildSampleDays(17, 12, 11.2);
  const highEval = evaluateLateBlightRisk(highDaily, 'Tuber bulking');

  const assessments: RiskAssessmentRecord[] = [
    {
      id: 'asm-sample-1',
      userId: demoUserId,
      farmId: fieldAId,
      farmName: 'Potato Field A',
      locationName: 'Rawalpindi, Pakistan',
      growthStage: 'Tuber bulking',
      assessedAt: '2026-10-18T08:30:00.000Z',
      riskLevel: medEval.riskLevel,
      temperatureCurrent: 21,
      relativeHumidityCurrent: 88,
      precipitation24h: 6.4,
      weatherSummary: 'Min 11 °C, RH >= 90% for 7 h, rain 6.4 mm (illustrative sample)',
      primaryRecommendation: 'Inspect fields; avoid late irrigation',
      evaluation: medEval,
      dailySnapshot: medDaily,
      isSampleEntry: true,
    },
    {
      id: 'asm-sample-2',
      userId: demoUserId,
      farmId: fieldAId,
      farmName: 'Potato Field A',
      locationName: 'Rawalpindi, Pakistan',
      growthStage: 'Tuber bulking',
      assessedAt: '2026-10-15T08:30:00.000Z',
      riskLevel: lowEval.riskLevel,
      temperatureCurrent: 23,
      relativeHumidityCurrent: 64,
      precipitation24h: 0,
      weatherSummary: 'Dry spell, RH mostly below 80% (illustrative sample)',
      primaryRecommendation: 'Routine scouting',
      evaluation: lowEval,
      dailySnapshot: lowDaily,
      isSampleEntry: true,
    },
    {
      id: 'asm-sample-3',
      userId: demoUserId,
      farmId: fieldAId,
      farmName: 'Potato Field A',
      locationName: 'Rawalpindi, Pakistan',
      growthStage: 'Tuber bulking',
      assessedAt: '2026-10-09T08:30:00.000Z',
      riskLevel: highEval.riskLevel,
      temperatureCurrent: 19,
      relativeHumidityCurrent: 94,
      precipitation24h: 11.2,
      weatherSummary: 'Warm, humid, prolonged RH >= 90% (illustrative sample)',
      primaryRecommendation: 'Intensive scouting; seek extension advice',
      evaluation: highEval,
      dailySnapshot: highDaily,
      isSampleEntry: true,
    },
  ];

  return {
    users: [demoUser],
    farms: [farmA, farmB],
    assessments,
    leafScans: [],
  };
}

let cachedDb: DatabaseSchema | null = null;

function ensureLoaded(): DatabaseSchema {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    cachedDb = createSeedDatabase();
    persist(cachedDb);
    return cachedDb;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.farms) || !Array.isArray(parsed.assessments)) {
      cachedDb = createSeedDatabase();
      persist(cachedDb);
      return cachedDb;
    }
    cachedDb = parsed;
    return cachedDb;
  } catch {
    cachedDb = createSeedDatabase();
    persist(cachedDb);
    return cachedDb;
  }
}

function persist(db: DatabaseSchema): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = `${DB_FILE}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmpFile, DB_FILE);
  } catch (err) {
    console.warn('Database persistence fallback to in-memory store:', err);
  }
}

export function toPublicUser(user: StoredUser): UserPublic {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    city: user.city,
    createdAt: user.createdAt,
  };
}

export function findUserByEmail(email: string): StoredUser | undefined {
  const db = ensureLoaded();
  const normalized = email.trim().toLowerCase();
  return db.users.find((u) => u.email.toLowerCase() === normalized);
}

export function findUserById(id: string): StoredUser | undefined {
  const db = ensureLoaded();
  return db.users.find((u) => u.id === id);
}

export function createUser(input: {
  name: string;
  email: string;
  city: string;
  passwordHash: string;
  defaultCoords?: { latitude: number; longitude: number; resolvedName: string };
}): { user: UserPublic; defaultFarm: FarmProfile } {
  const db = ensureLoaded();
  const userId = `usr-${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  const stored: StoredUser = {
    id: userId,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    city: input.city.trim(),
    createdAt: now,
    passwordHash: input.passwordHash,
  };

  const defaultFarm: FarmProfile = {
    id: `frm-${crypto.randomUUID()}`,
    userId,
    name: 'Primary Potato Plot',
    locationName: input.defaultCoords?.resolvedName ?? input.city.trim(),
    latitude: input.defaultCoords?.latitude ?? 33.6007,
    longitude: input.defaultCoords?.longitude ?? 73.0679,
    areaAcres: 2.0,
    plantingDate: now.slice(0, 10),
    growthStage: 'Vegetative growth',
    updatedAt: now,
  };

  db.users.push(stored);
  db.farms.push(defaultFarm);
  persist(db);

  return { user: toPublicUser(stored), defaultFarm };
}

export function getFarmsForUser(userId: string): FarmProfile[] {
  const db = ensureLoaded();
  return db.farms.filter((f) => f.userId === userId);
}

export function getFarmByIdForUser(farmId: string, userId: string): FarmProfile | undefined {
  const db = ensureLoaded();
  return db.farms.find((f) => f.id === farmId && f.userId === userId);
}

export function createFarmForUser(
  userId: string,
  input: Omit<FarmProfile, 'id' | 'userId' | 'updatedAt'>
): FarmProfile {
  const db = ensureLoaded();
  const farm: FarmProfile = {
    id: `frm-${crypto.randomUUID()}`,
    userId,
    name: input.name.trim(),
    locationName: input.locationName.trim(),
    latitude: input.latitude,
    longitude: input.longitude,
    areaAcres: input.areaAcres,
    plantingDate: input.plantingDate,
    growthStage: input.growthStage,
    updatedAt: new Date().toISOString(),
  };
  db.farms.push(farm);
  persist(db);
  return farm;
}

export function updateFarmForUser(
  farmId: string,
  userId: string,
  patch: Partial<Omit<FarmProfile, 'id' | 'userId' | 'updatedAt'>>
): FarmProfile | null {
  const db = ensureLoaded();
  const idx = db.farms.findIndex((f) => f.id === farmId && f.userId === userId);
  if (idx === -1) return null;
  const existing = db.farms[idx];
  const updated: FarmProfile = {
    ...existing,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  db.farms[idx] = updated;
  persist(db);
  return updated;
}

export function deleteFarmForUser(farmId: string, userId: string): boolean {
  const db = ensureLoaded();
  const userFarms = db.farms.filter((f) => f.userId === userId);
  if (userFarms.length <= 1) {
    return false;
  }
  const before = db.farms.length;
  db.farms = db.farms.filter((f) => !(f.id === farmId && f.userId === userId));
  if (db.farms.length === before) return false;
  db.assessments = db.assessments.filter((a) => !(a.farmId === farmId && a.userId === userId));
  persist(db);
  return true;
}

export function addAssessmentRecord(
  record: Omit<RiskAssessmentRecord, 'id'>
): RiskAssessmentRecord {
  const db = ensureLoaded();
  const saved: RiskAssessmentRecord = {
    id: `asm-${crypto.randomUUID()}`,
    ...record,
  };
  db.assessments.unshift(saved);
  // Keep latest 100 assessments per user to prevent unbounded growth
  const userAssessments = db.assessments.filter((a) => a.userId === record.userId);
  if (userAssessments.length > 100) {
    const keepIds = new Set(userAssessments.slice(0, 100).map((a) => a.id));
    db.assessments = db.assessments.filter(
      (a) => a.userId !== record.userId || keepIds.has(a.id)
    );
  }
  persist(db);
  return saved;
}

export function getAssessmentsForUser(
  userId: string,
  farmId?: string
): RiskAssessmentRecord[] {
  const db = ensureLoaded();
  return db.assessments
    .filter((a) => a.userId === userId && (!farmId || a.farmId === farmId))
    .sort((a, b) => b.assessedAt.localeCompare(a.assessedAt));
}

export function addLeafScanRecord(
  record: Omit<LeafScanRecord, 'id'>
): LeafScanRecord {
  const db = ensureLoaded();
  if (!Array.isArray(db.leafScans)) {
    db.leafScans = [];
  }
  const saved: LeafScanRecord = {
    id: `scan-${crypto.randomUUID()}`,
    ...record,
  };
  db.leafScans.unshift(saved);
  const userScans = db.leafScans.filter((s) => s.userId === record.userId);
  if (userScans.length > 50) {
    const keepIds = new Set(userScans.slice(0, 50).map((s) => s.id));
    db.leafScans = db.leafScans.filter(
      (s) => s.userId !== record.userId || keepIds.has(s.id)
    );
  }
  persist(db);
  return saved;
}

export function getLeafScansForUser(
  userId: string,
  farmId?: string
): LeafScanRecord[] {
  const db = ensureLoaded();
  const scans = db.leafScans ?? [];
  return scans
    .filter((s) => s.userId === userId && (!farmId || s.farmId === farmId))
    .sort((a, b) => b.scannedAt.localeCompare(a.scannedAt));
}

