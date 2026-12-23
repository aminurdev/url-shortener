"use server";

import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { User } from "@/types";

const AUTH_COOKIE = "token";

export const setTokenCookie = (token: string) => {
  cookies().set(AUTH_COOKIE, token);
};

export const removeTokenCookie = () => {
  cookies().delete(AUTH_COOKIE);
  return true;
};

export const getTokenFromCookie = (): string | null => {
  return (
    cookies().get(AUTH_COOKIE)?.value ||
    cookies().get("auth-token")?.value ||
    null
  );
};

export const verifyToken = (token: string): User | null => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as User;
    return decoded;
  } catch {
    return null;
  }
};

export const getActiveUser = async () => {
  const token = getTokenFromCookie();

  if (!token) {
    return null;
  }
  return verifyToken(token);
};

export const isAuthenticated = async () => {
  const user = await getActiveUser();
  return !!user;
};
