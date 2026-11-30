import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

const CREDENTIAL_UID = '__local_admin_credential__';
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// Ephemeral fallback signing key when neither SESSION_SECRET nor ADMIN_PASSWORD is set
const EPHEMERAL_SIGNING_KEY = crypto.randomBytes(32);

interface StoredCredential {
  email: string;
  salt: string;
  hash: string;
}

interface AdminTokenPayload {
  sub: string;
  email: string;
  role: 'admin';
  iat: number;
  exp: number;
}

let inMemoryCredential: StoredCredential | null = null;

// Simple in-memory rate limiter for login attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

export function getConfiguredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || 'salartechmedia@gmail.com').trim().toLowerCase();
}

export function hasEnvAdminPassword(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

function getSigningKey(): Buffer {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length > 0) {
    return crypto.createHash('sha256').update(process.env.SESSION_SECRET).digest();
  }
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0) {
    return crypto
      .createHmac('sha256', 'salar-tech-media-admin-session-v1')
      .update(`${getConfiguredAdminEmail()}:${process.env.ADMIN_PASSWORD}`)
      .digest();
  }
  return EPHEMERAL_SIGNING_KEY;
}

function hashPasswordScrypt(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function timingSafeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function parseStoredRoleHash(raw: string): { salt: string; hash: string } | null {
  if (!raw.startsWith('scrypt:')) return null;
  const parts = raw.split(':');
  if (parts.length !== 3 || !parts[1] || !parts[2]) return null;
  return { salt: parts[1], hash: parts[2] };
}

async function loadClaimedCredential(): Promise<StoredCredential | null> {
  if (inMemoryCredential) return inMemoryCredential;
  if (!process.env.SQL_HOST) return null;
  try {
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.uid, CREDENTIAL_UID))
      .limit(1);
    if (rows.length > 0) {
      const parsed = parseStoredRoleHash(rows[0].role);
      if (parsed) {
        inMemoryCredential = {
          email: rows[0].email.toLowerCase(),
          salt: parsed.salt,
          hash: parsed.hash,
        };
        return inMemoryCredential;
      }
    }
  } catch (err) {
    console.warn('Could not read claimed admin credential from DB:', err);
  }
  return null;
}

export async function getAdminAuthStatus() {
  const adminEmail = getConfiguredAdminEmail();
  if (hasEnvAdminPassword()) {
    return {
      configured: true,
      needsSetup: false,
      adminEmail,
    };
  }
  const claimed = await loadClaimedCredential();
  return {
    configured: Boolean(claimed),
    needsSetup: !claimed,
    adminEmail: claimed?.email || adminEmail,
  };
}

export async function claimFirstRunAdminPassword(
  emailInput: string,
  passwordInput: string
): Promise<{ ok: true; email: string } | { ok: false; status: number; error: string }> {
  if (hasEnvAdminPassword()) {
    return {
      ok: false,
      status: 403,
      error: 'Admin password is already configured via server environment variables.',
    };
  }

  const existing = await loadClaimedCredential();
  if (existing) {
    return {
      ok: false,
      status: 403,
      error: 'Admin password has already been claimed. Please sign in.',
    };
  }

  const expectedEmail = getConfiguredAdminEmail();
  const normalizedEmail = (emailInput || '').trim().toLowerCase();
  if (normalizedEmail !== expectedEmail) {
    return {
      ok: false,
      status: 400,
      error: `Use the authorized admin login ID (${expectedEmail}).`,
    };
  }

  if (typeof passwordInput !== 'string' || passwordInput.length < 8) {
    return {
      ok: false,
      status: 400,
      error: 'Password must be at least 8 characters long.',
    };
  }

  const { salt, hash } = hashPasswordScrypt(passwordInput);
  const storedValue = `scrypt:${salt}:${hash}`;

  // Persist to PostgreSQL when configured; always keep in-memory copy as atomic lock
  if (process.env.SQL_HOST) {
    try {
      const inserted = await db
        .insert(users)
        .values({
          uid: CREDENTIAL_UID,
          email: normalizedEmail,
          role: storedValue,
        })
        .onConflictDoNothing({ target: users.uid })
        .returning();

      if (inserted.length === 0) {
        // Another request claimed it first
        await loadClaimedCredential();
        return {
          ok: false,
          status: 403,
          error: 'Admin password has already been claimed. Please sign in.',
        };
      }
    } catch (err) {
      console.warn('Could not persist claimed admin hash to DB (using in-memory lock):', err);
    }
  }

  inMemoryCredential = {
    email: normalizedEmail,
    salt,
    hash,
  };

  return { ok: true, email: normalizedEmail };
}

export function checkLoginRateLimit(clientKey: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry || now > entry.resetAt) {
    return { allowed: true };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

export function recordFailedLogin(clientKey: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearLoginRateLimit(clientKey: string): void {
  loginAttempts.delete(clientKey);
}

export async function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string
): Promise<{ ok: true; email: string } | { ok: false; status: number; error: string }> {
  const normalizedEmail = (emailInput || '').trim().toLowerCase();
  if (!normalizedEmail || typeof passwordInput !== 'string' || passwordInput.length === 0) {
    return { ok: false, status: 400, error: 'Email and password are required.' };
  }

  // Configured process.env ADMIN_PASSWORD always takes precedence
  if (hasEnvAdminPassword()) {
    const expectedEmail = getConfiguredAdminEmail();
    const envPassword = process.env.ADMIN_PASSWORD as string;
    const emailMatch = timingSafeEqualString(normalizedEmail, expectedEmail);
    const passMatch = timingSafeEqualString(passwordInput, envPassword);
    if (!emailMatch || !passMatch) {
      return { ok: false, status: 401, error: 'Invalid login ID or password.' };
    }
    return { ok: true, email: expectedEmail };
  }

  const claimed = await loadClaimedCredential();
  if (!claimed) {
    return {
      ok: false,
      status: 403,
      error: 'Admin password is not configured yet. Complete first-time setup first.',
    };
  }

  const emailMatch = timingSafeEqualString(normalizedEmail, claimed.email);
  const derived = crypto.scryptSync(passwordInput, claimed.salt, 64);
  const expectedBuf = Buffer.from(claimed.hash, 'hex');
  const passMatch =
    derived.length === expectedBuf.length && crypto.timingSafeEqual(derived, expectedBuf);

  if (!emailMatch || !passMatch) {
    return { ok: false, status: 401, error: 'Invalid login ID or password.' };
  }

  return { ok: true, email: claimed.email };
}

export function issueAdminSessionToken(email: string): string {
  const now = Date.now();
  const payload: AdminTokenPayload = {
    sub: 'local-admin',
    email: email.toLowerCase(),
    role: 'admin',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');
  return `adm1.${encodedPayload}.${signature}`;
}

export function verifyAdminSessionToken(token: string): AdminTokenPayload | null {
  if (!token || !token.startsWith('adm1.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [, encodedPayload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');

  const sigBufA = Buffer.from(providedSig, 'utf8');
  const sigBufB = Buffer.from(expectedSig, 'utf8');
  if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as AdminTokenPayload;
    if (
      payload.role !== 'admin' ||
      typeof payload.email !== 'string' ||
      typeof payload.exp !== 'number' ||
      Date.now() > payload.exp
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
