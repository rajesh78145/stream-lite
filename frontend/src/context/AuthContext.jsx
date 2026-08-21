/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";

import api from "../services/api";
import { supabase } from "../config/supabase";
import { getLoginContext } from "../utils/loginContext";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [pendingRegistration, setPendingRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingPasswordReset, setPendingPasswordReset] = useState(null);
  const [pendingLogin, setPendingLogin] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadSession = async () => {
      const {
        data: { session: currentSession },
      } = await supabase.auth.getSession();
      if (!mounted) return;

      console.log("ACCESS TOKEN:", currentSession?.access_token);

      setSession(currentSession);
      setUser(currentSession?.user || null);
      setLoading(false);
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setUser(currentSession?.user || null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const setAuthenticatedSession = async (newSession) => {
    if (!newSession || !newSession.access_token || !newSession.refresh_token) {
      console.error("Invalid session received:", newSession);
      throw new Error("Invalid authentication session");
    }

    const { data, error } = await supabase.auth.setSession({
      access_token: newSession.access_token,
      refresh_token: newSession.refresh_token,
    });

    if (error) {
      throw error;
    }

    setSession(data.session);
    setUser(data.session?.user || null);
  };

  const register = async ({ username, email, password }) => {
    const response = await api.post("/auth/register", {
      email,
      password,
      fullName: username,
    });

    return response.data;
  };
  const startRegistration = async ({ username, email, password }) => {
    const data = await register({
      username,
      email,
      password,
    });

    if (data.requiresOtp && data.purpose === "registration") {
      setPendingRegistration({
        userId: data.userId,
        email,
        password,
      });

      return data;
    }

    return data;
  };

  const verifyRegistrationOtp = async (otp) => {
    if (!pendingRegistration) {
      throw new Error("Registration session expired. Please register again.");
    }

    const response = await api.post("/auth/verify-registration-otp", {
      userId: pendingRegistration.userId,
      otp,
      email: pendingRegistration.email,
      password: pendingRegistration.password,
    });

    await setAuthenticatedSession(response.data.session);

    setPendingRegistration(null);

    return response.data;
  };

  const login = async ({ email, password }) => {
    const loginContext = getLoginContext();

    console.log("LOGIN CONTEXT:", loginContext);

    const response = await api.post("/auth/login", {
      email,
      password,
      ...loginContext,
    });

    const data = response.data;

    if (data.requiresOtp) {
      const pending = {
        email,
        password,
        userId: data.userId,
        ...loginContext,
      };

      setPendingLogin(pending);

      return {
        requiresOtp: true,
      };
    }

    await setAuthenticatedSession(data.session);

    return {
      requiresOtp: false,
      user: data.user,
    };
  };

  const verifyOtp = async (otp) => {
    if (!pendingLogin) {
      throw new Error("Login verification has expired. Please login again.");
    }

    await api.post("/auth/verify-otp", {
      userId: pendingLogin.userId,
      otp,
      deviceId: pendingLogin.deviceId,
      city: pendingLogin.city,
      state: pendingLogin.state,
      country: pendingLogin.country,
    });

    /*
     * OTP is now verified.
     * Login again using the same credentials and
     * the now-trusted device.
     */
    const response = await api.post("/auth/login", {
      email: pendingLogin.email,
      password: pendingLogin.password,
      deviceId: pendingLogin.deviceId,
      city: pendingLogin.city,
      state: pendingLogin.state,
      country: pendingLogin.country,
    });

    const data = response.data;

    if (data.requiresOtp) {
      throw new Error("Device verification was not completed correctly.");
    }

    await setAuthenticatedSession(data.session);

    setPendingLogin(null);

    return data;
  };

  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      throw error;
    }
  };

  const loginWithFacebook = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "facebook",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      throw error;
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();

    setUser(null);
    setSession(null);
    setPendingLogin(null);
  };

  const resendOtp = async (purpose) => {
    let userId;

    if (purpose === "registration") {
      if (!pendingRegistration) {
        throw new Error("Registration session expired. Please register again.");
      }

      userId = pendingRegistration.userId;
    } else if (purpose === "login") {
      if (!pendingLogin) {
        throw new Error(
          "Login verification session expired. Please login again.",
        );
      }

      userId = pendingLogin.userId;
    } else if (purpose === "password_reset") {
      if (!pendingPasswordReset) {
        throw new Error("Password reset session expired. Please start again.");
      }

      userId = pendingPasswordReset.userId;
    } else {
      throw new Error("Invalid OTP purpose.");
    }

    const response = await api.post("/auth/resend-otp", {
      userId,
      purpose,
    });

    return response.data;
  };

  const startPasswordReset = async ({
    email,
    newPassword,
    confirmPassword,
  }) => {
    const response = await api.post("/auth/forgot-password", {
      email,
      newPassword,
      confirmPassword,
    });

    const data = response.data;

    if (data.requiresOtp && data.purpose === "password_reset") {
      setPendingPasswordReset({
        userId: data.userId,
        email,
        newPassword,
      });
    }

    return data;
  };

  const verifyPasswordResetOtp = async (otp) => {
    if (!pendingPasswordReset) {
      throw new Error("Password reset session expired. Please start again.");
    }

    const response = await api.post("/auth/verify-password-reset-otp", {
      userId: pendingPasswordReset.userId,
      otp,
      newPassword: pendingPasswordReset.newPassword,
    });

    setPendingPasswordReset(null);

    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,

        pendingLogin,
        pendingRegistration,
        pendingPasswordReset,

        register,
        startRegistration,
        verifyRegistrationOtp,

        login,
        verifyOtp,
        resendOtp,

        startPasswordReset,
        verifyPasswordResetOtp,

        loginWithGoogle,
        loginWithFacebook,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
