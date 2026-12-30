import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { toast } from 'sonner';
import { authService } from '../services/auth.service';
import { onUnauthorized } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasShownExpiredToast = useRef(false);

  const checkAuth = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await authService.getCurrentUser();
      setUser(result.user);
      hasShownExpiredToast.current = false;
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    return onUnauthorized(() => {
      setUser((current) => {
        if (current && !hasShownExpiredToast.current) {
          hasShownExpiredToast.current = true;
          toast.error('Your session has expired. Please log in again.');
        }
        return null;
      });
    });
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await authService.login(credentials);
    setUser(result.user);
    hasShownExpiredToast.current = false;
    return result.user;
  }, []);

  const register = useCallback(async (payload) => {
    const result = await authService.register(payload);
    setUser(result.user);
    hasShownExpiredToast.current = false;
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      hasShownExpiredToast.current = false;
    }
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
      updateUser,
      checkAuth,
    }),
    [user, isLoading, login, register, logout, updateUser, checkAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
