import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';

interface DbUser {
  id: number;
  uid: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  dbUser: DbUser | null;
  loading: boolean;
  needsSetup: boolean;
  adminEmailHint: string;
  error: string | null;
  signInWithCredentials: (email: string, password: string) => Promise<void>;
  setupAdminPassword: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  getToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [dbUser, setDbUser] = useState<DbUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [adminEmailHint, setAdminEmailHint] = useState('salartechmedia@gmail.com');
  const [error, setError] = useState<string | null>(null);

  // Store Bearer session token strictly in memory (never localStorage or sessionStorage)
  const sessionTokenRef = useRef<string | null>(null);

  const checkStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      if (res.ok) {
        const payload = (await res.json()) as {
          needsSetup?: boolean;
          adminEmail?: string;
        };
        setNeedsSetup(Boolean(payload.needsSetup));
        if (payload.adminEmail) {
          setAdminEmailHint(payload.adminEmail);
        }
      }
    } catch (err) {
      console.error('Auth status check failed:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  const signInWithCredentials = useCallback(async (email: string, password: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          body && typeof body.error === 'string'
            ? body.error
            : `Sign-in failed (HTTP ${res.status}).`
        );
      }
      sessionTokenRef.current = body.token || null;
      setDbUser(body.user || null);
      setNeedsSetup(false);
      setError(null);
    } catch (err: unknown) {
      sessionTokenRef.current = null;
      setDbUser(null);
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  }, []);

  const setupAdminPassword = useCallback(async (email: string, password: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          body && typeof body.error === 'string'
            ? body.error
            : `Setup failed (HTTP ${res.status}).`
        );
      }
      sessionTokenRef.current = body.token || null;
      setDbUser(body.user || null);
      setNeedsSetup(false);
      setError(null);
    } catch (err: unknown) {
      sessionTokenRef.current = null;
      setDbUser(null);
      setError(err instanceof Error ? err.message : 'Unable to complete setup.');
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    sessionTokenRef.current = null;
    setDbUser(null);
    setError(null);
  }, []);

  const getToken = useCallback(async () => {
    return sessionTokenRef.current;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        dbUser,
        loading,
        needsSetup,
        adminEmailHint,
        error,
        signInWithCredentials,
        setupAdminPassword,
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
