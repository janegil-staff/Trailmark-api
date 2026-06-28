// src/controllers/authController.js
// Auth handler logic. Routes stay thin and just map paths to these functions.
// Returns { user, accessToken, refreshToken } on register+login so the client
// stores both tokens in expo-secure-store.

import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { Trip } from "../models/Trip.js";
import { signPair, verifyToken } from "../lib/tokens.js";

function publicUser(u) {
  return { id: u._id.toString(), email: u.email };
}

export async function register(req, res) {
  try {
    const email = String(req.body.email || "").toLowerCase().trim();
    const password = String(req.body.password || "");
    if (!email || !password) {
      return res.status(400).json({ error: "email and password required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "password too short" });
    }
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: "email already registered" });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, passwordHash });
    const tokens = signPair(user._id.toString());
    return res.json({ user: publicUser(user), ...tokens });
  } catch (e) {
    console.error("register failed:", e.message);
    return res.status(500).json({ error: "could not register" });
  }
}

export async function login(req, res) {
  try {
    const email = String(req.body.email || "").toLowerCase().trim();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "invalid credentials" });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: "invalid credentials" });
    const tokens = signPair(user._id.toString());
    return res.json({ user: publicUser(user), ...tokens });
  } catch (e) {
    console.error("login failed:", e.message);
    return res.status(500).json({ error: "could not log in" });
  }
}

export async function refresh(req, res) {
  try {
    const token = String(req.body.refreshToken || "");
    if (!token) return res.status(400).json({ error: "refreshToken required" });
    let payload;
    try {
      payload = verifyToken(token);
      if (payload.kind !== "refresh") throw new Error("wrong kind");
    } catch {
      return res.status(401).json({ error: "invalid refresh token" });
    }
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ error: "user not found" });
    const tokens = signPair(user._id.toString());
    return res.json({ user: publicUser(user), ...tokens });
  } catch (e) {
    console.error("refresh failed:", e.message);
    return res.status(500).json({ error: "could not refresh" });
  }
}

export async function me(req, res) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "user not found" });
    return res.json({ user: publicUser(user) });
  } catch (e) {
    console.error("me failed:", e.message);
    return res.status(500).json({ error: "could not load user" });
  }
}

// Account deletion (Apple/Google require this in-app). Removes the user and
// all their trips.
export async function deleteAccount(req, res) {
  try {
    await Trip.deleteMany({ userId: req.userId });
    await User.findByIdAndDelete(req.userId);
    return res.json({ ok: true });
  } catch (e) {
    console.error("delete account failed:", e.message);
    return res.status(500).json({ error: "could not delete account" });
  }
}
