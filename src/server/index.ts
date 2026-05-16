import "dotenv/config";

import cors from "cors";
import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

import { createContext } from "./_core/context.js";
import { appRouter } from "./routers/index.js";

const app = express();
const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const host = process.env.HOST ?? "0.0.0.0";

app.use(cors());
app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "korail-auto", mode: "alert-assistant" });
});
app.use("/trpc", createExpressMiddleware({ router: appRouter, createContext }));

app.listen(port, host, () => {
  console.log(`korail-auto API listening on http://${host}:${port}`);
});
