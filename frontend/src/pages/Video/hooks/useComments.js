import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../../services/api";
import { buildCommentTree } from "../utils/commentTree";

export const useComments = (videoId) => {
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState("");

  const [commentText, setCommentText] = useState("");
  const [replyText, setReplyText] = useState("");

  const [postingComment, setPostingComment] = useState(false);
  const [postingReply, setPostingReply] = useState(false);

  const [replyingTo, setReplyingTo] = useState(null);
  const [expandedReplies, setExpandedReplies] = useState({});

  const [commentTranslations, setCommentTranslations] = useState({});
  const [translationLoading, setTranslationLoading] = useState({});

  const [reactionLoading, setReactionLoading] = useState({});

  const [openCommentMenu, setOpenCommentMenu] = useState(null);
  const [deletingCommentId, setDeletingCommentId] = useState(null);

  const [reportingCommentId, setReportingCommentId] = useState(null);
  const [reportType, setReportType] = useState("");
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportOpen, setReportOpen] = useState(false);

  const commentTree = useMemo(() => buildCommentTree(comments), [comments]);

  const loadComments = useCallback(async () => {
    if (!videoId) {
      setComments([]);
      setCommentsLoading(false);
      return;
    }

    try {
      setCommentsLoading(true);
      setCommentsError("");

      const response = await api.get(`/comments/video/${videoId}`);

      setComments(response.data.comments || []);
    } catch (error) {
      setCommentsError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to load comments.",
      );
    } finally {
      setCommentsLoading(false);
    }
  }, [videoId]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (!videoId) {
        setComments([]);
        setCommentsLoading(false);
        return;
      }

      try {
        setCommentsLoading(true);
        setCommentsError("");

        const response = await api.get(`/comments/video/${videoId}`);

        if (!mounted) {
          return;
        }

        setComments(response.data.comments || []);
      } catch (error) {
        if (!mounted) {
          return;
        }

        setCommentsError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to load comments.",
        );
      } finally {
        if (mounted) {
          setCommentsLoading(false);
        }
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, [videoId]);

  useEffect(() => {
    if (!videoId) {
      return;
    }

    let active = true;

    const syncComments = async () => {
      try {
        const response = await api.get(`/comments/video/${videoId}`, {
          params: {
            _t: Date.now(),
          },
          headers: {
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
        });

        if (!active) {
          return;
        }

        const nextComments = response.data.comments || [];

        setComments((currentComments) => {
          if (
            JSON.stringify(currentComments) === JSON.stringify(nextComments)
          ) {
            return currentComments;
          }

          return nextComments;
        });
      } catch (error) {
        console.error("Comment sync error:", error);
      }
    };

    const interval = window.setInterval(syncComments, 5000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [videoId]);

  const handlePostComment = useCallback(async () => {
    const text = commentText.trim();

    if (!text || postingComment || !videoId) {
      return;
    }

    try {
      setPostingComment(true);
      setCommentsError("");

      const response = await api.post(`/comments/video/${videoId}`, {
        text,
        parentCommentId: null,
      });

      setComments((current) => [response.data.comment, ...current]);

      setCommentText("");
    } catch (error) {
      setCommentsError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to post comment.",
      );
    } finally {
      setPostingComment(false);
    }
  }, [commentText, postingComment, videoId]);

  const handlePostReply = useCallback(async () => {
    const text = replyText.trim();

    if (!text || postingReply || !replyingTo || !videoId) {
      return;
    }

    try {
      setPostingReply(true);
      setCommentsError("");

      const response = await api.post(`/comments/video/${videoId}`, {
        text,
        parentCommentId: replyingTo.id,
      });

      setComments((current) => [...current, response.data.comment]);

      setReplyText("");
      setReplyingTo(null);
    } catch (error) {
      setCommentsError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to post reply.",
      );
    } finally {
      setPostingReply(false);
    }
  }, [replyText, postingReply, replyingTo, videoId]);

  const handleDeleteComment = useCallback(
    async (commentId) => {
      if (!commentId || deletingCommentId) {
        return;
      }

      try {
        setDeletingCommentId(commentId);
        setCommentsError("");

        await api.delete(`/comments/${commentId}`);

        setComments((current) =>
          current.filter((comment) => comment.id !== commentId),
        );

        setOpenCommentMenu(null);
      } catch (error) {
        setCommentsError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to delete comment.",
        );
      } finally {
        setDeletingCommentId(null);
      }
    },
    [deletingCommentId],
  );

  const handleToggleCommentReaction = useCallback(
    async (commentId, reaction) => {
      if (reactionLoading[commentId]) {
        return;
      }

      setReactionLoading((current) => ({
        ...current,
        [commentId]: reaction,
      }));

      try {
        const response = await api.post(`/comments/${commentId}/reaction`, {
          reaction,
        });

        const { reaction: currentReaction, likes, dislikes } = response.data;

        setComments((current) =>
          current.map((comment) =>
            comment.id === commentId
              ? {
                  ...comment,
                  reaction: currentReaction,
                  liked: currentReaction === "like",
                  disliked: currentReaction === "dislike",
                  likes,
                  dislikes,
                }
              : comment,
          ),
        );
      } catch (error) {
        console.error("Comment reaction error:", error);

        setCommentsError(
          error?.response?.data?.message || "Unable to update reaction.",
        );
      } finally {
        setReactionLoading((current) => {
          const next = { ...current };
          delete next[commentId];
          return next;
        });
      }
    },
    [reactionLoading],
  );

  const handleReplyClick = useCallback(
    (comment) => {
      const isCurrentlyOpen = replyingTo?.id === comment.id;

      if (isCurrentlyOpen) {
        setReplyingTo(null);
        setReplyText("");

        setExpandedReplies((current) => ({
          ...current,
          [comment.id]: false,
        }));

        return;
      }

      const expanded = {};
      let currentComment = comment;

      while (currentComment) {
        expanded[currentComment.id] = true;

        if (!currentComment.parent_comment_id) {
          break;
        }

        currentComment = comments.find(
          (item) => item.id === currentComment.parent_comment_id,
        );
      }

      setReplyingTo(comment);
      setReplyText("");
      setExpandedReplies(expanded);
    },
    [comments, replyingTo],
  );

  const handleTranslateComment = useCallback(
    async (commentId) => {
      const existingTranslation = commentTranslations[commentId];

      if (existingTranslation) {
        setCommentTranslations((current) => {
          const next = { ...current };
          delete next[commentId];
          return next;
        });

        return;
      }

      if (translationLoading[commentId]) {
        return;
      }

      try {
        setTranslationLoading((current) => ({
          ...current,
          [commentId]: true,
        }));

        const response = await api.post(`/comments/${commentId}/translate`);

        setCommentTranslations((current) => ({
          ...current,
          [commentId]: {
            text: response.data.translatedText,
            sourceLanguage: response.data.sourceLanguage,
            targetLanguage: response.data.targetLanguage,
          },
        }));
      } catch (error) {
        console.error("Translate comment error:", error);

        setCommentsError(
          error?.response?.data?.message || "Unable to translate comment.",
        );
      } finally {
        setTranslationLoading((current) => {
          const next = { ...current };
          delete next[commentId];
          return next;
        });
      }
    },
    [commentTranslations, translationLoading],
  );

  const openReportDialog = useCallback((commentId) => {
    setReportingCommentId(commentId);
    setReportType("");
    setReportError("");
    setReportOpen(true);
  }, []);

  const handleReportComment = useCallback(async () => {
    if (!reportingCommentId || !reportType || reportSubmitting) {
      return;
    }

    try {
      setReportSubmitting(true);
      setReportError("");

      const response = await api.post(
        `/comments/${reportingCommentId}/report`,
        {
          reportType,
        },
      );

      if (response.data.commentDeleted) {
        setComments((current) =>
          current.filter((comment) => comment.id !== reportingCommentId),
        );
      }

      setReportOpen(false);
      setReportingCommentId(null);
      setReportType("");
    } catch (error) {
      setReportError(
        error?.response?.data?.message || "Unable to report comment.",
      );
    } finally {
      setReportSubmitting(false);
    }
  }, [reportingCommentId, reportType, reportSubmitting]);

  const toggleCommentMenu = useCallback((commentId) => {
    setOpenCommentMenu((current) => (current === commentId ? null : commentId));
  }, []);

  return {
    comments,
    commentsLoading,
    commentsError,

    commentText,
    replyText,

    postingComment,
    postingReply,

    replyingTo,
    expandedReplies,

    commentTranslations,
    translationLoading,

    reactionLoading,
    handleToggleCommentReaction,

    openCommentMenu,
    deletingCommentId,

    reportingCommentId,
    reportType,
    reportSubmitting,
    reportError,
    reportOpen,

    commentTree,

    setCommentText,
    setReplyText,
    setCommentsError,
    setReplyingTo,
    setExpandedReplies,
    setReportType,
    setReportOpen,

    handlePostComment,
    handlePostReply,
    handleDeleteComment,
    handleReplyClick,
    handleTranslateComment,

    openReportDialog,
    handleReportComment,
    toggleCommentMenu,

    refreshComments: loadComments,
  };
};
