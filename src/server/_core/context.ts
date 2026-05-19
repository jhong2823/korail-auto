import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";

export type SessionUser = {
  id: number;
  role: "user" | "admin";
};

export type Context = {
  user: SessionUser | null;
};

export function createContext({ req }: CreateExpressContextOptions): Context {
  const adminToken = process.env.ADMIN_TOKEN;
  const requestAdminToken = req.header("x-admin-token");
  const authorized = !adminToken || requestAdminToken === adminToken;
  const userIdHeader = req.header("x-dev-user-id");
  const userId = userIdHeader ? Number.parseInt(userIdHeader, 10) : Number.NaN;

  return {
    user: authorized && Number.isInteger(userId) ? { id: userId, role: "user" } : null,
  };
}
