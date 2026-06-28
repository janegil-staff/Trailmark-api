// src/models/Trip.js
// A recorded route. waypoints is the GPS breadcrumb trail captured by
// expo-location while recording; the client draws these as a polyline. pins are
// user-dropped points of interest (long-press on the map). Summary stats
// (distance, duration) are computed on the client at save time and stored here
// so the trips list is cheap to render without re-walking every waypoint.
//
// Waypoints can be large (one per few seconds of walking), so they live inline
// on the Trip doc but are never sent in the list view — the trips list route
// projects them out and only the detail route returns the full trail.

import mongoose from "mongoose";

const waypointSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    elevation: { type: Number, default: null }, // metres, if available
    timestamp: { type: Number, required: true }, // ms since epoch (device clock)
  },
  { _id: false },
);

const pinSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    note: { type: String, default: "", trim: true, maxlength: 280 },
    createdAt: { type: Number, required: true }, // ms since epoch
  },
  { _id: false },
);

const tripSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, default: "", trim: true, maxlength: 120 },
    startedAt: { type: Number, required: true }, // ms since epoch
    endedAt: { type: Number, default: null }, // ms since epoch
    distanceMeters: { type: Number, default: 0 },
    durationSeconds: { type: Number, default: 0 },
    waypoints: { type: [waypointSchema], default: [] },
    pins: { type: [pinSchema], default: [] },
  },
  { timestamps: true },
);

// Most queries are "this user's trips, newest first".
tripSchema.index({ userId: 1, startedAt: -1 });

export const Trip = mongoose.model("Trip", tripSchema);
