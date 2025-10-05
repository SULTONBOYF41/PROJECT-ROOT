import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import type { AdminUser } from "../types";
import { authStorage } from "../api/client";
import { fetchMe, login as loginRequest, type LoginPayload } from "../api/admin";

interface AuthContextValue {
  profile?: AdminUser;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<AdminUser | undefined>();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = authStorage.getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    fetchMe()
      .then((data) => setProfile(data))
      .catch(() => {
        authStorage.clear();
        setProfile(undefined);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (payload: LoginPayload) => {
    setLoading(true);
    try {
      const { token, profile: userProfile } = await loginRequest(payload);
      authStorage.setToken(token);
      setProfile(userProfile);
      const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard';
      navigate(redirectTo, { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authStorage.clear();
    setProfile(undefined);
    navigate('/login', { replace: true });
  };

  const value = useMemo(() => ({ profile, loading, login, logout }), [profile, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
