import "dotenv/config";

import cors from "cors";
import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

import { createContext } from "./_core/context.js";
import { startWatchScheduler } from "./jobs/watch-scheduler.js";
import { watchRepository } from "./repositories/index.js";
import { appRouter } from "./routers/index.js";
import { renderWebApp } from "./web-app.js";

const app = express();
const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const host = process.env.HOST ?? "0.0.0.0";

app.use(cors());
app.get("/", (_req, res) => {
  res.type("html").send(renderWebApp());
});
app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "korail-auto", mode: "alert-assistant" });
});
app.get("/actions/cancel-watch", async (req, res) => {
  const token = typeof req.query.token === "string" ? req.query.token : "";
  const id = typeof req.query.id === "string" ? req.query.id : "";
  const adminToken = process.env.ADMIN_TOKEN;

  if (!adminToken || token !== adminToken || !id) {
    res.status(401).type("html").send(renderActionPage("Unauthorized", "Invalid or missing cancel token."));
    return;
  }

  const userId = Number.parseInt(process.env.DEFAULT_USER_ID ?? "1001", 10);
  const watchRequest = await watchRepository.updateWatchRequestStatus(userId, id, "cancelled");

  if (!watchRequest) {
    res.status(404).type("html").send(renderActionPage("Not found", "Watch request was not found."));
    return;
  }

  res.type("html").send(renderActionPage("Cancelled", `${watchRequest.departureStationCode} -> ${watchRequest.arrivalStationCode} has been cancelled.`));
});
app.use("/trpc", createExpressMiddleware({ router: appRouter, createContext }));

app.listen(port, host, () => {
  console.log(`korail-auto API listening on http://${host}:${port}`);
});

startWatchScheduler();

function renderActionPage(title: string, message: string): string {
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{font-family:system-ui,sans-serif;margin:0;padding:32px;background:#f7f8fb;color:#16181d}main{max-width:560px;margin:0 auto;background:#fff;border:1px solid #d9dee8;border-radius:8px;padding:24px}a{color:#0f6bff}</style></head><body><main><h1>${title}</h1><p>${message}</p><p><a href="/">Open admin page</a></p></main></body></html>`;
}
