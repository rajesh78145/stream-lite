import { supabaseAdmin } from "../config/supabase.js";

const ALLOWED_TRANSLATION_LANGUAGES = [
  "en",
  "hi",
  "ar",
  "de",
  "es",
  "fr",
  "ga",
  "it",
  "ja",
  "ko",
  "pt",
  "ru",
  "zh",
];

export const getProfilePreferences = async (userId) => {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select(
      `
      id,
      full_name,
      email,
      avatar_url,
      theme,
      preferred_language,
      comment_translation_language,
      show_location_in_comments,
      plan_id,
      plans (
        id,
        name,
        price,
        download_limit
      )
      `,
    )
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("Profile not found.");
  }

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

  const { count: downloadsToday, error: downloadError } = await supabaseAdmin
    .from("downloads")
    .select("id", {
      count: "exact",
      head: true,
    })
    .eq("user_id", userId)
    .gte("downloaded_at", startOfIstDay.toISOString())
    .lt("downloaded_at", startOfNextIstDay.toISOString());

  if (downloadError) {
    throw downloadError;
  }

  const downloadLimit = Number(data.plans?.download_limit ?? 1);

  return {
    ...data,
    downloadsToday: downloadsToday ?? 0,
    downloadLimit,
    downloadsRemaining: Math.max(downloadLimit - (downloadsToday ?? 0), 0),
  };
};

export const getProfileDownloads = async (
  userId,
  { limit = 5, offset = 0 } = {},
) => {
  const safeLimit = Math.min(Math.max(Number(limit) || 5, 1), 20);
  const safeOffset = Math.max(Number(offset) || 0, 0);

  const { data, error, count } = await supabaseAdmin
    .from("downloads")
    .select(
      `
      id,
      downloaded_at,
      plan_id,
      videos (
        id,
        title,
        thumbnail_url,
        duration,
        platform
      )
      `,
      { count: "exact" },
    )
    .eq("user_id", userId)
    .order("downloaded_at", { ascending: false })
    .range(safeOffset, safeOffset + safeLimit - 1);

  if (error) {
    throw error;
  }

  return {
    downloads: data || [],
    total: count || 0,
    limit: safeLimit,
    offset: safeOffset,
    hasMore: safeOffset + safeLimit < (count || 0),
  };
};

export const updateProfilePreferences = async ({
  userId,
  commentTranslationLanguage,
  showLocationInComments,
  city,
  state,
}) => {
  if (
    commentTranslationLanguage !== undefined &&
    !ALLOWED_TRANSLATION_LANGUAGES.includes(commentTranslationLanguage)
  ) {
    throw new Error("Invalid comment translation language.");
  }

  const updates = {};

  if (commentTranslationLanguage !== undefined) {
    if (!ALLOWED_TRANSLATION_LANGUAGES.includes(commentTranslationLanguage)) {
      throw new Error("Invalid comment translation language.");
    }

    updates.comment_translation_language = commentTranslationLanguage;
  }

  if (showLocationInComments !== undefined) {
    updates.show_location_in_comments = Boolean(showLocationInComments);
  }

  if (city !== undefined) {
    updates.city = city;
  }

  if (state !== undefined) {
    updates.state = state;
  }

  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select(
      `
      comment_translation_language,
      show_location_in_comments,
      city,
      state
    `,
    )
    .single();

  if (error) {
    throw error;
  }

  return {
    commentTranslationLanguage: data.comment_translation_language,
    showLocationInComments: data.show_location_in_comments,
    city: data.city,
    state: data.state,
  };
};
