// src/controllers/tripsController.js
// Trips handler logic, all scoped to req.userId (set by requireAuth). Routes
// just map paths to these functions.
//
// The list deliberately projects waypoints/pins out — a long hike can hold
// thousands of points and the list only needs title + stats + start time. The
// detail handler returns the full trail.

import mongoose from "mongoose";
import { Trip } from "../models/Trip.js";

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Shape a trip for the DETAIL view (full trail + pins).
function tripFull(t) {
  return {
    id: t._id.toString(),
    title: t.title,
    startedAt: t.startedAt,
    endedAt: t.endedAt,
    distanceMeters: t.distanceMeters,
    durationSeconds: t.durationSeconds,
    waypoints: t.waypoints || [],
    pins: t.pins || [],
  };
}

export async function listTrips(req, res) {
  try {
    const trips = await Trip.find({ userId: req.userId })
      .select("-waypoints -pins")
      .sort({ startedAt: -1 })
      .lean();
    const out = trips.map((t) => ({
      id: t._id.toString(),
      title: t.title,
      startedAt: t.startedAt,
      endedAt: t.endedAt,
      distanceMeters: t.distanceMeters,
      durationSeconds: t.durationSeconds,
    }));
    return res.json({ trips: out });
  } catch (e) {
    console.error("list trips failed:", e.message);
    return res.status(500).json({ error: "could not load trips" });
  }
}

export async function createTrip(req, res) {
  try {
    const b = req.body || {};
    const startedAt = Number(b.startedAt);
    if (!Number.isFinite(startedAt)) {
      return res.status(400).json({ error: "startedAt required" });
    }
    const waypoints = Array.isArray(b.waypoints)
      ? b.waypoints
          .filter(
            (w) =>
              w &&
              Number.isFinite(Number(w.lat)) &&
              Number.isFinite(Number(w.lng)),
          )
          .map((w) => ({
            lat: Number(w.lat),
            lng: Number(w.lng),
            elevation:
              w.elevation === null || w.elevation === undefined
                ? null
                : Number(w.elevation),
            timestamp: Number(w.timestamp) || startedAt,
          }))
      : [];
    const pins = Array.isArray(b.pins)
      ? b.pins
          .filter(
            (p) =>
              p &&
              Number.isFinite(Number(p.lat)) &&
              Number.isFinite(Number(p.lng)),
          )
          .map((p) => ({
            lat: Number(p.lat),
            lng: Number(p.lng),
            note: String(p.note || "").slice(0, 280),
            createdAt: Number(p.createdAt) || startedAt,
          }))
      : [];

    const trip = await Trip.create({
      userId: req.userId,
      title: String(b.title || "").slice(0, 120),
      startedAt,
      endedAt: Number.isFinite(Number(b.endedAt)) ? Number(b.endedAt) : null,
      distanceMeters: Number(b.distanceMeters) || 0,
      durationSeconds: Number(b.durationSeconds) || 0,
      waypoints,
      pins,
    });
    return res.json({ trip: tripFull(trip) });
  } catch (e) {
    console.error("create trip failed:", e.message);
    return res.status(500).json({ error: "could not save trip" });
  }
}

export async function getTrip(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: "bad id" });
    }
    const trip = await Trip.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!trip) return res.status(404).json({ error: "trip not found" });
    return res.json({ trip: tripFull(trip) });
  } catch (e) {
    console.error("get trip failed:", e.message);
    return res.status(500).json({ error: "could not load trip" });
  }
}

export async function deleteTrip(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: "bad id" });
    }
    const r = await Trip.deleteOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (r.deletedCount === 0) {
      return res.status(404).json({ error: "trip not found" });
    }
    return res.json({ ok: true });
  } catch (e) {
    console.error("delete trip failed:", e.message);
    return res.status(500).json({ error: "could not delete trip" });
  }
}
