import {
  getAllVideos,
  getVideoById,
  createVideoDownloadUrl,
} from "../services/videoService.js";

import { supabaseAdmin } from "../config/supabase.js";

export const getVideos = async (req, res) => {
  try {
    const videos = await getAllVideos();

    return res.status(200).json({
      success: true,
      videos,
    });
  } catch (error) {
    console.error("Get videos error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch videos.",
    });
  }
};

export const getVideo = async (req, res) => {
  try {
    const { videoId } = req.params;

    if (!videoId) {
      return res.status(400).json({
        success: false,
        message: "Video ID is required.",
      });
    }

    const video = await getVideoById(videoId);

    return res.status(200).json({
      success: true,
      video,
    });
  } catch (error) {
    console.error("Get video error:", error);

    if (error.message === "Video not found.") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to fetch video.",
    });
  }
};
export const downloadVideo = async (req, res) => {
  try {
    const { videoId } = req.params;
    const userId = req.user?.id;

    if (!videoId) {
      return res.status(400).json({
        success: false,
        message: "Video ID is required.",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Get the user's current plan.
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select(
        `
        plan_id,
        plans (
          id,
          name,
          download_limit
        )
        `,
      )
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

    const planId = profile.plan_id || 1;
    const planName = profile.plans?.name || "Free";
    const downloadLimit = Number(profile.plans?.download_limit ?? 1);

    // Build today's IST boundaries.
    const istDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const startOfIstDay = new Date(`${istDate}T00:00:00+05:30`);

    const startOfNextIstDay = new Date(
      startOfIstDay.getTime() + 24 * 60 * 60 * 1000,
    );

    // Count today's downloads.
    const { count: downloadsToday, error: countError } = await supabaseAdmin
      .from("downloads")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("user_id", userId)
      .gte("downloaded_at", startOfIstDay.toISOString())
      .lt("downloaded_at", startOfNextIstDay.toISOString());

    if (countError) {
      throw countError;
    }

    const currentDownloads = downloadsToday ?? 0;

    if (currentDownloads >= downloadLimit) {
      return res.status(403).json({
        success: false,
        code: "DOWNLOAD_LIMIT_REACHED",
        message: `Your ${planName} plan has reached its daily download limit.`,
        plan: planName,
        downloadLimit,
        downloadsToday: currentDownloads,
        downloadsRemaining: 0,
      });
    }

    // Create the signed download URL.
    const result = await createVideoDownloadUrl(videoId);

    // Record the download.
    const { error: downloadInsertError } = await supabaseAdmin
      .from("downloads")
      .insert({
        user_id: userId,
        video_id: videoId,
        plan_id: planId,
      });

    if (downloadInsertError) {
      throw downloadInsertError;
    }

    return res.status(200).json({
      success: true,
      downloadUrl: result.downloadUrl,
      title: result.title,
      plan: planName,
      downloadsToday: currentDownloads + 1,
      downloadLimit,
      downloadsRemaining: Math.max(downloadLimit - (currentDownloads + 1), 0),
    });
  } catch (error) {
    console.error("Download video error:", error);

    if (error.message === "Video not found.") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create download link.",
    });
  }
};
