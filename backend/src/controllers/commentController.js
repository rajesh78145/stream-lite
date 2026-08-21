import {
  getCommentsByVideoId,
  createComment,
  deleteComment,
  toggleCommentReaction,
} from "../services/commentService.js";
import { reportComment } from "../services/commentReportService.js";

export const getComments = async (req, res) => {
  try {
    const { videoId } = req.params;
    const userId = req.user?.id;

    if (!videoId) {
      return res.status(400).json({
        success: false,
        message: "Video ID is required.",
      });
    }

    const comments = await getCommentsByVideoId(videoId, userId);

    return res.status(200).json({
      success: true,
      comments,
    });
  } catch (error) {
    console.error("Get comments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch comments.",
    });
  }
};

export const addComment = async (req, res) => {
  try {
    const { videoId } = req.params;
    const { text, parentCommentId = null } = req.body;

    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!videoId || !text) {
      return res.status(400).json({
        success: false,
        message: "Video ID and comment text are required.",
      });
    }

    const comment = await createComment({
      videoId,
      userId,
      text,
      parentCommentId,
    });

    return res.status(201).json({
      success: true,
      message: parentCommentId
        ? "Reply added successfully."
        : "Comment added successfully.",
      comment,
    });
  } catch (error) {
    console.error("Create comment error:", error);

    if (
      error.message === "Comment cannot be empty." ||
      error.message === "Comment cannot exceed 1000 characters." ||
      error.message === "Video not found." ||
      error.message === "Parent comment not found." ||
      error.message === "Cannot reply to a deleted comment." ||
      error.message === "Parent comment belongs to a different video."
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create comment.",
    });
  }
};

export const reportCommentController = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { reportType } = req.body;

    const reporterUserId = req.user?.id;

    if (!reporterUserId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!commentId || !reportType) {
      return res.status(400).json({
        success: false,
        message: "Comment ID and report type are required.",
      });
    }

    const result = await reportComment({
      commentId,
      reporterUserId,
      reportType,
    });

    return res.status(201).json({
      success: true,
      message: result.message,
      ...result,
    });
  } catch (error) {
    console.error("Comment report error:", error);

    if (error.message === "You have already submitted this type of report.") {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.message === "Invalid report type." ||
      error.message === "Comment not found." ||
      error.message === "Comment is no longer available."
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to report comment.",
    });
  }
};

export const deleteCommentController = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!commentId) {
      return res.status(400).json({
        success: false,
        message: "Comment ID is required.",
      });
    }

    const result = await deleteComment({
      commentId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully.",
      ...result,
    });
  } catch (error) {
    console.error("Delete comment error:", error);

    if (error.message === "Comment not found.") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "Comment is already deleted.") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message === "You can only delete your own comment.") {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to delete comment.",
    });
  }
};

export const toggleCommentReactionController = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { reaction } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!commentId || !reaction) {
      return res.status(400).json({
        success: false,
        message: "Comment ID and reaction are required.",
      });
    }

    const result = await toggleCommentReaction({
      commentId,
      userId,
      reaction,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Comment reaction error:", error);

    if (error.message === "Invalid reaction.") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.message === "Comment not found." ||
      error.message === "Comment is deleted."
    ) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update comment reaction.",
    });
  }
};
