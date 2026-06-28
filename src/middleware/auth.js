// src/middleware/auth.js
// Bearer-token guard for protected routes. Verifies the access JWT and rejects
// anything that isn't kind:"access" (so a refresh token can't reach the API).
// On success, attaches req.userId for downstream handlers.

import { verifyToken } from "../lib/tokens.js";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: "missing token" });
  }
  try {
    const payload = verifyToken(token);
    if (payload.kind !== "access") throw new Error("wrong kind");
    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ error: "invalid token" });
  }
}