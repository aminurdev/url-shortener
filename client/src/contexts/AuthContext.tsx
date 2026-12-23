"use client";

import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { AuthActionResult, AuthContextType, User } from "@/types";
import apiInstance from "@/utils/apiInstance";
import { AxiosError } from "axios";

export const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  signUp: async () => ({ ok: false, message: "" }),
  login: async () => ({ ok: false, message: "" }),
  logout: async () => ({ message: "" }),
  refreshUser: async () => {},
  setUser: () => {},
  isPending: true,
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPending, setIsPending] = useState(true);

  const fetchCurrentUser = useCallback(async (showPending = false) => {
    if (showPending) setIsPending(true);
    try {
      const response = await apiInstance.get("/auth/me");
      if (response.status === 200 && response.data?.user) {
        setUser(response.data.user);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      if (showPending) setIsPending(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser(true);
  }, [fetchCurrentUser]);

  const refreshUser = useCallback(async () => {
    await fetchCurrentUser(false);
  }, [fetchCurrentUser]);

  const signUp = async (values: {
    name: string;
    email: string;
    password: string;
  }): Promise<AuthActionResult> => {
    try {
      const response = await apiInstance.post("/auth/register", values);
      if (response?.data?.user) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return {
          ok: true,
          message: response.data.message || "Account created successfully.",
          emailSent: response.data.emailSent,
          devVerificationUrl: response.data.devVerificationUrl,
        };
      }
      return { ok: false, message: "An unexpected error occurred." };
    } catch (error) {
      if (error instanceof AxiosError) {
        return {
          ok: false,
          message: error.response?.data?.message || "Something went wrong.",
        };
      }
      return { ok: false, message: "An unexpected error occurred." };
    }
  };

  const login = async (values: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }): Promise<AuthActionResult> => {
    try {
      const response = await apiInstance.post("/auth/login", values);
      if (response?.data?.user) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        return {
          ok: true,
          message: response.data.message || "Signed in successfully.",
        };
      }
      return { ok: false, message: "An unexpected error occurred." };
    } catch (error) {
      if (error instanceof AxiosError) {
        return {
          ok: false,
          message: error.response?.data?.message || "Invalid credentials.",
        };
      }
      return { ok: false, message: "An unexpected error occurred." };
    }
  };

  const logout = async () => {
    try {
      await apiInstance.post("/auth/logout");
    } catch {
      // Clear local auth state even if the network request fails
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
    return { message: "Logged out successfully" };
  };

  const contextValue: AuthContextType = {
    user,
    isAuthenticated,
    signUp,
    login,
    logout,
    refreshUser,
    setUser,
    isPending,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};
