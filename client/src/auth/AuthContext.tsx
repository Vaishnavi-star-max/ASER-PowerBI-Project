import React, { createContext, useContext, useMemo, useState } from 'react';
import type { User } from '../types';
import { clearStoredUser, clearToken, getStoredUser, getToken, setStoredUser, setToken } from '../lib/storage';
import * as authApi from '../api/auth';

type AuthState = {
  token: string | null;
  user: User | null;
  login: (email: string, password: string, expectedRole: User['role']) => Promise<void>;
  register: (name: string, email: string, password: string, role: User['role']) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [tokenState, setTokenState] = useState<string | null>(() => getToken());
  const [userState, setUserState] = useState<User | null>(() => getStoredUser<User>());

  const value = useMemo<AuthState>(
    () => ({
      token: tokenState,
      user: userState,
      login: async (email, password, expectedRole) => {
        const { token, user } = await authApi.login(email, password);
        if (user.role !== expectedRole) {
          throw new Error('Wrong role selected.');
        }
        setToken(token);
        setStoredUser(user);
        setTokenState(token);
        setUserState(user);
      },
      register: async (name, email, password, role) => {
        const { token, user } = await authApi.register(name, email, password, role);
        setToken(token);
        setStoredUser(user);
        setTokenState(token);
        setUserState(user);
      },
      logout: () => {
        clearToken();
        clearStoredUser();
        setTokenState(null);
        setUserState(null);
      },
    }),
    [tokenState, userState]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('AuthProvider missing');
  return ctx;
}
