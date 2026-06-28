// src/lib/tokens.js
// Access + refresh JWTs. Access tokens are short-lived (15 min) and carry
// kind:"access"; refresh tokens are long-lived (30 days) and carry
// kind:"refresh". The kind is checked on use so a refresh token can't be
// passed off as an access token and vice-versa. Matches the Recover/Coachly
// token shape so the mobile client's expo-secure-store flow is identical.

import jwt from "jsonwebtoken";

const ACCESS_TTL = "15m";
const REFRESH_TTL = "30d";

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set");
  return s;
}

export function signAccess(userId) {
  return jwt.sign({ sub: userId, kind: "access" }, secret(), {
    expiresIn: ACCESS_TTL,
  });
}

export function signRefresh(userId) {
  return jwt.sign({ sub: userId, kind: "refresh" }, secret(), {
    expiresIn: REFRESH_TTL,
  });
}

export function signPair(userId) {
  return {
    accessToken: signAccess(userId),
    refreshToken: signRefresh(userId),
  };
}

export function verifyToken(token) {
  return jwt.verify(token, secret());
}
