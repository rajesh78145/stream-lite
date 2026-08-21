import { supabaseAuth, supabaseAdmin } from "../config/supabase.js";
import {
  requiresOtp,
  saveLoginSession,
} from "../services/loginSecurityService.js";
import {
  createOtpAndSendInBackground,
  resendOtp,
  verifyOtp,
} from "../services/otpService.js";

import { getLoginTheme } from "../utils/loginTheme.js";

export const register = async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    /*
     * Check whether this email already exists in
     * Supabase Auth.
     */
    const { data: userList, error: listError } =
      await supabaseAdmin.auth.admin.listUsers();

    if (listError) {
      throw listError;
    }

    const existingUser = userList.users.find(
      (user) => user.email?.toLowerCase() === normalizedEmail,
    );

    /*
     * User already exists.
     */
    if (existingUser) {
      /*
       * Check whether registration was completed.
       */
      const { data: existingProfile, error: profileError } = await supabaseAdmin
        .from("profiles")
        .select("registration_verified")
        .eq("id", existingUser.id)
        .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      /*
       * Fully registered account.
       */
      if (existingProfile?.registration_verified === true) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists. Please login.",
        });
      }

      /*
       * Account exists but registration was not completed.
       * Send a fresh registration OTP.
       */
      // Update the password supplied during the new registration attempt.
      const { error: passwordError } =
        await supabaseAdmin.auth.admin.updateUserById(existingUser.id, {
          password,
          user_metadata: {
            ...existingUser.user_metadata,
            full_name: fullName || existingUser.user_metadata?.full_name || "",
          },
        });

      if (passwordError) {
        throw passwordError;
      }

      // Send a fresh registration OTP.
      const { expiresAt } = await createOtpAndSendInBackground(
        existingUser.id,
        normalizedEmail,
        "registration",
      );

      return res.status(200).json({
        success: true,
        message: "This account is not verified yet. A new OTP has been sent.",
        requiresOtp: true,
        purpose: "registration",
        userId: existingUser.id,
        expiresAt,
      });
    }

    /*
     * No existing Auth user.
     * Create a new account.
     */
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: normalizedEmail,
      password,
      email_confirm: false,
      user_metadata: {
        full_name: fullName || "",
      },
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    /*
     * Send registration OTP.
     */
    const { expiresAt } = await createOtpAndSendInBackground(
      data.user.id,
      data.user.email,
      "registration",
    );

    return res.status(201).json({
      success: true,
      message: "Account created. Verification OTP sent.",
      requiresOtp: true,
      purpose: "registration",
      userId: data.user.id,
      expiresAt,
    });
  } catch (error) {
    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, deviceId, city, state, country } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const { data, error } = await supabaseAuth.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    const user = data.user;

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("registration_verified")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    if (!profile?.registration_verified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your account before logging in.",
        requiresRegistrationOtp: true,
        userId: user.id,
      });
    }

    const otpRequired = await requiresOtp({
      userId: user.id,
      deviceId,
      city,
      state,
      country,
    });

    if (otpRequired) {
      const { expiresAt } = await createOtpAndSendInBackground(
        user.id,
        user.email,
        "login",
      );
      return res.status(200).json({
        success: true,
        requiresOtp: true,
        purpose: "login",
        message: "Login verification required",
        userId: user.id,
        expiresAt,
      });
    }
    const loginTheme = getLoginTheme();

    const { error: themeError } = await supabaseAdmin
      .from("profiles")
      .update({
        theme: loginTheme,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (themeError) {
      throw themeError;
    }
    const { error: locationError } = await supabaseAdmin
      .from("profiles")
      .update({
        city: city || null,
        state: state || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (locationError) {
      throw locationError;
    }

    await saveLoginSession({
      userId: user.id,
      deviceId,
      city,
      state,
      country,
    });

    return res.status(200).json({
      success: true,
      requiresOtp: false,
      message: "Login successful",
      session: data.session,
      user,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, new password and confirm password are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const { data: userList, error: listError } =
      await supabaseAdmin.auth.admin.listUsers();

    if (listError) {
      throw listError;
    }

    const existingUser = userList.users.find(
      (user) => user.email?.toLowerCase() === normalizedEmail,
    );

    /*
     * Don't reveal whether an email exists.
     */
    if (!existingUser) {
      return res.status(200).json({
        success: true,
        message:
          "If an account exists with this email, a verification code has been sent.",
        requiresOtp: true,
      });
    }

    const { expiresAt } = await createOtpAndSendInBackground(
      existingUser.id,
      existingUser.email,
      "password_reset",
    );

    return res.status(200).json({
      success: true,
      message: "A password reset code has been sent to your email.",
      requiresOtp: true,
      purpose: "password_reset",
      userId: existingUser.id,
      expiresAt,
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to start password reset.",
    });
  }
};

export const verifyLoginOtp = async (req, res) => {
  try {
    const { userId, otp, deviceId, city, state, country } = req.body;

    if (!userId || !otp) {
      return res.status(400).json({
        success: false,
        message: "User ID and OTP are required",
      });
    }

    const result = await verifyOtp(userId, otp, "login");

    if (!result.valid) {
      return res.status(400).json({
        success: false,
        message: result.message,
      });
    }

    const loginTheme = getLoginTheme();

    const { error: themeError } = await supabaseAdmin
      .from("profiles")
      .update({
        theme: loginTheme,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (themeError) {
      throw themeError;
    }
    const { error: locationError } = await supabaseAdmin
      .from("profiles")
      .update({
        city: city || null,
        state: state || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (locationError) {
      throw locationError;
    }

    await saveLoginSession({
      userId,
      deviceId,
      city,
      state,
      country,
    });

    const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);

    if (error) {
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      user: data.user,
    });
  } catch (error) {
    console.error("OTP verification error:", error);

    res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

export const verifyRegistrationOtp = async (req, res) => {
  try {
    const { userId, otp, email, password } = req.body;

    if (!userId || !otp || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "User ID, OTP, email and password are required",
      });
    }

    // 1. Verify registration OTP.
    const result = await verifyOtp(userId, otp, "registration");

    if (!result.valid) {
      return res.status(400).json({
        success: false,
        message: result.message,
      });
    }

    // 2. Confirm the email in Supabase Auth.
    const { error: confirmError } =
      await supabaseAdmin.auth.admin.updateUserById(userId, {
        email_confirm: true,
      });

    if (confirmError) {
      throw confirmError;
    }

    // 3. Create the authenticated Supabase session.
    const { data: loginData, error: loginError } =
      await supabaseAuth.auth.signInWithPassword({
        email,
        password,
      });

    if (loginError) {
      throw loginError;
    }

    // 4. Only mark the Stream-Lite profile as verified
    // after authentication succeeds.
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({
        registration_verified: true,
      })
      .eq("id", userId);

    if (profileError) {
      throw profileError;
    }

    // 5. Return the authenticated session.
    return res.status(200).json({
      success: true,
      message: "Registration verified successfully",
      session: loginData.session,
      user: loginData.user,
    });
  } catch (error) {
    console.error("Registration OTP verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration verification failed",
    });
  }
};

export const resendAuthOtp = async (req, res) => {
  try {
    const { userId, purpose } = req.body;

    if (!userId || !purpose) {
      return res.status(400).json({
        success: false,
        message: "User ID and OTP purpose are required.",
      });
    }

    if (!["login", "registration", "password_reset"].includes(purpose)) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP purpose.",
      });
    }

    const result = await resendOtp(userId, purpose);

    return res.status(200).json({
      success: true,
      message: "A new OTP has been sent.",
      expiresAt: result.expiresAt,
      resendCount: result.resendCount,
      remainingResends: Math.max(3 - result.resendCount, 0),
    });
  } catch (error) {
    console.error("Resend OTP error:", error);

    if (error.message?.includes("wait")) {
      return res.status(429).json({
        success: false,
        message: error.message,
      });
    }

    if (error.message?.includes("Maximum OTP resend limit")) {
      return res.status(429).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to resend OTP.",
    });
  }
};

export const verifyPasswordResetOtp = async (req, res) => {
  try {
    const { userId, otp, newPassword } = req.body;

    if (!userId || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "User ID, OTP and new password are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const result = await verifyOtp(userId, otp, "password_reset");

    if (!result.valid) {
      return res.status(400).json({
        success: false,
        message: result.message,
      });
    }

    const { data: updatedUser, error: updateError } =
      await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: newPassword,
      });

    if (updateError) {
      throw updateError;
    }

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
      user: updatedUser.user,
    });
  } catch (error) {
    console.error("Password reset verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};
