import { supabaseAdmin } from "../config/supabase.js";

export const getCommentsByVideoId = async (videoId, userId) => {
  const { data: comments, error } = await supabaseAdmin
    .from("comments")
    .select(
      `
        id,
        video_id,
        user_id,
        parent_comment_id,
        text,
        created_at,
        is_deleted
        `,
    )
    .eq("video_id", videoId)
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  if (!comments || comments.length === 0) {
    return [];
  }

  const userIds = [...new Set(comments.map((comment) => comment.user_id))];

  const { data: profiles, error: profilesError } = await supabaseAdmin
    .from("profiles")
    .select(
      `
        id,
        full_name,
        avatar_url,
        city,
        state,
        show_location_in_comments
      `,
    )
    .in("id", userIds);

  if (profilesError) {
    throw profilesError;
  }

  const profileMap = new Map(
    (profiles || []).map((profile) => [profile.id, profile]),
  );
  const commentIds = comments.map((comment) => comment.id);

  const { data: likes, error: likesError } = await supabaseAdmin
    .from("comment_likes")
    .select("comment_id, user_id, reaction")
    .in("comment_id", commentIds);

  if (likesError) {
    throw likesError;
  }

  const likesMap = new Map();

  for (const like of likes || []) {
    if (!likesMap.has(like.comment_id)) {
      likesMap.set(like.comment_id, []);
    }

    likesMap.get(like.comment_id).push(like);
  }
  return comments.map((comment) => {
    const profile = profileMap.get(comment.user_id);
    const commentLikes = likesMap.get(comment.id) || [];

    const likeCount = commentLikes.filter(
      (reaction) => reaction.reaction === "like",
    ).length;

    const dislikeCount = commentLikes.filter(
      (reaction) => reaction.reaction === "dislike",
    ).length;

    const currentReaction = userId
      ? commentLikes.find((reaction) => reaction.user_id === userId)
          ?.reaction || null
      : null;

    return {
      id: comment.id,
      video_id: comment.video_id,
      parent_comment_id: comment.parent_comment_id,
      text: comment.text,
      created_at: comment.created_at,

      likes: likeCount,
      dislikes: dislikeCount,
      reaction: currentReaction,
      liked: currentReaction === "like",
      disliked: currentReaction === "dislike",

      user: {
        id: comment.user_id,
        name: profile?.full_name || "User",
        avatar_url: profile?.avatar_url || null,

        city: profile?.show_location_in_comments ? profile?.city || null : null,

        state: profile?.show_location_in_comments
          ? profile?.state || null
          : null,

        showLocation: profile?.show_location_in_comments === true,
      },
    };
  });
};

export const createComment = async ({
  videoId,
  userId,
  text,
  parentCommentId = null,
}) => {
  const trimmedText = text?.trim();

  if (!trimmedText) {
    throw new Error("Comment cannot be empty.");
  }

  if (trimmedText.length > 1000) {
    throw new Error("Comment cannot exceed 1000 characters.");
  }

  // Make sure the video exists.
  const { data: video, error: videoError } = await supabaseAdmin
    .from("videos")
    .select("id")
    .eq("id", videoId)
    .maybeSingle();

  if (videoError) {
    throw videoError;
  }

  if (!video) {
    throw new Error("Video not found.");
  }

  // Validate parent comment when creating a reply.
  if (parentCommentId) {
    const { data: parentComment, error: parentError } = await supabaseAdmin
      .from("comments")
      .select("id, video_id, is_deleted")
      .eq("id", parentCommentId)
      .maybeSingle();

    if (parentError) {
      throw parentError;
    }

    if (!parentComment) {
      throw new Error("Parent comment not found.");
    }

    if (parentComment.is_deleted) {
      throw new Error("Cannot reply to a deleted comment.");
    }

    if (parentComment.video_id !== videoId) {
      throw new Error("Parent comment belongs to a different video.");
    }
  }

  // Create the comment or reply.
  const { data, error } = await supabaseAdmin
    .from("comments")
    .insert({
      video_id: videoId,
      user_id: userId,
      text: trimmedText,
      parent_comment_id: parentCommentId,
    })
    .select(
      `
      id,
      video_id,
      user_id,
      parent_comment_id,
      text,
      created_at,
      is_deleted
      `,
    )
    .single();

  if (error) {
    throw error;
  }

  // Get the author's profile.
  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select(
      `
      id,
      full_name,
      avatar_url,
      city,
      state,
      show_location_in_comments
      `,
    )
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  return {
    id: data.id,
    video_id: data.video_id,
    parent_comment_id: data.parent_comment_id,
    text: data.text,
    created_at: data.created_at,

    user: {
      id: userId,
      name: profile?.full_name || "User",
      avatar_url: profile?.avatar_url || null,

      city: profile?.show_location_in_comments ? profile?.city || null : null,

      state: profile?.show_location_in_comments ? profile?.state || null : null,

      showLocation: profile?.show_location_in_comments === true,
    },
  };
};

export const deleteComment = async ({ commentId, userId }) => {
  const { data: comment, error: commentError } = await supabaseAdmin
    .from("comments")
    .select("id, user_id, is_deleted")
    .eq("id", commentId)
    .maybeSingle();

  if (commentError) {
    throw commentError;
  }

  if (!comment) {
    throw new Error("Comment not found.");
  }

  if (comment.is_deleted) {
    throw new Error("Comment is already deleted.");
  }

  if (comment.user_id !== userId) {
    throw new Error("You can only delete your own comment.");
  }

  const { error: updateError } = await supabaseAdmin
    .from("comments")
    .update({
      is_deleted: true,
    })
    .eq("id", commentId);

  if (updateError) {
    throw updateError;
  }

  return {
    deleted: true,
  };
};

export const toggleCommentReaction = async ({
  commentId,
  userId,
  reaction,
}) => {
  if (!["like", "dislike"].includes(reaction)) {
    throw new Error("Invalid reaction.");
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

  if (comment.is_deleted || comment.moderation_status === "blocked") {
    throw new Error("Comment is deleted.");
  }

  const { data: existingReaction, error: reactionError } = await supabaseAdmin
    .from("comment_likes")
    .select("id, reaction")
    .eq("comment_id", commentId)
    .eq("user_id", userId)
    .maybeSingle();

  if (reactionError) {
    throw reactionError;
  }

  if (!existingReaction) {
    await supabaseAdmin.from("comment_likes").insert({
      comment_id: commentId,
      user_id: userId,
      reaction,
    });
  } else if (existingReaction.reaction === reaction) {
    await supabaseAdmin
      .from("comment_likes")
      .delete()
      .eq("id", existingReaction.id);
  } else {
    await supabaseAdmin
      .from("comment_likes")
      .update({
        reaction,
      })
      .eq("id", existingReaction.id);
  }

  const { data: reactions, error: countError } = await supabaseAdmin
    .from("comment_likes")
    .select("user_id, reaction")
    .eq("comment_id", commentId);

  if (countError) {
    throw countError;
  }

  const likes = (reactions || []).filter(
    (item) => item.reaction === "like",
  ).length;

  const dislikes = (reactions || []).filter(
    (item) => item.reaction === "dislike",
  ).length;

  const currentReaction =
    (reactions || []).find((item) => item.user_id === userId)?.reaction || null;

  return {
    reaction: currentReaction,
    liked: currentReaction === "like",
    disliked: currentReaction === "dislike",
    likes,
    dislikes,
  };
};
