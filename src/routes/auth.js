// src/routes/auth.js
// Thin router: maps auth paths to authController functions. Handler logic lives
// in ../controllers/authController.js.

import express from "express";
import * as authController from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/refresh", authController.refresh);
router.get("/me", requireAuth, authController.me);
router.delete("/me", requireAuth, authController.deleteAccount);

export default router;
