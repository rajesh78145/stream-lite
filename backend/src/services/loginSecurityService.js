import { supabaseAdmin } from "../config/supabase.js";

export const requiresOtp = async ({
  userId,
  deviceId,
  city,
  state,
  country,
}) => {
  if (!deviceId) {
    return true;
  }

  let query = supabaseAdmin
    .from("login_sessions")
    .select("id")
    .eq("user_id", userId)
    .eq("device_id", deviceId)
    .eq("otp_verified", true);

  /*
   * If location data is available, require the same location.
   * If it is not available, trusted device is enough.
   */
  if (city && state && country) {
    query = query.eq("city", city).eq("state", state).eq("country", country);
  }

  const { data, error } = await query
    .order("last_login_at", { ascending: false })
    .limit(1);

  if (error) {
    throw error;
  }

  return !data || data.length === 0;
};

export const saveLoginSession = async ({
  userId,
  deviceId,
  city,
  state,
  country,
}) => {
  const locationQuery = supabaseAdmin
    .from("login_sessions")
    .select("id")
    .eq("user_id", userId)
    .eq("device_id", deviceId);

  let query = locationQuery;

  if (city && state && country) {
    query = query.eq("city", city).eq("state", state).eq("country", country);
  }

  const { data: existingSession, error: lookupError } = await query
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lookupError) {
    throw lookupError;
  }

  if (existingSession) {
    const { error: updateError } = await supabaseAdmin
      .from("login_sessions")
      .update({
        otp_verified: true,
        last_login_at: new Date().toISOString(),
      })
      .eq("id", existingSession.id);

    if (updateError) {
      throw updateError;
    }

    return;
  }

  const { error: insertError } = await supabaseAdmin
    .from("login_sessions")
    .insert({
      user_id: userId,
      device_id: deviceId,
      city: city || null,
      state: state || null,
      country: country || null,
      otp_verified: true,
      last_login_at: new Date().toISOString(),
    });

  if (insertError) {
    throw insertError;
  }
};
export const createOtp = async (userId, email, purpose = "login") => {
  const otp = generateOtp();
  const otpHash = hashOtp(otp);

  const expiresAt = new Date(
    Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000,
  ).toISOString();

  const { error: invalidateError } = await supabaseAdmin
    .from("otp_verifications")
    .update({
      expires_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("purpose", purpose)
    .is("verified_at", null);

  if (invalidateError) {
    throw invalidateError;
  }

  const { error: insertError } = await supabaseAdmin
    .from("otp_verifications")
    .insert({
      user_id: userId,
      email,
      otp_hash: otpHash,
      purpose,
      expires_at: expiresAt,
    });

  if (insertError) {
    throw insertError;
  }

  return {
    otp,
    expiresAt,
  };
};
