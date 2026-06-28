// src/routes/trips.js
// Thin router: maps trip paths to tripsController functions. requireAuth guards
// every route; handler logic lives in ../controllers/tripsController.js.

import express from "express";
import * as tripsController from "../controllers/tripsController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", tripsController.listTrips);
router.post("/", tripsController.createTrip);
router.get("/:id", tripsController.getTrip);
router.delete("/:id", tripsController.deleteTrip);

export default router;
