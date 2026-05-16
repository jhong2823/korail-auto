import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";

export type SessionUser = {
  id: number;
  role: "user" | "admin";
};

export type Context = {
  user: SessionUser | null;
};

export function createContext({ req }: CreateExpressContextOptions): Context {
  const userIdHeader = req.header("x-dev-user-id");
  const userId = userIdHeader ? Number.parseInt(userIdHeader, 10) : Number.NaN;

  return {
    user: Number.isInteger(userId) ? { id: userId, role: "user" } : null,
  };
}
