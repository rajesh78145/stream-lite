import express from "express";

import {
  getProfilePreferencesController,
  updateProfilePreferencesController,
  getProfileDownloadsController,
} from "../controllers/profileController.js";

const router = express.Router();

router.get("/preferences", getProfilePreferencesController);
router.get("/downloads", getProfileDownloadsController);
router.put("/preferences", updateProfilePreferencesController);

export default router;
