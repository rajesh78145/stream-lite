import { supabaseAdmin } from "../config/supabase.js";
import { generateOtp, hashOtp } from "../utils/otp.js";
import { sendOtpEmail } from "./emailService.js";

const OTP_EXPIRY_MINUTES = 2;

export const createOtp = async (
  userId,
  email,
  purpose = "login",
  isResend = false,
) => {
  const otp = generateOtp();
  const otpHash = hashOtp(otp);

  const expiresAt = new Date(
    Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000,
  ).toISOString();

  let resendCount = 0;

  if (isResend) {
    const { data: previousOtp, error: previousError } = await supabaseAdmin
      .from("otp_verifications")
      .select("resend_count, created_at")
      .eq("user_id", userId)
      .eq("purpose", purpose)
      .is("verified_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (previousError) {
      throw previousError;
    }

    if (!previousOtp) {
      throw new Error("No active OTP found");
    }

    const createdAt = new Date(previousOtp.created_at).getTime();
    const secondsSinceLastOtp = (Date.now() - createdAt) / 1000;

    if (secondsSinceLastOtp < 60) {
      throw new Error(
        `Please wait ${Math.ceil(
          60 - secondsSinceLastOtp,
        )} seconds before requesting another OTP.`,
      );
    }

    resendCount = previousOtp.resend_count + 1;

    if (resendCount > 3) {
      throw new Error("Maximum OTP resend limit reached.");
    }
  }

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
      resend_count: resendCount,
    });

  if (insertError) {
    throw insertError;
  }

  return {
    otp,
    expiresAt,
    resendCount,
  };
};

export const createOtpAndSendInBackground = async (
  userId,
  email,
  purpose = "login",
) => {
  const { otp, expiresAt } = await createOtp(userId, email, purpose);

  console.log("OTP SEND:", {
    purpose,
    email,
    otp,
  });

   sendOtpEmail(email, otp, purpose).catch((error) => {
    console.error("OTP email failed:", error.message);
  });

  return {
    expiresAt,
  };
};

export const verifyOtp = async (userId, otp, purpose = "login") => {
  const otpHash = hashOtp(otp);

  const { data, error } = await supabaseAdmin
    .from("otp_verifications")
    .select("*")
    .eq("user_id", userId)
    .eq("purpose", purpose)
    .is("verified_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return {
      valid: false,
      message: "No active OTP found",
    };
  }

  if (new Date(data.expires_at) < new Date()) {
    return {
      valid: false,
      message: "OTP has expired",
    };
  }

  if (data.attempts >= 5) {
    return {
      valid: false,
      message: "Too many incorrect attempts",
    };
  }

  if (data.otp_hash !== otpHash) {
    const { error: updateError } = await supabaseAdmin
      .from("otp_verifications")
      .update({
        attempts: data.attempts + 1,
      })
      .eq("id", data.id);

    if (updateError) {
      throw updateError;
    }

    return {
      valid: false,
      message: "Invalid OTP",
    };
  }

  const { error: verifyError } = await supabaseAdmin
    .from("otp_verifications")
    .update({
      verified_at: new Date().toISOString(),
    })
    .eq("id", data.id);

  if (verifyError) {
    throw verifyError;
  }

  return {
    valid: true,
    message: "OTP verified",
  };
};

export const resendOtp = async (userId, purpose = "login") => {
  const { data: activeOtp, error } = await supabaseAdmin
    .from("otp_verifications")
    .select("email")
    .eq("user_id", userId)
    .eq("purpose", purpose)
    .is("verified_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!activeOtp) {
    throw new Error("No active OTP found");
  }

  const result = await createOtp(userId, activeOtp.email, purpose, true);

  await sendOtpEmail(activeOtp.email, result.otp, purpose);

  return {
    expiresAt: result.expiresAt,
    resendCount: result.resendCount,
  };
};
