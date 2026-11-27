import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

dotenv.config();

type ReportStatus = 'pending' | 'investigating' | 'resolved';

interface CouncilCredential {
  councilId: string;
  passwordHash: string;
  salt: string;
  claimedAt: string;
}

interface GrievanceReportRecord {
  id: string;
  referenceCode: string;
  studentDepartment: string;
  studentYear: string;
  studentSection: string;
  studentRollNumber: string;
  studentName: string;
  seniorName: string;
  seniorBranch: string;
  seniorYear: string;
  incidentDescription: string;
  status: ReportStatus;
  councilNotes: string;
  createdAt: string;
  updatedAt: string;
}

interface StoreData {
  councilCredential: CouncilCredential | null;
  reports: GrievanceReportRecord[];
}

interface AuthenticatedRequest extends Request {
  councilId?: string;
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'council_store.json');
const SESSION_SECRET = process.env.COUNCIL_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

const VALID_STATUSES = new Set<ReportStatus>(['pending', 'investigating', 'resolved']);
const VALID_STUDENT_YEARS = new Set(['1st Year', '2nd Year', '3rd Year', '4th Year']);
const VALID_SENIOR_YEARS = new Set(['2nd Year', '3rd Year', '4th Year', 'Postgraduate / Alumni']);

function ensureStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = { councilCredential: null, reports: [] };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      councilCredential: parsed.councilCredential ?? null,
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
    };
  } catch {
    return { councilCredential: null, reports: [] };
  }
}

function saveStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string, saltHex: string): Buffer {
  return crypto.scryptSync(password, saltHex, 64);
}

function safeEqualStrings(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function signSessionToken(councilId: string): { token: string; expiresAt: string } {
  const expMs = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ councilId, exp: expMs }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return {
    token: `${payload}.${signature}`,
    expiresAt: new Date(expMs).toISOString(),
  };
}

function verifySessionToken(token: string): { councilId: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) {
    return null;
  }
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  if (!safeEqualStrings(sigB64, expectedSig)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      councilId?: unknown;
      exp?: unknown;
    };
    if (typeof decoded.councilId !== 'string' || typeof decoded.exp !== 'number') {
      return null;
    }
    if (Date.now() > decoded.exp) {
      return null;
    }
    return { councilId: decoded.councilId };
  } catch {
    return null;
  }
}

function getEnvCouncilCredentials(): { councilId: string; password: string } | null {
  const envId = (process.env.COUNCIL_ACCESS_ID || '').trim();
  const envPass = process.env.COUNCIL_ACCESS_PASSWORD || '';
  if (envId.length > 0 && envPass.length > 0) {
    return { councilId: envId, password: envPass };
  }
  return null;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLen);
}

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const randomDigits = crypto.randomInt(1000, 9999);
  return `IIITB-${year}-${randomDigits}`;
}

function requireCouncilAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Student Council authentication is required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.councilId = session.councilId;
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/council/status', (_req: Request, res: Response) => {
    const envCreds = getEnvCouncilCredentials();
    const store = ensureStore();
    const configured = Boolean(envCreds || store.councilCredential);
    res.json({
      configured,
      source: envCreds ? 'environment' : store.councilCredential ? 'claimed' : 'unconfigured',
    });
  });

  app.post('/api/council/setup', (req: Request, res: Response) => {
    const envCreds = getEnvCouncilCredentials();
    if (envCreds) {
      res.status(409).json({ error: 'Council credentials are already configured by the server environment.' });
      return;
    }

    const store = ensureStore();
    if (store.councilCredential) {
      res.status(409).json({ error: 'Student Council credentials have already been claimed.' });
      return;
    }

    const councilId = sanitizeText(req.body?.councilId, 64);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (councilId.length < 3) {
      res.status(400).json({ error: 'Student Council ID must be at least 3 characters.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const derived = hashPassword(password, salt).toString('hex');

    store.councilCredential = {
      councilId,
      passwordHash: derived,
      salt,
      claimedAt: new Date().toISOString(),
    };
    saveStore(store);

    const session = signSessionToken(councilId);
    res.status(201).json({
      councilId,
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  app.post('/api/council/login', (req: Request, res: Response) => {
    const councilId = sanitizeText(req.body?.councilId, 64);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!councilId || !password) {
      res.status(400).json({ error: 'Please enter both Student Council ID and Password.' });
      return;
    }

    const envCreds = getEnvCouncilCredentials();
    if (envCreds) {
      const idMatches = safeEqualStrings(councilId, envCreds.councilId);
      const passMatches = safeEqualStrings(password, envCreds.password);
      if (!idMatches || !passMatches) {
        res.status(401).json({ error: 'Invalid Student Council ID or Password.' });
        return;
      }
      const session = signSessionToken(envCreds.councilId);
      res.json({
        councilId: envCreds.councilId,
        token: session.token,
        expiresAt: session.expiresAt,
      });
      return;
    }

    const store = ensureStore();
    if (!store.councilCredential) {
      res.status(409).json({ error: 'Council credentials have not been initialized yet.' });
      return;
    }

    const stored = store.councilCredential;
    const idMatches = safeEqualStrings(councilId, stored.councilId);
    const candidateHash = hashPassword(password, stored.salt);
    const storedHashBuf = Buffer.from(stored.passwordHash, 'hex');
    const passMatches =
      candidateHash.length === storedHashBuf.length &&
      crypto.timingSafeEqual(candidateHash, storedHashBuf);

    if (!idMatches || !passMatches) {
      res.status(401).json({ error: 'Invalid Student Council ID or Password.' });
      return;
    }

    const session = signSessionToken(stored.councilId);
    res.json({
      councilId: stored.councilId,
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  app.post('/api/reports', (req: Request, res: Response) => {
    const studentDepartment = sanitizeText(req.body?.studentDepartment, 80);
    const studentYear = sanitizeText(req.body?.studentYear, 32);
    const studentSection = sanitizeText(req.body?.studentSection, 40);
    const studentRollNumber = sanitizeText(req.body?.studentRollNumber, 40);
    const studentName = sanitizeText(req.body?.studentName, 80);

    const seniorName = sanitizeText(req.body?.seniorName, 80);
    const seniorBranch = sanitizeText(req.body?.seniorBranch, 80);
    const seniorYear = sanitizeText(req.body?.seniorYear, 40);
    const incidentDescription = sanitizeText(req.body?.incidentDescription, 3000);

    if (!studentDepartment) {
      res.status(400).json({ error: 'Student department is required.' });
      return;
    }
    if (!VALID_STUDENT_YEARS.has(studentYear)) {
      res.status(400).json({ error: 'Please select a valid student year.' });
      return;
    }
    if (!studentSection) {
      res.status(400).json({ error: 'Class / Section is required.' });
      return;
    }
    if (!studentRollNumber) {
      res.status(400).json({ error: 'Roll / Scholar number is required.' });
      return;
    }
    if (!seniorName) {
      res.status(400).json({ error: 'Senior name is required.' });
      return;
    }
    if (!seniorBranch) {
      res.status(400).json({ error: 'Senior branch is required.' });
      return;
    }
    if (!VALID_SENIOR_YEARS.has(seniorYear)) {
      res.status(400).json({ error: 'Please select a valid senior year.' });
      return;
    }
    if (incidentDescription.length < 10) {
      res.status(400).json({ error: 'Please describe what happened (at least 10 characters).' });
      return;
    }

    const now = new Date().toISOString();
    const record: GrievanceReportRecord = {
      id: crypto.randomUUID(),
      referenceCode: generateReferenceCode(),
      studentDepartment,
      studentYear,
      studentSection,
      studentRollNumber,
      studentName,
      seniorName,
      seniorBranch,
      seniorYear,
      incidentDescription,
      status: 'pending',
      councilNotes: '',
      createdAt: now,
      updatedAt: now,
    };

    const store = ensureStore();
    store.reports.unshift(record);
    saveStore(store);

    res.status(201).json({
      referenceCode: record.referenceCode,
      createdAt: record.createdAt,
      studentDepartment: record.studentDepartment,
      studentYear: record.studentYear,
      seniorName: record.seniorName,
    });
  });

  app.get('/api/reports', requireCouncilAuth, (_req: AuthenticatedRequest, res: Response) => {
    const store = ensureStore();
    const sorted = [...store.reports].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({ reports: sorted });
  });

  app.patch('/api/reports/:id', requireCouncilAuth, (req: AuthenticatedRequest, res: Response) => {
    const reportId = sanitizeText(req.params.id, 64);
    const store = ensureStore();
    const target = store.reports.find((r) => r.id === reportId);
    if (!target) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    if (req.body?.status !== undefined) {
      const nextStatus = sanitizeText(req.body.status, 32) as ReportStatus;
      if (!VALID_STATUSES.has(nextStatus)) {
        res.status(400).json({ error: 'Invalid status value.' });
        return;
      }
      target.status = nextStatus;
    }

    if (req.body?.councilNotes !== undefined) {
      target.councilNotes = sanitizeText(req.body.councilNotes, 2000);
    }

    target.updatedAt = new Date().toISOString();
    saveStore(store);
    res.json({ report: target });
  });

  app.delete('/api/reports/:id', requireCouncilAuth, (req: AuthenticatedRequest, res: Response) => {
    const reportId = sanitizeText(req.params.id, 64);
    const store = ensureStore();
    const initialLen = store.reports.length;
    store.reports = store.reports.filter((r) => r.id !== reportId);
    if (store.reports.length === initialLen) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    saveStore(store);
    res.json({ deleted: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IIIT Bhopal Student Council server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
