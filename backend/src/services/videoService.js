import { supabaseAdmin } from "../config/supabase.js";

export const getAllVideos = async () => {
  const { data, error } = await supabaseAdmin
    .from("videos")
    .select(
      `
      id,
      title,
      thumbnail_url,
      duration,
      uploader_name,
      platform,
      created_at
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};

export const getVideoById = async (videoId) => {
  const { data, error } = await supabaseAdmin
    .from("videos")
    .select(
      `
      id,
      title,
      thumbnail_url,
      video_url,
      duration,
      uploader_name,
      platform,
      created_at
    `,
    )
    .eq("id", videoId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("Video not found.");
  }

  if (!data.video_url) {
    throw new Error("Video URL is missing.");
  }

  const publicUrl = new URL(data.video_url);

  const bucketPrefix = "/storage/v1/object/public/videos/";

  if (!publicUrl.pathname.startsWith(bucketPrefix)) {
    throw new Error("Invalid video storage URL.");
  }

  const storagePath = decodeURIComponent(
    publicUrl.pathname.slice(bucketPrefix.length),
  );

  const { data: signedUrlData, error: signedUrlError } =
    await supabaseAdmin.storage
      .from("videos")
      .createSignedUrl(storagePath, 60 * 60);

  if (signedUrlError) {
    throw signedUrlError;
  }

  return {
    ...data,
    video_url: signedUrlData.signedUrl,
  };
};
export const createVideoDownloadUrl = async (videoId) => {
  const { data, error } = await supabaseAdmin
    .from("videos")
    .select("id, title, video_url")
    .eq("id", videoId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error("Video not found.");
  }

  if (!data.video_url) {
    throw new Error("Video URL is missing.");
  }

  const publicUrl = new URL(data.video_url);

  const bucketPrefix = "/storage/v1/object/public/videos/";

  if (!publicUrl.pathname.startsWith(bucketPrefix)) {
    throw new Error("Invalid video storage URL.");
  }

  const storagePath = decodeURIComponent(
    publicUrl.pathname.slice(bucketPrefix.length),
  );

  const { data: signedUrlData, error: signedUrlError } =
    await supabaseAdmin.storage
      .from("videos")
      .createSignedUrl(storagePath, 60 * 10, {
        download: data.title,
      });

  if (signedUrlError) {
    throw signedUrlError;
  }

  return {
    downloadUrl: signedUrlData.signedUrl,
    title: data.title,
  };
};
