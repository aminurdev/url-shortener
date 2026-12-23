"use client";

import axios from "axios";
import { ReactNode, createContext, useCallback, useEffect, useMemo, useState } from "react";
import { User } from "@/types";
import apiInstance from "@/utils/apiInstance";

interface AuthContextType {
  user: User | null;
  /** True until the first session check has finished. */
  isPending: boolean;
  setUser: (user: User) => void;
  /** Rejects with the request error when the credentials are refused. */
  login: (values: { email: string; password: string }) => Promise<void>;
  /** Resolves to whether the verification email was sent. */
  signUp: (values: { name: string; email: string; password: string }) => Promise<boolean>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isPending, setIsPending] = useState(true);

  useEffect(() => {
    apiInstance
      .get<{ user: User }>("/auth/me")
      .then((response) => setUser(response.data.user))
      .catch(() => setUser(null))
      .finally(() => setIsPending(false));

    // A 401 later on means the session ended; signed-in pages then send the
    // user to the login page and back.
    const interceptor = apiInstance.interceptors.response.use(undefined, (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) setUser(null);
      return Promise.reject(error);
    });
    return () => apiInstance.interceptors.response.eject(interceptor);
  }, []);

  const login = useCallback<AuthContextType["login"]>(async (values) => {
    const { data } = await apiInstance.post("/auth/login", values);
    setUser(data.user);
  }, []);

  const signUp = useCallback<AuthContextType["signUp"]>(async (values) => {
    const { data } = await apiInstance.post("/auth/register", values);
    setUser(data.user);
    return data.emailSent;
  }, []);

  const logout = useCallback(async () => {
    await apiInstance.post("/auth/logout");
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isPending, setUser, login, signUp, logout }),
    [user, isPending, login, signUp, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
