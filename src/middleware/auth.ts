import type { Request, Response, NextFunction } from 'express';
import {
  verifyFirebaseIdToken,
  isAuthorizedAdminEmail,
  type VerifiedFirebaseToken,
} from '../lib/firebase-token.ts';
import { verifyAdminSessionToken } from '../lib/admin-auth.ts';
import { getOrCreateUser } from '../db/repository.ts';

export interface AuthRequest extends Request {
  user?: VerifiedFirebaseToken;
  dbUser?: {
    id: number;
    uid: string;
    email: string;
    role: string;
  };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing bearer token' });
  }

  const token = authHeader.split('Bearer ')[1];

  // 1. Optional backward-compatible signed session token check
  const sessionPayload = verifyAdminSessionToken(token);
  if (sessionPayload) {
    req.dbUser = {
      id: 0,
      uid: sessionPayload.sub,
      email: sessionPayload.email,
      role: sessionPayload.role,
    };
    return next();
  }

  // 2. Cryptographically verify Google / Firebase ID token (RS256 against Google public certs)
  let verified: VerifiedFirebaseToken;
  try {
    verified = await verifyFirebaseIdToken(token);
  } catch (error) {
    console.error('Error verifying Firebase Gmail token:', error);
    return res.status(401).json({
      error: 'Unauthorized: Invalid or expired Google session. Please sign in again.',
    });
  }

  req.user = verified;

  const isAdmin = verified.email_verified && isAuthorizedAdminEmail(verified.email);
  try {
    const dbUser = await getOrCreateUser(verified.uid, verified.email);
    req.dbUser = {
      ...dbUser,
      role: isAdmin ? 'admin' : 'viewer',
    };
  } catch (error) {
    console.warn('Database sync fallback during Gmail login:', error);
    req.dbUser = {
      id: 0,
      uid: verified.uid,
      email: verified.email,
      role: isAdmin ? 'admin' : 'viewer',
    };
  }

  return next();
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  return requireAuth(req, res, () => {
    if (!req.dbUser || req.dbUser.role !== 'admin') {
      return res.status(403).json({
        error: 'Forbidden: Only authorized SALAR TECH MEDIA Gmail accounts can access the admin panel.',
      });
    }
    next();
  });
};
