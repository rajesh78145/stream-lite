import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  getVideos,
  getVideo,
  downloadVideo,
} from "../controllers/videoController.js";

const router = express.Router();

router.get("/", getVideos);

router.get("/:videoId", getVideo);

router.post("/:videoId/download", authMiddleware, downloadVideo);

export default router;
