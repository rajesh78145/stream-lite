import { supabaseAdmin } from "../config/supabase.js";

const VALID_REPORT_TYPES = [
  "spam",
  "harassment",
  "hate",
  "sexual_content",
  "misinformation",
  "other",
];

export const reportComment = async ({
  commentId,
  reporterUserId,
  reportType,
}) => {
  if (!VALID_REPORT_TYPES.includes(reportType)) {
    throw new Error("Invalid report type.");
  }

  const { data: comment, error: commentError } = await supabaseAdmin
    .from("comments")
    .select("id, is_deleted, moderation_status")
    .eq("id", commentId)
    .maybeSingle();

  if (commentError) {
    throw commentError;
  }

  if (!comment) {
    throw new Error("Comment not found.");
  }

  if (comment.is_deleted) {
    throw new Error("Comment is no longer available.");
  }

  if (comment.moderation_status === "blocked") {
    throw new Error("Comment is no longer available.");
  }

  const { error: insertError } = await supabaseAdmin
    .from("comment_reports")
    .insert({
      comment_id: commentId,
      reporter_user_id: reporterUserId,
      report_type: reportType,
      status: "pending",
    });

  if (insertError) {
    if (insertError.code === "23505") {
      throw new Error("You have already submitted this type of report.");
    }

    throw insertError;
  }

  // Flag the comment for review.
  const { error: flagError } = await supabaseAdmin
    .from("comments")
    .update({
      moderation_status: "flagged",
      moderation_reason: `Reported: ${reportType}`,
    })
    .eq("id", commentId);

  if (flagError) {
    throw flagError;
  }

  // Count all pending reports for this comment.
  const { count, error: countError } = await supabaseAdmin
    .from("comment_reports")
    .select("id", {
      count: "exact",
      head: true,
    })
    .eq("comment_id", commentId)
    .eq("report_type", reportType)
    .eq("status", "pending");

  if (countError) {
    throw countError;
  }

  const reportCount = count || 0;

  if (reportCount >= 20) {
    const { error: moderationError } = await supabaseAdmin
      .from("comments")
      .update({
        is_deleted: true,
        moderation_status: "blocked",
        moderation_reason: `Automated review: 20 ${reportType} reports reached.`,
      })
      .eq("id", commentId);

    if (moderationError) {
      throw moderationError;
    }

    const { error: reportStatusError } = await supabaseAdmin
      .from("comment_reports")
      .update({
        status: "actioned",
      })
      .eq("comment_id", commentId)
      .eq("report_type", reportType)
      .eq("status", "pending");

    if (reportStatusError) {
      throw reportStatusError;
    }

    return {
      reported: true,
      reportCount,
      moderationStatus: "blocked",
      commentDeleted: true,
      message: `The comment was automatically removed after 20 ${reportType} reports.`,
    };
  }

  return {
    reported: true,
    reportCount,
    moderationStatus: "flagged",
    commentDeleted: false,
    message: "The comment has been flagged for review.",
  };
};
