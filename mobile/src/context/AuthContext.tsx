import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../services/api';
import {setToken, TOKEN_KEY} from '../services/http';
import type {AuthResponse, User} from '../types';

interface AuthContextValue {
  /** true tant que le token enregistré n'a pas été vérifié */
  loading: boolean;
  token: string | null;
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: {
    nom: string;
    email: string;
    mot_de_passe: string;
    telephone?: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  /** Recharge le profil depuis l'API (après modification). */
  refreshUser: () => Promise<void>;
  /** Applique localement un profil déjà mis à jour par l'API. */
  patchUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [loading, setLoading] = useState(true);
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  // Restauration de session : on relit le token puis on recharge le profil.
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(TOKEN_KEY);
        if (saved) {
          setToken(saved);
          setTokenState(saved);
          setUser(await api.getMe());
        }
      } catch {
        // token expiré ou serveur hors ligne : on repart déconnecté
        await AsyncStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setTokenState(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const applySession = useCallback(async (res: AuthResponse) => {
    await AsyncStorage.setItem(TOKEN_KEY, res.token);
    setToken(res.token);
    setTokenState(res.token);
    setUser(res.user);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      await applySession(await api.login(email, password));
    },
    [applySession],
  );

  const signUp = useCallback(
    async (payload: {
      nom: string;
      email: string;
      mot_de_passe: string;
      telephone?: string;
    }) => {
      await applySession(await api.register(payload));
    },
    [applySession],
  );

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setTokenState(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    setUser(await api.getMe());
  }, []);

  const patchUser = useCallback((next: User) => setUser(next), []);

  const value = useMemo(
    () => ({
      loading,
      token,
      user,
      signIn,
      signUp,
      signOut,
      refreshUser,
      patchUser,
    }),
    [loading, token, user, signIn, signUp, signOut, refreshUser, patchUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  }
  return ctx;
}
