import express from "express";

import {
  getComments,
  addComment,
  reportCommentController,
  deleteCommentController,
  toggleCommentReactionController,
} from "../controllers/commentController.js";

import { translateCommentController } from "../controllers/commentTranslationController.js";

const router = express.Router();

router.get("/video/:videoId", getComments);

router.post("/video/:videoId", addComment);

router.post("/:commentId/report", reportCommentController);

router.delete("/:commentId", deleteCommentController);

router.post("/:commentId/reaction", toggleCommentReactionController);

router.post("/:commentId/translate", translateCommentController);

export default router;
