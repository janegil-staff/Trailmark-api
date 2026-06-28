// src/server.js
// Trailmark backend entry point. Express REST API for auth + trips.
//
// DEPLOY NOTE (DigitalOcean App Platform): bind 0.0.0.0 so the platform health
// check can reach the service. A loopback HOST (127.0.0.1) only makes sense for
// a purely local run, so we force 0.0.0.0 whenever PORT is injected (the signal
// that we're running on a platform) — this stops a stray .env HOST from
// silently breaking the deploy. Same guard used in the other Qup backends.

import http from "node:http";
import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";

import { connectDb } from "./lib/db.js";
import authRoutes from "./routes/auth.js";
import tripsRoutes from "./routes/trips.js";

const PORT = process.env.PORT || 5050;

function resolveHost() {
  const requested = (process.env.HOST || "").trim();
  const isLoopback =
    requested === "127.0.0.1" ||
    requested === "localhost" ||
    requested === "::1";
  const onPlatform = !!process.env.PORT;
  if (isLoopback && onPlatform) {
    console.warn(
      `[startup] ignoring HOST=${requested} on a platform deploy; ` +
        `binding 0.0.0.0 so the health check can reach the service.`,
    );
    return "0.0.0.0";
  }
  return requested || "0.0.0.0";
}
const HOST = resolveHost();

const app = express();
app.set("trust proxy", 1);
app.use(cors());
app.use(express.json({ limit: "5mb" })); // trails can be large

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/auth", authRoutes);
app.use("/trips", tripsRoutes);

const server = http.createServer(app);

async function start() {
  await connectDb();
  server.listen(PORT, HOST, () => {
    console.log("Trailmark backend");
    console.log(`  HTTP : http://${HOST}:${PORT}  (/auth, /trips, /health)`);
  });
}

start().catch((e) => {
  console.error("startup failed:", e.message);
  process.exit(1);
});
