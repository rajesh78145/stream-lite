import { supabaseAdmin } from "../config/supabase.js";
import { translateText } from "../services/translationService.js";

export const translateCommentController = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { commentId } = req.params;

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

    const { data: comment, error: commentError } = await supabaseAdmin
      .from("comments")
      .select("id, text, is_deleted")
      .eq("id", commentId)
      .maybeSingle();

    if (commentError) {
      throw commentError;
    }

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    if (comment.is_deleted) {
      return res.status(404).json({
        success: false,
        message: "Comment is no longer available.",
      });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("comment_translation_language")
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found.",
      });
    }

    const targetLanguage = profile.comment_translation_language || "en";

    const result = await translateText({
      text: comment.text,
      targetLanguage,
    });

    return res.status(200).json({
      success: true,
      commentId: comment.id,
      originalText: comment.text,
      translatedText: result.translatedText,
      sourceLanguage: result.sourceLanguage,
      targetLanguage,
    });
  } catch (error) {
    console.error("Translate comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to translate comment.",
    });
  }
};
