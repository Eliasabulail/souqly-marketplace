import type { AuthUser } from "@ai-store/shared";
import { httpGet, httpPost } from "../http";

export interface AuthResult {
  token: string;
  user: AuthUser;
  mode: string;
}

export const authAdapter = {
  signup: (body: unknown) => httpPost<AuthResult>("/auth/signup", body),
  login: (body: unknown) => httpPost<AuthResult>("/auth/login", body),
  me: (token: string) => httpGet<{ user: AuthUser; mode: string }>("/auth/me", token),
};
