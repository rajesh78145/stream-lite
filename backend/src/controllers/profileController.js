import {
  getProfilePreferences,
  getProfileDownloads,
  updateProfilePreferences,
} from "../services/profileService.js";

export const getProfilePreferencesController = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const preferences = await getProfilePreferences(userId);

    return res.status(200).json({
      success: true,
      preferences,
    });
  } catch (error) {
    console.error("Get profile preferences error:", error);

    if (error.message === "Profile not found.") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile preferences.",
    });
  }
};

export const getProfileDownloadsController = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { limit, offset } = req.query;

    const result = await getProfileDownloads(userId, {
      limit,
      offset,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Get profile downloads error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch download history.",
    });
  }
};

export const updateProfilePreferencesController = async (req, res) => {
  try {
    const userId = req.user?.id;

    const { commentTranslationLanguage, showLocationInComments, city, state } =
      req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (
      commentTranslationLanguage === undefined &&
      showLocationInComments === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one profile preference is required.",
      });
    }

    const preferences = await updateProfilePreferences({
      userId,
      commentTranslationLanguage,
      showLocationInComments,
      city,
      state,
    });

    return res.status(200).json({
      success: true,
      message: "Profile preferences updated successfully.",
      preferences,
    });
  } catch (error) {
    console.error("Update profile preferences error:", error);

    if (error.message === "Invalid comment translation language.") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update profile preferences.",
    });
  }
};
