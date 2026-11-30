import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { getAdminAuth } from '../lib/firebase-admin.ts';
import { verifyAdminSessionToken } from '../lib/admin-auth.ts';
import { getOrCreateUser } from '../db/repository.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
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

  // 1. Verify signed server-issued Admin Bearer session token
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

  // 2. Fallback: verify Firebase ID token if provided
  let decodedToken: DecodedIdToken;
  try {
    decodedToken = await getAdminAuth().verifyIdToken(token);
  } catch (error) {
    console.error('Error verifying auth token:', error);
    return res.status(401).json({
      error: 'Unauthorized: Invalid or expired session token.',
    });
  }

  req.user = decodedToken;

  try {
    const dbUser = await getOrCreateUser(
      decodedToken.uid,
      decodedToken.email || ''
    );
    req.dbUser = dbUser;
    return next();
  } catch (error) {
    console.error('Database error during admin session verification:', error);
    return res.status(503).json({
      error:
        'Database is not connected on this deployment. Add SQL_HOST, SQL_USER, SQL_PASSWORD, and SQL_DB_NAME in your Vercel Environment Variables (with SQL_SSL=true for remote Postgres), or sign in via the Cloud Run app URL.',
    });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  return requireAuth(req, res, () => {
    if (!req.dbUser || req.dbUser.role !== 'admin') {
      return res.status(403).json({
        error: 'Forbidden: Admin access required',
      });
    }
    next();
  });
};
