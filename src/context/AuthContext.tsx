import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { isAuthorizedAdminGmail, seedFirestoreIfEmpty } from '../lib/firestore-cms';

interface DbUser {
  id: string | number;
  uid: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  firebaseUser: User | null;
  dbUser: DbUser | null;
  loading: boolean;
  error: string | null;
  signInWithGmail: () => Promise<void>;
  logout: () => Promise<void>;
  getToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<DbUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncFirebaseUser = useCallback(async (user: User | null) => {
    if (!user) {
      setDbUser(null);
      setLoading(false);
      return;
    }

    try {
      const normalizedEmail = (user.email || '').trim().toLowerCase();
      const isAdmin = Boolean(user.emailVerified && isAuthorizedAdminGmail(normalizedEmail));

      if (isAdmin) {
        await seedFirestoreIfEmpty();
      }

      setDbUser({
        id: user.uid,
        uid: user.uid,
        email: normalizedEmail,
        role: isAdmin ? 'admin' : 'viewer',
      });
      setError(null);
    } catch (err: unknown) {
      console.error('Firebase Gmail auth sync error:', err);
      setDbUser(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to verify Gmail admin session.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getRedirectResult(auth).catch((err: unknown) => {
      const code =
        typeof err === 'object' && err && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code && code !== 'auth/popup-closed-by-user') {
        setError(err instanceof Error ? err.message : 'Google sign-in redirect failed.');
      }
    });

    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setLoading(true);
      syncFirebaseUser(user);
    });

    return () => unsub();
  }, [syncFirebaseUser]);

  const signInWithGmail = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const credential = await signInWithPopup(auth, googleAuthProvider);
      if (credential.user) {
        setFirebaseUser(credential.user);
        await syncFirebaseUser(credential.user);
      }
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err && 'code' in err
          ? String((err as { code?: string }).code)
          : '';

      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleAuthProvider);
          return;
        } catch (redirectErr: unknown) {
          setError(
            redirectErr instanceof Error ? redirectErr.message : 'Gmail sign-in failed.'
          );
        }
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          `Domain "${window.location.hostname}" is not yet authorized in Firebase Auth. Add it under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        setError('Sign-in popup was closed before completing Gmail login.');
      } else {
        setError(
          err instanceof Error ? err.message : 'Gmail sign-in failed. Please try again.'
        );
      }
      setLoading(false);
    }
  }, [syncFirebaseUser]);

  const logout = useCallback(async () => {
    setError(null);
    await signOut(auth);
    setFirebaseUser(null);
    setDbUser(null);
  }, []);

  const getToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        loading,
        error,
        signInWithGmail,
        logout,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
