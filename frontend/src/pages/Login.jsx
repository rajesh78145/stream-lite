import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { FaFacebookF } from "react-icons/fa6";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();

  const { login, loginWithGoogle, loginWithFacebook } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await login(form);

      if (result.requiresOtp) {
        navigate("/verify-otp");
        return;
      }

      navigate("/");
    } catch (error) {
      setError(
        error?.response?.data?.message || error?.message || "Unable to sign in",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const resetSocialLoading = () => {
      setSocialLoading("");
    };

    window.addEventListener("pageshow", resetSocialLoading);

    return () => {
      window.removeEventListener("pageshow", resetSocialLoading);
    };
  }, []);
  const handleGoogle = async () => {
    try {
      setError("");
      setSocialLoading("google");

      await loginWithGoogle();
    } catch (error) {
      setSocialLoading("");
      setError(error.message || "Google login failed");
    }
  };

  const handleFacebook = async () => {
    try {
      setError("");
      setSocialLoading("facebook");

      await loginWithFacebook();
    } catch (error) {
      setSocialLoading("");
      setError(error.message || "Facebook login failed");
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-transparent px-4 py-6 theme-text sm:px-6 lg:px-8">
      {/* Simple background shapes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-72 w-72 rounded-full bg-[#155EE4]/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-[#C50036]/10 blur-3xl" />
        <div className="absolute left-1/3 top-1/2 h-44 w-44 rounded-full bg-[#155EE4]/5 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-3xl border theme-divider theme-secondary shadow-2xl lg:grid-cols-[1.05fr_0.95fr]">
          {/* Intro */}
          <section className="hidden flex-col justify-between border-r theme-divider theme-secondary p-10 lg:flex xl:p-14">
            <div>
              <div className="mb-8 inline-flex rounded-full border border-[#155EE4]/30 bg-[#155EE4]/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#7daaff]">
                Stream-Lite
              </div>

              <h1 className="max-w-lg text-5xl font-semibold leading-[1.02] tracking-tight xl:text-6xl">
                Watch.
                <br />
                Connect.
                <br />
                Enjoy.
              </h1>

              <p className="mt-6 max-w-lg text-base leading-7 theme-text-secondary">
                Watch videos with a modern player, manage your downloads,
                explore premium plans, and connect with friends.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border theme-divider theme-input p-5">
                <strong className="block text-xl">OTP</strong>

                <span className="mt-1 block text-sm theme-text-muted">
                  Secure access
                </span>
              </div>

              <div className="rounded-2xl border theme-divider theme-input p-5">
                <strong className="block text-xl">4 Plans</strong>

                <span className="mt-1 block text-sm theme-text-muted">
                  Free to Gold
                </span>
              </div>
            </div>
          </section>

          {/* Form */}
          <section className="flex min-h-162.5 items-center theme-surface p-6 sm:p-10 lg:p-12">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-10">
                <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#155EE4]">
                  STREAM-LITE
                </div>

                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  Welcome back
                </h2>

                <p className="mt-2 text-sm theme-text/45 sm:text-base">
                  Sign in to continue watching.
                </p>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-[#C50036]/30 bg-[#C50036]/10 px-4 py-3 text-sm text-[#ff7a9b]">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium theme-text-secondary"
                  >
                    Email address
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="h-13 w-full rounded-xl border theme-border theme-input px-4 text-sm theme-text outline-none transition theme-placeholder focus:border-[#155EE4]"
                  />
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium theme-text-secondary"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      className="h-13 w-full rounded-xl border theme-border theme-input px-4 pr-12 text-sm theme-text outline-none transition theme-placeholder focus:border-[#155EE4]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 theme-text-muted transition theme-hover-bg theme-link"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <FiEyeOff size={18} />
                      ) : (
                        <FiEye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <label className="flex items-center gap-2 text-sm theme-text/50">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[#155EE4]"
                    />
                    Remember me
                  </label>

                  <button
                    type="button"
                    onClick={() => navigate("/forgot-password")}
                    className="text-sm text-[#6f9ffb] theme-link"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#155EE4] px-5 text-sm font-semibold theme-text transition hover:bg-[#0f4fc7] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Signing in..." : "Sign in"}

                  {!loading && <FiArrowRight size={18} />}
                </button>
              </form>

              <div className="my-7 flex items-center gap-4">
                <div className="h-px flex-1 theme-divider" />

                <span className="text-xs theme-text/35">Or continue with</span>

                <div className="h-px flex-1 theme-divider" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={!!socialLoading}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border theme-border theme-bg text-sm font-medium theme-text transition theme-hover-bg hover:theme-input disabled:opacity-50"
                >
                  <FcGoogle size={19} />
                  {socialLoading === "google" ? "Connecting..." : "Google"}
                </button>

                <button
                  type="button"
                  onClick={handleFacebook}
                  disabled={!!socialLoading}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border theme-border theme-bg text-sm font-medium theme-text transition theme-hover-bg hover:theme-input disabled:opacity-50"
                >
                  <FaFacebookF size={16} className="text-[#1877F2]" />

                  {socialLoading === "facebook" ? "Connecting..." : "Facebook"}
                </button>
              </div>

              <p className="mt-8 text-center text-sm theme-text-secondary">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-medium text-[#6f9ffb] theme-link"
                >
                  Create account
                </Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Login;
